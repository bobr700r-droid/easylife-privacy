"""Kampaň „Váš web“ (9. 12. 2026): stránky oborů /pro/<obor>/, vzorové weby /vas-web/<obor>/ a šablony pro osobní náhled /v/<token>/.
Šablona vzorového webu se generuje tady jednou se zástupnými poli ({{firma}}, <!--?telefon-->…) do dist/kampan/<obor>.html;
statickou smyšlenou firmu vyplní fill() níže, osobní náhled stejná logika v server/kampan.js (testy hlídají shodu)."""
import html, json, re, urllib.parse
import studio_next_text as X
from kampan_obory import OBORY, KRABICE

esc = lambda s: html.escape(str(s), quote=True)

# ---------- barvy: tlačítko (--c/--on) a čitelná barva textu na světlém (--ct) a tmavém (--ctd) pozadí ----------
def _lin(c):
    c /= 255
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

def _rgb(h):
    return [int(h[i:i + 2], 16) for i in (1, 3, 5)]

def _hex(rgb):
    return "#" + "".join(f"{max(0, min(255, round(v))):02x}" for v in rgb)

def lum(h):
    r, g, b = (_lin(v) for v in _rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contrast(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)

def _toward(h, target, bg, need=4.6):
    rgb, t = _rgb(h), _rgb(target)
    for k in range(21):
        c = _hex([v + (w - v) * k / 20 for v, w in zip(rgb, t)])
        if contrast(c, bg) >= need:
            return c
    return target

BG_LIGHT, BG_DARK = "#f1efe9", "#1f232a"  # nejhorší pozadí textu v vw.css (--bg2 světle, --card tmavě)

def colors(barva):
    barva = barva.lower()
    # tlačítko: bílý text, když stačí kontrast; světlé barvy (žlutá) černý text; jinak barvu ztmavit pod bílý text
    if contrast(barva, "#ffffff") >= 4.5:
        cb, on = barva, "#ffffff"
    elif contrast(barva, "#000000") >= 7:
        cb, on = barva, "#000000"
    else:
        cb, on = _toward(barva, "#000000", "#ffffff"), "#ffffff"
    return {"c": barva, "cb": cb, "on": on,
            "ct": _toward(barva, "#000000", BG_LIGHT), "ctd": _toward(barva, "#ffffff", BG_DARK)}

def zkratka(firma):
    w = [x for x in re.split(r"[\s&.,\-–]+", firma) if x and x[0].isalnum()]
    return "".join(x[0] for x in w[:2]).upper() or "W"

# ---------- šablona vzorového webu ----------
IC = {  # jednoduché tahové ikony služeb (24×24), pořadí = pořadí služeb
    0: '<path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-5h4v5"/>', 1: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
    2: '<path d="M4 7h16M4 12h10M4 17h7"/>', 3: '<path d="M5 12l4 4 10-10"/>', 4: '<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="4"/>',
    5: '<path d="M4 18l6-6 4 4 6-8"/><path d="M14 8h6v6"/>'}

def _ic(k):
    return f'<svg class="vw-ic" viewBox="0 0 24 24" aria-hidden="true">{IC[k % 6]}</svg>'

def img(obor, n, alt, w, h, lazy=True, sizes="(max-width: 760px) 92vw, 33vw"):
    base = f"/s/img/vw/{obor}-{n}"
    l = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    small = 800 if n == 0 else 480
    return (f'<picture><source type="image/avif" srcset="{base}-{small}.avif {small}w, {base}.avif {w}w" sizes="{sizes}">'
            f'<img src="{base}.webp" srcset="{base}-{small}.webp {small}w, {base}.webp {w}w" sizes="{sizes}" alt="{esc(alt)}" width="{w}" height="{h}"{l}></picture>')

def krabice_data():
    out = []
    for slug, name, key, i in KRABICE:
        p = X.PRICES[key][i]
        out.append(dict(slug=slug, name=name, price=p["price"], inc=p["inc"][:4], term=p["term"]))
    return out

def nb(t):
    return re.sub(r"(\d) (\d)", "\\1\u00a0\\2", esc(t))

def ask(obor="", krabice="start", kampan=""):
    q = {"sluzba": "eshop" if krabice == "eshop" else "webdesign"}
    if kampan:
        q["kampan"] = kampan
    if obor:
        q["obor"] = obor
    q["krabice"] = krabice
    return "/poptavka/?" + "&amp;".join(f"{k}={v}" for k, v in q.items())

def template(slug, v):
    """HTML šablona vzorového webu oboru se zástupnými poli. {{kampan}} = token (jen v osobním náhledu)."""
    o = OBORY[slug]
    sl = "".join(f'<li>{_ic(k)}<h3>{esc(t)}</h3><p>{esc(p)}</p></li>' for k, (t, p) in enumerate(o["sluzby"]))
    gal = "".join(f'<figure>{img(slug, k + 1, c, 960, 720)}<figcaption>{esc(c)}</figcaption></figure>' for k, c in enumerate(o["prace"]))
    cen = "".join(f'<tr><th scope="row">{esc(t)}</th><td>{nb(p)}</td></tr>' for t, p in o["cenik"])
    ref = "".join(f'<blockquote><p>„{esc(q)}“</p><footer>{esc(a)}</footer></blockquote>' for q, a in o["reference"])
    boxes = "".join(
        f'<li><h3>{esc(b["name"])}</h3><p class="vw-k-p">{nb(b["price"])}</p><ul>' + "".join(f"<li>{nb(x)}</li>" for x in b["inc"])
        + f'</ul><a class="vw-k-b" href="{ask(slug, b["slug"], "{{kampan}}")}">Vybrat<span class="vw-vh"> {esc(b["name"])}</span></a></li>'
        for b in krabice_data())
    tel_btn = '<!--?telefon--><a class="vw-btn vw-btn-s" href="tel:{{tel}}">Zavolat</a><!--/?telefon-->'
    return f"""<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{{{{firma}}}} – {esc(o["nazev"])} | {{{{mesto}}}}</title><meta name="robots" content="noindex, nofollow">
<meta name="description" content="Vzorový web oboru {esc(o["nazev"].lower())} od EasyForLife."><meta name="color-scheme" content="light dark">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/s/vw.css?v={v}">
<style>:root{{{{{{styl}}}}}}</style></head>
<body class="vw"><a class="vw-skip" href="#obsah">Přeskočit na obsah</a>
<!--?kampan--><div class="vw-pruh" role="region" aria-label="Osobní náhled"><div class="vw-w"><p><span class="vw-pruh-l">EasyForLife</span> Takhle by mohl vypadat web firmy <b>{{{{firma}}}}</b></p>
<a class="vw-pruh-b" href="{ask(slug, "start", "{{kampan}}")}">Chci ho</a></div></div><!--/?kampan-->
<header class="vw-top"><div class="vw-w"><a class="vw-brand" href="#obsah"><span class="vw-mark" aria-hidden="true">{{{{zkratka}}}}</span><span>{{{{firma}}}}</span></a>
<nav class="vw-nav" aria-label="Menu"><a href="#sluzby">Služby</a><a href="#prace">Práce</a><a href="#cenik">Ceník</a><a href="#kontakt">Kontakt</a></nav>{tel_btn}</div></header>
<main id="obsah">
<section class="vw-hero"><div class="vw-hero-i">{img(slug, 0, "", 1344, 768, lazy=False, sizes="100vw")}</div><div class="vw-w vw-hero-t">
<p class="vw-kick">{esc(o["nazev"])} · {{{{mesto}}}} a okolí</p><h1>{esc(o["claim"])}</h1><p class="vw-lead">{esc(o["sub"])}</p>
<p class="vw-act"><!--?telefon--><a class="vw-btn" href="tel:{{{{tel}}}}">Zavolat {{{{telefon}}}}</a><!--/?telefon--><a class="vw-btn vw-btn-g" href="#kontakt">Nezávazná poptávka</a></p>
<ul class="vw-usp"><li>Pevná cena předem</li><li>Termín, který platí</li><li>Záruka na práci</li></ul></div></section>
<section class="vw-sec" id="sluzby"><div class="vw-w"><p class="vw-k">Služby</p><h2>Co pro vás uděláme</h2><ul class="vw-svc">{sl}</ul></div></section>
<section class="vw-sec vw-alt" id="prace"><div class="vw-w"><p class="vw-k">Ukázky práce</p><h2>Naše práce</h2><div class="vw-gal">{gal}</div></div></section>
<section class="vw-sec" id="o-nas"><div class="vw-w vw-split"><div><p class="vw-k">O nás</p><h2>{{{{firma}}}}</h2>
<p>Jsme z města {{{{mesto}}}} a pracujeme hlavně v okolí. Zakázku nejdřív probereme, pošleme cenu předem a domluvený termín dodržíme. Po práci po sobě uklidíme.</p></div>
<div class="vw-ref">{ref}</div></div></section>
<section class="vw-sec vw-alt" id="cenik"><div class="vw-w vw-split"><div><p class="vw-k">Ceník</p><h2>Orientační ceny</h2><p>Přesnou cenu vám řekneme po prohlídce nebo podle fotek. Prohlídka a nabídka jsou zdarma.</p></div>
<table class="vw-cen"><caption class="vw-vh">Orientační ceník</caption><tbody>{cen}</tbody></table></div></section>
<section class="vw-sec" id="kontakt"><div class="vw-w vw-split"><div><p class="vw-k">Kontakt</p><h2>Ozvěte se nám</h2>
<dl class="vw-kon"><!--?telefon--><div><dt>Telefon</dt><dd><a href="tel:{{{{tel}}}}">{{{{telefon}}}}</a></dd></div><!--/?telefon-->
<!--?web--><div><dt>Web</dt><dd><a href="{{{{web_url}}}}" rel="nofollow noopener">{{{{web}}}}</a></dd></div><!--/?web-->
<div><dt>Kde působíme</dt><dd>{{{{mesto}}}} a okolí</dd></div><div><dt>Kdy nás zastihnete</dt><dd>Po–Pá 7:00–17:00</dd></div></dl>
<form class="vw-form" aria-label="Poptávkový formulář (ukázka)"><label>Jméno<input name="jmeno" autocomplete="off"></label>
<label>Telefon nebo e-mail<input name="kontakt" autocomplete="off"></label><label>Co potřebujete<textarea name="zprava" rows="3"></textarea></label>
<button type="button" class="vw-btn" disabled>Odeslat poptávku</button><p class="vw-note">Ve vzorovém webu formulář nic neodesílá.</p></form></div>
<a class="vw-map" href="https://mapy.cz/?q={{{{mesto_url}}}}" rel="nofollow noopener" target="_blank"><svg viewBox="0 0 400 300" aria-hidden="true">
<rect width="400" height="300" class="m0"/><path class="m1" d="M0 210C80 190 120 240 200 220s150-60 200-50v130H0z"/><path class="m2" d="M-10 120L410 70M60-10l60 320M250-10l-40 320M0 260l400-40"/>
<path class="m3" d="M-10 150c90 10 150-40 230-30s120 50 200 30"/><g class="m4"><circle cx="205" cy="128" r="30"/><circle cx="205" cy="128" r="9"/></g></svg>
<span>{{{{mesto}}}} · zobrazit na Mapy.cz</span></a></div></section>
<!--?kampan--><section class="vw-sec vw-krab" id="krabice"><div class="vw-w"><p class="vw-k">EasyForLife</p><h2>Chcete takový web?</h2>
<p>Vyberte si, co potřebujete. Texty, fotky a barvy upravíme podle vaší firmy. Cena je konečná, nejsme plátci DPH.</p><ul class="vw-kr">{boxes}</ul></div></section><!--/?kampan-->
</main>
<footer class="vw-foot"><div class="vw-w"><p>© 2026 {{{{firma}}}} · {{{{mesto}}}}</p><p>Vzorový web od <a href="/pro/{slug}/">EasyForLife</a>. Texty, fotky, ceny a reference jsou ilustrační.</p></div></footer>
</body></html>
"""

def fill(tpl, d):
    """Python obdoba renderVzor v server/kampan.js – smyšlená firma pro /vas-web/<obor>/."""
    c = colors(d["barva"])
    tel = re.sub(r"[^\d+]", "", d.get("telefon") or "")
    web = (d.get("web") or "").strip()
    web_url = web if re.match(r"^https?://", web) else (f"https://{web}" if web else "")
    vals = {"firma": d["firma"], "mesto": d["mesto"], "zkratka": zkratka(d["firma"]), "telefon": d.get("telefon") or "", "tel": tel,
            "web": re.sub(r"^https?://(www\.)?", "", web).rstrip("/"), "web_url": web_url, "mesto_url": urllib.parse.quote(d["mesto"]),
            "kampan": d.get("kampan", "")}
    on = {"telefon": bool(tel), "web": bool(web), "kampan": bool(vals["kampan"])}
    for k, yes in on.items():
        tpl = re.sub(rf"<!--\?{k}-->(.*?)<!--/\?{k}-->", (lambda m: m.group(1)) if yes else "", tpl, flags=re.S)
    tpl = tpl.replace("{{styl}}", f'--c:{c["c"]};--cb:{c["cb"]};--on:{c["on"]};--ct:{c["ct"]};--ctd:{c["ctd"]}')
    return re.sub(r"\{\{(\w+)\}\}", lambda m: esc(vals[m.group(1)]), tpl)

# ---------- stránky /pro/ ----------
def pro_page(slug, S, AR):
    """Tělo stránky /pro/<obor>/ (S = studio_next, AR = šipka)."""
    o = OBORY[slug]
    boxes = ""
    for k, b in enumerate(krabice_data()):
        li = "".join(f"<li>{nb(x)}</li>" for x in b["inc"])
        boxes += (f'<article class="x-pkg rv pro-box{" pro-box-1" if k == 0 else ""}" style="--rd:{k * 60}ms"><div class="x-pkg-h"><h3>{esc(b["name"])}</h3>'
                  f'<p class="x-amt">{nb(b["price"])}</p><p class="x-term">{esc(b["term"])}</p></div><ul>{li}</ul>'
                  f'<a class="x-btn{" rd-acc" if k == 0 else " sm"}" href="{ask(slug, b["slug"])}">Chci {esc(b["name"].lower() if b["slug"] != "eshop" else "e-shop")} {AR}</a></article>')
    pts = "".join(f'<div class="rv"><dt>{esc(t)}</dt><dd>{esc(p)}</dd></div>' for t, p in o["body"])
    others = "".join(f'<li><a href="/pro/{s}/"{" aria-current=page" if s == slug else ""}>{esc(x["nazev"])}</a></li>' for s, x in OBORY.items())
    return (f'<section class="x-top pro-top"><div class="wrap"><p class="x-k"><a href="/pro/">Weby pro obory</a> / {esc(o["nazev"])}</p>'
            f'<h1>Web pro {esc(o["pro"])}</h1><p class="x-lead">{esc(o["lead"])}</p>'
            f'<p class="x-act">{S.btn("Chci web z krabice", ask(slug, "start"), "rd-acc")}<a class="x-link" href="#ukazka">Prohlédnout ukázku</a></p></div></section>'
            f'<section class="x-sec pro-demo" id="ukazka"><div class="wrap">{S.head("Živá ukázka", "Takhle může vypadat váš web", "Smyšlená firma " + esc(o["firma"]) + ". Název, barvu, texty a fotky vyměníme za vaše.")}'
            f'<figure class="pro-win"><span class="pro-bar" aria-hidden="true"><i></i><i></i><i></i><em>{esc(slug)}-ukazka.cz</em></span>'
            f'<span class="pro-frame" data-pro-frame><iframe src="/vas-web/{slug}/" title="Ukázka webu: {esc(o["firma"])}" loading="lazy"></iframe></span></figure>'
            f'<p class="x-more"><a class="x-link" href="/vas-web/{slug}/">Otevřít ukázku na celé obrazovce</a></p></div></section>'
            f'<section class="x-sec" id="krabice"><div class="wrap">{S.head("Krabice", "Vyberte si krabici", "Ceny jsou spodní hranice balíčků. " + X.VAT)}'
            f'<div class="x-pkgs pro-boxes">{boxes}</div><p class="x-more"><a class="x-link" href="/cenik/#webdesign">Celý ceník webů</a></p></div></section>'
            f'<section class="x-sec x-alt"><div class="wrap x-split">{S.head("Pro " + esc(o["pro"]), "Co váš web umí")}<dl class="x-dl">{pts}</dl></div></section>'
            f'<section class="x-sec"><div class="wrap">{S.head("Další obory", "Weby pro další řemesla")}<ul class="pro-chips">{others}</ul></div></section>' + S.cta_sec())

def tiles():
    """Dlaždice oborů (rozcestník /pro/ a sekce na /webdesign/)."""
    return '<ul class="pro-cards">' + "".join(
        f'<li><a href="/pro/{s}/"><span class="pro-card-i">{img(s, 0, "", 1344, 768, sizes="(max-width: 760px) 92vw, 30vw")}</span>'
        f'<b>{esc(o["nazev"])}</b><span>{esc(o["claim"])}</span></a></li>' for s, o in OBORY.items()) + "</ul>"

def pro_index(S, AR):
    start = X.PRICES["webdesign"][0]["price"]
    return (f'<section class="x-top pro-top"><div class="wrap"><p class="x-k">Weby pro obory</p><h1>Web pro řemeslo, hotový za pár dní</h1>'
            f'<p class="x-lead">Vyberte svůj obor a podívejte se, jak by mohl vypadat váš web. Vzorovou šablonu naplníme vaším názvem, texty, barvou a fotkami. Web z krabice {nb(start)}.</p>'
            f'<p class="x-act">{S.btn("Napsat poptávku", ask("", "start"), "rd-acc")}<a class="x-link" href="/cenik/#webdesign">Ceník webů</a></p></div></section>'
            f'<section class="x-sec"><div class="wrap">{tiles()}</div></section>' + S.cta_sec())

def write(site, root, page, S, AR, ld, crumbs, CZ, ORG, v_css):
    """Zapíše /pro/, /pro/<obor>/, /vas-web/<obor>/ (dist/cz) a šablony dist/kampan/<obor>.html. Vrací položky sitemap."""
    out = []
    C = next(x["c"] for x in X.SERVICES if x["id"] == "webdesign")  # barva služby Weby, jako na /webdesign/
    kdir = root.parent / "kampan"
    kdir.mkdir(parents=True, exist_ok=True)
    meta = {}
    for slug, o in OBORY.items():
        tpl = template(slug, v_css)
        (kdir / f"{slug}.html").write_text(tpl, encoding="utf-8")
        meta[slug] = {"nazev": o["nazev"]}
        site.write(f"vas-web/{slug}/index.html", fill(tpl, {"firma": o["firma"], "mesto": o["mesto"], "barva": o["barva"], "telefon": "+420 123 456 789"}), root)
    (kdir / "obory.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    css = f'<link rel="stylesheet" href="/s/pro.css?v={S._v(S.SRC / "pro.css")}">'
    for slug, o in OBORY.items():
        title = f"Web pro {o['pro']} od {X.PRICES['webdesign'][0]['price'].replace('od ', '')} | EasyForLife"
        desc = f"{o['lead']} Živá ukázka webu oboru {o['nazev'].lower()} a tři krabice: web, web s poptávkami, e-shop."
        offers = [{"@type": "Offer", "name": b["name"], "priceCurrency": "CZK", "url": f"{CZ}/pro/{slug}/",
                   "priceSpecification": {"@type": "PriceSpecification", "priceCurrency": "CZK", "minPrice": int(re.search(r"\d[\d ]*\d", b["price"]).group().replace(" ", ""))}}
                  for b in krabice_data()]
        schema = [{"@context": "https://schema.org", "@type": "Service", "name": f"Web pro {o['pro']}", "serviceType": "Tvorba webu", "url": f"{CZ}/pro/{slug}/",
                   "provider": ORG, "areaServed": "CZ", "offers": offers}, crumbs(("Weby pro obory", "/pro/"), (o["nazev"], f"/pro/{slug}/"))]
        doc = page("cs", f"pro/{slug}", title, desc, f'<div class="studio nx pro" style="--c:{C}">{pro_page(slug, S, AR)}</div>', site.operator,
                   langs=["cs"], head=ld(*schema) + css)
        doc = doc.replace("</body>", f'<script src="/s/pro.js?v={S._v(S.SRC / "pro.js")}" defer></script></body>', 1)
        site.write(f"pro/{slug}/index.html", doc, root)
        out.append(("cs", f"pro/{slug}", ["cs"]))
    doc = page("cs", "pro", "Weby pro řemeslníky a malé firmy | EasyForLife", f"Vzorové weby pro {len(OBORY)} oborů: fotograf, pokrývač, instalatér, elektrikář, autoservis a další. Web z krabice {X.PRICES['webdesign'][0]['price']}.",
               f'<div class="studio nx pro" style="--c:{C}">{pro_index(S, AR)}</div>', site.operator, langs=["cs"],
               head=ld({"@context": "https://schema.org", "@type": "CollectionPage", "name": "Weby pro obory", "url": f"{CZ}/pro/", "publisher": ORG}, crumbs(("Weby pro obory", "/pro/"))) + css)
    site.write("pro/index.html", doc, root)
    out.append(("cs", "pro", ["cs"]))
    return out
