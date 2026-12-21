// Statický web EasyForLife: easyforlife.cz (čeština) a easyforlife.eu (angličtina + další jazyky).
// Kořen webu podle hostu z dist/routes.json, www → bez www, přesměrování starých adres, gzip, 404 podle webu.
const http = require("http"), https = require("https"), fs = require("fs"), path = require("path"), zlib = require("zlib"), crypto = require("crypto");
const VERSION = (() => { try { return JSON.parse(fs.readFileSync(path.join(process.env.DIST_DIR || path.join(__dirname, "dist"), "version.json"), "utf8")).version; } catch { return process.env.WEB_VERSION || "dev"; } })();
const DIST = process.env.DIST_DIR || path.join(__dirname, "dist");
const routes = JSON.parse(fs.readFileSync(path.join(DIST, "routes.json"), "utf8"));
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".ico": "image/x-icon",
  ".avif": "image/avif", ".jpeg": "image/jpeg", ".gif": "image/gif", ".woff2": "font/woff2", ".woff": "font/woff",
  ".mp4": "video/mp4", ".webm": "video/webm", ".pdf": "application/pdf", ".webmanifest": "application/manifest+json",
  ".dmg": "application/x-apple-diskimage", ".zip": "application/zip" };
const COMPRESS = new Set([".html", ".css", ".js", ".json", ".xml", ".txt", ".svg"]);

// Soubory s vlastní politikou: živý katalog appek (CORS, hodina cache).
// travel-facts.json: ověřená cestovní fakta pro appky (CORS, hodina cache, ETag → 304).
const SPECIAL = { "catalog.json": { "access-control-allow-origin": "*", "cache-control": "public, max-age=3600" },
  "travel-facts.json": { "access-control-allow-origin": "*", "cache-control": "public, max-age=3600, stale-while-revalidate=86400" } };

// Bezpečnostní hlavičky (revize 12. 11. 2026): CSP bez 'unsafe-inline' pro skripty – vložené skripty stránky (generuje
// web.py/build.py) se povolí otiskem SHA-256 spočítaným tady ze souboru, takže nic jiného (podvržený skript) neproběhne.
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/gi;
const cspCache = new Map(); // etag → CSP
function cspFor(html, etag) {
  if (cspCache.has(etag)) return cspCache.get(etag);
  const hashes = new Set();
  for (const m of html.toString("utf8").matchAll(INLINE_SCRIPT)) hashes.add(`'sha256-${crypto.createHash("sha256").update(m[1], "utf8").digest("base64")}'`);
  const csp = ["default-src 'self'", `script-src 'self' ${[...hashes].join(" ")}`.trim(), "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com", "img-src 'self' data: https:", "connect-src 'self' https:", "media-src 'self' https:",
    "object-src 'none'", "base-uri 'self'", "form-action 'self' https:", "frame-ancestors 'none'"].join("; ");
  if (cspCache.size > 2000) cspCache.clear();
  cspCache.set(etag, csp);
  return csp;
}
const isHttps = (req) => /https/.test(String(req.headers["x-forwarded-proto"] || req.headers["cf-visitor"] || ""));
// Kampaň Váš web: /v/<token>/ a /api/kampan/* (server/kampan.js), data v DATA_DIR/kampan.json
const kampan = require("./kampan")({ DIST, cspFor, isHttps });

function send(req, res, file, status = 200) {
  const ext = path.extname(file);
  let body = fs.readFileSync(file);
  const etag = 'W/"' + crypto.createHash("sha1").update(body).digest("base64url").slice(0, 20) + '"';
  const headers = { "content-type": TYPES[ext] || "application/octet-stream",
    // atlasy snímků ukázek (img/atlas/…?v=N) se pod danou verzí nemění → rok + immutable; ostatní den
    "cache-control": ext === ".html" || ext === ".xml" ? "public, max-age=300"
      : /\/img\/atlas\/[^?]+\?v=[\w.-]+$/.test(req.url || "") && status === 200 ? "public, max-age=31536000, immutable" : "public, max-age=86400",
    "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin", vary: "accept-encoding", etag,
    ...(ext === ".html" ? (/\/vas-web\//.test(file) ? { "content-security-policy": cspFor(body, etag).replace("frame-ancestors 'none'", "frame-ancestors 'self'"), "x-frame-options": "SAMEORIGIN", "x-robots-tag": "noindex" }
      : { "content-security-policy": cspFor(body, etag), "x-frame-options": "DENY" }) : {}),
    ...(isHttps(req) ? { "strict-transport-security": "max-age=15552000; includeSubDomains" } : {}),
    ...(SPECIAL[path.basename(file)] || {}) };
  if (status === 200 && req.headers["if-none-match"] === etag) { res.writeHead(304, headers); return res.end(); }
  // video (smyčky náhledů na /ukazky/): Safari na iPhonu přehraje mp4 jen s odpovědí 206 na Range
  if (status === 200 && (ext === ".mp4" || ext === ".webm")) {
    headers["accept-ranges"] = "bytes";
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || "").trim());
    if (m && (m[1] || m[2])) {
      const size = body.length;
      let a = m[1] ? +m[1] : Math.max(0, size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
      if (a >= size || a > b) { res.writeHead(416, { ...headers, "content-range": `bytes */${size}` }); return res.end(); }
      res.writeHead(206, { ...headers, "content-range": `bytes ${a}-${b}/${size}`, "content-length": b - a + 1 });
      return res.end(req.method === "HEAD" ? undefined : body.subarray(a, b + 1));
    }
    headers["content-length"] = body.length;
  }
  if (COMPRESS.has(ext) && /\bgzip\b/.test(req.headers["accept-encoding"] || "")) { body = zlib.gzipSync(body); headers["content-encoding"] = "gzip"; }
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}
// Malé servery za cestou (bez nové domény): easyforlife.cz/darecky/… → Dárečky (oslavy) – kontejner nas-darecky na NASu;
// easyforlife.cz/3d/… → Prostor (3D prohlídky z půdorysu, nahrávání GLB ≤ 60 MB, AI detekce) – kontejner nas-prostor.
// Prefix sedí jen na „/3d“ a „/3d/…“ (ne /3d-pudorysy/), cesta jde dál beze změny.
const UPSTREAMS = { "/darecky": process.env.DARECKY_URL || "http://nas-darecky:8080", "/3d": process.env.PROSTOR_URL || "http://nas-prostor:8080" };
const UPSTREAM_TIMEOUT = { "/3d": 120000 }; // nečinnost spojení (ms); velké GLB z mobilu, AI detekce posílá mezery každých 10 s
const HOP = new Set(["connection", "keep-alive", "transfer-encoding", "upgrade", "proxy-connection", "te", "trailer", "host"]);
function proxy(req, res, upstream, timeout = 30000) {
  const target = new URL(req.url, upstream);
  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) if (!HOP.has(k) && !k.startsWith("fly-") && !k.startsWith("x-efl-")) headers[k] = v;
  headers["x-forwarded-host"] = req.headers.host || "";
  // IP návštěvníka pro limity Dárečků: cf-connecting-ip od Cloudflare tunelu (klient ji nepodvrhne), jinak socket
  headers["x-efl-client-ip"] = req.headers["cf-connecting-ip"] || req.socket.remoteAddress || "";
  if (process.env.PROXY_SECRET) headers["x-efl-proxy"] = process.env.PROXY_SECRET;
  const up = (target.protocol === "http:" ? http : https).request(target, { method: req.method, headers, timeout }, (r) => {
    const out = {};
    for (const [k, v] of Object.entries(r.headers)) if (!HOP.has(k)) out[k] = v;
    res.writeHead(r.statusCode, out);
    r.pipe(res);
  });
  up.on("timeout", () => up.destroy(new Error("timeout")));
  up.on("error", () => { if (!res.headersSent) { res.writeHead(502, { "content-type": "text/plain" }); } res.end("Bad gateway"); });
  req.pipe(up);
}
// Palec nahoru/dolů ze stránek podpory: anonymně (stránka, jazyk, hlas), bez IP a cookies – řádek do /data/feedback.jsonl
// (svazek na NASu, v nočních zálohách) a do logu (docker logs nas-web | grep feedback).
const VOTES = {};
const FEEDBACK_FILE = process.env.FEEDBACK_FILE || (fs.existsSync("/data") ? "/data/feedback.jsonl" : "");
function feedback(req, res) {
  let b = "";
  req.on("data", (c) => { b += c; if (b.length > 512) req.destroy(); });
  req.on("end", () => {
    try {
      const { p, l, v } = JSON.parse(b);
      if (/^[a-z0-9-]{1,40}$/.test(p) && /^[a-z]{2}$/.test(l) && (v === 1 || v === -1)) {
        const k = `${p}/${l}`, c = (VOTES[k] ||= { up: 0, down: 0 });
        c[v > 0 ? "up" : "down"]++;
        console.log("feedback", JSON.stringify({ page: p, lang: l, vote: v, total: c }));
        if (FEEDBACK_FILE) fs.appendFile(FEEDBACK_FILE, JSON.stringify({ at: new Date().toISOString(), page: p, lang: l, vote: v }) + "\n", () => {});
      }
    } catch {}
    res.writeHead(204); res.end();
  });
}
// Poptávka ze /poptavka/: honeypot + časová kontrola + limit na IP; řádek do /data/poptavky.jsonl a do logu (docker logs nas-web | grep poptavka).
const POPTAVKY_FILE = process.env.POPTAVKY_FILE || (fs.existsSync("/data") ? "/data/poptavky.jsonl" : "");
const HITS = new Map();
function poptavka(req, res) {
  const out = (code, o) => { res.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" }); res.end(JSON.stringify(o)); };
  const ip = String(req.headers["cf-connecting-ip"] || req.socket.remoteAddress || "");
  const now = Date.now(), h = (HITS.get(ip) || []).filter((t) => now - t < 3600e3);
  if (h.length >= 5) return out(429, { ok: false, error: "Příliš mnoho odeslání, zkuste to prosím později nebo napište e-mailem." });
  let b = "";
  req.on("data", (c) => { b += c; if (b.length > 20000) req.destroy(); });
  req.on("end", () => {
    let d;
    try { d = JSON.parse(b); } catch { return out(400, { ok: false }); }
    const str = (v, n) => String(v ?? "").trim().slice(0, n);
    const f = { typ: (Array.isArray(d.typ) ? d.typ : []).map((x) => str(x, 40)).slice(0, 10), rozpocet: str(d.rozpocet, 40), termin: str(d.termin, 40),
      jmeno: str(d.jmeno, 80), email: str(d.email, 120), telefon: str(d.telefon, 30), firma: str(d.firma, 120), zprava: str(d.zprava, 4000), styl: str(d.styl, 80) };
    // kampaň Váš web: token osobního náhledu, krabice, obor (jen platné hodnoty)
    const kp = str(d.kampan, 32), kr = str(d.krabice, 20), ob = str(d.obor, 20);
    if (/^[0-9a-f]{32}$/.test(kp)) f.kampan = kp;
    if (["start", "poptavky", "eshop"].includes(kr)) f.krabice = kr;
    if (/^[a-z]{3,20}$/.test(ob)) f.obor = ob;
    const age = now - Number(d.ts || 0);
    if (str(d.website, 200) || !(age > 3000 && age < 86400e3)) return out(200, { ok: true });  // robot: tváříme se, že prošlo
    if (!f.jmeno || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email) || f.zprava.length < 5) return out(400, { ok: false, error: "Vyplňte prosím jméno, e-mail a zprávu." });
    h.push(now); HITS.set(ip, h);
    const row = { at: new Date().toISOString(), ...f };
    if (f.kampan) { const k = kampan.chce(f.kampan, f.krabice); if (k) row.kampanFirma = k.firma; }
    console.log("poptavka", JSON.stringify(row));
    if (!POPTAVKY_FILE) { hubQueue(row); return out(200, { ok: true }); }
    fs.appendFile(POPTAVKY_FILE, JSON.stringify(row) + "\n", (e) => { if (e) return out(500, { ok: false }); hubQueue(row); out(200, { ok: true }); });
  });
}
// Oznámení o poptávce přes Mainhub (POST /api/notify, podpis v1 klíčem HUB_SSO_SECRET = HUB_APP_SECRET_WEB v hubu, use 'notify').
// Neodeslané čekají v HUB_PENDING_FILE a zkouší se znovu každých 5 min (hub nedostupný → poptávka se neztratí).
const HUB_PENDING_FILE = process.env.HUB_PENDING_FILE || (POPTAVKY_FILE ? path.join(path.dirname(POPTAVKY_FILE), "poptavky-hub.json") : "");
let hubPending = (() => { try { return JSON.parse(fs.readFileSync(HUB_PENDING_FILE, "utf8")); } catch { return []; } })(), hubBusy = false;
const hubSave = () => { if (HUB_PENDING_FILE) try { fs.writeFileSync(HUB_PENDING_FILE, JSON.stringify(hubPending)); } catch (e) { console.error("poptavka hub uložení", e.message); } };
function hubToken(email) {
  const now = Math.floor(Date.now() / 1000);
  const p = Buffer.from(JSON.stringify({ iss: "web", aud: "mainhub", use: "notify", email, jti: crypto.randomUUID(), iat: now, exp: now + 60 })).toString("base64url");
  return `v1.${p}.${crypto.createHmac("sha256", process.env.HUB_SSO_SECRET).update(`v1.${p}`).digest("base64url")}`;
}
async function hubSend(r) {
  const msg = r.notify || null;
  const res = await fetch(`${(process.env.HUB_URL || "https://hub.luksafoto.cz").replace(/\/$/, "")}/api/notify`, { method: "POST", signal: AbortSignal.timeout(10000),
    headers: { authorization: `Bearer ${hubToken(process.env.HUB_USER_EMAIL)}`, "x-hub-app": "web", "content-type": "application/json", "user-agent": `EasyForLife-web/${VERSION}` },
    body: JSON.stringify(msg || { event: "new_inquiry", priority: "high", dedupeKey: `poptavka-${r.at}-${r.email}`,
      title: `Nová poptávka: ${r.jmeno}${r.firma ? ` (${r.firma})` : ""}`,
      body: [r.kampan && `Kampaň Váš web: ${r.kampanFirma || "neznámý náhled"} (${r.krabice || "krabice neuvedena"}, náhled /v/${r.kampan}/)`, r.typ.join(", ") || "typ neuveden", r.rozpocet && `rozpočet ${r.rozpocet}`, r.termin && `termín ${r.termin}`, r.email, r.telefon].filter(Boolean).join(" · ") + ` — ${r.zprava.slice(0, 600)}` }) });
  if (!res.ok) throw new Error(`hub ${res.status}`);
}
async function hubFlush() {
  if (hubBusy || !hubPending.length || !process.env.HUB_SSO_SECRET || !process.env.HUB_USER_EMAIL) return;
  hubBusy = true;
  try { while (hubPending.length) { await hubSend(hubPending[0]); hubPending.shift(); hubSave(); } }
  catch (e) { console.error("poptavka → Mainhub, zkusím znovu za 5 min:", String(e.message).slice(0, 120)); }
  finally { hubBusy = false; }
}
function hubQueue(row) { hubPending.push(row); hubSave(); hubFlush(); }
setInterval(hubFlush, Number(process.env.HUB_RETRY_MS) || 5 * 60e3).unref(); hubFlush();
// Platba kartou přes Comgate (API v1.0, https://apidoc.comgate.cz/): „Podpora vývoje aplikací EasyForLife“ = nákup digitální služby.
// Klíče COMGATE_MERCHANT + COMGATE_SECRET v secrets web (bez nich je platba vypnutá), COMGATE_TEST=false až pro ostrý provoz.
// Stav plateb v /data/platby.json (svazek NASu); push od Comgate stav vždy ověří dotazem /status.
const CG_API = (process.env.COMGATE_API || "https://payments.comgate.cz/v1.0").replace(/\/$/, "");
const CG_ON = () => Boolean(process.env.COMGATE_MERCHANT && process.env.COMGATE_SECRET);
const CG_TEST = () => !/^(0|false|no|ne)$/i.test(process.env.COMGATE_TEST || "true");
const PUBLIC_URL = (process.env.PUBLIC_URL || "https://easyforlife.cz").replace(/\/$/, "");
const PLATBY_FILE = process.env.PLATBY_FILE || (fs.existsSync("/data") ? "/data/platby.json" : "");
let platby = (() => { try { return JSON.parse(fs.readFileSync(PLATBY_FILE, "utf8")); } catch { return {}; } })();
const platbySave = () => { if (!PLATBY_FILE) return; try { fs.writeFileSync(PLATBY_FILE + ".tmp", JSON.stringify(platby, null, 1)); fs.renameSync(PLATBY_FILE + ".tmp", PLATBY_FILE); } catch (e) { console.error("platba uložení", e.message); } };
const PAY_HITS = new Map(), CHECKED = new Map();
const json = (res, code, o) => { res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }); res.end(JSON.stringify(o)); };
async function cg(op, params) {
  const body = new URLSearchParams({ merchant: process.env.COMGATE_MERCHANT, secret: process.env.COMGATE_SECRET, ...params });
  const r = await fetch(`${CG_API}/${op}`, { method: "POST", body, signal: AbortSignal.timeout(15000),
    headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": `EasyForLife-web/${VERSION}` } });
  return Object.fromEntries(new URLSearchParams(await r.text()));
}
// Ověří stav u Comgate a zapíše ho (idempotentně); vrací záznam nebo null.
async function cgSync(transId) {
  const s = await cg("status", { transId });
  if (s.code !== "0") throw new Error(`status ${s.code} ${s.message || ""}`.trim());
  const rec = platby[s.refId];
  if (!rec || rec.transId !== transId) { console.log("platba neznámá", JSON.stringify({ transId, refId: s.refId, status: s.status })); return null; }
  if (String(rec.price) !== String(s.price) || s.curr !== "CZK") { console.error("platba nesedí částka", JSON.stringify({ refId: rec.refId, price: s.price, curr: s.curr })); return rec; }
  // testovací platba (bez peněz) nesmí v ostrém režimu nic odemknout
  if (s.test === "true" && !rec.test) { console.error("platba testovací v ostrém režimu", JSON.stringify({ refId: rec.refId, transId })); return rec; }
  if (rec.status !== s.status && rec.status !== "PAID") {
    rec.status = s.status; rec.updated = new Date().toISOString();
    if (s.status === "PAID") {
      rec.paidAt = rec.updated;
      if (process.env.HUB_SSO_SECRET && process.env.HUB_USER_EMAIL) hubQueue({ notify: { event: "payment_received", priority: "normal", dedupeKey: `platba-${rec.refId}`,
        title: `Platba kartou: ${rec.price / 100} Kč${rec.test ? " (test)" : ""}`, body: `${rec.kind === "licence" ? `Licence ${rec.productName}` : "Podpora vývoje"} · ${rec.email} · ${rec.refId}` } });
    }
    platbySave();
    console.log("platba", JSON.stringify({ refId: rec.refId, transId, status: rec.status, price: rec.price, test: rec.test }));
  }
  if (rec.kind === "licence" && rec.status === "PAID") await licence.onPaid(rec);
  return rec;
}
function platbaZalozit(req, res) {
  if (!CG_ON()) return json(res, 503, { ok: false, error: "Platba kartou zatím není k dispozici. Podpořit můžete převodem přes QR Platbu." });
  const ip = String(req.headers["cf-connecting-ip"] || req.socket.remoteAddress || "");
  const now = Date.now(), h = (PAY_HITS.get(ip) || []).filter((t) => now - t < 3600e3);
  if (h.length >= 8) return json(res, 429, { ok: false, error: "Příliš mnoho pokusů, zkuste to prosím za chvíli." });
  let b = "";
  req.on("data", (c) => { b += c; if (b.length > 4000) req.destroy(); });
  req.on("end", async () => {
    let d; try { d = JSON.parse(b); } catch { return json(res, 400, { ok: false, error: "Neplatný požadavek." }); }
    const age = now - Number(d.ts || 0);
    if (String(d.website || "") || !(age > 2000 && age < 86400e3)) return json(res, 400, { ok: false, error: "Odeslání se nezdařilo, načtěte prosím stránku znovu." });
    const kc = Math.round(Number(d.amount));
    const email = String(d.email || "").trim().slice(0, 120);
    if (!(kc >= 50 && kc <= 20000)) return json(res, 400, { ok: false, error: "Zadejte částku od 50 do 20 000 Kč." });
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 400, { ok: false, error: "Vyplňte prosím platný e-mail." });
    if (d.agree !== true) return json(res, 400, { ok: false, error: "Pro platbu je potřeba souhlas s obchodními podmínkami." });
    h.push(now); PAY_HITS.set(ip, h);
    const refId = `EFL${new Date().toISOString().slice(0, 10).replace(/-/g, "")}${crypto.randomBytes(4).toString("hex")}`;
    const back = (st) => `${PUBLIC_URL}/platba/?stav=${st}&refId=\${refId}&id=\${id}`;
    try {
      const r = await cg("create", { test: CG_TEST() ? "true" : "false", price: String(kc * 100), curr: "CZK", label: "Podpora vývoje", refId,
        method: "ALL", email, fullName: email, lang: "cs", country: "CZ", prepareOnly: "true", url_paid: back("ok"), url_cancelled: back("zruseno"), url_pending: back("ceka") });
      if (r.code !== "0" || !r.transId || !r.redirect) { console.error("platba založení", r.code, r.message); return json(res, 502, { ok: false, error: "Platební bránu se nepodařilo spustit, zkuste to prosím později." }); }
      platby[refId] = { refId, transId: r.transId, price: kc * 100, email, status: "PENDING", test: CG_TEST(), created: new Date().toISOString() };
      platbySave();
      console.log("platba založena", JSON.stringify({ refId, transId: r.transId, price: kc * 100, test: CG_TEST() }));
      json(res, 200, { ok: true, redirect: r.redirect });
    } catch (e) { console.error("platba založení", e.message); json(res, 502, { ok: false, error: "Platební brána neodpovídá, zkuste to prosím později." }); }
  });
}
// Push (notifikace) od Comgate: stav vždy ověřit dotazem /status, idempotentně, odpověď vždy 200.
function platbaPush(req, res) {
  let b = "";
  req.on("data", (c) => { b += c; if (b.length > 20000) req.destroy(); });
  req.on("end", async () => {
    const ok = () => { if (!res.headersSent) { res.writeHead(200, { "content-type": "text/plain" }); res.end("code=0&message=OK"); } };
    // v1.0 posílá formulář, v2.0 JSON; tělu se nevěří, rozhoduje dotaz /status
    let p; try { p = new Map(Object.entries(b.trim().startsWith("{") ? JSON.parse(b) : Object.fromEntries(new URLSearchParams(b)))); } catch { p = new Map(); }
    const transId = String(p.get("transId") || "").slice(0, 40);
    if (!transId || !CG_ON() || (p.get("merchant") && String(p.get("merchant")) !== process.env.COMGATE_MERCHANT)) { console.log("platba push ignorován", transId || "-"); return ok(); }
    try { await cgSync(transId); } catch (e) { console.error("platba push", transId, e.message); }
    ok();
  });
}
// Stav pro web: bez refId jen zapnuto/test; s refId stav platby (nedokončenou ověří u Comgate, max 1× za 10 s).
async function platbaStav(req, res, url) {
  const refId = String(url.searchParams.get("refId") || "").slice(0, 40);
  if (!refId) return json(res, 200, { enabled: CG_ON(), test: CG_TEST() });
  let rec = platby[refId];
  if (!rec) return json(res, 404, { ok: false });
  if (rec.status !== "PAID" && rec.status !== "CANCELLED" && CG_ON() && Date.now() - (CHECKED.get(refId) || 0) > 10e3) {
    CHECKED.set(refId, Date.now());
    try { rec = (await cgSync(rec.transId)) || rec; } catch (e) { console.error("platba stav", refId, e.message); }
  }
  json(res, 200, { ok: true, status: rec.status, price: rec.price / 100, test: rec.test });
}
// Licence appek ke stažení (server/licence.js): objednávka přes stejnou bránu a úložiště, klíč po zaplacení.
const licence = require("./licence");
licence.init({ cg, platby, save: platbySave, json, CG_ON, CG_TEST, PUBLIC_URL, sync: cgSync });
const redirect = (res, to, code = 301) => { res.writeHead(code, { location: to, "cache-control": "public, max-age=3600" }); res.end(); };

http.createServer((req, res) => {
  const host = (req.headers.host || "").split(":")[0].toLowerCase();
  const url = new URL(req.url, "http://x");
  if (kampan.handle(req, res, url)) return;
  if (url.pathname === "/healthz") { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify({ ok: true, version: VERSION })); }
  if (url.pathname === "/api/feedback" && req.method === "POST") return feedback(req, res);
  if (url.pathname === "/api/poptavka" && req.method === "POST") return poptavka(req, res);
  if (url.pathname === "/api/platba" && req.method === "POST") return platbaZalozit(req, res);
  if (url.pathname === "/api/platba/stav" && req.method === "GET") return platbaStav(req, res, url);
  if (url.pathname === "/platba/comgate" && req.method === "POST") return platbaPush(req, res);
  if (url.pathname === "/api/licence" && req.method === "POST") return licence.create(req, res);
  if (url.pathname === "/api/licence/stav" && req.method === "GET") return licence.stav(req, res, url);
  // motokoutek.cz: dočasná stránka „Připravujeme“ (rozhodnutí z revize 12. 11. 2026), dokud e-shop neběží
  if (host === "motokoutek.cz" || host === "www.motokoutek.cz") return send(req, res, path.join(__dirname, "motokoutek.html"));
  if (host.startsWith("www.")) return redirect(res, `https://${host.slice(4)}${req.url}`);
  for (const [prefix, upstream] of Object.entries(UPSTREAMS)) {
    if (url.pathname === prefix || url.pathname.startsWith(prefix + "/")) return proxy(req, res, upstream, UPSTREAM_TIMEOUT[prefix]);
  }
  for (const r of routes.redirects) {
    if (r.host === host && url.pathname.startsWith(r.prefix)) {
      const rest = url.pathname.slice(r.prefix.length);
      if (r.exact && rest && !rest.startsWith("/")) continue; // /ukazky/kavarna-x není /ukazky/kavarna
      const to = r.exact ? r.to : r.files_to && path.extname(rest) ? r.files_to + rest : r.to + rest;
      return redirect(res, r.exact ? to : to + url.search, r.files_to ? 302 : 301);
    }
  }
  // hosts: složka, nebo seznam složek (náhled nad ostrým webem: první, která soubor má)
  const sites = [].concat(routes.hosts[host] || "cz");
  let root = path.join(DIST, sites[sites.length - 1]);
  if (sites.length > 1) {
    let rel = "/"; try { rel = decodeURIComponent(url.pathname); } catch {}
    for (const s of sites) {
      const r = path.join(DIST, s), c = path.normalize(path.join(r, rel));
      if (c.startsWith(r) && fs.existsSync(c) && (fs.statSync(c).isFile() || fs.existsSync(path.join(c, "index.html")))) { root = r; break; }
    }
  }
  let p;
  try { p = path.normalize(path.join(root, decodeURIComponent(url.pathname))); } catch { p = root; }
  if (!p.startsWith(root)) return send(req, res, path.join(root, "404.html"), 404);
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) {
    if (!url.pathname.endsWith("/")) return redirect(res, url.pathname + "/" + url.search);
    p = path.join(p, "index.html");
  }
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return send(req, res, p);
  return send(req, res, path.join(root, "404.html"), 404);
}).listen(process.env.PORT || 8080);
