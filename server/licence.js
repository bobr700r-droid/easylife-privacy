// Licence appek ke stažení (rozhodnutí 14. 12. 2026): 14 dní zdarma, pak jednorázová trvalá licence přes Comgate.
// Klíč EFL1: "EFL1-" + base64url(JSON {a: {produkt: verze}, e: e-mail, d: datum, o: číslo objednávky}) + "." + base64url(podpis Ed25519).
// Podepisuje se řetězec před tečkou. Appky ověřují offline veřejným klíčem (repo easylife-vedeni, tools/licence/).
// Soukromý klíč LICENCE_PRIVATE_KEY (base64 PKCS#8 DER) je jen v secrets web. Ceny a produkty: licence.json (z site/licence.json).
// Ruční vydání (podpora, reklamace): node licence.js vydat <produkt|vse> <e-mail> [objednávka]
const fs = require("fs"), path = require("path"), crypto = require("crypto");

const CATALOG = JSON.parse(fs.readFileSync([path.join(__dirname, "licence.json"), path.join(__dirname, "..", "site", "licence.json")].find((f) => fs.existsSync(f)), "utf8"));
// hotové ciferníky Ciferníkáře (cifernik-<id>) se prodávají jako samostatné produkty, mimo balíček
const PRODUCTS = Object.fromEntries([...CATALOG.products, ...(CATALOG.ciferniky || [])].map((p) => [p.id, p]));
const isFace = (id) => String(id || "").startsWith("cifernik-");
/** Odkaz, který v Ciferníkáři klíč rovnou vloží. */
const appLink = (key) => `cifernikar://licence?klic=${encodeURIComponent(key)}`;
const b64u = (b) => Buffer.from(b).toString("base64url");

/** Produkt nebo balíček → {id, name, price, a: {produkt: verze}} nebo null. */
function offer(id) {
  if (id === CATALOG.bundle.id) return { ...CATALOG.bundle, a: Object.fromEntries(CATALOG.products.map((p) => [p.id, p.verze])) };
  const p = PRODUCTS[id];
  return p ? { ...p, a: { [p.id]: p.verze } } : null;
}

function privateKey() {
  const k = process.env.LICENCE_PRIVATE_KEY || "";
  return k ? crypto.createPrivateKey({ key: Buffer.from(k, "base64"), format: "der", type: "pkcs8" }) : null;
}

/** Vydá klíč (podpis Ed25519). Bez soukromého klíče vyhodí chybu. */
function makeKey({ a, email, order, date = new Date().toISOString().slice(0, 10) }) {
  const key = privateKey();
  if (!key) throw new Error("LICENCE_PRIVATE_KEY chybí");
  const head = "EFL1-" + b64u(JSON.stringify({ a, e: email, d: date, o: order }));
  return head + "." + b64u(crypto.sign(null, Buffer.from(head), key));
}

/** Ověří klíč veřejným klíčem (base64 32 B) stejně jako appky; vrací obsah nebo null. */
function verifyKey(text, publicB64) {
  const s = String(text || "").replace(/\s+/g, "");
  const m = /^(EFL1-[A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{86})$/.exec(s);
  if (!m) return null;
  const pub = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(publicB64, "base64")]), format: "der", type: "spki" });
  if (!crypto.verify(null, Buffer.from(m[1]), pub, Buffer.from(m[2], "base64url"))) return null;
  try { return JSON.parse(Buffer.from(m[1].slice(5), "base64url").toString("utf8")); } catch { return null; }
}

// ---------- e-mail s klíčem přes Mailer (systémová appka MAILER_ISS, token jako apptoken.js v Maileru) ----------
const MAILER_URL = () => (process.env.MAILER_URL || "").replace(/\/$/, "");
function mailerToken() {
  const secret = process.env.MAILER_APP_SECRET || "";
  if (secret.length < 32 || !process.env.MAILER_ISS) return null;
  const now = Math.floor(Date.now() / 1000);
  const p = b64u(JSON.stringify({ iss: process.env.MAILER_ISS, aud: "mailer", use: "send", jti: crypto.randomUUID(), iat: now, exp: now + 60 }));
  return `v1.${p}.${crypto.createHmac("sha256", secret).update(`v1.${p}`).digest("base64url")}`;
}
const escHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function mailText(rec, publicUrl) {
  const kc = `${rec.price / 100} Kč`;
  const lines = [
    `Děkujeme za nákup. Tady je licenční klíč pro ${rec.productName}:`, "", rec.key, "",
    ...(isFace(rec.product) ? [
      `Odemknout v Ciferníkáři (otevře appku a klíč vloží sám): ${appLink(rec.key)}`,
      "Nebo v Ciferníkáři otevři Hotové ciferníky, vyber ciferník a klíč vlož do pole pod náhledem.",
      "Ciferník z jednoho klíče jde nahrát nejvýš do 2 hodinek.", "",
    ] : [
      "Jak ho zadat: otevři appku, zvol Licence (v Nastavení nebo na obrazovce po zkušební době), vlož celý klíč a potvrď.",
      "Klíč platí trvale, až pro 3 zařízení. Aktualizace v rámci zakoupené verze jsou zdarma.", "",
    ]),
    "Shrnutí objednávky",
    `Objednávka: ${rec.refId}`, `Licence: ${rec.productName}`, `Cena: ${kc} (konečná, prodávající není plátcem DPH)`,
    `Zaplaceno: ${new Date(rec.paidAt).toLocaleString("cs-CZ", { timeZone: "Europe/Prague" })}`, "",
    "Potvrzení souhlasu (§ 1837 písm. l) občanského zákoníku): před zaplacením jste výslovně souhlasili s dodáním licenčního klíče " +
    "před uplynutím lhůty 14 dnů pro odstoupení od smlouvy a vzali jste na vědomí, že dodáním klíče právo na odstoupení od smlouvy zaniká.", "",
    `Klíč najdeš i na stránce objednávky: ${publicUrl}/licence/?refId=${rec.refId}&t=${rec.token}`,
    `Obchodní podmínky: ${publicUrl}/obchodni-podminky/ · Reklamační řád: ${publicUrl}/reklamacni-rad/`, "",
    "Prodávající: Lukáš Ochrana, IČ 76420515, Rápošov 9, 284 01 Zbraslavice, není plátcem DPH. Kontakt: info@easyforlife.eu, +420 776 883 331.",
  ];
  return lines.join("\n");
}

async function sendMail(rec, publicUrl) {
  const token = mailerToken();
  if (!MAILER_URL() || !token) throw new Error("Mailer není nastavený (MAILER_URL, MAILER_ISS, MAILER_APP_SECRET)");
  const text = mailText(rec, publicUrl);
  const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#1d1d1f">` + text.split("\n\n").map((p) => p === rec.key
    ? `<p style="font:14px/1.4 ui-monospace,Menlo,monospace;background:#f2f2f4;padding:12px;border-radius:8px;word-break:break-all">${escHtml(p)}</p>`
    : `<p>${escHtml(p).replace(/\n/g, "<br>")}</p>`).join("")
    // odkaz cifernikar:// jako tlačítko (v čistém textu ho některé pošťáky neprolinkují)
    .replace(escHtml(`Odemknout v Ciferníkáři (otevře appku a klíč vloží sám): ${appLink(rec.key)}`),
      `<a href="${escHtml(appLink(rec.key))}" style="display:inline-block;background:#0a84ff;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">Odemknout v Ciferníkáři</a>`) + "</div>";
  const r = await fetch(`${MAILER_URL()}/api/send`, { method: "POST", signal: AbortSignal.timeout(30000),
    headers: { authorization: `Bearer ${token}`, "x-mailer": "1", "content-type": "application/json", "idempotency-key": `licence-${rec.refId}` },
    body: JSON.stringify({ to: rec.email, subject: `Licenční klíč: ${rec.productName}`, text, html }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Mailer ${r.status} ${j.error || ""}`.trim());
}

// ---------- napojení na server.js (Comgate, úložiště plateb) ----------
let S = null; // { cg, platby, save, json, CG_ON, CG_TEST, PUBLIC_URL, sync }
function init(deps) { S = deps; setInterval(retryMails, 10 * 60e3).unref(); }

/** Volá server.js, když platba s kind=licence přejde na PAID: vydá klíč (jen jednou) a pošle e-mail. */
async function onPaid(rec) {
  if (!rec.key) {
    try { rec.key = makeKey({ a: rec.a, email: rec.email, order: rec.refId }); } catch (e) { console.error("licence klíč", rec.refId, e.message); return; }
    rec.mail = "pending"; S.save();
    console.log("licence vydána", JSON.stringify({ refId: rec.refId, product: rec.product, test: rec.test }));
  }
  if (rec.mail === "pending") {
    try { await sendMail(rec, S.PUBLIC_URL); rec.mail = "sent"; rec.mailAt = new Date().toISOString(); S.save(); }
    catch (e) { console.error("licence e-mail, zkusím znovu za 10 min", rec.refId, e.message); }
  }
}
async function retryMails() {
  for (const rec of Object.values(S.platby)) if (rec.kind === "licence" && rec.status === "PAID" && (!rec.key || rec.mail === "pending")) await onPaid(rec);
}

const HITS = new Map();
/** POST /api/licence {product, email, agree, consent, website, ts} → {ok, redirect} na platební bránu. */
function create(req, res) {
  const { json } = S;
  if (!S.CG_ON() || !process.env.LICENCE_PRIVATE_KEY) return json(res, 503, { ok: false, error: "Nákup licence zatím není k dispozici. Zkušební doba v appce běží dál." });
  const ip = String(req.headers["cf-connecting-ip"] || req.socket.remoteAddress || "");
  const now = Date.now(), h = (HITS.get(ip) || []).filter((t) => now - t < 3600e3);
  if (h.length >= 8) return json(res, 429, { ok: false, error: "Příliš mnoho pokusů, zkuste to prosím za chvíli." });
  let b = "";
  req.on("data", (c) => { b += c; if (b.length > 4000) req.destroy(); });
  req.on("end", async () => {
    let d; try { d = JSON.parse(b); } catch { return json(res, 400, { ok: false, error: "Neplatný požadavek." }); }
    const age = now - Number(d.ts || 0);
    if (String(d.website || "") || !(age > 2000 && age < 86400e3)) return json(res, 400, { ok: false, error: "Odeslání se nezdařilo, načtěte prosím stránku znovu." });
    const o = offer(String(d.product || ""));
    const email = String(d.email || "").trim().slice(0, 120);
    if (!o) return json(res, 400, { ok: false, error: "Vyberte appku." });
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 400, { ok: false, error: "Vyplňte prosím platný e-mail, klíč pošleme na něj." });
    if (d.agree !== true) return json(res, 400, { ok: false, error: "Pro nákup je potřeba souhlas s obchodními podmínkami." });
    if (d.consent !== true) return json(res, 400, { ok: false, error: "Klíč dodáváme hned po zaplacení – potvrďte prosím souhlas s okamžitým dodáním." });
    h.push(now); HITS.set(ip, h);
    const refId = `EFL${new Date().toISOString().slice(0, 10).replace(/-/g, "")}${crypto.randomBytes(4).toString("hex")}`;
    const token = crypto.randomBytes(12).toString("base64url");
    const back = (st) => `${S.PUBLIC_URL}/licence/?stav=${st}&refId=${refId}&t=${token}`;
    try {
      const r = await S.cg("create", { test: S.CG_TEST() ? "true" : "false", price: String(o.price * 100), curr: "CZK", label: (o.id === "vse" ? "Balíček appek" : `Licence ${o.name}`).slice(0, 16), refId,
        method: "ALL", email, fullName: email, lang: "cs", country: "CZ", prepareOnly: "true", url_paid: back("ok"), url_cancelled: back("zruseno"), url_pending: back("ceka") });
      if (r.code !== "0" || !r.transId || !r.redirect) { console.error("licence založení", r.code, r.message); return json(res, 502, { ok: false, error: "Platební bránu se nepodařilo spustit, zkuste to prosím později." }); }
      S.platby[refId] = { refId, kind: "licence", product: o.id, productName: o.name, a: o.a, token, transId: r.transId, price: o.price * 100, email,
        status: "PENDING", test: S.CG_TEST(), consentAt: new Date().toISOString(), created: new Date().toISOString() };
      S.save();
      console.log("licence objednávka", JSON.stringify({ refId, product: o.id, price: o.price, test: S.CG_TEST() }));
      json(res, 200, { ok: true, redirect: r.redirect });
    } catch (e) { console.error("licence založení", e.message); json(res, 502, { ok: false, error: "Platební brána neodpovídá, zkuste to prosím později." }); }
  });
}

const CHECKED = new Map();
/** GET /api/licence/stav: bez refId zapnuto/test + ceník; s refId a t stav objednávky a po zaplacení klíč. */
async function stav(req, res, url) {
  const { json } = S;
  const refId = String(url.searchParams.get("refId") || "").slice(0, 40), t = String(url.searchParams.get("t") || "");
  if (!refId) return json(res, 200, { enabled: S.CG_ON() && Boolean(process.env.LICENCE_PRIVATE_KEY), test: S.CG_TEST() });
  let rec = S.platby[refId];
  const tok = Buffer.from(String(rec?.token || "")), got = Buffer.from(t);
  if (!rec || rec.kind !== "licence" || tok.length !== got.length || !crypto.timingSafeEqual(tok, got)) return json(res, 404, { ok: false });
  if (rec.status !== "PAID" && rec.status !== "CANCELLED" && S.CG_ON() && Date.now() - (CHECKED.get(refId) || 0) > 10e3) {
    CHECKED.set(refId, Date.now());
    try { rec = (await S.sync(rec.transId)) || rec; } catch (e) { console.error("licence stav", refId, e.message); }
  }
  if (rec.status === "PAID" && !rec.key) await onPaid(rec);
  json(res, 200, { ok: true, status: rec.status, product: rec.productName, productId: rec.product, price: rec.price / 100, test: rec.test, email: rec.email,
    key: rec.status === "PAID" ? rec.key || null : null, mail: rec.mail || null });
}

module.exports = { CATALOG, appLink, offer, makeKey, verifyKey, mailText, init, onPaid, create, stav };

if (require.main === module && process.argv[2] === "vydat") {
  const [, , , id, email, order] = process.argv, o = offer(id);
  if (!o || !email) { console.error("Použití: LICENCE_PRIVATE_KEY=… node licence.js vydat <produkt|vse> <e-mail> [objednávka]"); process.exit(1); }
  console.log(makeKey({ a: o.a, email, order: order || `RUCNE-${Date.now()}` }));
}
