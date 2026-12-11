"""Studio EasyForLife: nový úvod (6 jazyků) a stránky služeb (česky) – weby a e-shopy, aplikace, animace, 3D z půdorysu,
firemní data, automatizace, reference, poptávka, vzorové weby. Ceny a balíčky: plán „Vývoj na zakázku“ 11/2026.
LIVE = False → ostrý web beze změny, studio jen jako náhled na PREVIEW_HOST (dist/nahled). Po schválení LIVE = True."""
import html, json, os, pathlib, shutil, zlib
import studio_text as X

HERE = pathlib.Path(__file__).parent
SRC = HERE / "site" / "studio"
LIVE = os.environ.get("EFL_STUDIO", "1") == "1"  # schváleno uživatelem 30. 11.
ON = LIVE
PREVIEW_HOST = "test-web.easyforlife.cz"
MAIL = "info@easyforlife.eu"
CZ = "https://easyforlife.cz"
LANGS = ["cs", "en", "sk", "de", "es", "pl"]
OG_LOCALE = {"cs": "cs_CZ", "en": "en_GB", "sk": "sk_SK", "de": "de_DE", "es": "es_ES", "pl": "pl_PL"}
FONT_HEAD = ('<link rel="preload" href="/s/fonts/bricolage-grotesque-latin.woff2" as="font" type="font/woff2" crossorigin>'
             '<link rel="preload" href="/s/fonts/bricolage-grotesque-latin-ext.woff2" as="font" type="font/woff2" crossorigin>')
esc = lambda s: html.escape(str(s), quote=True)

def _v(name):
    return f"{zlib.crc32((SRC / name).read_bytes()):x}"

def css_link():
    return f'<link rel="stylesheet" href="/s/studio.css?v={_v("studio.css")}">'

def foot():
    return f'<script src="/s/studio.js?v={_v("studio.js")}" defer></script>'

def tl(key, lang):
    return X.H[key][LANGS.index(lang)]

def nav(lang, url):
    ref = '<a class="n2" href="/reference/">Reference</a>' if lang == "cs" else ""
    return f'<a href="{url(lang)}#sluzby">{tl("nav", lang)}</a>{ref}'

def ask_url(lang, sluzba=""):
    if lang != "cs":
        return f"mailto:{MAIL}?subject=EasyForLife"
    return "/poptavka/" + (f"?sluzba={sluzba}" if sluzba else "")

def nav_cta(lang, url):
    return f'<a class="s-btn sm nav-cta" href="{ask_url(lang)}">{tl("cta", lang)}</a>'

def copy_assets(root):
    """site/studio → /s/ (styly, skripty, fonty, obrázky), vzorové weby → /ukazky/<slug>/."""
    shutil.copytree(SRC, root / "s", dirs_exist_ok=True, ignore=shutil.ignore_patterns("ukazky", "*.sh", ".DS_Store"))
    if (SRC / "ukazky").is_dir():  # staré vzorové weby odebrány 11. 12. 2026 (301 na /ukazky/)
        shutil.copytree(SRC / "ukazky", root / "ukazky", dirs_exist_ok=True, ignore=shutil.ignore_patterns(".DS_Store"))

ICO = {
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>', "check": '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    "bolt": '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', "tag": '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="8" cy="8" r="1.5"/>',
    "blocks": '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="M17 14v6M14 17h6"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    "phone": '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
    "play": '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/>', "cube": '<path d="M12 2.5 3.5 7v10l8.5 4.5 8.5-4.5V7z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5V21.5"/>',
    "chart": '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', "flow": '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="12" r="2.5"/><circle cx="5" cy="18" r="2.5"/><path d="M7.5 6H12a4 4 0 0 1 4 4v.5M7.5 18H12a4 4 0 0 0 4-4v-.5"/>',
    "search": '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', "moon": '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    "eye": '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', "mail": '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    "lock": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "cart": '<path d="M3 4h2.5l2.2 11h10.6L20.5 7H7"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    "watch": '<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6 9.5 2.5h5L15 6M9 18l.5 3.5h5L15 18"/>',
    "bell": '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>', "home": '<path d="M3 11 12 3.5 21 11v9.5h-6V14H9v6.5H3z"/>',
    "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-4 3.4-6 6.5-6s5.7 2 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3.2 2.6 3.6 6"/>',
    "box": '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>', "coins": '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.2-1.4-2.3-3.5-2.8"/>',
    "spark": '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>', "layers": '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12.5 9 5 9-5M3 17l9 5 9-5"/>',
    "type": '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>', "pen": '<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5z"/>',
}

def ico(n, cls="si"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICO[n]}</svg>'

CHK = ico("check")

def words(text, hl=""):
    """Nadpis po slovech (postupné odhalení); hl = zvýrazněná část."""
    out, i = [], 0
    a, _, b = text.partition(hl) if hl else (text, "", "")
    for part, cls in ((a, ""), (hl if _ else "", " g"), (b, "")):
        for w in [x for x in part.split(" ") if x]:  # jen mezera: nezlomitelná mezera drží slova u sebe
            sp = "" if not out or w[0] in ".,!?:;…" else " "
            out.append(f'{sp}<span class="w{cls}" style="--i:{i}">{esc(w)}</span>')
            i += 1
    return "".join(out)

def pic(name, alt, w, h, cls="", lazy=True):
    """Obrázek ze site/studio/img: AVIF + WebP, rozměry kvůli CLS."""
    l = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    f = SRC / "img" / f"{name}.webp"
    v = f"{zlib.crc32(f.read_bytes()):x}" if f.exists() else "2"  # verze podle obsahu, ať se nový snímek neschová v cache
    return (f'<picture><source srcset="/s/img/{name}.avif?v={v}" type="image/avif">'
            f'<img src="/s/img/{name}.webp?v={v}" alt="{esc(alt)}" width="{w}" height="{h}"{l}{f" class={cls}" if cls else ""}></picture>')

def ld(*objs):
    return "".join(f'<script type="application/ld+json">{json.dumps(o, ensure_ascii=False)}</script>' for o in objs)

ORG = {"@type": "Organization", "@id": CZ + "/#org", "name": "EasyForLife", "url": CZ + "/", "logo": CZ + "/apple-touch-icon.png", "email": MAIL,
       "founder": {"@type": "Person", "name": "Lukáš Ochrana"},
       "address": {"@type": "PostalAddress", "streetAddress": "Rápošov 9", "postalCode": "284 01", "addressLocality": "Kutná Hora", "addressCountry": "CZ"},
       "areaServed": [{"@type": "City", "name": n} for n in ("Kutná Hora", "Kolín", "Čáslav", "Uhlířské Janovice", "Zruč nad Sázavou")]
                     + [{"@type": "AdministrativeArea", "name": "Středočeský kraj"}, {"@type": "Country", "name": "Česko"}],
       "sameAs": ["https://www.facebook.com/profile.php?id=61597373541650"], "knowsLanguage": LANGS}

def crumbs(*items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": CZ + u} for i, (n, u) in enumerate((("EasyForLife", "/"),) + items)]}

def faq_ld(items):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}

def service_ld(s, offers):
    o = [{"@type": "Offer", "name": n, "priceCurrency": "CZK", "url": f'{CZ}/{s["slug"]}/',
          "priceSpecification": {"@type": "PriceSpecification", "priceCurrency": "CZK", "minPrice": p} if frm else None, "price": None if frm else p}
         for n, p, frm in offers]
    o = [{k: v for k, v in x.items() if v is not None} for x in o]
    return {"@context": "https://schema.org", "@type": "Service", "name": s["name"], "serviceType": s["name"], "description": s["desc"],
            "url": f'{CZ}/{s["slug"]}/', "provider": ORG, "areaServed": "CZ", **({"offers": o} if o else {})}

# ---------- stavební bloky stránek služeb ----------
def btn(label, href, cls=""):
    return f'<a class="s-btn {cls}" href="{href}">{label} {ico("arrow", "si ar")}</a>'

def hero(s, kicker, h1, hl, lead, visual, second=None):
    sec = f'<a class="s-btn ghost" href="{second[1]}">{second[0]}</a>' if second else ""
    return (f'<section class="s-hero" style="--c:{s["c"]}" data-par><div class="s-aurora" aria-hidden="true"><i></i><i></i><i></i></div><div class="s-gridbg" aria-hidden="true"></div>'
            f'<div class="wrap s-hero-2"><div class="s-hero-t"><p class="s-kick"><span class="dot"></span>{kicker}</p><h1 class="s-h1">{words(h1, hl)}</h1>'
            f'<p class="s-lead">{lead}</p><p class="s-actions">{btn("Poptat projekt", ask_url("cs", s["id"]))}{sec}</p></div>'
            f'<div class="s-hero-v" aria-hidden="true">{visual}</div></div></section>')

def sec(h, p, inner, sid="", cls=""):
    return (f'<section class="s-sec {cls}"{f" id={sid}" if sid else ""}><div class="wrap"><div class="s-head rv"><h2>{h}</h2>{f"<p>{p}</p>" if p else ""}</div>{inner}</div></section>')

def feats(items, cols=3):
    return f'<div class="s-feats c{cols}">' + "".join(
        f'<article class="s-feat rv spot" style="--rd:{k % cols * 80}ms">{ico(i)}<h3>{t}</h3><p>{p}</p></article>' for k, (i, t, p) in enumerate(items)) + "</div>"

def steps(items):
    return '<ol class="s-steps">' + "".join(f'<li class="rv" style="--rd:{k * 90}ms"><b>{k + 1}</b><h3>{t}</h3><p>{p}</p></li>' for k, (t, p) in enumerate(items)) + '</ol>'

def prices(cards, sid):
    out = ""
    for k, (name, price, per, term, items, hot) in enumerate(cards):
        li = "".join(f"<li>{ico('check')}{esc(x)}</li>" for x in items)
        out += (f'<article class="s-price rv spot{" hot" if hot else ""}" style="--rd:{k * 80}ms">{"<span class=s-badge>Nejčastější volba</span>" if hot else ""}<h3>{name}</h3>'
                f'<p class="s-amt">{price}{f"<small>{per}</small>" if per else ""}</p><p class="s-term">{ico("clock")}{term}</p><ul>{li}</ul>'
                f'<a class="s-btn {"" if hot else "line"}" href="{ask_url("cs", sid)}">Chci nabídku</a></article>')
    return f'<div class="s-prices n{len(cards)}">{out}</div>'

def care():
    out = ""
    for k, (name, price, items) in enumerate(X.CARE):
        out += (f'<article class="s-care rv" style="--rd:{k * 80}ms"><h3>{name}</h3><p class="s-amt sm">{price}<small>/měs.</small></p><ul>'
                + "".join(f"<li>{ico('check')}{esc(x)}</li>" for x in items) + "</ul></article>")
    return sec("Provoz a péče", "Po spuštění se o web či aplikaci staráme za pevný měsíční poplatek. Hosting, zálohy, aktualizace i drobné úpravy v ceně.",
               f'<div class="s-cares">{out}</div><p class="s-note rv">{X.VAT}</p>')

def faq(items):
    return sec("Časté otázky", "", '<div class="s-faq">' + "".join(
        f'<details class="rv"><summary>{esc(q)}<i></i></summary><div><p>{esc(a)}</p></div></details>' for q, a in items) + "</div>", "faq")

def band(h, p, sid=""):
    return (f'<section class="s-sec"><div class="wrap"><div class="s-band rv"><div class="s-aurora" aria-hidden="true"><i></i><i></i></div><h2>{h}</h2><p>{p}</p>'
            f'<p class="s-actions">{btn("Poptat projekt", ask_url("cs", sid))}<a class="s-btn ghost" href="mailto:{MAIL}">{MAIL}</a></p></div></div></section>')

def marquee(items):
    row = "".join(f"<span>{esc(x)}</span>" for x in items)
    return f'<div class="s-mq" aria-hidden="true"><div>{row}{row}</div></div>'

def demo_card(d, k=0):
    kind = "E-shop" if d["shop"] else "Web"
    return (f'<a class="s-demo rv" style="--rd:{k % 3 * 80}ms;--c:{d["c"]}" href="/ukazky/{d["id"]}/"><span class="s-win"><i></i><i></i><i></i><em>{d["id"]}.cz</em></span>'
            f'<span class="s-shot">{pic("demo-" + d["id"], f"Vzorový {kind.lower()} {d['name']}", 800, d["h"])}</span>'
            f'<span class="s-demo-t"><small>{kind} · {d["kind"]}</small><b>{d["name"]}</b><span>{d["text"]}</span><u>Otevřít ukázku {ico("arrow", "si ar")}</u></span></a>')

def demos(shop=None):
    return '<div class="s-demos">' + "".join(demo_card(d, k) for k, d in enumerate(x for x in X.DEMOS if shop is None or x["shop"] == shop)) + "</div>"

def tool(sid, title, lead, inner, script):
    """Interaktivní ukázka – skript se načte až při přiblížení k ukázce (data-lazy)."""
    return sec(title, lead, f'<div class="s-tool rv" data-lazy="/s/{script}?v={_v(script)}">{inner}</div>', sid, "s-toolsec")

# ---------- vizuály v hero ----------
V_WEB = ('<div class="v-stack"><div class="v-win w3"><span></span><b></b><i></i><i></i></div><div class="v-win w2"><span></span><b></b><u></u><u></u><u></u></div>'
         '<div class="v-win w1"><span></span><em>Aa</em><b></b><i></i><p><s></s><s></s></p><div class="v-score"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="16"/></svg>100</div></div></div>')
V_ANIM = '<div class="v-anim"><i></i><i></i><i></i><i></i><svg viewBox="0 0 200 120"><path d="M10 90C50 10 90 110 130 40s50 20 60-10"/></svg><b>▶</b></div>'
V_3D = '<div class="v-cube"><div class="v-plan"><i></i><i></i><i></i><i></i><i></i></div></div>'
V_DATA = ('<div class="v-dash"><div class="v-kpi"><small>Obrat</small><b>4,82 mil.</b></div><div class="v-kpi"><small>Zisk</small><b>+18 %</b></div>'
          '<div class="v-bars">' + "".join(f'<i style="--h:{h}%;--d:{k * 70}ms"></i>' for k, h in enumerate([38, 52, 44, 66, 58, 74, 69, 88, 80, 96])) + '</div>'
          '<svg class="v-line" viewBox="0 0 300 80" preserveAspectRatio="none"><path d="M0 70 40 58 80 62 120 40 160 46 200 26 240 30 300 8"/></svg></div>')
V_FLOW = ('<div class="v-flow">' + "".join(f'<div class="v-node" style="--d:{k * .5}s">{ico(i)}<span>{t}</span></div>' for k, (i, t) in enumerate(
          [("mail", "Poptávka"), ("users", "CRM"), ("pen", "Nabídka"), ("coins", "Faktura")])) + '<svg viewBox="0 0 400 20" preserveAspectRatio="none"><path d="M0 10h400"/></svg></div>')

def v_phones(site):
    shots = [("cestovnicek", "overview-light"), ("rozpocet", "overview-light"), ("cestovnicek", "ai-day-dark")]
    return '<div class="v-phones">' + "".join(
        f'<div class="v-phone p{k}"><img src="/shots/{a}/{n}.webp" alt="" width="460" height="996"{" loading=lazy" if k else " fetchpriority=high"}></div>' for k, (a, n) in enumerate(shots)) + "</div>"

# ---------- stránky ----------
def p_webdesign(site, s):
    bento = "".join(f'<article class="b-tile rv spot {c}" style="--rd:{k % 4 * 70}ms"><div class="b-art" aria-hidden="true">{art}</div><h3>{t}</h3><p>{p}</p></article>'
                    for k, (c, art, t, p) in enumerate(X.WEB_BENTO))
    cfg = ('<div class="s-cfg rv"><div class="cfg-ctl"><p class="cfg-l">Styl</p><div class="cfg-row" role="group" aria-label="Styl webu">'
           + "".join(f'<button type="button" data-style="{i}"{" aria-pressed=true" if k == 0 else ""}>{n}</button>' for k, (i, n) in enumerate(X.CFG_STYLES))
           + '</div><p class="cfg-l">Barva</p><div class="cfg-row dots" role="group" aria-label="Hlavní barva">'
           + "".join(f'<button type="button" data-color="{c}" style="--c:{c}" aria-label="{n}"{" aria-pressed=true" if k == 0 else ""}></button>' for k, (c, n) in enumerate(X.CFG_COLORS))
           + '</div><p class="cfg-l">Režim</p><div class="cfg-row" role="group" aria-label="Režim"><button type="button" data-mode="light" aria-pressed="true">Světlý</button><button type="button" data-mode="dark">Tmavý</button></div>'
           + f'<a class="s-btn" data-cfg-link href="/poptavka/?sluzba=webdesign">Chci web v tomto stylu {ico("arrow", "si ar")}</a></div>'
           '<div class="cfg-view" data-style="elegant" data-mode="light" style="--k:#2563eb"><div class="cfg-site"><header><b>Vaše značka</b><span>Služby</span><span>O nás</span><span>Kontakt</span><i>Rezervace</i></header>'
           '<div class="cfg-hero"><small>Vítejte</small><strong>Nadpis, který zaujme na první pohled</strong><p>Krátký text o tom, co děláte a proč si vybrat právě vás.</p><i>Zjistit víc</i></div>'
           '<div class="cfg-cards"><span></span><span></span><span></span></div></div></div></div>')
    story = '<div class="s-story"><div class="s-story-line" aria-hidden="true"><i></i></div>' + "".join(
        f'<article class="rv"><b>{k + 1}</b><div><h3>{t}</h3><p>{p}</p><small>{d}</small></div></article>' for k, (t, p, d) in enumerate(X.WEB_STEPS)) + "</div>"
    body = (hero(s, "Webdesign a e-shopy", "Weby, které vypadají draze a načtou se hned", "načtou se hned",
                 "Navrhneme a postavíme web nebo e-shop na míru vaší značce. S animacemi, které dávají smysl, špičkovou rychlostí a pevnou cenou od 12 900 Kč.",
                 V_WEB, ("Prohlédnout ukázky", "#ukazky"))
            + marquee(["Návrh na míru", "Animace", "Rychlost", "SEO", "E-shop", "Přístupnost", "6 jazyků", "Světlý i tmavý režim", "Rezervace", "Péče po spuštění"])
            + sec("Co je v ceně každého webu", "Žádné šablony z tržiště. Každý web stavíme ručně, lehký a rychlý, aby ho měl rád návštěvník i vyhledávač.", f'<div class="s-bento">{bento}</div>')
            + sec("Vyzkoušejte si styl", "Přepněte styl, barvu a režim. Stejně tak společně vyladíme vzhled vašeho webu, ještě než napíšeme první řádek kódu.", cfg, "styl", "s-alt")
            + sec("Vzorové weby", "Čtyři plně prohlížitelné ukázky pro různé obory. Značky jsou smyšlené, řemeslo skutečné: otevřete si je na mobilu i na počítači.", demos(False), "ukazky")
            + sec("Vzorové e-shopy", "Dva ukázkové obchody s funkčním košíkem. Objednávka se nikam neodesílá, jde o ukázku nákupního procesu.", demos(True), "eshopy")
            + sec("Od poptávky po spuštění", "Jasný postup, pevný termín. Vždy víte, co se právě děje a co bude následovat.", story, "postup", "s-alt")
            + sec("Balíčky a ceny", "Pevná cena a termín předem. Rozsah si potvrdíme v nabídce, žádná překvapení na faktuře.", prices(X.WEB_PRICES, "webdesign") , "cenik")
            + care() + faq(X.WEB_FAQ)
            + band("Pojďme postavit váš nový web", "Napište, co potřebujete. Do dvou pracovních dnů pošleme návrh řešení s pevnou cenou a termínem.", "webdesign"))
    return body, [service_ld(s, [("Web Start", 12900, False), ("Web Firma", 24900, False), ("E-shop na míru", 69000, False), ("E-shop s napojeními", 119000, True)]), faq_ld(X.WEB_FAQ)]

def p_aplikace(site, s):
    plats = "".join(f'<li class="rv" style="--rd:{k * 60}ms">{ico(i)}<b>{n}</b><span>{t}</span></li>' for k, (i, n, t) in enumerate(X.APP_PLATFORMS))
    apps = [a for a in site.all_apps if site.has_icon(a) and not a.get("separate")][:18]
    wall = "".join(f'<a class="rv" style="--rd:{k % 6 * 50}ms" href="/{a["id"]}/" title="{esc(a["name"])}">{site.app_icon(a, 96)}<span>{esc(a["name"])}</span></a>' for k, a in enumerate(apps))
    shots = "".join(f'<figure class="rv" style="--rd:{k * 70}ms"><img src="/shots/{a}/{n}.webp" alt="{esc(alt)}" width="460" height="996" loading="lazy" decoding="async"><figcaption>{esc(alt)}</figcaption></figure>'
                    for k, (a, n, alt) in enumerate(X.APP_SHOTS))
    n = len([a for a in site.all_apps if not a.get("separate")])
    body = (hero(s, "Aplikace na míru", "Aplikace pro iPhone, Mac i Android, které lidé rádi otevírají", "rádi otevírají",
                 f"Nativní aplikace pro vaše zákazníky i provoz firmy. Stavíme z ověřených dílů, které už běží v {n} našich vlastních aplikacích, proto je hotovo za týdny, ne za kvartály.",
                 v_phones(site), ("Ukázky našich appek", "#ukazky"))
            + f'<section class="s-sec"><div class="wrap"><ul class="s-plats">{plats}</ul></div></section>'
            + sec("Co aplikace umí od prvního dne", "Základ, který jinde platíte zvlášť, máme hotový a odladěný.", feats(X.APP_FEATS))
            + sec("Ukázky z našich aplikací", "Skutečné obrazovky z aplikací EasyForLife. Stejnou péči o detail dostane i ta vaše.", f'<div class="s-shots">{shots}</div>', "ukazky", "s-alt")
            + sec(f"{n} vlastních aplikací", "Vyvíjíme a sami denně používáme celý ekosystém aplikací. Klepnutím si kteroukoli prohlédnete.",
                  f'<div class="s-wall">{wall}</div><p class="s-more rv"><a class="s-btn line" href="/#apps">Celý katalog aplikací {ico("arrow", "si ar")}</a></p>')
            + sec("Jak vývoj probíhá", "", steps(X.APP_STEPS), "postup")
            + sec("Balíčky a ceny", "Pevná cena podle rozsahu. K aplikacím a portálům patří měsíční provoz 1 990–4 990 Kč (aktualizace na nové systémy, server, podpora).", prices(X.APP_PRICES, "aplikace"), "cenik", "s-alt")
            + f'<div class="wrap"><p class="s-note rv">{X.VAT} Workshop „Nápad → MVP“ (2 490 Kč): za dvě hodiny spolu projdeme nápad, rozsah první verze a odhad ceny.</p></div>'
            + faq(X.APP_FAQ) + band("Máte nápad na aplikaci?", "Popište ho pár větami. Ozveme se s návrhem první verze, cenou a termínem.", "aplikace"))
    return body, [service_ld(s, [("Mobilní aplikace", 89000, True), ("Aplikace z ekosystému pod vaší značkou", 19900, True), ("Webová aplikace / portál", 99000, True)]), faq_ld(X.APP_FAQ)]

def p_animace(site, s):
    toy = ('<div class="t-anim"><div class="t-stage"><canvas id="an-c" width="960" height="540" role="img" aria-label="Náhled animace"></canvas></div>'
           '<div class="t-ctl"><label class="wide">Váš text<input id="an-text" maxlength="40" value="Vaše značka" autocomplete="off"></label>'
           '<fieldset class="wide"><legend>Styl animace</legend><div class="cfg-row" id="an-styles">'
           + "".join(f'<button type="button" data-v="{i}"{" aria-pressed=true" if k == 0 else ""}>{n}</button>' for k, (i, n) in enumerate(X.ANIM_STYLES))
           + '</div></fieldset><label>Pozadí<input type="color" id="an-bg" value="#0d0e11"></label><label>Text<input type="color" id="an-fg" value="#ffffff"></label>'
           '<label>Akcent<input type="color" id="an-ac" value="#8b46d9"></label><label>Tempo<input type="range" id="an-speed" min="0.5" max="2" step="0.1" value="1"></label>'
           '<div class="t-btns wide"><button type="button" class="s-btn sm" id="an-play">Přehrát znovu</button><button type="button" class="s-btn sm line" id="an-rec">Stáhnout video</button>'
           '<button type="button" class="s-btn sm line" id="an-png">Stáhnout obrázek</button><button type="button" class="s-btn sm line" id="an-link">Zkopírovat odkaz</button></div>'
           '<p class="t-msg wide" id="an-msg" role="status" aria-live="polite"></p></div></div>')
    samples = "".join(f'<figure class="rv" style="--rd:{k * 70}ms"><div class="a-s {c}" aria-hidden="true">{h}</div><figcaption><b>{t}</b>{p}</figcaption></figure>' for k, (c, h, t, p) in enumerate(X.ANIM_SAMPLES))
    body = (hero(s, "Výroba animací", "Animace, které vysvětlí za 10 vteřin to, co text za minutu", "za 10 vteřin",
                 "Animované logo, vysvětlující video, animace pro sociální sítě nebo pohyb přímo ve vašem webu. Od scénáře po hotový soubor.", V_ANIM, ("Vyzkoušet hned", "#hracka"))
            + tool("hracka", "Vyzkoušejte si animaci", "Napište název firmy nebo slogan, zvolte styl a barvy. Animace se vykreslí hned ve vašem prohlížeči a můžete si ji stáhnout nebo poslat odkazem.", toy, "anim.js")
            + sec("Co vyrábíme", "", feats(X.ANIM_FEATS))
            + sec("Ukázky pohybu", "Všechny ukázky běží přímo v této stránce, bez videa a bez knihoven. Stejně lehké animace umíme dát i na váš web.", f'<div class="s-samples">{samples}</div>', "ukazky", "s-alt")
            + sec("Jak animace vzniká", "", steps(X.ANIM_STEPS), "postup")
            + sec("Cena", "Každá animace je jiná, proto cenu stanovíme pevnou nabídkou podle délky a složitosti. Nabídku posíláme do dvou pracovních dnů.",
                  f'<div class="s-quote rv spot"><p class="s-amt">Pevná nabídka<small>podle rozsahu</small></p><ul>{"".join(f"<li>{CHK}{esc(x)}</li>" for x in X.ANIM_QUOTE)}</ul>{btn("Poptat animaci", ask_url("cs", "animace"))}</div>', "cenik")
            + faq(X.ANIM_FAQ) + band("Rozhýbeme vaši značku", "Pošlete logo nebo nápad. Navrhneme styl, délku a cenu.", "animace"))
    return body, [service_ld(s, []), faq_ld(X.ANIM_FAQ)]

def p_3d(site, s):
    toy = ('<div class="t-3d"><div class="t-stage"><canvas id="p3-gl" width="960" height="600" role="img" aria-label="3D model z půdorysu, tažením otáčejte"></canvas>'
           '<p class="t-hint">Tažením otáčejte · kolečkem nebo dvěma prsty přibližujte</p></div>'
           '<div class="t-ctl"><fieldset class="wide"><legend>Ukázkový půdorys</legend><div class="cfg-row" id="p3-presets">'
           + "".join(f'<button type="button" data-v="{i}"{" aria-pressed=true" if k == 0 else ""}>{n}</button>' for k, (i, n) in enumerate(X.PLAN_PRESETS))
           + '</div></fieldset><div class="wide t-2d"><canvas id="p3-2d" width="480" height="360" aria-label="Půdorys: tažením nakreslíte novou zeď"></canvas>'
           '<p class="t-hint">Půdorys: tažením myší nebo prstem přidáte zeď</p></div>'
           '<label>Výška stěn<input type="range" id="p3-h" min="1" max="3.2" step="0.1" value="2.6"></label><label>Barva stěn<input type="color" id="p3-col" value="#e9e4d8"></label>'
           '<label class="wide">Vlastní půdorys jako podklad (obrázek zůstane jen ve vašem prohlížeči)<input type="file" id="p3-file" accept="image/*"></label>'
           '<div class="t-btns wide"><button type="button" class="s-btn sm line" id="p3-undo">Zpět o zeď</button><button type="button" class="s-btn sm line" id="p3-clear">Smazat zdi</button>'
           '<button type="button" class="s-btn sm line" id="p3-spin">Otáčet</button></div><p class="t-msg wide" id="p3-msg" role="status" aria-live="polite"></p></div></div>')
    body = (hero(s, "3D z půdorysu", "Z plochého půdorysu prostor, kterým se dá projít", "prostor, kterým se dá projít",
                 "Pošlete půdorys bytu, domu nebo provozovny. Vrátíme 3D model a vizualizace, které zákazník pochopí na první pohled, klidně i jako interaktivní prohlídku na webu.",
                 V_3D, ("Vyzkoušet ukázku", "#ukazka"))
            + tool("ukazka", "Zkuste si to hned", "Vyberte ukázkový půdorys nebo si nakreslete vlastní zdi. 3D model se staví okamžitě ve vašem prohlížeči. Skutečná zakázka je samozřejmě detailnější: okna, dveře, materiály, nábytek a světlo.", toy, "plan3d.js")
            + sec("Co dostanete", "", feats(X.PLAN_FEATS))
            + sec("Komu se to hodí", "", feats(X.PLAN_WHO, 4), "", "s-alt")
            + sec("Jak to probíhá", "", steps(X.PLAN_STEPS), "postup")
            + sec("Cena", "Cena záleží na ploše, počtu místností a na tom, jestli chcete jen model, nebo i zařízený interiér a prohlídku na web.",
                  f'<div class="s-quote rv spot"><p class="s-amt">Pevná nabídka<small>podle půdorysu</small></p><ul>{"".join(f"<li>{CHK}{esc(x)}</li>" for x in X.PLAN_QUOTE)}</ul>{btn("Poslat půdorys", ask_url("cs", "3d"))}</div>', "cenik")
            + faq(X.PLAN_FAQ) + band("Máte půdorys? Pošlete ho", "Stačí fotka, sken nebo PDF. Řekneme, co z něj umíme udělat a kolik to bude stát.", "3d"))
    return body, [service_ld(s, []), faq_ld(X.PLAN_FAQ)]

def p_data(site, s):
    toy = ('<div class="t-dash" id="dash"><div class="d-top"><div class="cfg-row" id="d-period" role="group" aria-label="Období">'
           '<button type="button" data-v="12" aria-pressed="true">12 měsíců</button><button type="button" data-v="6">6 měsíců</button><button type="button" data-v="3">Čtvrtletí</button></div>'
           '<div class="cfg-row" id="d-unit" role="group" aria-label="Středisko"><button type="button" data-v="all" aria-pressed="true">Celá firma</button><button type="button" data-v="eshop">E-shop</button><button type="button" data-v="shop">Prodejna</button></div></div>'
           '<div class="d-kpis" id="d-kpis"></div><div class="d-grid"><div class="d-card wide"><h3>Obrat, náklady a zisk po měsících</h3><div id="d-main" class="d-chart"></div></div>'
           '<div class="d-card"><h3>Kam tečou peníze</h3><div id="d-flow"></div></div><div class="d-card"><h3>Cash flow</h3><div id="d-cash" class="d-chart"></div></div>'
           '<div class="d-card"><h3>Co se prodává</h3><div id="d-top"></div></div><div class="d-card"><h3>Co leží na skladě</h3><div id="d-dead"></div></div>'
           '<div class="d-card wide"><h3>Sklad: hodnota a obrátka podle kategorií</h3><div id="d-stock"></div></div></div>'
           '<p class="t-hint">Ukázka pracuje se smyšlenými čísly smyšlené firmy.</p></div>')
    body = (hero(s, "Firemní data a dashboardy", "Uvidíte, kam vaše peníze tečou. Na jedné obrazovce", "kam vaše peníze tečou",
                 "Spojíme účetnictví, e-shop, banku i tabulky do jednoho přehledu: náklady, zisky, obrat, cash flow, prodejnost a sklad. Čísla, podle kterých se dá rozhodovat.",
                 V_DATA, ("Vyzkoušet ukázku", "#ukazka"))
            + tool("ukazka", "Ukázkový přehled firmy", "Přepněte období nebo středisko a najeďte na grafy. Přesně takhle se budete dívat na vlastní čísla, jen s vašimi daty a ukazateli, které dávají smysl vašemu podnikání.", toy, "dash.js")
            + sec("Co vám přehled ukáže", "", feats(X.DATA_FEATS))
            + sec("Odkud data bereme", "Napojíme se na to, co už používáte. Nic nemusíte přepisovat ani měnit systém.", feats(X.DATA_SRC, 4), "", "s-alt")
            + sec("Jak to probíhá", "", steps(X.DATA_STEPS), "postup")
            + sec("Cena", "Začínáme auditem dat. Z něj vzejde pevná nabídka na přehled přesně pro vaši firmu.", prices(X.DATA_PRICES, "data"), "cenik")
            + f'<div class="wrap"><p class="s-note rv">{X.VAT}</p></div>'
            + faq(X.DATA_FAQ) + band("Chcete vidět svá čísla takhle?", "Napište, jaké systémy používáte. Navrhneme přehled a řekneme, co z dat půjde vyčíst.", "data"))
    return body, [service_ld(s, [("Audit dat", 4900, False), ("Firemní přehled na míru", 99000, True)]), faq_ld(X.DATA_FAQ)]

def p_auto(site, s):
    ex = "".join(f'<article class="s-ex rv spot" style="--rd:{k % 2 * 80}ms"><p class="ex-flow">{" <i>→</i> ".join(f"<span>{esc(x)}</span>" for x in chain)}</p><h3>{t}</h3><p>{p}</p></article>' for k, (chain, t, p) in enumerate(X.AUTO_EX))
    body = (hero(s, "Automatizace a AI", "Rutinu nechte strojům. Vy dělejte práci, která vydělává", "Rutinu nechte strojům",
                 "Propojíme vaše systémy a naučíme je pracovat za vás: poptávky, objednávky, faktury, e-maily i přepisování mezi programy. S AI tam, kde opravdu pomáhá.",
                 V_FLOW, ("Příklady z praxe", "#priklady"))
            + sec("Co umíme zautomatizovat", "Příklady postupů, které stavíme. Každý vychází z toho, co už sami denně provozujeme.", f'<div class="s-exs">{ex}</div>', "priklady")
            + sec("Hotové stavební díly", "Nezačínáme od nuly. Automatizace skládáme z vlastních systémů, které běží v ostrém provozu.", feats(X.AUTO_BLOCKS), "", "s-alt")
            + sec("Jak to probíhá", "", steps(X.AUTO_STEPS), "postup")
            + sec("Balíčky a ceny", "", prices(X.AUTO_PRICES, "automatizace"), "cenik")
            + f'<div class="wrap"><p class="s-note rv">{X.VAT}</p></div>'
            + faq(X.AUTO_FAQ) + band("Co vás zdržuje nejvíc?", "Popište činnost, kterou děláte pořád dokola. Řekneme, jestli a jak ji jde zautomatizovat.", "automatizace"))
    return body, [service_ld(s, [("Audit procesů", 4900, False), ("AI automatizace", 14900, True)]), faq_ld(X.AUTO_FAQ)]

def p_reference(site, s):
    refs = "".join(
        f'<article class="s-ref rv" style="--c:{c}"><a class="s-ref-img" href="{u}" rel="noopener">{pic("ref-" + i, "Náhled webu " + n, 1200, 750)}</a>'
        f'<div><small>{k}</small><h3>{n}</h3><p>{p}</p><ul>{"".join(f"<li>{CHK}{esc(x)}</li>" for x in pts)}</ul>'
        f'<a class="s-btn line" href="{u}" rel="noopener">Otevřít {esc(u.split("//")[1].strip("/"))} {ico("arrow", "si ar")}</a></div></article>' for i, n, k, u, c, p, pts in X.REFS)
    apps = [a for a in site.all_apps if site.has_icon(a)][:24]
    wall = "".join(f'<a class="rv" style="--rd:{k % 6 * 50}ms" href="/{a["id"]}/" title="{esc(a["name"])}">{site.app_icon(a, 96)}<span>{esc(a["name"])}</span></a>' for k, a in enumerate(apps))
    body = (f'<section class="s-top"><div class="wrap"><p class="s-kick"><span class="dot"></span>Ukázky naší tvorby</p><h1 class="s-h1">{words("Práce, za kterou si stojíme", "si stojíme")}</h1>'
            '<p class="s-lead">Všechno na této stránce jsme navrhli, naprogramovali a sami provozujeme. Žádné vypůjčené reference: jen weby, e-shop a aplikace, které skutečně běží.</p></div></section>'
            + f'<section class="s-sec"><div class="wrap"><div class="s-refs">{refs}</div></div></section>'
            + sec("Aplikace EasyForLife", "Ekosystém vlastních aplikací pro iPhone, iPad, Mac a Apple Watch. Každá má svou stránku s popisem a obrazovkami.",
                  f'<div class="s-wall">{wall}</div><p class="s-more rv"><a class="s-btn line" href="/#apps">Celý katalog aplikací {ico("arrow", "si ar")}</a></p>', "aplikace", "s-alt")
            + sec("Vzorové weby a e-shopy", "Ukázky, jak by mohl vypadat web pro váš obor. Značky jsou smyšlené, weby plně prohlížitelné.", demos(), "ukazky")
            + band("Chcete být další referencí?", "Napište, co potřebujete postavit. Ozveme se do dvou pracovních dnů."))
    return body, [{"@context": "https://schema.org", "@type": "CollectionPage", "name": s["title"], "url": f"{CZ}/reference/", "publisher": ORG}]

def p_ukazky(site, s):
    body = (f'<section class="s-top"><div class="wrap"><p class="s-kick"><span class="dot"></span>Vzorové weby a e-shopy</p><h1 class="s-h1">{words("Ukázky, které si můžete proklikat", "proklikat")}</h1>'
            '<p class="s-lead">Šest ukázkových webů pro různé obory. Značky i texty jsou smyšlené, slouží jen jako ukázka návrhu, animací a rychlosti. E-shopy mají funkční košík, objednávka se ale nikam neodesílá.</p></div></section>'
            + sec("Weby", "", demos(False), "weby") + sec("E-shopy", "", demos(True), "eshopy")
            + band("Líbí se vám některý styl?", "Napište, která ukázka je vám nejbližší. Postavíme web přesně pro vaši značku.", "webdesign"))
    return body, [{"@context": "https://schema.org", "@type": "CollectionPage", "name": s["title"], "url": f"{CZ}/ukazky/", "publisher": ORG}]

def p_poptavka(site, s):
    opt = lambda items: "".join(f'<option value="{esc(v)}">{esc(l)}</option>' for v, l in items)
    chips = "".join(f'<label class="chip"><input type="checkbox" name="typ" value="{esc(l)}" data-id="{i}"><span>{esc(l)}</span></label>' for i, l in X.F_TYPES)
    form = (f'<form class="s-form rv" id="poptavka" data-action="/api/poptavka" data-mail="{MAIL}" novalidate>'
            f'<fieldset class="wide"><legend>O jaký projekt jde? <small>(můžete vybrat víc)</small></legend><div class="chips">{chips}</div></fieldset>'
            f'<label>Orientační rozpočet<select name="rozpocet">{opt(X.F_BUDGET)}</select></label><label>Kdy to potřebujete<select name="termin">{opt(X.F_TERM)}</select></label>'
            '<label>Jméno a příjmení<input name="jmeno" required autocomplete="name" maxlength="80"></label><label>E-mail<input name="email" type="email" required autocomplete="email" maxlength="120"></label>'
            '<label>Telefon <small>(nepovinné)</small><input name="telefon" type="tel" autocomplete="tel" maxlength="30" placeholder="+420"></label><label>Firma nebo stávající web <small>(nepovinné)</small><input name="firma" maxlength="120" autocomplete="organization"></label>'
            '<label class="wide">Popište, co potřebujete<textarea name="zprava" rows="5" required maxlength="4000" placeholder="Co má projekt umět, pro koho je, co už máte hotové…"></textarea></label>'
            '<label class="hp" aria-hidden="true">Web<input name="website" tabindex="-1" autocomplete="off"></label><input type="hidden" name="ts" value=""><input type="hidden" name="styl" value="">'
            '<label class="wide check"><input type="checkbox" name="souhlas" value="1" required><span>Souhlasím se zpracováním uvedených údajů za účelem vyřízení poptávky. <a href="/soukromi.html">Zásady ochrany soukromí</a></span></label>'
            f'<div class="wide s-send"><button type="submit" class="s-btn">Odeslat poptávku {ico("arrow", "si ar")}</button><p class="s-fmsg" role="status" aria-live="polite"></p></div></form>')
    side = ('<div class="s-side rv"><h2>Co bude následovat</h2><ol><li><b>Do 2 pracovních dnů</b> se ozveme, případně se doptáme na podrobnosti.</li>'
            '<li><b>Pošleme nabídku</b> s pevnou cenou, rozsahem a termínem.</li><li><b>Po odsouhlasení</b> začínáme. Průběh vidíte na testovací adrese.</li></ol>'
            f'<p>Raději e-mailem? <a href="mailto:{MAIL}">{MAIL}</a></p><p class="s-fine">Údaje z formuláře použijeme jen k odpovědi na vaši poptávku a přípravě nabídky. Nikomu je nepředáváme a na požádání je smažeme. Poptávka je nezávazná.</p></div>')
    body = (f'<section class="s-top"><div class="wrap"><p class="s-kick"><span class="dot"></span>Nezávazná poptávka</p><h1 class="s-h1">{words("Řekněte nám o\u00a0svém projektu", "o\u00a0svém projektu")}</h1>'
            '<p class="s-lead">Pár vět stačí. Ozveme se do dvou pracovních dnů s návrhem řešení, pevnou cenou a termínem.</p></div></section>'
            f'<section class="s-sec"><div class="wrap"><div class="s-form-grid">{form}{side}</div></div></section>')
    return body, [{"@context": "https://schema.org", "@type": "ContactPage", "name": s["title"], "url": f"{CZ}/poptavka/", "about": ORG}]

PAGES = {"webdesign": p_webdesign, "aplikace": p_aplikace, "animace": p_animace, "3d": p_3d, "data": p_data, "automatizace": p_auto,
         "reference": p_reference, "ukazky": p_ukazky, "poptavka": p_poptavka}

def write_pages(site, lang, root, pre, page):
    """Stránky služeb – zatím jen česky. Vrací položky do sitemap (jazyk, slug, jazyky)."""
    if lang != "cs":
        return []
    out = []
    for s in X.PAGES:
        body, schema = PAGES[s["id"]](site, s)
        schema.append(crumbs((s["name"], f'/{s["slug"]}/')))
        doc = page(lang, s["slug"], s["title"], s["desc"], f'<div class="studio" style="--c:{s["c"]}">{body}</div>', site.operator, langs=["cs"],
                   head=ld(*schema) + (f'<link rel="stylesheet" href="/s/tools.css?v={_v("tools.css")}">' if s["id"] in ("animace", "3d", "data") else ""), og=f's/img/og-{s["id"]}.png' if (SRC / "img" / f'og-{s["id"]}.png').exists() else None)
        site.write(f'{s["slug"]}/index.html', doc, root)
        out.append((lang, s["slug"], ["cs"]))
    return out

def home(site, lang, rest, page):
    T = lambda k: tl(k, lang)
    cs = lang == "cs"
    n = len([a for a in site.apps if not a.get("separate")])
    href = lambda s: f'/{s["slug"]}/'  # stránky služeb jsou česky
    cards = ""
    for k, s in enumerate(X.SERVICES):
        name, blurb = X.SVC_T[s["id"]][LANGS.index(lang)]
        cards += (f'<a class="h-svc rv spot k{k}" style="--c:{s["c"]};--rd:{k % 3 * 80}ms" href="{href(s)}"{"" if cs else " hreflang=cs"}><span class="h-art" aria-hidden="true">{s["art"]}</span>'
                  f'<h3>{esc(name)}</h3><p>{esc(blurb)}</p><span class="h-meta"><b>{esc(s["price"]) if cs else ""}</b>{ico("arrow", "si ar")}</span></a>')
    why = "".join(f'<article class="s-feat rv spot" style="--rd:{k * 80}ms">{ico(i)}<h3>{esc(t)}</h3><p>{esc(p)}</p></article>' for k, (i, (t, p)) in enumerate(zip(("bolt", "tag", "blocks"), T("why"))))
    facts = "".join(f"<li><b>{b}</b><span>{esc(t)}</span></li>" for b, t in zip((str(n), "6", "5"), T("facts")))
    orbit = ('<div class="h-orbit" aria-hidden="true">' + "".join(f'<div class="h-chip c{k}" style="--c:{s["c"]}">{ico(s["ico"])}</div>' for k, s in enumerate(X.SERVICES))
             + f'<div class="h-core">{V_WEB}</div></div>')
    strip = "".join(f'<a href="/ukazky/{d["id"]}/" style="--c:{d["c"]}">{pic("demo-" + d["id"], "", 800, d["h"])}<b>{esc(d["name"])}</b></a>' for d in X.DEMOS)
    body = (f'<div class="studio"><section class="s-hero h-hero" data-par><div class="s-aurora" aria-hidden="true"><i></i><i></i><i></i></div><div class="s-gridbg" aria-hidden="true"></div>'
            f'<div class="wrap s-hero-2"><div class="s-hero-t"><p class="s-kick"><span class="dot"></span>{esc(T("kick"))}</p><h1 class="s-h1">{words(T("h1"), T("h1_hl"))}</h1>'
            f'<p class="s-lead">{esc(T("lead"))}</p><p class="s-actions"><a class="s-btn" href="{ask_url(lang)}">{esc(T("cta"))} {ico("arrow", "si ar")}</a><a class="s-btn ghost" href="#sluzby">{esc(T("cta2"))}</a></p>'
            f'<ul class="s-facts">{facts}</ul></div><div class="s-hero-v">{orbit}</div></div></section>'
            + marquee(T("mq"))
            + f'<section class="s-sec" id="sluzby"><div class="wrap"><div class="s-head rv"><h2>{esc(T("svc_h"))}</h2><p>{esc(T("svc_p"))}</p></div><div class="h-svcs">{cards}</div>'
            + ("" if cs else f'<p class="s-note rv">{esc(T("cs_only"))}</p>') + "</div></section>"
            + f'<section class="s-sec s-alt"><div class="wrap"><div class="s-head rv"><h2>{esc(T("why_h"))}</h2></div><div class="s-feats c3">{why}</div></div></section>'
            + f'<section class="s-sec"><div class="wrap"><div class="s-head rv"><h2>{esc(T("demo_h"))}</h2><p>{esc(T("demo_p"))}</p></div></div><div class="h-strip rv">{strip}</div>'
            + (f'<div class="wrap"><p class="s-more rv"><a class="s-btn line" href="/reference/">Ukázky naší tvorby {ico("arrow", "si ar")}</a></p></div>' if cs else "") + "</section>"
            + f'<section class="s-sec h-eco"><div class="wrap"><div class="s-head rv"><p class="s-kick"><span class="dot"></span>{esc(T("eco_k").format(n=n))}</p><h2>{esc(T("eco_h"))}</h2><p>{esc(T("eco_p"))}</p></div></div></section></div>'
            + rest
            + f'<div class="studio"><section class="s-sec"><div class="wrap"><div class="s-band rv"><div class="s-aurora" aria-hidden="true"><i></i><i></i></div><h2>{esc(T("band_h"))}</h2><p>{esc(T("band_p"))}</p>'
            f'<p class="s-actions"><a class="s-btn" href="{ask_url(lang)}">{esc(T("cta"))} {ico("arrow", "si ar")}</a><a class="s-btn ghost" href="mailto:{MAIL}">{MAIL}</a></p></div></div></section></div>')
    cat = {"@type": "OfferCatalog", "name": "Služby EasyForLife", "itemListElement": [
        {"@type": "Offer", "itemOffered": {"@type": "Service", "name": X.SVC_T[s["id"]][0][0], "url": f'{CZ}/{s["slug"]}/'}} for s in X.SERVICES]}
    schema = [{"@context": "https://schema.org", **ORG, "@type": ["Organization", "ProfessionalService"], "description": X.H["desc"][0], "hasOfferCatalog": cat},
              {"@context": "https://schema.org", "@type": "WebSite", "name": "EasyForLife", "url": CZ + "/", "inLanguage": LANGS, "publisher": {"@id": CZ + "/#org"}}]
    return page(lang, None, T("title"), T("desc"), body, site.operator, head=ld(*schema) if cs else "")
