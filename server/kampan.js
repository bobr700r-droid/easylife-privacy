// Kampaň „Váš web“ (9. 12. 2026): osobní náhled /v/<token>/ a API pro Projektník (POST/DELETE /api/kampan/nahledy, GET /api/kampan/stav).
// Podpis: X-Kampan-Cas: <unix s> (±300 s) a X-Kampan-Podpis: hex HMAC-SHA256(KAMPAN_SECRET, "<cas>\n" + zpráva), kde zpráva je
//   u POST surové tělo požadavku, u GET a DELETE řetězec "<METODA> <cesta a dotaz přesně jak v požadavku>" (např. "GET /api/kampan/stav?tokeny=a,b").
// Úložiště: DATA_DIR/kampan.json (atomický zápis), max 10 000 náhledů. Otevření se počítají bez IP a cookies (počet, první a poslední čas).
// Šablony oborů generuje build (kampan.py) do dist/kampan/<obor>.html; stejné vyplnění jako fill() v kampan.py.
const fs = require("fs"), path = require("path"), crypto = require("crypto");

const OBORY = ["fotograf", "pokryvac", "zednik", "instalater", "elektrikar", "automechanik", "truhlar", "malir", "kadernictvi", "uklid", "zahradnik"];
const KRABICE = ["start", "poptavky", "eshop"];
const MAX = 10000, MAX_DAVKA = 1000, OKNO = 300;
const TOKEN = /^[0-9a-f]{32}$/;

// ---------- barvy (stejně jako kampan.py) ----------
const BG_LIGHT = "#f1efe9", BG_DARK = "#1f232a";
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// Python round() zaokrouhluje na sudou, JS nahoru – pro .5 sjednotit (banker's rounding), ať jsou barvy shodné s buildem
const pyRound = (v) => { const f = Math.floor(v), d = v - f; return d > 0.5 || (d === 0.5 && f % 2 === 1) ? f + 1 : f; };
const hexPy = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, pyRound(v))).toString(16).padStart(2, "0")).join("");
function toward(h, target, bg, need = 4.6) {
  const a = rgb(h), t = rgb(target);
  for (let k = 0; k <= 20; k++) { const c = hexPy(a.map((v, i) => v + (t[i] - v) * k / 20)); if (contrast(c, bg) >= need) return c; }
  return target;
}
function colors(barva) {
  barva = barva.toLowerCase();
  const [cb, on] = contrast(barva, "#ffffff") >= 4.5 ? [barva, "#ffffff"] : contrast(barva, "#000000") >= 7 ? [barva, "#000000"] : [toward(barva, "#000000", "#ffffff"), "#ffffff"];
  return { c: barva, cb, on,
    ct: toward(barva, "#000000", BG_LIGHT), ctd: toward(barva, "#ffffff", BG_DARK) };
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
function zkratka(firma) {
  const w = firma.split(/[\s&.,\-–]+/).filter((x) => x && /[\p{L}\p{N}]/u.test(x[0]));
  return w.slice(0, 2).map((x) => [...x][0]).join("").toUpperCase() || "W";
}
// Python quote(): bezpečné jen písmena, číslice a _.-~/
const quote = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%2F/g, "/");

function renderVzor(tpl, d) {
  const c = colors(d.barva);
  const tel = String(d.telefon || "").replace(/[^\d+]/g, "");
  const web = String(d.web || "").trim();
  const webUrl = /^https?:\/\//.test(web) ? web : web ? `https://${web}` : "";
  const vals = { firma: d.firma, mesto: d.mesto, zkratka: zkratka(d.firma), telefon: d.telefon || "", tel,
    web: web.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, ""), web_url: webUrl, mesto_url: quote(d.mesto), kampan: d.kampan || "" };
  const on = { telefon: !!tel, web: !!web, kampan: !!vals.kampan };
  for (const [k, yes] of Object.entries(on)) tpl = tpl.replace(new RegExp(`<!--\\?${k}-->([\\s\\S]*?)<!--/\\?${k}-->`, "g"), (_, x) => (yes ? x : ""));
  tpl = tpl.split("{{styl}}").join(`--c:${c.c};--cb:${c.cb};--on:${c.on};--ct:${c.ct};--ctd:${c.ctd}`);
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => esc(vals[k] ?? ""));
}

// hex HMAC-SHA256(klíč jako text, "<cas>\n" + zpráva)
const podpis = (secret, cas, msg) => crypto.createHmac("sha256", String(secret).trim()).update(`${cas}\n`).update(msg).digest("hex");

// ---------- validace dávky ----------
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const CTRL = /[\u0000-\u001f\u007f]/;
function text(v, max, req) {
  if (v == null || v === "") return req ? null : "";
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/\s+/g, " ");
  if ((req && !s) || s.length > max || CTRL.test(s)) return null;
  return s;
}
function validate(n) {
  if (!n || typeof n !== "object") return ["položka není objekt"];
  const e = [], o = {};
  if (typeof n.token !== "string" || !TOKEN.test(n.token)) e.push("token: 32 hex znaků malými písmeny"); else o.token = n.token;
  if ((o.firma = text(n.firma, 120, true)) === null) e.push("firma: 1–120 znaků");
  if (!OBORY.includes(n.obor)) e.push(`obor: jeden z ${OBORY.join(", ")}`); else o.obor = n.obor;
  if ((o.mesto = text(n.mesto, 80, true)) === null) e.push("mesto: 1–80 znaků");
  if (typeof n.barva !== "string" || !/^#[0-9a-fA-F]{6}$/.test(n.barva)) e.push("barva: #rrggbb"); else o.barva = n.barva.toLowerCase();
  o.telefon = text(n.telefon, 30, false);
  if (o.telefon === null || (o.telefon && !(/^\+?[\d ()\-]{6,30}$/.test(o.telefon) && o.telefon.replace(/\D/g, "").length >= 6))) e.push("telefon: číslo, max 30 znaků");
  o.web = text(n.web, 200, false);
  if (o.web === null || (o.web && !/^(https?:\/\/)?[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?(\.[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?)*\.[\p{L}]{2,}(?::\d+)?(\/[^\s<>"']*)?$/iu.test(o.web))) e.push("web: adresa webu");
  const t = today();
  if (typeof n.platnost !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(n.platnost) || isNaN(Date.parse(n.platnost + "T00:00:00Z"))
      || new Date(n.platnost + "T00:00:00Z").toISOString().slice(0, 10) !== n.platnost) e.push("platnost: YYYY-MM-DD");
  else if (n.platnost < t || n.platnost > addDays(t, 366)) e.push("platnost: dnes až za rok");
  else o.platnost = n.platnost;
  return e.length ? e : o;
}

module.exports = function kampan({ DIST, cspFor, isHttps, dataDir = process.env.DATA_DIR || (fs.existsSync("/data") ? "/data" : "") }) {
  const FILE = dataDir ? path.join(dataDir, "kampan.json") : "";
  let db = (() => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return {}; } })();
  let timer = null;
  function saveNow() {
    clearTimeout(timer); timer = null;
    if (!FILE) return;
    try { const tmp = `${FILE}.${process.pid}.tmp`; fs.writeFileSync(tmp, JSON.stringify(db)); fs.renameSync(tmp, FILE); }
    catch (e) { console.error("kampan uložení", e.message); }
  }
  const saveSoon = () => { if (!timer) timer = setTimeout(saveNow, 1000); };
  process.once("SIGTERM", () => { if (timer) saveNow(); process.exit(0); });

  const secret = () => String(process.env.KAMPAN_SECRET || "").trim(); // klíč = hex text tak, jak je (bez převodu na bajty), shodně s Projektníkem
  const json = (res, code, o) => { res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" }); res.end(JSON.stringify(o)); };
  function verify(req, msg) {
    const s = secret();
    if (!s) return [503, "KAMPAN_SECRET není nastavený"];
    const cas = String(req.headers["x-kampan-cas"] || ""), sig = String(req.headers["x-kampan-podpis"] || "").toLowerCase();
    if (!/^\d{9,11}$/.test(cas) || Math.abs(Date.now() / 1000 - Number(cas)) > OKNO) return [401, "cas"];
    const ok = Buffer.from(podpis(s, cas, msg), "hex");
    const got = /^[0-9a-f]{64}$/.test(sig) ? Buffer.from(sig, "hex") : Buffer.alloc(0);
    if (got.length !== ok.length || !crypto.timingSafeEqual(got, ok)) return [401, "podpis"];
    return null;
  }

  function nahledy(req, res) {
    const parts = []; let size = 0, big = false;
    req.on("data", (c) => { size += c.length; if (size > 2e6) { big = true; req.destroy(); } else parts.push(c); });
    req.on("end", () => {
      if (big) return json(res, 413, { error: "tělo je větší než 2 MB" });
      const raw = Buffer.concat(parts);
      const bad = verify(req, raw);
      if (bad) return json(res, bad[0], { error: bad[1] });
      let d; try { d = JSON.parse(raw.toString("utf8")); } catch { return json(res, 400, { error: "neplatný JSON" }); }
      const list = d && d.nahledy;
      if (!Array.isArray(list) || !list.length || list.length > MAX_DAVKA) return json(res, 400, { error: `nahledy: pole s 1–${MAX_DAVKA} položkami` });
      const ok = [];
      for (let i = 0; i < list.length; i++) {
        const v = validate(list[i]);
        if (Array.isArray(v)) return json(res, 400, { error: v.join("; "), polozka: i });
        ok.push(v);
      }
      // místo: nejdřív pryč náhledy prošlé před víc než 30 dny
      const novych = new Set(ok.map((x) => x.token).filter((t) => !db[t])).size;
      if (Object.keys(db).length + novych > MAX) {
        const hranice = addDays(today(), -30);
        for (const [t, r] of Object.entries(db)) if (r.platnost < hranice) delete db[t];
        if (Object.keys(db).length + novych > MAX) return json(res, 507, { error: `plno: max ${MAX} náhledů` });
      }
      const now = new Date().toISOString();
      for (const x of ok) {
        const r = db[x.token];
        db[x.token] = r ? { ...r, ...x, zmeneno: now } : { ...x, vytvoreno: now, otevreno: 0, prvni: null, posledni: null, chce: false, krabice: null };
      }
      saveNow();
      console.log("kampan nahledy", ok.length);
      json(res, 200, { ulozeno: ok.length });
    });
  }
  function stav(req, res, url) {
    const bad = verify(req, `GET ${req.url}`);
    if (bad) return json(res, bad[0], { error: bad[1] });
    const t = String(url.searchParams.get("tokeny") || "").split(",").map((x) => x.trim()).filter(Boolean);
    if (!t.length || t.length > 500 || !t.every((x) => TOKEN.test(x))) return json(res, 400, { error: "tokeny: 1–500 tokenů oddělených čárkou" });
    const out = {};
    for (const k of t) { const r = db[k]; if (r) out[k] = { otevreno: r.otevreno, prvni: r.prvni, posledni: r.posledni, chce: !!r.chce, krabice: r.krabice || null }; }
    json(res, 200, { stav: out });
  }
  function smazat(req, res, token) {
    const bad = verify(req, `DELETE ${req.url}`);
    if (bad) return json(res, bad[0], { error: bad[1] });
    if (!TOKEN.test(token)) return json(res, 400, { error: "token" });
    const was = !!db[token];
    delete db[token];
    if (was) saveNow();
    json(res, 200, { smazano: was });
  }

  // ---------- osobní náhled ----------
  const tplCache = new Map();
  function tpl(obor) {
    const f = path.join(DIST, "kampan", `${obor}.html`);
    const m = fs.statSync(f).mtimeMs, c = tplCache.get(obor);
    if (c && c.m === m) return c.t;
    const t = fs.readFileSync(f, "utf8"); tplCache.set(obor, { m, t }); return t;
  }
  const NAZVY = (() => { try { return JSON.parse(fs.readFileSync(path.join(DIST, "kampan", "obory.json"), "utf8")); } catch { return {}; } })();
  function html(req, res, code, body) {
    const etag = crypto.createHash("sha1").update(body).digest("base64url").slice(0, 20);
    res.writeHead(code, { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow",
      "referrer-policy": "no-referrer", "x-content-type-options": "nosniff", "x-frame-options": "DENY", "content-security-policy": cspFor(body, "kampan-" + etag),
      ...(isHttps(req) ? { "strict-transport-security": "max-age=15552000; includeSubDomains" } : {}) });
    res.end(req.method === "HEAD" ? undefined : body);
  }
  function gone(req, res, code, obor) {
    const css = (() => { try { return `/s/vw.css?v=${crypto.createHash("sha1").update(fs.readFileSync(path.join(DIST, "cz", "s", "vw.css"))).digest("hex").slice(0, 8)}`; } catch { return "/s/vw.css"; } })();
    const pro = obor && OBORY.includes(obor) ? `<a class="vw-btn" href="/pro/${obor}/">Ukázka webu: ${esc(NAZVY[obor]?.nazev || obor)}</a>` : `<a class="vw-btn" href="/pro/">Weby pro obory</a>`;
    html(req, res, code, `<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Odkaz vypršel | EasyForLife</title><meta name="robots" content="noindex, nofollow"><meta name="color-scheme" content="light dark">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${css}"></head>
<body class="vw"><main class="vw-gone"><div><p class="vw-k" style="--a:#bd3f17">EasyForLife</p><h1>Odkaz vypršel</h1>
<p>Osobní náhled webu už není k dispozici. Platí jen omezenou dobu. Podívejte se na vzorový web vašeho oboru, nebo nám napište a připravíme nový.</p>
<p class="vw-act">${pro}<a class="vw-btn vw-btn-g" href="/poptavka/?sluzba=webdesign">Napsat poptávku</a></p><p><a href="/">Úvod EasyForLife</a></p></div></main></body></html>`);
  }
  function view(req, res, url) {
    const m = /^\/v\/([^/]*)(\/?)$/.exec(url.pathname);
    if (!m) return gone(req, res, 404);
    if (!m[2]) { res.writeHead(301, { location: `/v/${m[1]}/`, "x-robots-tag": "noindex, nofollow", "cache-control": "no-store" }); return res.end(); }
    const token = m[1], r = TOKEN.test(token) ? db[token] : null;
    if (!r) return gone(req, res, 404);
    if (r.platnost < today()) return gone(req, res, 410, r.obor);
    let body;
    try { body = renderVzor(tpl(r.obor), { ...r, kampan: token }); } catch (e) { console.error("kampan šablona", r.obor, e.message); return gone(req, res, 404, r.obor); }
    const pre = /prefetch|prerender/i.test(String(req.headers["sec-purpose"] || req.headers.purpose || ""));
    if (req.method === "GET" && !pre) {
      const now = new Date().toISOString();
      r.otevreno = (r.otevreno || 0) + 1; r.prvni ||= now; r.posledni = now;
      saveSoon();
    }
    html(req, res, 200, body);
  }
  // poptávka s tokenem → „chce“ (vrací záznam pro oznámení přes Mainhub)
  function chce(token, krabice) {
    const r = TOKEN.test(String(token || "")) ? db[token] : null;
    if (!r) return null;
    r.chce = true; r.krabice = KRABICE.includes(krabice) ? krabice : r.krabice || null; r.chceCas = new Date().toISOString();
    saveNow();
    return r;
  }

  function handle(req, res, url) {
    const p = url.pathname;
    if (p === "/api/kampan/nahledy" && req.method === "POST") { nahledy(req, res); return true; }
    if (p === "/api/kampan/stav" && req.method === "GET") { stav(req, res, url); return true; }
    const d = /^\/api\/kampan\/nahledy\/([^/]+)$/.exec(p);
    if (d && req.method === "DELETE") { smazat(req, res, d[1]); return true; }
    if (p.startsWith("/api/kampan/")) { json(res, 404, { error: "neznámá cesta" }); return true; }
    if (p === "/v" || p.startsWith("/v/")) {
      if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, { allow: "GET, HEAD" }); res.end(); return true; }
      view(req, res, url); return true;
    }
    return false;
  }
  return { handle, chce, flush: saveNow };
};
module.exports.OBORY = OBORY;
module.exports.KRABICE = KRABICE;
module.exports.renderVzor = renderVzor;
module.exports.colors = colors;
module.exports.TOKEN = TOKEN;
module.exports.podpis = podpis;
