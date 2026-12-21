// node --test server/comgate.test.js – server.js proti napodobenému Comgate (API v1.0) a Maileru:
// bez údajů se nákup skryje, založení s test=true, push → /status → PAID → licence, idempotence, ostrý režim.
const test = require("node:test"), assert = require("node:assert"), crypto = require("crypto"), http = require("http");
const fs = require("fs"), os = require("os"), path = require("path"), { spawn } = require("child_process");
const L = require("./licence");

const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
const PRIV = privateKey.export({ type: "pkcs8", format: "der" }).toString("base64");
const PUB = publicKey.export({ type: "spki", format: "der" }).subarray(12).toString("base64");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "efl-comgate-"));
fs.mkdirSync(path.join(tmp, "dist", "cz"), { recursive: true });
fs.writeFileSync(path.join(tmp, "dist", "routes.json"), JSON.stringify({ hosts: {}, redirects: [] }));

const body = (req) => new Promise((r) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => r(b)); });
const listen = (srv) => new Promise((r) => srv.listen(0, "127.0.0.1", () => r(srv.address().port)));

// Comgate: create → T-n, status podle gw[transId]
const calls = [], gw = {};
let seq = 0;
const comgate = http.createServer(async (req, res) => {
  const p = Object.fromEntries(new URLSearchParams(await body(req))), op = req.url.split("/").pop();
  calls.push({ op, p });
  let out;
  if (op === "create") { const transId = `T-${++seq}`; gw[transId] = { status: "PENDING", price: p.price, refId: p.refId, test: p.test, curr: p.curr }; out = { code: "0", message: "OK", transId, redirect: `https://pay.test/${transId}` }; }
  else if (op === "status" && gw[p.transId]) out = { code: "0", message: "OK", transId: p.transId, curr: "CZK", ...gw[p.transId] };
  else out = { code: "1400", message: "Chybný požadavek" };
  res.end(new URLSearchParams(out).toString());
});
const mails = [];
const mailer = http.createServer(async (req, res) => { mails.push({ h: req.headers, b: JSON.parse(await body(req)) }); res.end('{"ok":true}'); });

const servers = [];
async function start(env) {
  const probe = http.createServer(), port = await listen(probe);
  await new Promise((r) => probe.close(r));
  const child = spawn(process.execPath, [path.join(__dirname, "server.js")], { stdio: ["ignore", "pipe", "pipe"],
    env: { PATH: process.env.PATH, PORT: String(port), DIST_DIR: path.join(tmp, "dist"), PUBLIC_URL: "https://easyforlife.cz", ...env } });
  let log = ""; child.stdout.on("data", (c) => (log += c)); child.stderr.on("data", (c) => (log += c));
  servers.push(child);
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) { try { if ((await fetch(base + "/healthz")).ok) return { base, log: () => log }; } catch {} await new Promise((r) => setTimeout(r, 50)); }
  throw new Error("server nenaběhl: " + log);
}
const post = (base, p, o, ip = crypto.randomUUID()) => fetch(base + p, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": ip }, body: JSON.stringify(o) });
const push = (base, o, form = true) => fetch(base + "/platba/comgate", { method: "POST", headers: { "content-type": form ? "application/x-www-form-urlencoded" : "application/json" },
  body: form ? new URLSearchParams(o).toString() : JSON.stringify(o) });
const order = (product = "smesovac") => ({ product, email: "kupec@example.cz", agree: true, consent: true, website: "", ts: Date.now() - 5000 });
const lastCreate = () => calls.filter((c) => c.op === "create").pop().p;

let cgUrl, mailUrl;
test.before(async () => { cgUrl = `http://127.0.0.1:${await listen(comgate)}`; mailUrl = `http://127.0.0.1:${await listen(mailer)}`; });
test.after(() => { servers.forEach((c) => c.kill()); comgate.close(); mailer.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

const creds = (extra = {}) => ({ COMGATE_API: cgUrl, COMGATE_MERCHANT: "123456", COMGATE_SECRET: "tajne", LICENCE_PRIVATE_KEY: PRIV,
  MAILER_URL: mailUrl, MAILER_ISS: "easyforlife-ucet", MAILER_APP_SECRET: "x".repeat(40), ...extra });

test("bez Merchant ID a hesla server běží a nákup je skrytý", async () => {
  const { base } = await start({ LICENCE_PRIVATE_KEY: PRIV });
  assert.deepStrictEqual(await (await fetch(base + "/api/licence/stav")).json(), { enabled: false, test: true });
  assert.deepStrictEqual(await (await fetch(base + "/api/platba/stav")).json(), { enabled: false, test: true });
  const r = await post(base, "/api/licence", order());
  assert.strictEqual(r.status, 503);
  assert.match((await r.json()).error, /zatím není k dispozici/);
  assert.strictEqual((await push(base, { transId: "T-X", merchant: "123456", status: "PAID" })).status, 200);
  assert.ok((await fetch(base + "/healthz")).ok, "po pushi pořád běží");
  assert.strictEqual(calls.length, 0, "na Comgate nic neodešlo");
});

test("testovací režim: založení, push, PAID → licence jen jednou, stav na návratové stránce", async () => {
  const platbyFile = path.join(tmp, "platby-test.json");
  const { base } = await start(creds({ PLATBY_FILE: platbyFile }));
  assert.deepStrictEqual(await (await fetch(base + "/api/licence/stav")).json(), { enabled: true, test: true });
  const r = await (await post(base, "/api/licence", order())).json();
  assert.strictEqual(r.ok, true);
  const c = lastCreate();
  assert.deepStrictEqual([c.merchant, c.secret, c.test, c.prepareOnly, c.price, c.curr, c.method, c.email, c.fullName],
    ["123456", "tajne", "true", "true", "14900", "CZK", "ALL", "kupec@example.cz", "kupec@example.cz"]);
  assert.ok(c.label.length <= 16);
  const back = new URL(c.url_paid);
  assert.strictEqual(back.origin + back.pathname, "https://easyforlife.cz/licence/");
  assert.strictEqual(back.searchParams.get("stav"), "ok");
  assert.match(c.url_cancelled, /stav=zruseno/);
  const transId = r.redirect.split("/").pop(), refId = back.searchParams.get("refId"), t = back.searchParams.get("t");
  const stav = async () => (await fetch(`${base}/api/licence/stav?refId=${refId}&t=${t}`)).json();

  const pending = await stav();
  assert.deepStrictEqual([pending.status, pending.key, pending.test], ["PENDING", null, true]);
  assert.strictEqual((await fetch(`${base}/api/licence/stav?refId=${refId}&t=spatne`)).status, 404);

  gw[transId].status = "PAID";
  const pr = await push(base, { transId, merchant: "123456", status: "PAID", test: "true", refId, price: "14900", curr: "CZK" });
  assert.strictEqual(pr.status, 200);
  const done = await stav();
  assert.strictEqual(done.status, "PAID");
  assert.deepStrictEqual(L.verifyKey(done.key, PUB), { a: { smesovac: 1 }, e: "kupec@example.cz", d: new Date().toISOString().slice(0, 10), o: refId });
  assert.strictEqual(done.mail, "sent");

  await push(base, { transId, merchant: "123456", status: "PAID" });
  await push(base, { transId, merchant: 123456, status: "PAID" }, false); // v2.0 posílá JSON
  const again = await stav();
  assert.strictEqual(again.key, done.key, "opakovaný push klíč nemění");
  assert.strictEqual(mails.filter((m) => m.b.to === "kupec@example.cz").length, 1, "e-mail jen jednou");
  assert.strictEqual(mails[0].h["idempotency-key"], `licence-${refId}`);
  const saved = JSON.parse(fs.readFileSync(platbyFile, "utf8"))[refId];
  assert.deepStrictEqual([saved.status, saved.key, saved.mail], ["PAID", done.key, "sent"]);
});

test("push se zrušenou platbou, cizím obchodem nebo nesedící částkou licenci nevydá", async () => {
  const { base, log } = await start(creds());
  const mk = async () => { const r = await (await post(base, "/api/licence", order("komander"))).json(); const u = new URL(lastCreate().url_paid);
    return { transId: r.redirect.split("/").pop(), url: `${base}/api/licence/stav?refId=${u.searchParams.get("refId")}&t=${u.searchParams.get("t")}` }; };

  const a = await mk();
  gw[a.transId].status = "CANCELLED";
  await push(base, { transId: a.transId, merchant: "123456", status: "PAID" }); // tělu se nevěří
  assert.deepStrictEqual(await (await fetch(a.url)).json().then((d) => [d.status, d.key]), ["CANCELLED", null]);

  const b = await mk();
  gw[b.transId].status = "PAID";
  const before = calls.length;
  await push(base, { transId: b.transId, merchant: "999999", status: "PAID" });
  assert.strictEqual(calls.length, before, "push cizího obchodu se neověřuje ani nezpracuje");

  const c = await mk();
  Object.assign(gw[c.transId], { status: "PAID", price: "100" });
  await push(base, { transId: c.transId, merchant: "123456", status: "PAID" });
  assert.strictEqual((await (await fetch(c.url)).json()).key, null);
  assert.match(log(), /platba nesedí částka/);
});

test("ostrý režim (COMGATE_TEST=0): test=false a testovací platba nic neodemkne", async () => {
  const { base, log } = await start(creds({ COMGATE_TEST: "0" }));
  assert.deepStrictEqual(await (await fetch(base + "/api/licence/stav")).json(), { enabled: true, test: false });
  const r = await (await post(base, "/api/licence", order("okenar"))).json();
  const c = lastCreate(), u = new URL(c.url_paid), transId = r.redirect.split("/").pop();
  assert.strictEqual(c.test, "false");
  Object.assign(gw[transId], { status: "PAID", test: "true" });
  await push(base, { transId, merchant: "123456", status: "PAID" });
  const d = await (await fetch(`${base}/api/licence/stav?refId=${u.searchParams.get("refId")}&t=${u.searchParams.get("t")}`)).json();
  assert.deepStrictEqual([d.status, d.key, d.test], ["PENDING", null, false]);
  assert.match(log(), /platba testovací v ostrém režimu/);
});

test("Podpora vývoje: založení s test=true a push → PAID", async () => {
  const { base } = await start(creds());
  const r = await (await post(base, "/api/platba", { amount: 100, email: "fan@example.cz", agree: true, website: "", ts: Date.now() - 5000 })).json();
  const c = lastCreate(), transId = r.redirect.split("/").pop(), refId = gw[transId].refId;
  assert.strictEqual(c.url_paid, "https://easyforlife.cz/platba/?stav=ok&refId=${refId}&id=${id}", "zástupné znaky doplní Comgate");
  assert.deepStrictEqual([c.test, c.price, c.fullName], ["true", "10000", "fan@example.cz"]);
  gw[transId].status = "PAID";
  await push(base, { transId, merchant: "123456", status: "PAID" });
  assert.deepStrictEqual(await (await fetch(`${base}/api/platba/stav?refId=${refId}`)).json(), { ok: true, status: "PAID", price: 100, test: true });
});
