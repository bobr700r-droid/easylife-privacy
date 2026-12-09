// Testy kampaně Váš web: node --test server/ (spouští server.js nad dočasným dist a DATA_DIR, nic mimo /tmp nemění).
const test = require("node:test"), assert = require("node:assert/strict");
const { spawn, execFileSync } = require("node:child_process");
const fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const K = require("./kampan");

const SECRET = crypto.randomBytes(32).toString("hex");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "kampan-test-"));
const DIST = path.join(TMP, "dist"), DATA = path.join(TMP, "data");
const REPO = path.join(__dirname, "..");
const REAL = path.join(REPO, "dist", "kampan", "fotograf.html");
const today = () => new Date().toISOString().slice(0, 10);
const plus = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const tok = () => crypto.randomBytes(16).toString("hex");

fs.mkdirSync(path.join(DIST, "cz", "s"), { recursive: true });
fs.mkdirSync(path.join(DIST, "kampan"), { recursive: true });
fs.mkdirSync(DATA, { recursive: true });
fs.writeFileSync(path.join(DIST, "routes.json"), JSON.stringify({ hosts: {}, redirects: [] }));
fs.writeFileSync(path.join(DIST, "cz", "404.html"), "<!doctype html><title>404</title>");
fs.writeFileSync(path.join(DIST, "cz", "s", "vw.css"), "body{}");
fs.writeFileSync(path.join(DIST, "kampan", "obory.json"), JSON.stringify({ fotograf: { nazev: "Fotograf" } }));
const MINI = `<!doctype html><html lang="cs"><title>{{firma}}</title><style>:root{{{styl}}}</style><body>
<!--?kampan--><div class="vw-pruh">Takhle by mohl vypadat web firmy <b>{{firma}}</b> <a href="/poptavka/?sluzba=webdesign&amp;kampan={{kampan}}&amp;krabice=start">Chci ho</a></div><!--/?kampan-->
<h1>{{firma}} {{mesto}}</h1><!--?telefon--><a href="tel:{{tel}}">{{telefon}}</a><!--/?telefon--><!--?web--><a href="{{web_url}}">{{web}}</a><!--/?web--></body></html>`;
for (const o of K.OBORY) fs.writeFileSync(path.join(DIST, "kampan", `${o}.html`), fs.existsSync(REAL) && o === "fotograf" ? fs.readFileSync(REAL, "utf8") : MINI);
// prošlý náhled rovnou v úložišti (přes API prošlý uložit nejde)
const PROSLY = tok();
fs.writeFileSync(path.join(DATA, "kampan.json"), JSON.stringify({ [PROSLY]: { token: PROSLY, firma: "Stará firma", obor: "malir", mesto: "Kolín", barva: "#123456",
  telefon: "", web: "", platnost: "2020-01-01", otevreno: 0, prvni: null, posledni: null, chce: false, krabice: null } }));

let srv, BASE;
const PORT = 18000 + Math.floor(Math.random() * 2000);
function start(env = {}) {
  return new Promise((ok, fail) => {
    srv = spawn(process.execPath, [path.join(__dirname, "server.js")], { env: { ...process.env, PORT: String(PORT), DIST_DIR: DIST, DATA_DIR: DATA,
      KAMPAN_SECRET: SECRET, POPTAVKY_FILE: path.join(DATA, "poptavky.jsonl"), HUB_SSO_SECRET: "", HUB_USER_EMAIL: "", ...env }, stdio: ["ignore", "pipe", "pipe"] });
    BASE = `http://127.0.0.1:${PORT}`;
    let err = ""; srv.stderr.on("data", (d) => { err += d; });
    const t0 = Date.now();
    (function ping() {
      fetch(BASE + "/healthz").then(() => ok()).catch(() => (Date.now() - t0 > 5000 ? fail(new Error("server nestartuje: " + err)) : setTimeout(ping, 100)));
    })();
  });
}
const stop = () => new Promise((ok) => { if (!srv || srv.exitCode !== null) return ok(); srv.once("exit", ok); srv.kill("SIGTERM"); });
const sign = (msg, cas = Math.floor(Date.now() / 1000), secret = SECRET) =>
  ({ "x-kampan-cas": String(cas), "x-kampan-podpis": crypto.createHmac("sha256", secret).update(`${cas}\n${msg}`).digest("hex") });
async function post(body, headers) {
  const raw = typeof body === "string" ? body : JSON.stringify(body);
  const r = await fetch(BASE + "/api/kampan/nahledy", { method: "POST", body: raw, headers: { "content-type": "application/json", ...(headers || sign(raw)) } });
  return [r.status, await r.json()];
}
async function stav(tokens) {
  const p = `/api/kampan/stav?tokeny=${tokens.join(",")}`;
  const r = await fetch(BASE + p, { headers: sign(`GET ${p}`) });
  return [r.status, await r.json()];
}
const item = (o = {}) => ({ token: tok(), firma: "Truhlářství <Novák> & syn", obor: "fotograf", mesto: "Kutná Hora", barva: "#E0A100",
  telefon: "+420 777 123 456", web: "novak-truhlar.cz", platnost: plus(90), ...o });

test.before(() => start({ KAMPAN_SECRET: SECRET + "\n" }));  // klíč ze souboru s koncovým řádkem → trim
test.after(async () => { await stop(); fs.rmSync(TMP, { recursive: true, force: true }); });

test("podpis: testovací vektor shodný s Projektníkem", () => {
  const s = "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff";
  assert.equal(K.podpis(s, "1700000000", '{"a":1}'), "555e96833170aed429f5dd2f7fb2f0db6c005dd8c15fc778bf2009660ebab2c2");
});

test("podpis: chybějící, špatný klíč, prošlý a budoucí čas → 401", async () => {
  const body = JSON.stringify({ nahledy: [item()] });
  assert.equal((await post(body, {}))[0], 401);
  assert.deepEqual(await post(body, sign(body, undefined, "jiny-klic")), [401, { error: "podpis" }]);
  assert.deepEqual(await post(body, sign(body, Math.floor(Date.now() / 1000) - 301)), [401, { error: "cas" }]);
  assert.deepEqual(await post(body, sign(body, Math.floor(Date.now() / 1000) + 400)), [401, { error: "cas" }]);
  // podpis jiného těla
  assert.deepEqual(await post(body, sign(body.replace("Kutná", "Malá"))), [401, { error: "podpis" }]);
  // čas těsně v okně projde
  assert.equal((await post(body, sign(body, Math.floor(Date.now() / 1000) - 250)))[0], 200);
});

test("validace: obor, barva, token, platnost, telefon, web, prázdná dávka", async () => {
  const bad = [{ obor: "kovar" }, { barva: "red" }, { barva: "#12345" }, { token: "ABC" }, { token: "A".repeat(32) }, { platnost: "2020-01-01" },
    { platnost: plus(400) }, { platnost: "2026-02-30" }, { telefon: "volejte<script>" }, { web: "javascript:alert(1)" }, { firma: "" }, { firma: "x".repeat(121) }, { mesto: "" }];
  for (const b of bad) {
    const [s, j] = await post({ nahledy: [item(), item(b)] });
    assert.equal(s, 400, JSON.stringify(b));
    assert.equal(j.polozka, 1, JSON.stringify(b));
  }
  assert.equal((await post({ nahledy: [] }))[0], 400);
  assert.equal((await post({ x: 1 }))[0], 400);
  assert.equal((await post("{nejson"))[0], 400);
  // telefon a web jsou nepovinné
  assert.deepEqual(await post({ nahledy: [item({ telefon: undefined, web: "" })] }), [200, { ulozeno: 1 }]);
  assert.deepEqual(await post({ nahledy: [item({ web: "https://www.truhlářství-dub.cz/o-nas" })] }), [200, { ulozeno: 1 }]);
});

test("upsert, náhled /v/, počítání otevření, escapování a hlavičky", async () => {
  const a = item(), b = item({ obor: "malir", firma: "Malíř Pepa", telefon: "", web: "" });
  assert.deepEqual(await post({ nahledy: [a, b] }), [200, { ulozeno: 2 }]);
  let [, j] = await stav([a.token, b.token, tok()]);
  assert.deepEqual(Object.keys(j.stav).sort(), [a.token, b.token].sort());
  assert.deepEqual(j.stav[a.token], { otevreno: 0, prvni: null, posledni: null, chce: false, krabice: null });

  const r = await fetch(`${BASE}/v/${a.token}/`);
  const html = await r.text();
  assert.equal(r.status, 200);
  assert.match(r.headers.get("x-robots-tag"), /noindex/);
  assert.equal(r.headers.get("referrer-policy"), "no-referrer");
  assert.match(r.headers.get("cache-control"), /no-store/);
  assert.ok(!r.headers.get("set-cookie"));
  assert.ok(html.includes("Takhle by mohl vypadat web firmy <b>Truhlářství &lt;Novák&gt; &amp; syn</b>"));
  assert.ok(!html.includes("<Novák>"));
  assert.ok(html.includes(`kampan=${a.token}`) && html.includes("krabice=start"));
  assert.ok(html.includes('href="tel:+420777123456"') && html.includes("https://novak-truhlar.cz"));
  assert.ok(!/\{\{\w+\}\}|<!--[?/]/.test(html), "zůstalo zástupné pole");
  assert.match(html, /:root{--c:#e0a100;--cb:#e0a100;--on:#000000;--ct:#[0-9a-f]{6};--ctd:#[0-9a-f]{6}/);

  const rb = await (await fetch(`${BASE}/v/${b.token}/`)).text();
  assert.ok(!rb.includes("tel:") && rb.includes("Malíř Pepa"));
  await fetch(`${BASE}/v/${a.token}/`);
  await fetch(`${BASE}/v/${a.token}/`, { method: "HEAD" });           // HEAD se nepočítá
  await fetch(`${BASE}/v/${a.token}/`, { headers: { "sec-purpose": "prefetch" } }); // předběžné načtení taky ne
  [, j] = await stav([a.token]);
  assert.equal(j.stav[a.token].otevreno, 2);
  assert.match(j.stav[a.token].prvni, /^\d{4}-\d\d-\d\dT/);
  assert.ok(j.stav[a.token].posledni >= j.stav[a.token].prvni);

  // upsert: nové údaje, statistika zůstává
  assert.deepEqual(await post({ nahledy: [{ ...a, firma: "Nový název" }] }), [200, { ulozeno: 1 }]);
  assert.ok((await (await fetch(`${BASE}/v/${a.token}/`)).text()).includes("Nový název"));
  [, j] = await stav([a.token]);
  assert.equal(j.stav[a.token].otevreno, 3);

  // bez lomítka → přesměrování
  const red = await fetch(`${BASE}/v/${a.token}`, { redirect: "manual" });
  assert.equal(red.status, 301);
  assert.equal(red.headers.get("location"), `/v/${a.token}/`);
});

test("neplatný a prošlý odkaz → stránka Odkaz vypršel", async () => {
  for (const t of [tok(), "nesmysl"]) {
    const r = await fetch(`${BASE}/v/${t}/`);
    assert.equal(r.status, 404);
    assert.match(r.headers.get("x-robots-tag"), /noindex/);
    assert.ok((await r.text()).includes("Odkaz vypršel"));
  }
  const r = await fetch(`${BASE}/v/${PROSLY}/`);
  assert.equal(r.status, 410);
  const h = await r.text();
  assert.ok(h.includes("Odkaz vypršel") && h.includes('href="/pro/malir/"'));
});

test("stav: chce po poptávce s tokenem, krabice", async () => {
  const a = item();
  await post({ nahledy: [a] });
  const r = await fetch(`${BASE}/api/poptavka`, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ typ: ["Web"], jmeno: "Jan Test", email: "jan@example.com", zprava: "Chci web podle náhledu.", ts: Date.now() - 5000,
      kampan: a.token, krabice: "poptavky", obor: "fotograf" }) });
  assert.deepEqual(await r.json(), { ok: true });
  const [, j] = await stav([a.token]);
  assert.equal(j.stav[a.token].chce, true);
  assert.equal(j.stav[a.token].krabice, "poptavky");
  const row = fs.readFileSync(path.join(DATA, "poptavky.jsonl"), "utf8").trim().split("\n").map(JSON.parse).pop();
  assert.equal(row.kampan, a.token);
  assert.equal(row.krabice, "poptavky");
  assert.equal(row.kampanFirma, a.firma);
});

test("stav: validace dotazu a podpis přesně podle cesty", async () => {
  const p = "/api/kampan/stav?tokeny=xyz";
  assert.equal((await fetch(BASE + p, { headers: sign(`GET ${p}`) })).status, 400);
  const q = `/api/kampan/stav?tokeny=${tok()}`;
  assert.equal((await fetch(BASE + q, { headers: sign(`GET ${q}x`) })).status, 401);
  assert.equal((await fetch(BASE + q, { headers: sign(`GET ${q}`) })).status, 200);
});

test("DELETE smaže náhled, pak 404; data přežijí restart (atomický zápis)", async () => {
  const a = item(), b = item();
  await post({ nahledy: [a, b] });
  const p = `/api/kampan/nahledy/${a.token}`;
  assert.equal((await fetch(BASE + p, { method: "DELETE", headers: sign(`GET ${p}`) })).status, 401);
  let r = await fetch(BASE + p, { method: "DELETE", headers: sign(`DELETE ${p}`) });
  assert.deepEqual([r.status, await r.json()], [200, { smazano: true }]);
  r = await fetch(BASE + p, { method: "DELETE", headers: sign(`DELETE ${p}`) });
  assert.deepEqual(await r.json(), { smazano: false });
  assert.equal((await fetch(`${BASE}/v/${a.token}/`)).status, 404);
  await stop(); await start();
  const [, j] = await stav([a.token, b.token]);
  assert.deepEqual(Object.keys(j.stav), [b.token]);
  assert.ok(!fs.readdirSync(DATA).some((f) => f.endsWith(".tmp")));
});

test("bez KAMPAN_SECRET je API vypnuté (503)", async () => {
  await stop(); await start({ KAMPAN_SECRET: "" });
  const body = JSON.stringify({ nahledy: [item()] });
  assert.equal((await post(body))[0], 503);
  await stop(); await start();
});

test("obory a vyplnění šablony se shodují s buildem (kampan.py)", { skip: !fs.existsSync(REAL) && "dist není sestavený (python3 build.py)" }, () => {
  const py = (code, ...args) => execFileSync("python3", ["-c", code, ...args], { cwd: REPO, encoding: "utf8" });
  assert.deepEqual(JSON.parse(py("import json, kampan_obory as k; print(json.dumps(list(k.OBORY)))")), K.OBORY);
  assert.deepEqual(JSON.parse(py("import json, kampan_obory as k; print(json.dumps([x[0] for x in k.KRABICE]))")), K.KRABICE);
  const tpl = fs.readFileSync(REAL, "utf8");
  const d = { firma: "Ateliér „Ó“ & <Syn> 'x'", mesto: "Ústí nad Labem", telefon: "+420 (777) 12-34", web: "http://www.příklad.cz/", kampan: tok() };
  for (const barva of ["#e0a100", "#ffffff", "#000000", "#13a3a3", "#8a5cf6", "#7F7F7F", "#c2457a"]) {
    const x = { ...d, barva };
    const want = py("import json,sys,kampan; print(kampan.fill(open(sys.argv[1]).read(), json.loads(sys.argv[2])), end='')", REAL, JSON.stringify(x));
    assert.equal(K.renderVzor(tpl, x), want, barva);
    assert.deepEqual(K.colors(barva), JSON.parse(py("import json,sys,kampan; print(json.dumps(kampan.colors(sys.argv[1])))", barva)));
  }
  // bez telefonu, webu a tokenu (statická ukázka)
  const y = { firma: "Fotoateliér Pastel", mesto: "Olomouc", barva: "#8a5cf6" };
  assert.equal(K.renderVzor(tpl, y), py("import json,sys,kampan; print(kampan.fill(open(sys.argv[1]).read(), json.loads(sys.argv[2])), end='')", REAL, JSON.stringify(y)));
});
