// node --test server/licence.test.js – klíče EFL1, objednávka a vydání klíče s napodobenou bránou Comgate.
const test = require("node:test"), assert = require("node:assert"), crypto = require("crypto"), http = require("http");
const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
process.env.LICENCE_PRIVATE_KEY = privateKey.export({ type: "pkcs8", format: "der" }).toString("base64");
const PUB = publicKey.export({ type: "spki", format: "der" }).subarray(12).toString("base64");
const L = require("./licence");

test("klíč projde ověřením a nese produkt, verzi a e-mail", () => {
  const k = L.makeKey({ a: { smesovac: 1 }, email: "a@b.cz", order: "EFL1", date: "2026-12-14" });
  assert.match(k, /^EFL1-[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{86}$/);
  assert.deepStrictEqual(L.verifyKey(k, PUB), { a: { smesovac: 1 }, e: "a@b.cz", d: "2026-12-14", o: "EFL1" });
  assert.ok(L.verifyKey(`  ${k.slice(0, 40)}\n${k.slice(40)} `, PUB), "mezery a zalomení z e-mailu nevadí");
});

test("podvržený nebo cizí klíč neprojde", () => {
  const k = L.makeKey({ a: { smesovac: 1 }, email: "a@b.cz", order: "X" });
  const [head, sig] = k.split(".");
  const fake = "EFL1-" + Buffer.from(JSON.stringify({ a: { strizna: 1 }, e: "a@b.cz", d: "2026-12-14", o: "X" })).toString("base64url");
  assert.strictEqual(L.verifyKey(`${fake}.${sig}`, PUB), null);
  const other = crypto.generateKeyPairSync("ed25519").publicKey.export({ type: "spki", format: "der" }).subarray(12).toString("base64");
  assert.strictEqual(L.verifyKey(k, other), null);
  assert.strictEqual(L.verifyKey(head, PUB), null);
});

test("ceník: 17 produktů (Ciferníkář zdarma), balíček 1 990 Kč pokrývá všechny", () => {
  const prices = Object.fromEntries(L.CATALOG.products.map((p) => [p.id, p.price]));
  assert.strictEqual(L.CATALOG.products.length, 17);
  assert.strictEqual(prices.cifernikar, undefined, "Ciferníkář je od 20. 12. zdarma");
  for (const id of ["apppad", "smesovac", "spoust", "okenar", "pruzkumnik", "kalendarhub", "navodnik", "naskino", "hudebnicek"]) assert.strictEqual(prices[id], 149, id);
  for (const id of ["casomira", "komander", "navidesk", "dosah", "herna"]) assert.strictEqual(prices[id], 299, id);
  for (const id of ["fotovyber", "strizna", "prostor"]) assert.strictEqual(prices[id], 990, id);
  const v = L.offer("vse");
  assert.strictEqual(v.price, 1990);
  assert.strictEqual(Object.keys(v.a).length, 17);
  assert.ok(!Object.keys(v.a).some((id) => id.startsWith("cifernik-")), "ciferníky nejsou v balíčku");
});

test("ciferník z galerie: samostatný produkt 79 Kč, e-mail s odkazem do Ciferníkáře", () => {
  assert.strictEqual(L.CATALOG.ciferniky.length, 22);
  const o = L.offer("cifernik-tachymetr");
  assert.deepStrictEqual([o.price, o.a], [79, { "cifernik-tachymetr": 1 }]);
  const key = L.makeKey({ a: o.a, email: "a@b.cz", order: "EFL1" });
  const text = L.mailText({ key, product: o.id, productName: o.name, price: 7900, refId: "EFL1", token: "t", paidAt: new Date().toISOString() }, "https://easyforlife.cz");
  assert.ok(text.includes(L.appLink(key)) && text.includes("nejvýš do 2 hodinek"));
  assert.ok(!text.includes("3 zařízení"));
  assert.strictEqual(decodeURIComponent(new URL(L.appLink(key)).searchParams.get("klic")), key);
});

test("objednávka → brána → zaplaceno → klíč a e-mail (napodobený Comgate a Mailer)", async () => {
  const platby = {}, sent = [];
  let gwStatus = "PENDING";
  const mailer = http.createServer((req, res) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { sent.push({ h: req.headers, b: JSON.parse(b) }); res.end("{\"ok\":true}"); }); });
  await new Promise((r) => mailer.listen(0, r));
  Object.assign(process.env, { MAILER_URL: `http://127.0.0.1:${mailer.address().port}`, MAILER_ISS: "easyforlife-ucet", MAILER_APP_SECRET: "x".repeat(40) });
  const cg = async (op, p) => op === "create" ? (assert.strictEqual(p.price, "14900"), assert.strictEqual(p.test, "true"), { code: "0", transId: "T-1", redirect: "https://pay/x" })
    : { code: "0", status: gwStatus, refId: Object.keys(platby)[0], price: "14900", curr: "CZK" };
  const json = (res, code, o) => { res.code = code; res.body = o; };
  const sync = async () => { const s = await cg("status"); const rec = platby[s.refId]; if (s.status === "PAID" && rec.status !== "PAID") { rec.status = "PAID"; rec.paidAt = new Date().toISOString(); await L.onPaid(rec); } return rec; };
  L.init({ cg, platby, save: () => {}, json, CG_ON: () => true, CG_TEST: () => true, PUBLIC_URL: "https://easyforlife.cz", sync });
  const req = new (require("events"))(); req.headers = {}; req.socket = { remoteAddress: "1.2.3.4" };
  const res = {};
  L.create(req, res);
  req.emit("data", JSON.stringify({ product: "smesovac", email: "kupec@example.cz", agree: true, consent: true, website: "", ts: Date.now() - 5000 }));
  req.emit("end");
  await new Promise((r) => setTimeout(r, 50));
  assert.deepStrictEqual(res.body, { ok: true, redirect: "https://pay/x" });
  const rec = Object.values(platby)[0];
  const ask = async () => { const r = {}; await L.stav({}, r, new URL(`http://x/api/licence/stav?refId=${rec.refId}&t=${rec.token}`)); return r; };
  assert.strictEqual((await ask()).body.key, null, "bez zaplacení žádný klíč");
  const bad = {}; await L.stav({}, bad, new URL(`http://x/api/licence/stav?refId=${rec.refId}&t=spatne`)); assert.strictEqual(bad.code, 404);
  gwStatus = "PAID"; await new Promise((r) => setTimeout(r, 0));
  require("./licence"); // stejný modul
  const paid = await (async () => { const r = {}; rec.status = "PENDING"; await sync(); await L.stav({}, r, new URL(`http://x/api/licence/stav?refId=${rec.refId}&t=${rec.token}`)); return r; })();
  assert.strictEqual(paid.body.status, "PAID");
  assert.deepStrictEqual(L.verifyKey(paid.body.key, PUB).a, { smesovac: 1 });
  assert.strictEqual(sent.length, 1, "e-mail jen jednou");
  assert.strictEqual(sent[0].b.to, "kupec@example.cz");
  assert.ok(sent[0].b.text.includes(paid.body.key) && sent[0].b.text.includes("§ 1837"));
  assert.strictEqual(sent[0].h["idempotency-key"], `licence-${rec.refId}`);
  mailer.close();
});
