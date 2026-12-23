"""Web 1.12.0: učesaný úvod a služby (Co děláme → Ukázky → Ceník → Poptávka, appky zvlášť), 5 nových vzorových webů, ceník na jednom místě.
LIVE = False → ostrý web zůstává na studio.py, tato verze jen jako náhled na studio.PREVIEW_HOST (dist/nahled).
Naostro: EFL_NEXT=1 (nebo LIVE = True) – web.py pak místo studio použije tento modul."""
import json, os, pathlib, re, shutil, sys, zlib
import kampan as K
import studio as S
import studio_next_text as X
import studio_next_apps as A
from studio import esc, ico, ld, crumbs, faq_ld, ORG, CZ, MAIL, LANGS, OG_LOCALE, FONT_HEAD, PREVIEW_HOST  # noqa: F401

HERE = pathlib.Path(__file__).parent
SRC = HERE / "site" / "studio-next"
LIVE = os.environ.get("EFL_NEXT", "1") == "1"  # schváleno uživatelem 30. 11.
ON = LIVE
FULL_NAV = True  # web.py: menu celé odsud (bez starých odkazů Aplikace/Ke stažení/Podpora)
_REST = {}

def _v(p):
    return f"{zlib.crc32(p.read_bytes()):x}"

def css_link():
    return (f'<link rel="stylesheet" href="/s/next.css?v={_v(SRC / "next.css")}">'
            f'<link rel="stylesheet" href="/s/rd.css?v={_v(SRC / "rd.css")}">')

def foot():
    return (f'<script src="/s/studio.js?v={_v(S.SRC / "studio.js")}" defer></script>'
            f'<script src="/s/rd.js?v={_v(SRC / "rd.js")}" defer></script>')

def tl(key, lang):
    return X.H[key][LANGS.index(lang)]

def nav(lang, url):
    cs = lang == "cs"
    h = url(lang)
    items = [(tl("nav", lang), f"{h}#sluzby"), (tl("nav_demo", lang), "/ukazky/" if cs else f"{h}#ukazky")]
    if cs:
        items.append((tl("nav_price", lang), "/cenik/"))
    items.append((tl("nav_apps", lang), apps_url(lang, url)))
    if cs:
        items.append(("Testování", "/testovani/"))
    items.append((tl("nav_dl", lang), url(lang, "ke-stazeni" if lang in ("cs", "sk") else "download")))
    return "".join(f'<a href="{u}">{esc(n)}</a>' for n, u in items)  # na mobilu se řádek menu posouvá do strany

def apps_slug(lang):
    return "appky" if lang in ("cs", "sk") else "apps"

def apps_url(lang, url):
    """Katalog appek: /appky/ (cs), jinde /<jazyk>/apps/ (sk /sk/appky/) – úvod v ostatních jazycích už katalog nevkládá."""
    return "/appky/" if lang == "cs" else url(lang, apps_slug(lang))

APPS_ALL = {"cs": "Všechny appky", "en": "All apps", "sk": "Všetky appky", "de": "Alle Apps", "es": "Todas las apps", "pl": "Wszystkie aplikacje"}

FOOT_H = {"cs": ("Studio", "Appky", "Weby pro obory"), "en": ("Studio", "Apps", ""), "sk": ("Štúdio", "Appky", ""), "de": ("Studio", "Apps", ""),
          "es": ("Estudio", "Apps", ""), "pl": ("Studio", "Aplikacje", "")}

def footer_cols(lang, url, app_links, legal):
    """Patička studia: sloupec Studio (služby, ceník, ukázky, poptávka, e-mail), sloupec Appky, pod tím právní odkazy."""
    cs, h = lang == "cs", url(lang)
    st = [(tl("nav", lang), f"{h}#sluzby")]
    if cs:
        st += [(tl("nav_price", lang), "/cenik/"), (tl("nav_demo", lang), "/ukazky/"), (FOOT_H["cs"][2], "/pro/")]
    else:
        st += [(tl("nav_demo", lang), f"{h}#ukazky")]
    st += [(tl("cta", lang), ask_url(lang))]
    ap = [(tl("nav_apps", lang), apps_url(lang, url))] + app_links + ([("Testování", "/testovani/")] if cs else [])
    col = lambda title, items, extra="": (f'<div class="f-col"><p class="f-h">{esc(title)}</p><ul>' + "".join(f'<li><a href="{u}">{esc(n)}</a></li>' for n, u in items) + extra + "</ul></div>")
    return ('<div class="f-cols">' + col(FOOT_H[lang][0], st, f'<li><a href="mailto:{MAIL}">{MAIL}</a></li>') + col(FOOT_H[lang][1], ap) + "</div>"
            + '<p class="f-legal">' + " · ".join(f'<a href="{u}">{esc(n)}</a>' for n, u in legal) + "</p>")

NF_HOME = {"cs": "Úvodní stránka", "en": "Home page", "sk": "Úvodná stránka", "de": "Startseite", "es": "Inicio", "pl": "Strona główna"}

def nf_links(lang, url):
    """404: kromě hledání appek i cesty ke studiu (úvod, ukázky, ceník, poptávka) a do katalogu appek."""
    cs, h = lang == "cs", url(lang)
    links = [(tl("nav_demo", lang), "/ukazky/" if cs else f"{h}#ukazky")] + ([(tl("nav_price", lang), "/cenik/")] if cs else [])
    links += [(APPS_ALL[lang], apps_url(lang, url)), (tl("cta", lang), ask_url(lang))]
    return (f'<p class="x-act nf-act"><a class="x-btn" href="{h}">{esc(NF_HOME[lang])} {AR}</a>'
            + "".join(f'<a class="x-link" href="{u}">{esc(n)}</a>' for n, u in links) + "</p>")

def ask_url(lang, sluzba=""):
    return S.ask_url(lang, sluzba)

def nav_cta(lang, url):
    return f'<a class="x-btn sm nav-cta" href="{ask_url(lang)}">{esc(tl("cta", lang))}</a>'

def copy_assets(root):
    """Staré /s/ (nástroje, písma, studio.js) + nové soubory přes ně; nové ukázky → /ukazky/<slug>/."""
    S.copy_assets(root)
    shutil.copytree(SRC, root / "s", dirs_exist_ok=True, ignore=shutil.ignore_patterns("ukazky", "*.md", ".DS_Store"))
    shutil.copytree(SRC / "ukazky", root / "ukazky", dirs_exist_ok=True, ignore=shutil.ignore_patterns("*.md", ".DS_Store"))
    for f in (root / "s").glob("*.css"):  # ruční světlý/tmavý režim: tmavá pravidla jen bez data-theme=light
        t = f.read_text(encoding="utf-8")
        if "prefers-color-scheme:dark" in t:
            f.write_text(theme_css(t), encoding="utf-8")

AR = ico("arrow", "si ar")

def btn(label, href, cls=""):
    return f'<a class="x-btn {cls}" href="{href}">{label} {AR}</a>'

PIC_W = (480, 640, 960, 1280)  # menší varianty <name>-<w>.avif/.webp (náhledy ukázek) pro srcset

def _srcset(name, ext, w):
    """srcset z menších variant, které existují v site/studio-next/img, + originál."""
    vs = [f"/s/img/{name}-{x}.{ext}?v=2 {x}w" for x in PIC_W if x < w and (SRC / "img" / f"{name}-{x}.{ext}").exists()]
    return ", ".join(vs + [f"/s/img/{name}.{ext}?v=2 {w}w"]) if vs else f"/s/img/{name}.{ext}?v=2"

def pic(name, alt, w=960, h=675, lazy=True, sizes="(max-width: 760px) 92vw, 50vw"):
    l = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    a, wb = _srcset(name, "avif", w), _srcset(name, "webp", w)
    sz = f' sizes="{sizes}"' if " " in a else ""
    ws = f' srcset="{wb}"' if " " in wb else ""
    return (f'<picture><source srcset="{a}"{sz} type="image/avif"><img src="/s/img/{name}.webp?v=2"{ws}{sz} alt="{esc(alt)}" width="{w}" height="{h}"{l}></picture>')

# Fotorealistické rendery (Blender Cycles, scripts/render): site/studio-next/img/foto/<název>.avif/.webp + menší varianty
FOTO_ALT = {
    "hero-stul": "MacBook s aplikací Fakturant, iPhone s Časomírou a hodinky Garmin s ciferníkem z Ciferníkáře na dubovém stole",
    "svc-webdesign": "Notebook a telefon s e-shopem Odraz, vedle skicák a tužka",
    "svc-aplikace": "iPad a iPhone s aplikací Fakturant na stole",
    "svc-animace": "Notebook s animovaným logem EasyForLife",
    "svc-3d": "iPad s 3D modelem bytu z aplikace Prostor na vytištěném půdorysu",
    "svc-data": "Notebook a telefon s přehledem obratu a zisku firmy",
    "svc-automatizace": "Notebook s ukázkou automatického zpracování faktury",
    "row-fakturant": "Fakturant na Macu, iPadu a iPhonu",
    "row-plakatnik": "Plakátník na Macu, iPadu a iPhonu",
    "row-komander": "Komandér na Macu, iPadu a iPhonu",
}

# 23. 12.: karty ukázek a /ukazky/ zpět s ostrými screenshoty v rámečcích (Blender zařízení na mobilu působila divně)
RENDER_KARTY = False

def has_foto(name):
    return (SRC / "img" / "foto" / f"{name}.webp").exists()

def foto(name, w=1600, h=1000, lazy=True, sizes="(max-width: 760px) 92vw, 50vw", alt=None):
    return pic("foto/" + name, FOTO_ALT.get(name, "") if alt is None else alt, w, h, lazy, sizes)

def mark(text, hl):
    """Nadpis s ručně podtrženou částí (SVG tah)."""
    a, _, b = text.partition(hl)
    if not _:
        return esc(text)
    return (f'{esc(a)}<span class="x-hl">{esc(hl)}<svg viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true">'
            f'<path d="M3 13C60 5 120 4 180 7s90 5 114 2"/></svg></span>{esc(b)}').replace("e-shop", '<span class="nw">e-shop</span>')

def head(k, h, p="", sid=""):
    return (f'<header class="x-head rv"{f" id={sid}" if sid else ""}><p class="x-k">{k}</p><h2>{h}</h2>{f"<p>{p}</p>" if p else ""}</header>')

def svc_price(sid):
    return f'web {X.START["webdesign"]} · e-shop {X.START["eshop"]}' if sid == "webdesign" else X.START[sid]

def nb(t):
    return re.sub(r"(\d) (?=\d|Kč)", "\\1\u00a0", esc(t))

def vl(t):
    """Česká typografie: jednopísmenné předložky a spojky nenechat na konci řádku."""
    return re.sub(r"(?<![\w\u00C0-\u017F])([AIKOSUVZaikosuvz]) ", "\\1\u00a0", esc(t))

def packages(keys, sid):
    out = ""
    for key in keys:
        for k, p in enumerate(X.PRICES[key]):
            li = "".join(f"<li>{nb(x)}</li>" for x in p["inc"])
            out += (f'<article class="x-pkg rv" style="--rd:{k * 60}ms"><div class="x-pkg-h"><h3>{esc(p["name"])}</h3><p class="x-amt">{nb(p["price"])}</p>'
                    f'<p class="x-term">{esc(p["term"])}</p></div><ul>{li}</ul><p class="x-extra"><b>Navíc:</b> {nb(p["extra"])}</p>'
                    f'<a class="x-link" href="{ask_url("cs", sid)}">Chci nabídku {AR}</a></article>')
    return f'<div class="x-pkgs">{out}</div>'

def fixed_box():
    items = "".join(f'<div><h3>{esc(t)}</h3><p>{esc(p)}</p></div>' for t, p in X.FIXED)
    return f'<aside class="x-fixed rv" id="pevna-cena"><h2>Co znamená pevná cena</h2><div class="x-fixed-g">{items}</div></aside>'

def steps():
    return '<ol class="x-steps">' + "".join(f'<li class="rv" style="--rd:{k * 70}ms"><b>{k + 1}</b><h3>{esc(t)}</h3><p>{esc(p)}</p></li>' for k, (t, p) in enumerate(X.STEPS)) + "</ol>"

# ---------- galerie vzorových webů (7. 12.: bento mřížka, živé smyčky, filtr) ----------
# pořadí a velikost dlaždic v mřížce; ukázky, které tu nejsou, se přidají na konec jako „m“
WG_ORDER = [("odraz", "xl"), ("pasticka", "tall"), ("propadlo", "m"), ("lizanda", "m"), ("bujarka", "m"),
            ("rastr", "w5"), ("vila-lom", "w7"), ("pomalu", "band")]
WG_TECH = {  # technologie podle skutečného kódu ukázky (redesign 12/2026)
    "rastr": ["Canvas 2D ve dvou barvách", "Soutisk řízený scrollem"], "pomalu": ["Košík", "Obálka z linorytu"],
    "propadlo": ["Mapa hloubky + WebGL", "Kamera řízená scrollem"], "vila-lom": ["Fotka s hloubkou (WebGL)", "Kalkulačka rezervace"],
    "bujarka": ["SVG ilustrace", "Košík", "Kořeny rostou scrollem"], "lizanda": ["View Transitions", "Konfigurátor kornoutu"],
    "pasticka": ["3D rendery z Blenderu", "Rezervace stolu"], "odraz": ["360° model z Blenderu", "Košík a sklad"],
}
WG_LOOP = SRC / "img" / "loop"

def _wg_items():
    by = {d["id"]: d for d in X.DEMOS}
    out = [(by[i], z) for i, z in WG_ORDER if i in by]
    return out + [(d, "m") for d in X.DEMOS if d["id"] not in dict(WG_ORDER)]

WG_SIZES = {"rail": "(max-width: 760px) 90vw, 460px", "xl": "(max-width: 760px) 92vw, 60vw", "band": "(max-width: 760px) 92vw, 60vw",
            "w7": "(max-width: 760px) 92vw, 55vw", "m": "(max-width: 760px) 92vw, 34vw"}

WG_L = {"cs": ("Prohlédnout", "Chci něco podobného"), "sk": ("Pozrieť", "Chcem niečo podobné")}

def wg_tile(d, k, size="m", lazy=True, lang="cs"):
    go, want = WG_L.get(lang, ("View", "I want something similar"))
    kind = "E-shop" if d["shop"] else "Web"
    did = d["id"]
    loop = WG_LOOP / f"{did}.mp4"
    vid = (f'<video class="x-wt-v" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="/s/img/loop/{did}.mp4?v={_v(loop)}"></video>'
           if loop.exists() else "")
    tags = "".join(f"<li>{esc(t)}</li>" for t in WG_TECH.get(did, []))
    ask = f'/poptavka/?sluzba=webdesign&amp;styl={esc("Jako ukázka " + d["name"])}' if lang == "cs" else ask_url(lang)
    return (f'<article class="x-wt z-{size} rv" style="--c:{d["c"]};--rd:{k % 3 * 70}ms" data-kind="{"eshop" if d["shop"] else "web"}">'
            f'<div class="x-wt-win" aria-hidden="true"><span class="x-wt-bar"><i></i><i></i><i></i><em>{did}.cz</em>'
            + ('<b class="x-wt-live"><span></span>Živě</b>' if vid else "") + '</span>'
            f'<span class="x-wt-m">{pic("demo-" + did, "", lazy=lazy, sizes=WG_SIZES.get(size, WG_SIZES["m"]))}{vid}</span></div>'
            f'<div class="x-wt-t"><p class="x-wt-k"><span>{k + 1:02d}</span>{kind} · {esc(d["style"])}</p>'
            f'<h3><a class="x-wt-a" href="/ukazky/{did}/">{esc(d["name"])}</a></h3><p class="x-wt-o">{esc(d["kind"])}</p>'
            f'<p class="x-wt-d">{esc(d["text"])}</p><ul class="x-wt-tags" aria-label="Použité technologie">{tags}</ul>'
            f'<p class="x-wt-f"><span class="x-wt-go">{go} {AR}</span><a class="x-wt-cta" href="{ask}">{want}</a></p></div></article>')

def wg_script():
    return f'<script src="/s/wgal.js?v={_v(SRC / "wgal.js")}" defer></script>'

def demos(mode="grid", filt=False, lang="cs"):
    """Vzorové weby – stejný vzhled všude: grid = bento mřížka (Ukázky, Weby a e-shopy), rail = vodorovný pás (úvod)."""
    items = _wg_items()
    tiles = "".join(wg_tile(d, k, z if mode == "grid" else "rail", lazy=not (mode == "grid" and k == 0), lang=lang) for k, (d, z) in enumerate(items))
    bar = ""
    if filt:
        n_shop = sum(1 for d, _ in items if d["shop"])
        bar = ('<div class="x-wg-f" role="group" aria-label="Filtr vzorových webů">'
               f'<button type="button" data-f="all" aria-pressed="true">Vše <span>{len(items)}</span></button>'
               f'<button type="button" data-f="web" aria-pressed="false">Weby <span>{len(items) - n_shop}</span></button>'
               f'<button type="button" data-f="eshop" aria-pressed="false">E-shopy <span>{n_shop}</span></button></div>')
    return f'{bar}<div class="x-wg {mode}">{tiles}</div>{wg_script()}'

def faq(items):
    return ('<section class="x-sec"><div class="wrap x-split">' + head("Otázky", "Časté otázky")
            + '<div class="x-faq">' + "".join(f'<details class="rv"><summary>{esc(q)}<i></i></summary><p>{esc(a)}</p></details>' for q, a in items) + "</div></div></section>")

def band(sid=""):
    return (f'<section class="x-band"><div class="wrap"><h2>{esc(X.H["band_h"][0])}</h2><p>{esc(X.H["band_p"][0])}</p>'
            f'<p class="x-act">{btn(X.H["cta_long"][0], ask_url("cs", sid), "inv")}<a class="x-link inv" href="mailto:{MAIL}">{MAIL}</a></p></div></section>')

def top(k, h1, lead, sid="", hl="", img=None):
    txt = (f'<p class="x-k">{k}</p><h1>{mark(h1, hl) if hl else esc(h1)}</h1><p class="x-lead">{esc(lead)}</p>'
           + (f'<p class="x-act">{btn("Napsat poptávku", ask_url("cs", sid))}<a class="x-link" href="/cenik/#{sid}">Ceník</a></p>' if sid else ""))
    if img and has_foto(img):
        return (f'<section class="x-top x-top-f"><div class="wrap"><div class="x-top-t">{txt}</div>'
                f'<figure class="x-foto">{foto(img, lazy=False, sizes="(max-width: 900px) 92vw, 46vw")}</figure></div></section>')
    return f'<section class="x-top"><div class="wrap">{txt}</div></section>' 

# ---------- interaktivní ukázky (převzaté z 1.11) ----------
def _toy(kind):
    if kind == "animace":
        pal = [("#151412", "#f3efe6", "#e4572e", "Tmavá s oranžovou"), ("#0b1020", "#e8f0ff", "#3fd0ff", "Noční modrá"), ("#fff4e0", "#1d1630", "#ff3d7f", "Světlá s růžovou"),
               ("#0f2a1d", "#f2ffe9", "#b6f23a", "Lesní se žlutozelenou"), ("#1b0b2e", "#fff1fb", "#ff9f1c", "Fialová s oranžovou")]
        ratios = [("16:9", "Na šířku 16:9"), ("1:1", "Čtverec 1:1"), ("9:16", "Na výšku 9:16")]
        return ('<div class="t-anim" data-ar="16:9"><div class="t-stage"><canvas id="an-c" width="960" height="540" role="img" aria-label="Náhled animace"></canvas>'
                '<span class="an-prog" aria-hidden="true"><i></i></span></div>'
                '<div class="t-ctl"><label class="wide">Váš text<input id="an-text" maxlength="40" value="Vaše značka" autocomplete="off"></label>'
                '<fieldset class="wide"><legend>Styl animace</legend><div class="cfg-row" id="an-styles">'
                + "".join(f'<button type="button" data-v="{i}" aria-pressed="{"true" if k == 0 else "false"}">{n}</button>' for k, (i, n) in enumerate(X.ANIM_STYLES))
                + '</div></fieldset><fieldset class="wide"><legend>Formát</legend><div class="cfg-row" id="an-ratio">'
                + "".join(f'<button type="button" data-v="{v}" aria-pressed="{"true" if k == 0 else "false"}">{n}</button>' for k, (v, n) in enumerate(ratios))
                + '</div></fieldset><fieldset class="wide"><legend>Barevná paleta</legend><div class="an-pal" id="an-pal">'
                + "".join(f'<button type="button" data-p="{k}" aria-pressed="{"true" if k == 0 else "false"}" aria-label="Paleta: {n}" title="{n}" style="--b:{b};--f:{f};--a:{a}"></button>' for k, (b, f, a, n) in enumerate(pal))
                + '</div></fieldset><label>Pozadí<input type="color" id="an-bg" value="#151412"></label><label>Text<input type="color" id="an-fg" value="#f3efe6"></label>'
                '<label>Akcent<input type="color" id="an-ac" value="#e4572e"></label><label>Tempo<input type="range" id="an-speed" min="0.5" max="2" step="0.1" value="1"></label>'
                '<label>Video<select id="an-fps"><option value="60">60 snímků/s</option><option value="30">30 snímků/s</option></select></label>'
                '<label class="an-chk"><input type="checkbox" id="an-alpha"><span>Obrázek s průhledným pozadím</span></label>'
                '<div class="t-btns wide"><button type="button" class="s-btn sm" id="an-play">Přehrát znovu</button><button type="button" class="s-btn sm line" id="an-rec">Stáhnout video</button>'
                '<button type="button" class="s-btn sm line" id="an-png">Stáhnout obrázek</button><button type="button" class="s-btn sm line" id="an-link">Zkopírovat odkaz</button></div>'
                '<p class="t-msg wide" id="an-msg" role="status" aria-live="polite"></p></div></div>', "anim.js",
                "Napište název firmy, zvolte styl, formát a barvy. Animace se vykreslí ve vašem prohlížeči, video i obrázek si stáhnete v plném rozlišení.")
    if kind == "logo":
        fx = (("sestaveni", "Sestavení z dílů"), ("kresba", "Kresba tahů"), ("preliv", "Světelný přeliv"), ("clona", "Clona"), ("castice", "Z částic"))
        return ('<div class="t-anim t-logo"><div class="t-stage"><canvas id="lg-c" width="960" height="540" role="img" aria-label="Animace loga" title="Klepnutím přehrajete znovu"></canvas>'
                '<span class="an-prog" aria-hidden="true"><i></i></span></div>'
                '<div class="t-ctl"><fieldset class="wide"><legend>Logo</legend><div class="cfg-row" id="lg-logo">'
                '<button type="button" data-v="ef" aria-pressed="true">EasyForLife</button><button type="button" data-v="lf" aria-pressed="false">Lukáš Ochrana – fotograf</button></div></fieldset>'
                '<fieldset class="wide"><legend>Animace</legend><div class="cfg-row" id="lg-fx">'
                + "".join(f'<button type="button" data-v="{i}" aria-pressed="{"true" if k == 0 else "false"}">{n}</button>' for k, (i, n) in enumerate(fx))
                + '</div></fieldset><fieldset class="wide"><legend>Pozadí</legend><div class="cfg-row" id="lg-bg"><button type="button" data-v="light" aria-pressed="true">Světlé</button>'
                '<button type="button" data-v="dark" aria-pressed="false">Tmavé</button></div></fieldset>'
                '<div class="t-btns wide"><button type="button" class="s-btn sm" id="lg-play">Přehrát znovu</button><button type="button" class="s-btn sm line" id="lg-rec">Stáhnout video</button></div>'
                '<p class="t-msg wide" id="lg-msg" role="status" aria-live="polite"></p>'
                '<p class="t-note wide">Skutečná loga: naše studio EasyForLife a fotograf Lukáš Ochrana (luksafoto.cz). Stejně rozhýbeme i vaše logo – z vektoru, žádné rozmazané pixely.</p></div></div>',
                "logo.js", "Animace skutečných log. Vyberte logo a styl, video si stáhnete ve Full HD.")
    if kind == "3d":
        sun = '<svg class="s" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        moon = '<svg class="m" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/></svg>'
        seg = lambda gid, label, items, first: (f'<div class="cfg-row" id="{gid}" role="group" aria-label="{label}">'
                + "".join(f'<button type="button" data-v="{i}" aria-pressed="{"true" if i == first else "false"}">{n}</button>' for i, n in items) + "</div>")
        return ('<div class="t-3d"><div class="t-stage p3-stage"><canvas id="p3-gl" width="960" height="600" tabindex="0" role="application" aria-roledescription="3D náhled" '
                'aria-label="3D model z půdorysu. Tažením nebo šipkami otáčíte, plus a minus přibližuje."></canvas>'
                '<div class="p3-hud"><div class="p3-seg" id="p3-view" role="group" aria-label="Pohled">'
                + "".join(f'<button type="button" data-v="{i}" aria-pressed="{"true" if i == "top" else "false"}">{n}</button>' for i, n in (("top", "Nadhled"), ("iso", "Izometrie"), ("walk", "Průchod")))
                + f'</div><button type="button" class="p3-ico" id="p3-night" aria-pressed="false" aria-label="Noční osvětlení" title="Den / noc">{sun}{moon}</button></div>'
                '<p class="t-hint" id="p3-hint">Tažením otáčejte · kolečkem nebo dvěma prsty přibližujte</p></div>'
                '<div class="t-ctl"><fieldset class="wide"><legend>Ukázkový půdorys</legend><div class="cfg-row" id="p3-presets">'
                + "".join(f'<button type="button" data-v="{i}"{" aria-pressed=true" if k == 0 else ""}>{n}</button>' for k, (i, n) in enumerate(X.PLAN_PRESETS))
                + '</div></fieldset><fieldset class="wide"><legend>Kreslení do půdorysu</legend>'
                + seg("p3-tool", "Nástroj", (("w", "Zeď"), ("d", "Dveře"), ("o", "Okno")), "w")
                + '</fieldset><div class="wide t-2d"><canvas id="p3-2d" width="480" height="360" aria-label="Půdorys: tažením nakreslíte novou zeď"></canvas>'
                '<p class="t-hint">Zeď táhněte v mřížce, dveře a okna vložíte klepnutím na zeď</p></div>'
                '<fieldset class="wide"><legend>Podlahy</legend>'
                + seg("p3-floor", "Podlahy", (("auto", "Podle místností"), ("wood", "Dřevo"), ("tile", "Dlažba"), ("carpet", "Koberec"), ("conc", "Stěrka")), "auto")
                + '</fieldset><label>Výška stěn<input type="range" id="p3-h" min="1.2" max="3.2" step="0.1" value="2.6"></label><label>Barva stěn<input type="color" id="p3-col" value="#ece6da"></label>'
                '<div class="wide t-file"><span>Vlastní půdorys jako podklad (zůstane jen ve vašem prohlížeči)</span><label class="s-btn sm line"><input type="file" id="p3-file" accept="image/*">Nahrát obrázek půdorysu</label></div>'
                '<div class="t-btns wide"><button type="button" class="s-btn sm line" id="p3-furn" aria-pressed="true">Nábytek</button><button type="button" class="s-btn sm line" id="p3-cut" aria-pressed="true">Řez stěn</button><button type="button" class="s-btn sm line" id="p3-spin" aria-pressed="false">Otáčet</button>'
                '<button type="button" class="s-btn sm line" id="p3-undo">Zpět</button><button type="button" class="s-btn sm line" id="p3-clear">Smazat vše</button></div>'
                '<p class="t-msg wide" id="p3-msg" role="status" aria-live="polite"></p></div></div>',
                "plan3d.js", "Vyberte půdorys a prohlédněte si ho z nadhledu, v izometrii nebo ho projděte. Okna, dveře, podlahy, nábytek i noční osvětlení – a do půdorysu můžete přikreslit vlastní zdi, dveře a okna.")
    if kind == "data":
        return ('<div class="t-dash" id="dash"><p class="t-hint">Firemní přehled se načítá…</p></div>', "dash.js",
                "Filtrujte období, kanál a kategorie, přepínejte metriky, klepněte na měsíc nebo produkt a zapněte porovnání s loňskem. Firma i čísla jsou smyšlené.")
    if kind == "automatizace":
        return ('<div class="t-auto" id="auto"><p class="t-hint">Animované ukázky automatizace se načítají…</p></div>', "auto.js",
                "Čtyři postupy, které firmám ušetří nejvíc času. Klikejte, schvalujte v mobilu a sledujte, co se stane samo. Data jsou smyšlená, nic se neodesílá.")
    return None

def _box(kind):
    inner, script, lead = _toy(kind)
    return f'<div class="s-tool rv" data-lazy="/s/{script}?v={_v(S.SRC / script)}">{inner}</div>'

def _anim_boxes():
    """Animace: nahoře animovaná loga, pod nimi animovaný nápis."""
    return (f'<h3 class="x-subt">Animované logo</h3>{_box("logo")}'
            f'<h3 class="x-subt">Animovaný nápis</h3><p class="x-subp">Napište název, vyberte jeden z pěti stylů. Video i obrázek si stáhnete.</p>{_box("animace")}')

def tool_box(kind):
    """Jen samotná interaktivní ukázka (bez sekce a nadpisu) – pro stránku /ukazky/."""
    return _anim_boxes() if kind == "animace" else _box(kind)

def tool(kind):
    t = _toy(kind)
    if not t:
        return ""
    inner, script, lead = t
    body = _anim_boxes() if kind == "animace" else f'<div class="s-tool rv" data-lazy="/s/{script}?v={_v(S.SRC / script)}">{inner}</div>'
    if kind == "animace":
        lead = "Nahoře naše skutečná loga v pěti animacích, pod nimi animovaný nápis s vaším textem. Vše běží ve vašem prohlížeči."
    return (f'<section class="x-sec x-toolsec" id="ukazka"><div class="wrap">{head("Vyzkoušejte", "Zkuste si to hned", lead)}{body}</div></section>')

# ---------- stránky ----------
def p_service(site, s):
    sid = s["id"]
    h1, lead, feats, qa = X.SVC[sid]
    n = [x["id"] for x in X.SERVICES].index(sid) + 1
    dl = "".join(f'<div class="rv"><dt>{esc(t)}</dt><dd>{esc(p)}</dd></div>' for t, p in feats)
    keys = ["webdesign", "eshop"] if sid == "webdesign" else [sid]
    extra = ""
    more = f'<p class="x-more"><a class="x-link" href="/ukazky/#{CAT_OF[sid]}">Další ukázky: {esc(s["name"])} {AR}</a></p>'
    if sid == "webdesign":
        extra = f'<section class="x-sec x-alt" id="ukazky"><div class="wrap">{head("Ukázky", X.H["demo_h"][0], X.H["demo_p"][0])}{demos("grid", True)}{more}</div></section>'
        extra += (f'<section class="x-sec" id="obory"><div class="wrap">{head("Weby z krabice", "Weby pro váš obor", "Hotové vzorové weby pro řemeslníky a živnostníky. Naplníme je vaším názvem, texty, barvou a fotkami, Web z krabice " + nb(X.PRICES["webdesign"][0]["price"]) + ".")}'
                  f'{K.tiles()}<p class="x-more"><a class="x-link" href="/pro/">Všechny obory {AR}</a></p></div></section>')
    if sid == "aplikace":
        shots = "".join(f'<figure class="rv"><img src="/shots/{a}/{m}.webp" alt="{esc(alt)}" width="460" height="996" loading="lazy" decoding="async"><figcaption>{esc(alt)}</figcaption></figure>'
                        for a, m, alt in S.X.APP_SHOTS)
        extra = f'<section class="x-sec x-alt"><div class="wrap">{head("Z naší dílny", "Obrazovky z našich aplikací", "Stejné díly použijeme i ve vaší aplikaci.")}<div class="x-shots" tabindex="0" role="region" aria-label="Obrazovky z našich aplikací">{shots}</div><p class="x-more x-act"><a class="x-link" href="/appky/">Všechny naše appky</a><a class="x-link" href="/ukazky/#aplikace">Další ukázky: Aplikace {AR}</a></p></div></section>'
    body = (top(f"{n:02d} / 06 · {s['name']}", h1, lead, sid, img=f"svc-{sid}")
            + f'<section class="x-sec"><div class="wrap x-split">{head("V ceně", "Co dostanete")}<dl class="x-dl">{dl}</dl></div></section>'
            + (tool(sid)[:-len("</div></section>")] + more + "</div></section>" if tool(sid) and sid not in ("webdesign", "aplikace") else tool(sid)) + extra
            + f'<section class="x-sec" id="cenik"><div class="wrap">{head("Ceník", "Kolik to stojí", f"Ceny jsou spodní hranice balíčků. {X.AI_NOTE} Přesnou pevnou cenu dostanete v nabídce. {X.VAT}")}'
            + packages(keys, sid) + '<p class="x-more"><a class="x-link" href="/cenik/#pevna-cena">Co znamená pevná cena</a></p></div></section>'
            + faq(qa) + band(sid))
    offers = [{"@type": "Offer", "name": p["name"], "priceCurrency": "CZK", "url": f'{CZ}/{s["slug"]}/',
               **({"priceSpecification": {"@type": "PriceSpecification", "priceCurrency": "CZK", "minPrice": int(m.group().replace(" ", ""))}} if (m := re.search(r"\d[\d ]*\d", p["price"])) else {})}
              for k in keys for p in X.PRICES[k]]
    schema = {"@context": "https://schema.org", "@type": "Service", "name": s["name"], "serviceType": s["name"], "description": s["desc"], "url": f'{CZ}/{s["slug"]}/',
              "provider": ORG, "areaServed": "CZ", "offers": offers}
    return body, [schema, faq_ld(qa)]

def p_kutnahora(site, s):
    """Místní stránka pro hledání „tvorba webových stránek Kutná Hora“ (11. 12. 2026)."""
    feats = [("Osobně, ne přes call centrum", "Sídlíme v Kutné Hoře. Na schůzku přijedeme k vám do firmy nebo se potkáme ve městě, v Kolíně či Čáslavi."),
             ("Grafika na míru", "Žádná šablona z katalogu. Web kreslíme pro vaši značku, s animacemi a fotkami, které dávají smysl."),
             ("Rychlý a vidět v Googlu", "Rychlé načítání na mobilu, správné titulky a popisy, mapa, strukturovaná data a napojení na Profil firmy na Googlu a Firmy.cz."),
             ("Pevná cena předem", f"Web z krabice od {X.PRICES['webdesign'][0]['price']}, firemní web i e-shop s cenou a termínem v nabídce do dvou pracovních dnů."),
             ("Úpravy zvládnete sami", "Novinky, ceník nebo fotky upravíte bez programátora. Když nebudete mít čas, uděláme to za vás."),
             ("Hosting a péče", "Web běží na našem serveru v Česku. Zálohy, zabezpečení a aktualizace hlídáme my.")]
    dl = "".join(f'<div class="rv"><dt>{esc(t)}</dt><dd>{esc(p)}</dd></div>' for t, p in feats)
    refs = [("motobaterie.cz", "https://motobaterie.cz/", "E-shop s bateriemi pro motorky: vlastní řešení, import dodavatelů, hlídání cen."),
            ("motokoutek.cz", "https://motokoutek.cz/", "E-shop s díly: výběr značka → objem → rok → model."),
            ("luksafoto.cz", "https://luksafoto.cz/", "Web fotografa Lukáše Ochrany s portfoliem svateb, portrétů a firemních fotek.")]
    rl = "".join(f'<div class="rv"><dt><a class="x-link" href="{u}" rel="noopener">{esc(n)}</a></dt><dd>{esc(t)}</dd></div>' for n, u, t in refs)
    area = "Kutná Hora, Kolín, Čáslav, Uhlířské Janovice, Zruč nad Sázavou, Sedlec, Malín, Nové Dvory, Zbraslavice a další obce Kutnohorska a Kolínska"
    qa = [("Děláte weby jen pro Kutnou Horu?", "Ne, pracujeme pro celé Česko. Pro firmy z Kutné Hory, Kolína a Čáslavi ale rádi přijedeme osobně."),
          ("Kolik stojí webová stránka?", f"Web z krabice pro řemeslníky a živnostníky od {X.PRICES['webdesign'][0]['price']}. Firemní web a e-shop podle rozsahu, vždy s pevnou cenou předem. Podrobnosti najdete v ceníku."),
          ("Jak dlouho tvorba webu trvá?", "Web z krabice obvykle do týdne od dodání podkladů, firemní web několik týdnů. Přesný termín je v nabídce."),
          ("Pomůžete i s Googlem a Mapami?", "Ano. Nastavíme Profil firmy na Googlu, zápis na Firmy.cz a web připravíme tak, aby ho vyhledávače dobře četly.")]
    body = (top("Kutná Hora a okolí", "Tvorba webových stránek v Kutné Hoře", "Webové stránky a e-shopy pro firmy, řemeslníky a živnostníky z Kutné Hory, Kolína a Čáslavi. Vlastní grafika, rychlý web a pevná cena předem.", "webdesign")
            + f'<section class="x-sec"><div class="wrap x-split">{head("Proč my", "Web od souseda z Kutné Hory")}<dl class="x-dl">{dl}</dl></div></section>'
            + f'<section class="x-sec x-alt" id="ukazky"><div class="wrap">{head("Ukázky", "Vzorové weby", "Každý vzorový web má jinou grafiku. Podobně postavíme i ten váš.")}{demos("grid", True)}'
            + f'<p class="x-more"><a class="x-link" href="/ukazky/">Všechny ukázky {AR}</a></p></div></section>'
            + f'<section class="x-sec"><div class="wrap x-split">{head("Reference", "Naše weby a e-shopy v provozu")}<dl class="x-dl">{rl}</dl></div></section>'
            + f'<section class="x-sec x-alt"><div class="wrap">{head("Weby z krabice", "Hotové weby pro váš obor", "Instalatér, elektrikář, kadeřnictví, truhlář… Vzorový web naplníme vaším názvem, texty a fotkami.")}{K.tiles()}'
            + f'<p class="x-more"><a class="x-link" href="/pro/">Všechny obory {AR}</a></p></div></section>'
            + f'<section class="x-sec" id="cenik"><div class="wrap">{head("Ceník", "Kolik to stojí", f"Ceny jsou spodní hranice balíčků. Přesnou pevnou cenu dostanete v nabídce. {X.VAT}")}'
            + packages(["webdesign", "eshop"], "webdesign") + '<p class="x-more"><a class="x-link" href="/webdesign/">Vše o tvorbě webů a e-shopů</a></p></div></section>'
            + f'<section class="x-sec x-alt"><div class="wrap">{head("Kde působíme", "Kutnohorsko, Kolínsko a celé Česko", area + ".")}</div></section>'
            + faq(qa) + band("webdesign"))
    schema = {"@context": "https://schema.org", "@type": "Service", "name": "Tvorba webových stránek Kutná Hora", "serviceType": "Tvorba webových stránek",
              "description": s["desc"], "url": f'{CZ}/{s["slug"]}/', "provider": ORG, "areaServed": ORG["areaServed"]}
    return body, [schema, faq_ld(qa)]

CAT_OF = {"webdesign": "weby", "aplikace": "aplikace", "animace": "animace", "3d": "3d", "data": "data", "automatizace": "automatizace"}
CATS = [  # id kotvy, služba, krátký název, nadpis, popis
    ("weby", "webdesign", "Weby a e-shopy", "Každý web jinak. Žádná šablona.",
     "Vzorové weby pro smyšlené značky: každý stojí na jiném písmu, barvách, navigaci a pohybu. Pod nimi projekty, které skutečně běží."),
    ("aplikace", "aplikace", "Aplikace", "Obrazovky z našich aplikací.",
     "Jedna aplikace, tři zařízení: iPhone, iPad i Mac. Stejná data, rozložení vždy na míru obrazovce."),
    ("animace", "animace", "Animace", "Logo, které se umí představit.",
     "Skutečná loga v pěti animacích: kresba tahů, sestavení z dílů, světelný přeliv, clona a částice. Pod nimi animovaný nápis s vaším textem. Video si stáhnete."),
    ("3d", "3d", "3D z půdorysu", "Z plánku prostor, kterým se dá projít.",
     "Okna, dveře, podlahy, nábytek, světlo a stíny. Otáčejte, přepněte na noc nebo projděte byt v pohledu z očí. Zdi si můžete i dokreslit."),
    ("data", "data", "Firemní data", "Kam tečou peníze, na jedné obrazovce.",
     "Smyšlená pražírna kávy se třemi kanály. Filtrujte období, kanál i kategorie, přepínejte metriky, proklikněte se do měsíce nebo produktu a porovnejte s loňskem."),
    ("automatizace", "automatizace", "Automatizace", "Rutina, která se udělá sama.",
     "Faktura z e-mailu se sama zaúčtuje a zaplatí, dovolená se schválí jedním klepnutím, zboží se objedná samo a objednávka z e-shopu doběhne až do účetnictví. Vyzkoušejte si to."),
]

def gallery():
    """Aplikace: tři appky, každá v jednom řádku na iPhonu, iPadu a Macu."""
    out = ""
    for k, r in enumerate(A.APP_ROWS):
        devs = "".join(f'<figure class="x-app {d}" style="--rd:{i * 90}ms"><span class="x-dev">{pic("apps/" + r["id"] + "-" + d, r["app"] + ": " + cap, w, h)}</span>'
                       f'<figcaption>{"iPhone" if d == "iphone" else "iPad" if d == "ipad" else "Mac"}</figcaption></figure>'
                       for i, (d, w, h, cap) in enumerate(r["shots"]))
        tag = '<em>pro firmy</em>' if r["biz"] else '<em>pro každý den</em>'
        if RENDER_KARTY and has_foto("row-" + r["id"]):
            devs = f'<figure class="x-foto">{foto("row-" + r["id"], sizes="(max-width: 900px) 92vw, 60vw")}<figcaption>iPhone, iPad a Mac</figcaption></figure>'
        out += (f'<article class="x-arow rv" style="--c:{r["c"]}"><header><h3>{esc(r["app"])}</h3>{tag}<p>{esc(r["lead"])}</p></header>'
                f'<div class="{"x-trio" if "x-foto" not in devs else "x-arow-f"}">{devs}</div></article>')
    return f'<div class="x-arows">{out}</div><p class="x-note">Snímky jsou z našich aplikací s ukázkovými daty.</p>'

def uk_hero():
    """Úvod přehledu ukázek: text s čísly + živá koláž nejlepších ukázek (vpravo, na mobilu pod textem)."""
    by = {d["id"]: d for d in X.DEMOS}
    picks = [i for i in ("odraz", "pasticka", "propadlo", "lizanda") if i in by]
    cards = ""
    for k, i in enumerate(picks):
        d = by[i]
        loop = WG_LOOP / f"{i}.mp4"
        vid = (f'<video class="x-wt-v" muted loop playsinline preload="none" data-auto data-src="/s/img/loop/{i}.mp4?v={_v(loop)}"></video>'
               if k == 0 and loop.exists() else "")
        cards += (f'<a class="x-uc u{k}" href="/ukazky/{i}/" style="--c:{d["c"]}" tabindex="-1"><span class="x-wt-bar"><i></i><i></i><i></i><em>{i}.cz</em></span>'
                  f'<span class="x-wt-m">{pic("demo-" + i, "", lazy=k > 0)}{vid}</span><b>{esc(d["name"])}</b></a>')
    app = A.APP_ROWS[0]
    cards += (f'<a class="x-uc uph" href="#aplikace" style="--c:{app["c"]}" tabindex="-1">'
              f'{pic("apps/" + app["id"] + "-iphone", "", 600, 1304)}</a>')
    n_int = len([c for c in CATS if c[0] not in ("weby", "aplikace")])
    nums = [(len(X.DEMOS), "vzorových webů"), (len(X.REFS), "projekty naostro"), (len(A.APP_ROWS), "appky na 3 zařízeních"), (n_int, "ukázky na vyzkoušení")]
    nl = "".join(f'<li><b>{n}</b><span>{esc(t)}</span></li>' for n, t in nums)
    return (f'<section class="x-uh"><div class="wrap x-uh-g"><div class="x-uh-t"><p class="x-k">Ukázky a reference</p>'
            f'<h1>{mark("Ukázky všeho, co děláme.", "všeho, co děláme.")}</h1>'
            '<p class="x-lead">Weby, aplikace, animace, 3D, firemní přehledy i automatizace. Většinu si rovnou vyzkoušíte: běží ve vašem prohlížeči a nic se neodesílá.</p>'
            f'<ul class="x-uh-n">{nl}</ul>'
            f'<p class="x-act">{btn("Chci něco podobného", ask_url("cs"))}<a class="x-link" href="#weby">Prohlédnout weby</a></p></div>'
            f'<div class="x-uh-c" aria-hidden="true">{cards}</div></div></section>')

def p_ukazky(site, s):
    refs = "".join(
        f'<article class="x-wt x-rf rv" style="--c:{c};--rd:{k * 70}ms"><div class="x-wt-win" aria-hidden="true"><span class="x-wt-bar"><i></i><i></i><i></i><em>{esc(u.split("//")[1].strip("/"))}</em>'
        f'<b class="x-wt-live on"><span></span>Běží naostro</b></span><span class="x-wt-m">{S.pic("ref-" + i, "", 1200, 750)}</span></div>'
        f'<div class="x-wt-t"><p class="x-wt-k">{esc(kd)}</p><h3><a class="x-wt-a" href="{u}" rel="noopener">{esc(n)}</a></h3><p class="x-wt-d">{esc(p)}</p>'
        f'<ul class="x-rf-p">' + "".join(f"<li>{esc(x)}</li>" for x in pts) + f'</ul><p class="x-wt-f"><span class="x-wt-go">{esc(u.split("//")[1].strip("/"))} {AR}</span></p></div></article>'
        for k, (i, n, kd, u, c, p, pts) in enumerate(X.REFS))
    svc = {x["id"]: x for x in X.SERVICES}
    count = {"weby": len(X.DEMOS) + len(X.REFS), "aplikace": len(A.APP_ROWS)}
    tabs = '<a href="#vse" data-cat="vse" aria-current="true">Vše</a>' + "".join(
        f'<a href="#{c}" data-cat="{c}" style="--c:{svc[sid]["c"]}"><i aria-hidden="true"></i>{esc(n)}' + (f'<small>{count[c]}</small>' if c in count else "") + '</a>'
        for c, sid, n, _, _ in CATS)
    secs = ""
    for k, (cid, sid, name, h2, lead) in enumerate(CATS):
        if cid == "weby":
            content = (f'{demos("grid", True)}<p class="x-note">Vzorové weby: značky, texty i čísla jsou smyšlené. E-shopy mají funkční košík, objednávka se nikam neodesílá.</p>'
                       f'<div class="x-subh" id="reference">{head("Reference", "Projekty, které běží", "Navrhli jsme je, naprogramovali a sami je provozujeme.")}</div><div class="x-rfs">{refs}</div>')
        elif cid == "aplikace":
            content = gallery()
        else:
            content = tool_box(sid)
        secs += (f'<section class="x-sec x-cat{" x-alt" if k % 2 else ""}" id="{cid}" data-cat="{cid}" style="--c:{svc[sid]["c"]}"><div class="wrap">'
                 f'{head(f"{k + 1:02d} · {name}", esc(h2), esc(lead))}{content}'
                 f'<p class="x-more x-catf">{btn("Chci něco podobného", ask_url("cs", sid), "x-btn-c")}<a class="x-link" href="/{svc[sid]["slug"]}/">{esc(name)}: co přesně děláme</a>'
                 f'<a class="x-link" href="/cenik/#{sid}">Ceny {nb(X.START[sid] if X.START[sid].startswith("od") else "od " + X.START[sid])}</a></p></div></section>')
    body = (uk_hero()
            + f'<nav class="x-cats" aria-label="Kategorie ukázek"><div class="wrap"><div class="x-cats-in">{tabs}</div></div></nav>'
            + f'<div class="x-catwrap" id="vse">{secs}</div>' + band()
            + f'<script src="/s/ukazky.js?v={_v(S.SRC / "ukazky.js")}" defer></script>')
    return body, [{"@context": "https://schema.org", "@type": "CollectionPage", "name": s["title"], "url": f"{CZ}/ukazky/", "publisher": ORG}]

def p_cenik(site, s):
    jump = "".join(f'<a href="#{x["id"]}">{esc(X.SVC_T[x["id"]][0][0])}</a>' for x in X.SERVICES)
    groups = ""
    for x in X.SERVICES:
        keys = ["webdesign", "eshop"] if x["id"] == "webdesign" else [x["id"]]
        groups += (f'<section class="x-grp" id="{x["id"]}" style="--c:{x["c"]}"><header class="x-grp-h rv"><h2>{esc(X.SVC_T[x["id"]][0][0])}</h2>'
                   f'<span class="x-grp-l"><a class="x-link" href="/ukazky/#{CAT_OF[x["id"]]}">Ukázky</a><a class="x-link" href="/{x["slug"]}/">Co přesně děláme</a></span></header>{packages(keys, x["id"])}</section>')
    care = "".join(f'<tr><th scope="row">{esc(n)}</th><td class="x-amt">{esc(p)}<small>/měs.</small></td><td>{esc(", ".join(i[:1] + [x[:1].lower() + x[1:] for x in i[1:]]))}</td></tr>' for n, p, i in X.CARE)
    body = (top("Ceník", "Všechny ceny na jednom místě.",
                "Částky jsou spodní hranice balíčků. " + X.AI_NOTE + " Přesnou pevnou cenu za váš rozsah dostanete v nabídce do dvou pracovních dnů. " + X.VAT, "", "na jednom místě.")
            + f'<div class="wrap"><nav class="x-jump" aria-label="Služby v ceníku">{jump}<a href="#pevna-cena">Pevná cena</a><a href="#provoz">Provoz</a></nav></div>'
            + f'<section class="x-sec x-tight"><div class="wrap">{fixed_box()}</div></section>'
            + f'<section class="x-sec x-tight"><div class="wrap">{groups}</div></section>'
            + f'<section class="x-sec x-alt" id="provoz"><div class="wrap">{head("Po spuštění", "Provoz a péče", "Hosting, zálohy, aktualizace a čas na úpravy. U webů doporučený, u aplikací a portálů prvních 12 měsíců povinný.")}'
            f'<table class="x-care rv"><thead><tr><th scope="col">Tarif</th><th scope="col">Cena</th><th scope="col">Co obsahuje</th></tr></thead><tbody>{care}</tbody></table>'
            f'<p class="x-note">Práce nad dohodnutý rozsah: pevnou nabídkou, drobnosti {X.HOUR}. Vždy až po vašem souhlasu.</p></div></section>'
            + f'<section class="x-sec"><div class="wrap">{head("Postup", X.H["how_h"][0])}{steps()}</div></section>'
            + band())
    return body, [{"@context": "https://schema.org", "@type": "WebPage", "name": s["title"], "url": f"{CZ}/cenik/", "publisher": ORG}]

def p_appky(site, s):
    n = len([a for a in site.apps if not a.get("separate")])
    body = (top(X.H["apps_k"][0].format(n=n), "Appky, které sami používáme.", X.H["apps_p"][0], "", "sami používáme.")
            + '<div class="wrap"><div class="t-cta rv"><div><p class="x-k">Testování</p><h2>Chcete appky zkoušet dřív než ostatní?</h2>'
              '<p>Přihlaste se k testování. Na iPhonu, iPadu a Macu přes TestFlight, na Windows a Androidu odkazem ke stažení.</p></div>'
              f'{btn("Přihlásit se k testování", "/testovani/", "t-big")}</div>'
              '<p class="x-act x-applinks"><a class="x-link" href="/ke-stazeni/">Ke stažení</a><a class="x-link" href="/podpora/">Podpora</a></p></div>'
            + _REST.get("cs", ""))
    return body, [{"@context": "https://schema.org", "@type": "CollectionPage", "name": s["title"], "url": f"{CZ}/appky/", "publisher": ORG}]

TESTERI_URL = "https://hub.luksafoto.cz/api/testeri/prihlaska"  # Mainhub 1.87.0 (server/testeri.js), CORS jen easyforlife.cz
T_PLATFORMS = [("iphone", "iPhone"), ("ipad", "iPad"), ("mac", "Mac"), ("windows", "Windows"), ("android", "Android")]

def tester_apps(site):
    """Appky do formuláře testování: katalog EasyLife (česky) + appky jen ke stažení, které v katalogu nejsou (Herna, Dosah…)."""
    out = [(a["id"], a["name"], site.color(a)) for a in site.apps]
    ids, names = {i for i, _, _ in out}, {n.lower() for _, n, _ in out}
    try:
        extra = [x for x in site.dl_apps() if x.get("ok") and x["id"] not in ids and x["name"].lower() not in names]  # Ciferníkář pro Windows = táž appka
    except Exception:  # bez sítě / GitHubu – formulář i tak s katalogem
        extra = []
    out += [(x["id"], x["name"], "#5d5850") for x in extra]
    return sorted(out, key=lambda x: x[1].lower())

def tester_block(site):
    """Přihláška k testování (formulář + jak to probíhá) – /testovani/ a nahoře na /ke-stazeni/."""
    plats = "".join(f'<label class="chip"><input type="checkbox" name="platformy" value="{v}"><span>{l}</span></label>' for v, l in T_PLATFORMS)
    apps = "".join(f'<label class="chip t-app" data-n="{esc(n.lower())}" style="--c:{c}"><input type="checkbox" name="appky" value="{esc(i)}" data-name="{esc(n)}"><span>{esc(n)}</span></label>'
                   for i, n, c in tester_apps(site))
    form = (f'<form class="s-form t-form rv" id="testovani" data-action="{TESTERI_URL}" data-mail="{MAIL}" novalidate>'
            '<label>Jméno a příjmení<input name="jmeno" required autocomplete="name" maxlength="80"></label>'
            '<label>E-mail<input name="email" type="email" required autocomplete="email" maxlength="120" aria-describedby="t-mail-help"></label>'
            '<p class="wide t-help" id="t-mail-help">Zadejte e-mail, pod kterým máte <b>Apple ID</b> (iPhone, iPad, Mac) nebo <b>Google účet</b> (Android). '
            'Na tuhle adresu vám Apple pošle pozvánku do TestFlightu a Google přístup k testovací verzi – s jinou adresou by pozvánka nefungovala.</p>'
            '<label>Telefon <small>(nepovinné)</small><input name="telefon" type="tel" autocomplete="tel" maxlength="30" placeholder="+420"></label><span class="t-gap" aria-hidden="true"></span>'
            f'<fieldset class="wide"><legend>Na čem budete testovat? <small>(můžete vybrat víc)</small></legend><div class="chips">{plats}</div></fieldset>'
            '<fieldset class="wide t-apps-f"><legend>Které appky chcete zkoušet?</legend>'
            '<div class="t-apps-bar"><label class="chip t-all"><input type="checkbox" name="vse" value="1"><span>Všechny appky</span></label>'
            '<input class="t-filter" type="search" placeholder="Najít appku…" aria-label="Najít appku" autocomplete="off"><span class="t-count" aria-live="polite"></span></div>'
            f'<div class="chips t-apps">{apps}</div><p class="t-apps-more">↕ Seznam se dá posouvat, appek je víc, než je vidět.</p></fieldset>'
            '<label class="wide">Poznámka <small>(nepovinné)</small><textarea name="poznamka" rows="3" maxlength="2000" placeholder="Jaký máte telefon nebo počítač, co vás na appce zajímá…"></textarea></label>'
            '<label class="hp" aria-hidden="true">Web<input name="website" tabindex="-1" autocomplete="off"></label>'
            '<label class="wide check"><input type="checkbox" name="souhlas" value="1" required><span>Souhlasím se zpracováním uvedených údajů za účelem testování aplikací. '
            '<a href="/soukromi.html#testovani">Zásady ochrany soukromí</a></span></label>'
            f'<div class="wide s-send"><button type="submit" class="s-btn">Přihlásit se k testování {S.ico("arrow", "si ar")}</button><p class="s-fmsg" role="status" aria-live="polite"></p></div></form>')
    thanks = ('<div class="t-thanks" id="t-thanks" tabindex="-1" hidden><span class="t-ok" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span>'
              '<h2>Děkujeme, přihláška je odeslaná.</h2><p>Jakmile vás přidáme, přijde vám pozvánka přímo od Apple (TestFlight) nebo odkaz ke stažení pro Windows a Android. '
              'Žádný e-mail od nás teď nečekejte – ozveme se, až bude testovací verze připravená.</p>'
              '<p class="x-act"><a class="x-link" href="/appky/">Zpět na appky</a><a class="x-link" href="https://testflight.apple.com/" rel="noopener">Co je TestFlight</a></p></div>')
    side = ('<div class="s-side rv"><h2>Jak testování probíhá</h2><ol>'
            '<li><b>Pošlete přihlášku.</b> Stačí jméno, e-mail a výběr appek.</li>'
            '<li><b>Přidáme vás</b> do testovací skupiny. iPhone, iPad a Mac přes TestFlight, Windows a Android odkazem.</li>'
            '<li><b>Pozvánka přijde od Apple</b> na e-mail vašeho Apple ID. Nainstalujete appku TestFlight a v ní testovací verzi.</li>'
            '<li><b>Zkoušíte a hlásíte,</b> co nefunguje nebo co by se hodilo. Přímo z TestFlightu, nebo e-mailem.</li></ol>'
            f'<p>Dotaz? <a href="mailto:{MAIL}">{MAIL}</a></p><p class="s-fine">Údaje použijeme jen k pozvání do testování a ke komunikaci o testovacích verzích. '
            'Nikomu je neprodáváme, přihlášku na požádání smažeme. Testování je zdarma a kdykoli ho můžete ukončit.</p></div>')
    return f'<div class="s-form-grid"><div class="t-main">{form}{thanks}</div>{side}</div>'

def p_testovani(site, s):
    body = (top("Testování", "Zkoušejte nové verze jako první.", "Přihlaste se k testování aplikací EasyForLife. Nové funkce dostanete dřív než ostatní a vaše připomínky rozhodnou, co vyjde.", "", "jako první.")
            + f'<section class="x-sec t-sec"><div class="wrap">{tester_block(site)}</div></section>')
    return body, [{"@context": "https://schema.org", "@type": "WebPage", "name": s["title"], "url": f"{CZ}/testovani/", "publisher": ORG}]

def p_poptavka(site, s):
    body, schema = S.p_poptavka(site, s)
    # kampaň Váš web (9. 12.): ?kampan=<token>&krabice=…&obor=… → skrytá pole + předvyplněná zpráva (site/studio/studio.js)
    kr = {b["slug"]: f'{b["name"]} ({b["price"]})' for b in K.krabice_data()}
    ob = {k: o["nazev"] for k, o in K.OBORY.items()}
    hid = ('<input type="hidden" name="kampan" value=""><input type="hidden" name="krabice" value=""><input type="hidden" name="obor" value="">')
    body = body.replace('<input type="hidden" name="styl" value="">', '<input type="hidden" name="styl" value="">' + hid, 1)
    body = body.replace('data-action="/api/poptavka"', f'data-action="/api/poptavka" data-krabice="{esc(json.dumps(kr, ensure_ascii=False))}" data-obory="{esc(json.dumps(ob, ensure_ascii=False))}"', 1)
    return body.replace('class="s-top"', 'class="s-top x-top"'), schema

TOOL_CSS = {"animace": ["anim", "logo"], "3d": ["plan3d"], "data": ["dash"], "automatizace": ["auto"], "ukazky": ["anim", "logo", "plan3d", "dash", "auto"]}

def tool_css(names):
    if not names:
        return ""
    return "".join(f'<link rel="stylesheet" href="/s/{n}.css?v={_v(S.SRC / (n + ".css"))}">' for n in ["tools", *names])

PAGES = {"kutnahora": p_kutnahora, "ukazky": p_ukazky, "cenik": p_cenik, "appky": p_appky, "poptavka": p_poptavka, "testovani": p_testovani}

def write_pages(site, lang, root, pre, page):
    if lang != "cs":  # katalog appek na vlastní stránce /<jazyk>/apps/
        sl = apps_slug(lang)
        T = lambda k: tl(k, lang)
        n = len([a for a in site.apps if not a.get("separate")])
        body = (f'<div class="studio nx"><section class="x-top"><div class="wrap"><p class="x-k">{esc(T("apps_k").format(n=n))}</p><h1>{esc(T("apps_h"))}</h1>'
                f'<p class="x-lead">{esc(T("apps_p"))}</p></div></section></div>' + _REST.get(lang, ""))
        slug = {l: apps_slug(l) for l in LANGS}
        doc = page(lang, slug, f'{T("apps_h")} – EasyForLife', T("apps_p"), body, site.operator)
        site.write(f"{pre}{sl}/index.html", doc, root)
        return [(lang, slug, LANGS)]
    out = []
    for s in X.PAGES:
        body, schema = PAGES.get(s["id"], p_service)(site, s)
        schema.append(crumbs((s["name"], f'/{s["slug"]}/')))
        c = next((x["c"] for x in X.SERVICES if x["id"] == s["id"]), "#e4572e")
        og = f'og-{s["id"]}' if (SRC / "img" / "foto" / f'og-{s["id"]}.jpg').exists() else None
        doc = page(lang, s["slug"], s["title"], s["desc"], f'<div class="studio nx" style="--c:{c}">{body}</div>', site.operator, langs=["cs"], og=f"s/img/foto/{og}.jpg" if og else None,
                   head=ld(*schema) + tool_css(TOOL_CSS.get(s["id"], [])) + (f'<link rel="stylesheet" href="/s/pro.css?v={_v(SRC / "pro.css")}">' if s["id"] in ("webdesign", "kutnahora") else ""))
        site.write(f'{s["slug"]}/index.html', doc, root)
        out.append((lang, s["slug"], ["cs"]))
    out += K.write(site, root, page, sys.modules[__name__], AR, ld, crumbs, CZ, ORG, _v(SRC / "vw.css"))  # /pro/, /vas-web/, šablony /v/
    # stará adresa /reference/ → /ukazky/#reference
    t = "/ukazky/#reference"
    site.write("reference/index.html", f'<!doctype html><meta charset="utf-8"><title>EasyForLife</title><link rel="canonical" href="{CZ}/ukazky/">'
                                       f'<meta http-equiv="refresh" content="0;url={t}"><a href="{t}">{t}</a>\n', root)
    return out

def theme_css(css):
    """@media (prefers-color-scheme:dark){…} → platí jen bez ruční volby světlého režimu + kopie pro html[data-theme=dark]."""
    out, i, key = [], 0, "@media (prefers-color-scheme:dark){"
    while True:
        j = css.find(key, i)
        if j < 0:
            out.append(css[i:]); break
        out.append(css[i:j])
        k, depth = j + len(key), 1
        while depth:
            depth += {"{": 1, "}": -1}.get(css[k], 0); k += 1
        inner = css[j + len(key):k - 1]
        rules = re.findall(r"([^{}]+)\{([^{}]*)\}", inner)
        def pre(sel, x):
            res = []
            for s in sel.split(","):
                s = s.strip()
                if s.startswith(":root"):
                    res.append(":root" + x + s[5:])
                elif s.startswith("html"):
                    res.append("html" + x + s[4:])
                else:
                    res.append("html" + x + " " + s)
            return ",".join(res)
        out.append(key + "".join(f"{pre(s, ':not([data-theme=light])')}{{{b}}}" for s, b in rules) + "}")
        out.append("".join(f"{pre(s, '[data-theme=dark]')}{{{b}}}" for s, b in rules))
        i = k
    return "".join(out)

RD = {  # texty redesignu (cs, en, sk, de, es, pl)
    "steps": [["Mřížka", "Drátěný model", "Text", "Obrázky", "Barvy a pohyb"], ["Grid", "Wireframe", "Type", "Images", "Colour & motion"],
              ["Mriežka", "Drôtený model", "Text", "Obrázky", "Farby a pohyb"], ["Raster", "Wireframe", "Text", "Bilder", "Farbe & Bewegung"],
              ["Retícula", "Wireframe", "Texto", "Imágenes", "Color y movimiento"], ["Siatka", "Makieta", "Tekst", "Obrazy", "Kolor i ruch"]],
    "replay": ["Přehrát znovu", "Replay", "Prehrať znova", "Nochmal abspielen", "Repetir", "Odtwórz ponownie"],
    "all": ["Všechny ukázky", "All showcases", "Všetky ukážky", "Alle Beispiele", "Todos los ejemplos", "Wszystkie przykłady"],
}

def rd(key, lang):
    return RD[key][LANGS.index(lang)]

BUILD_IMGS = [("demo-rastr", "web", "Web · rastr.cz", "960/675", "ukazky/rastr", "Rastr"), ("apps/fakturant-mac", "mon", "Monitor · Fakturant", "1400/954", "fakturant", "Fakturant"),
              ("apps/plakatnik-ipad", "tab", "Tablet · Plakátník", "1000/1333", "plakatnik", "Plakátník"), ("apps/casomira-iphone", "ph", "Telefon · Časomíra", "600/1298", "casomira", "Časomíra")]  # web největší, pod ním monitor, tablet, telefon; klikací (9. 12.)

def build_hero(T, lang):
    """Signature úvodu „Od prázdné stránky“: titulek na prázdném listu → mřížka → drátěný model → text → obrázky → barvy a pohyb.
    Přehraje se sám za ~3 s (rd.js), bez JS a v klidné verzi hotový stav."""
    specs = ["kicker · mono 12/1.3", "H1 · Bricolage 800 · 0.86", "perex · 20/1.5 · max 38ch", "CTA · 52 px"]
    blocks = [f'<p class="x-k rd-kick">{esc(T("kick"))}</p>', f'<h1 class="rd-h1" id="rd-h1">{mark(T("h1"), T("h1_hl"))}</h1>',
              f'<p class="x-lead">{vl(T("lead"))}</p>',
              f'<p class="x-act">{btn(esc(T("cta_long")), ask_url(lang), "rd-acc")}<a class="rd-ghost" href="#ukazky">{esc(T("nav_demo"))}</a></p>']
    if lang == "cs":
        pr = "".join(f'<li><a href="/{u}/"><span>{n}</span><b><i>od </i>{nb(X.START[k].replace("od ", ""))}</b></a></li>'
                     for n, k, u in (("Web", "webdesign", "webdesign"), ("E-shop", "eshop", "webdesign"), ("Aplikace", "aplikace", "aplikace")))
        blocks.append(f'<ul class="rd-from" aria-label="Ceny od">{pr}</ul><p class="rd-from-n"><a class="x-link" href="/cenik/">Celý ceník</a></p>'); specs.append("ceny · 3 dlaždice")
    txt = "".join(f'<div class="rd-blk rd-tb{" rd-th" if k == 1 else ""}" style="--k:{k}" data-spec="{sp}">{b}</div>' for k, (b, sp) in enumerate(zip(blocks, specs)))
    pre = "" if lang == "cs" else f"/{lang}"
    ims = "".join(f'<a class="rd-blk rd-im i{k} dv-{t}" style="--k:{k}" data-spec="{b}" href="{"/" + u if u.startswith("ukazky") else pre + "/" + u}/" aria-label="{esc(n)}"><span class="rd-x" aria-hidden="true"></span>'
                  + ('<span class="rd-bar" aria-hidden="true"><i></i><i></i><i></i></span>' if t == "web" else "")
                  + f'<span class="rd-im-m" style="aspect-ratio:{r}">{pic(d, "", sizes="(max-width: 760px) 40vw, 24vw")}</span>'
                  + ('<span class="rd-stand" aria-hidden="true"></span>' if t == "mon" else "") + '</a>' for k, (d, t, b, r, u, n) in enumerate(BUILD_IMGS))
    if has_foto("hero-stul"):
        ims = (f'<a class="rd-blk rd-im i0 dv-foto" style="--k:0" data-spec="Fotka · Mac, iPhone, hodinky" href="{"/appky/" if lang == "cs" else f"/{lang}/{apps_slug(lang)}/"}" aria-label="{"Naše appky" if lang == "cs" else "Apps"}">'
               f'<span class="rd-x" aria-hidden="true"></span><span class="rd-im-m">{foto("hero-stul", 1600, 1376, False, "(max-width: 760px) 92vw, 46vw")}</span></a>')
    cols = "".join(f'<i style="--k:{k}"></i>' for k in range(12))
    steps = "".join(f'<li data-n="{k + 1:02d}" data-l="{esc(s)}"></li>' for k, s in enumerate(rd("steps", lang)))
    return (f'<section class="rd-b" data-build data-replay="{esc(rd('replay', lang))}" aria-labelledby="rd-h1"><div class="rd-b-stick"><div class="rd-sheet">'
            f'<div class="rd-grid" aria-hidden="true">{cols}</div>'
            f'<div class="rd-comp"><div class="rd-txt">{txt}</div><div class="rd-imgs {"rd-fdev" if "dv-foto" in ims else "rd-dev"}">{ims}</div></div>'
            f'<ol class="rd-steps" aria-hidden="true">{steps}</ol></div></div></section>')

def showcase(lang):
    """Ukázky na úvodu: jeden web, jedna aplikace, jedna analýza dat – každá v okně + telefonu."""
    go, want = WG_L.get(lang, ("View", "I want something similar"))
    cs = lang == "cs"
    d, _z = _wg_items()[0]
    app = A.APP_ROWS[0]
    data = next(c for c in CATS if c[0] == "data")
    q = lambda sl, st: f'/poptavka/?sluzba={sl}&amp;styl={esc(st)}' if cs else ask_url(lang)
    items = [
        dict(c=d["c"], img="demo-" + d["id"], ph="demo-" + d["id"] + "-phone", bar=d["id"] + ".cz", k=("E-shop" if d["shop"] else "Web") + " · " + d["style"],
             name=d["name"], sub=d["kind"], text=d["text"], href=f'/ukazky/{d["id"]}/', ask=q("webdesign", "Jako ukázka " + d["name"])),
        dict(c=app["c"], img="apps/" + app["id"] + "-mac", ph="apps/" + app["id"] + "-iphone", bar=app["app"], k="Aplikace · iPhone, iPad a Mac",
             name=app["app"], sub="Naše aplikace pro firmy", text=app["lead"], href="/ukazky/#aplikace", ask=q("aplikace", "Aplikace jako " + app["app"])),
        dict(c="#0f7d52", img="demo-data", ph="demo-data-phone", bar="prehled-firmy.cz", k="Firemní data · přehled na jedné obrazovce",
             name="Přehled firmy", sub="Obrat, zisk a prodejní kanály na jedné obrazovce", text=data[4], href="/ukazky/#data", ask=q("data", "Přehled jako ukázka pražírny")),
    ]
    if not cs:  # cizí jazyky: popisky ukázek anglicky (dřív zůstávala čeština – „Běžecké boty“ na /en/)
        en = [dict(k=("Shop" if d["shop"] else "Website") + " · night-time 360° product", sub="Running shoes",
                   text="A shoe as a 3D model from Blender that you spin 360° by dragging or scrolling. Its colour glows on a dark stage, five colours recolour the whole page, sizes follow stock, plus a cart and an exploded view of the shoe."),
              dict(k="App · iPhone, iPad and Mac", sub="Our app for businesses",
                   text="Invoices, payments, costs and reminders. The whole company on one screen – sales, unpaid documents and Czech National Bank exchange rates."),
              dict(k="Business data · one-screen overview", name="Company overview", sub="Revenue, profit and sales channels on one screen",
                   text="A fictional coffee roastery with three channels. Filter the period, channel and category, switch metrics, drill into a month or product and compare with last year.")]
        for it, tr in zip(items, en):
            it.update(tr)
    for it, f in zip(items, ("svc-webdesign", "row-fakturant", "svc-data")):
        it["foto"] = f if RENDER_KARTY and has_foto(f) else None
    out = ""
    for k, it in enumerate(items):
        ph = (f'<span class="rd-ph"><span class="rd-ph-m">{pic(it["ph"], "", 390, 844, sizes="(max-width: 760px) 24vw, 110px")}</span></span>'
              if (SRC / "img" / f'{it["ph"]}.webp').exists() else "")
        fr = (f'<figure class="rd-fr rd-fr-f">{foto(it["foto"], alt="", sizes="(max-width: 760px) 92vw, 30vw")}</figure>' if it.get("foto") else "")
        out += (f'<li class="rd-si" style="--c:{it["c"]}">' + fr + ("" if fr else
                f'<figure class="rd-fr" aria-hidden="true"><span class="rd-win"><span class="rd-bar"><i></i><i></i><i></i><em>{esc(it["bar"])}</em></span>'
                f'<span class="rd-win-m">{pic(it["img"], "", sizes="(max-width: 760px) 80vw, 28vw")}</span></span>{ph}</figure>') +
                f'<div class="rd-si-t"><p class="x-wt-k"><span>{k + 1:02d}</span>{esc(it["k"])}</p>'
                f'<h3><a href="{it["href"]}">{esc(it["name"])}</a></h3><p class="x-wt-o">{esc(it["sub"])}</p>'
                f'<p class="x-wt-d">{vl(it["text"])}</p>'
                f'<p class="rd-si-l"><a class="x-link" href="{it["href"]}">{go}<span class="vh"> {esc(it["name"])}</span></a><a class="x-link" href="{it["ask"]}">{want}</a></p></div></li>')
    return f'<ol class="rd-show3">{out}</ol>'

def cta_sec(lang="cs", num="", sid=""):
    """Závěrečná výzva (úvod, /pro/, /pro/<obor>/). 11. 12. předěláno: tmavá karta, vlevo text a jistoty, vpravo výběr služby."""
    T = lambda k: tl(k, lang)
    cs = lang == "cs"
    h2 = "Co pro vás postavíme?" if cs else T("band_h")
    facts = ""
    picks = ""
    if cs:
        facts = "".join(f'<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>{esc(t)}</li>'
                        for t in ("Nabídka do 2 pracovních dnů", "Pevná cena a termín předem", "Osobně v Kutné Hoře a okolí"))
        facts = f'<ul class="ra-facts">{facts}</ul>'
        opts = [("Web", "webdesign"), ("E-shop", "webdesign"), ("Aplikace", "aplikace"), ("Animace", "animace"),
                ("3D z půdorysu", "3d"), ("Firemní data", "data"), ("Automatizace", "automatizace"), ("Něco jiného", "")]
        picks = "".join(f'<a class="ra-pick" style="--k:{k}" href="{ask_url(lang, sl)}">{esc(n)}{AR}</a>' for k, (n, sl) in enumerate(opts))
        picks = f'<p class="ra-ph">O co jde?</p><div class="ra-picks">{picks}</div>'
    return (f'<section class="rd-ask"><div class="wrap"><div class="ra-card rv">'
            f'<div class="ra-l"><p class="x-k">{num}{esc(T("cta"))}</p><h2>{esc(h2)}</h2><p class="ra-p">{esc(T("band_p"))}</p>{facts}</div>'
            f'<div class="ra-r">{picks}<a class="ra-go" href="{ask_url(lang, sid)}"><span>{esc(T("cta_long"))}</span>{AR}</a>'
            f'<p class="ra-mail"><a href="mailto:{MAIL}">{MAIL}</a></p></div></div></div></section>')

def apps_block(site, lang):
    """Úvod mimo češtinu: krátký blok s ikonami a odkazem na katalog (dřív tu byl celý katalog, ~16 000 px)."""
    T = lambda k: tl(k, lang)
    n = len([a for a in site.apps if not a.get("separate")])
    pre = f"/{lang}/"
    u = pre + apps_slug(lang) + "/"
    ic = "".join(f'<a href="{pre}{a["id"]}/" title="{esc(a["name"])}" style="--k:{k}">{site.app_icon(a, 72)}</a>'
                 for k, a in enumerate([a for a in site.all_apps if site.has_icon(a) and not a.get("separate")][:15]))
    return (f'<section class="x-sec x-apps" id="apps"><div class="wrap x-split">{head(esc(T("apps_k").format(n=n)), esc(T("apps_h")), esc(T("apps_p")))}'
            f'<div class="x-icons rd-icons rv">{ic}</div><p class="x-more">{btn(APPS_ALL[lang], u)}</p></div></section>')

def home(site, lang, rest, page):
    T = lambda k: tl(k, lang)
    i, cs = LANGS.index(lang), lang == "cs"
    n = len([a for a in site.apps if not a.get("separate")])
    rows = "".join(
        f'<li class="rv" style="--c:{s["c"]};--rd:{k * 50}ms"><a href="/{s["slug"]}/"{"" if cs else " hreflang=cs"}><span class="x-n">{k + 1:02d}</span>'
        f'<b>{esc(X.SVC_T[s["id"]][i][0])}</b><span class="x-d">{vl(X.SVC_T[s["id"]][i][1])}</span>'
        f'<span class="x-p">{esc(svc_price(s["id"])).replace(" · ", "<br>").replace("e-shop", "e\u2011shop") if cs else ""}</span>{AR}</a></li>' for k, s in enumerate(X.SERVICES))
    nums = ""
    if cs:
        stats = [(str(n), "vlastních aplikací v provozu"), (str(len(X.DEMOS)), "vzorových webů, každý jiný"),
                 (str(len(X.SERVICES)), "služeb pod jednou střechou"), ("2", "pracovní dny na pevnou nabídku")]
        st = "".join(f'<li><b data-count>{v}</b><span>{esc(t)}</span></li>' for v, t in stats)
        nums = f'<ul class="rd-stats">{st}</ul>'
    more = (f'<p class="rd-all"><a class="x-btn sm" href="/ukazky/"{"" if cs else " hreflang=cs"}>{esc(rd("all", lang))} {AR}</a></p>')
    gallery = (f'<section class="x-sec rd-show" id="ukazky"><div class="wrap"><div class="rd-hrow">{head("02 / " + esc(T("nav_demo")), "Web, aplikace i data", "Tři ukázky naší práce: web pro smyšlenou značku, naše aplikace a přehled firemních dat. Další najdete v přehledu ukázek.") if cs else head(esc(T("nav_demo")), esc(T("demo_h")), esc(T("demo_p")))}{more}</div>'
               f'{showcase(lang)}{nums}</div></section>')
    how = ""
    if cs:
        cards = "".join(f'<li style="--k:{k}"><div class="rd-card"><b>{k + 1:02d}</b><h3>{vl(t)}</h3><p>{vl(p)}</p></div></li>' for k, (t, p) in enumerate(X.STEPS))
        how = (f'<section class="x-sec rd-how"><div class="wrap">{head("03 / Postup", X.H["how_h"][0])}<ol class="rd-flow">{cards}</ol></div>'
               f'<div class="wrap"><p class="rd-fixed-n"><b>{esc(X.FIXED[0][0])}.</b> {vl(X.FIXED[0][1])} <a class="x-link" href="/cenik/#pevna-cena">Co znamená pevná cena</a></p></div></section>')
    faqs = []
    if cs:
        Q = {k: v[3] for k, v in X.SVC.items()}
        faqs = [Q["webdesign"][0], Q["webdesign"][1], Q["aplikace"][2], Q["automatizace"][0], Q["data"][1]]
    apps = (f'<section class="x-sec x-apps" id="apps"><div class="wrap x-split">{head(esc(T("apps_k").format(n=n)), esc(T("apps_h")), esc(T("apps_p")))}'
            f'<div class="x-icons rd-icons rv">' + "".join(f'<a href="/{a["id"]}/" title="{esc(a["name"])}" style="--k:{k}">{site.app_icon(a, 72)}</a>' for k, a in enumerate([a for a in site.all_apps if site.has_icon(a) and not a.get("separate")][:15]))
            + f'</div><p class="x-more">{btn("Všechny appky", "/appky/")}</p></div>'
            + '<div class="wrap"><div class="t-cta rv"><div><p class="x-k">Testování</p><h2>Chcete appky zkoušet dřív než ostatní?</h2>'
              '<p>Přihlaste se k testování. Na iPhonu, iPadu a Macu přes TestFlight, na Windows a Androidu odkazem ke stažení.</p></div>'
            + f'{btn("Přihlásit se k testování", "/testovani/", "t-big")}</div></div></section>') if cs else apps_block(site, lang)
    _REST[lang] = rest
    cta = cta_sec(lang, "05 / " if cs else "")
    body = (f'<div class="studio nx rd-home">' + build_hero(T, lang)
            + f'<section class="x-sec rd-svc" id="sluzby"><div class="wrap">{head(("01 / " + esc(T("nav")) + " a ceny") if cs else esc(T("nav")), esc(T("svc_h")), f"Ceny jsou spodní hranice balíčků. {X.AI_NOTE} {X.VAT}" if cs else "")}<ol class="x-idx">{rows}</ol>'
            + (f'<p class="x-more pro-home"><a class="x-link" href="/pro/">Hotové weby pro řemeslníky a živnostníky {AR}</a> <a class="x-link" href="/tvorba-webovych-stranek-kutna-hora/">Tvorba webů v Kutné Hoře a okolí {AR}</a></p>' if cs else "")
            + (f'<p class="x-act">{btn(esc(T("cta_long")), ask_url(lang), "rd-acc")}<a class="x-link" href="/cenik/">Celý ceník</a></p>' if cs else f'<p class="x-note">{esc(T("cs_only"))}</p>') + "</div></section>"
            + gallery
            + how + (faq(faqs).replace('<section class="x-sec">', '<section class="x-sec rd-faq">', 1).replace('<p class="x-k">Otázky</p>', '<p class="x-k">04 / Otázky</p>', 1) if faqs else "") + "</div>" + f'<div class="studio nx">{apps}</div>'
            + f'<div class="studio nx">{cta}</div>')
    cat = {"@type": "OfferCatalog", "name": "Služby EasyForLife", "itemListElement": [
        {"@type": "Offer", "itemOffered": {"@type": "Service", "name": X.SVC_T[s["id"]][0][0], "url": f'{CZ}/{s["slug"]}/'}} for s in X.SERVICES]}
    schema = [{"@context": "https://schema.org", **ORG, "@type": ["Organization", "ProfessionalService"], "description": X.H["desc"][0], "hasOfferCatalog": cat},
              {"@context": "https://schema.org", "@type": "WebSite", "name": "EasyForLife", "url": CZ + "/", "inLanguage": LANGS, "publisher": {"@id": CZ + "/#org"}}]
    if faqs:
        schema.append(faq_ld(faqs))
    return page(lang, None, T("title"), T("desc"), body, site.operator, head=ld(*schema) if cs else "",
                og="s/img/foto/og-home.jpg" if (SRC / "img" / "foto" / "og-home.jpg").exists() else None)
