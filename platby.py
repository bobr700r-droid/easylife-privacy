"""Platby kartou (Comgate) a obchodní náležitosti easyforlife.cz (web 1.14.16, 3. 12. 2026).

Platební blok „Podpořit kartou“ (jen česky, easyforlife.cz), děkovná stránka /platba/ a právní stránky pro prodej:
/obchodni-podminky/, /reklamacni-rad/, /dodaci-a-platebni-podminky/ (podmínky užití appek zůstávají na /podminky/).
Server: POST /api/platba, GET /api/platba/stav, push POST /platba/comgate (server/server.js).
"""
import json
import re
from html import escape as esc
from pathlib import Path

SELLER = "Lukáš Ochrana"
ICO = "76420515"
ADDRESS = "Rápošov 9, 284 01 Zbraslavice"
EMAIL = "info@easyforlife.eu"
PHONE = "+420 776 883 331"
CZ = "https://easyforlife.cz"
EFFECTIVE = "Účinné od 14. 12. 2026"
COMGATE_TEXT = ("Online platby pro nás zajišťuje platební brána Comgate. "
                "Comgate, a.s. je licencovaná platební instituce pod dohledem České národní banky.")
AMOUNTS = (100, 250, 500)

LEGAL_LINKS = [("obchodni-podminky", "Obchodní podmínky"), ("reklamacni-rad", "Reklamační řád"),
               ("dodaci-a-platebni-podminky", "Dodací a platební podmínky")]


def logos(cls="pay-logos"):
    """Loga karet (povinná pro Comgate) + logo Comgate s odkazem."""
    img = lambda f, alt, w: f'<img src="/s/platby/{f}" alt="{alt}" width="{w}" height="26" loading="lazy">'
    return (f'<p class="{cls}">{img("visa.svg", "Visa", 42)}{img("mastercard.svg", "Mastercard", 40)}'
            f'{img("apple-pay.svg", "Apple Pay", 42)}{img("google-pay.svg", "Google Pay", 50)}'
            f'<a href="https://www.comgate.cz/cz/platebni-brana" rel="noopener" target="_blank" title="Platební brána Comgate">'
            f'{img("comgate.svg", "Comgate", 90)}</a></p>')


def footer_extra(lang, cs_url):
    """Kontakt, odkazy na obchodní podmínky (česky, i z cizojazyčných stránek) a loga plateb do patičky."""
    en = {"obchodni-podminky": "Terms of sale", "reklamacni-rad": "Complaints policy", "dodaci-a-platebni-podminky": "Delivery and payment"}
    cz = lang in ("cs", "sk")
    links = " · ".join(f'<a href="{cs_url(s)}" hreflang="cs">{n if cz else en[s]}</a>' for s, n in LEGAL_LINKS) + ("" if cz else " <small>(in Czech)</small>")
    contact = {"cs": "Kontakt", "sk": "Kontakt", "de": "Kontakt", "pl": "Kontakt", "es": "Contacto"}.get(lang, "Contact")
    return (f'<p>{contact}: <a href="mailto:{EMAIL}">{EMAIL}</a> · <a href="tel:{PHONE.replace(" ", "")}">{PHONE}</a></p>'
            f'<p>{links}</p>' + logos())


PAY_SCRIPT = """<script>(function(){var f=document.getElementById('pay-form');if(!f)return;var box=document.getElementById('karta'),msg=f.querySelector('.pay-msg'),
btn=f.querySelector('button[type=submit]'),own=f.querySelector('input[name=own]'),ts=Date.now();
function say(t,bad){msg.textContent=t;msg.classList.toggle('bad',!!bad)}
fetch('/api/platba/stav',{cache:'no-store'}).then(function(r){return r.json()}).then(function(s){if(!s.enabled){box.classList.add('off');btn.disabled=true;
say('Platba kartou bude brzy k dispozici. Zatím můžete podpořit převodem přes QR Platbu.');return}
if(s.test)f.querySelector('.pay-test').hidden=false}).catch(function(){btn.disabled=true;say('Platbu kartou se nepodařilo načíst, zkuste to prosím později.',1)});
f.addEventListener('change',function(e){if(e.target.name==='amount')own.disabled=e.target.value!=='own';if(e.target.value==='own')own.focus()});
f.addEventListener('submit',function(e){e.preventDefault();var a=f.querySelector('input[name=amount]:checked'),kc=a&&a.value==='own'?Number(own.value):Number(a&&a.value);
if(!(kc>=50&&kc<=20000)){say('Zadejte částku od 50 do 20 000 Kč.',1);own.focus();return}
if(!f.agree.checked){say('Pro platbu je potřeba souhlas s obchodními podmínkami.',1);return}
btn.disabled=true;btn.classList.add('busy');say('Přesměrovávám na platební bránu…');
fetch('/api/platba',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({amount:kc,email:f.email.value,agree:true,website:f.website.value,ts:ts})})
.then(function(r){return r.json()}).then(function(d){if(d.ok&&d.redirect){location.href=d.redirect}else{say(d.error||'Platbu se nepodařilo založit.',1);btn.disabled=false;btn.classList.remove('busy')}})
.catch(function(){say('Spojení selhalo, zkuste to prosím znovu.',1);btn.disabled=false;btn.classList.remove('busy')})})})();</script>"""


def card_block():
    """„Podpořit kartou“ – nákup digitální služby Podpora vývoje (ne dar); bez klíčů Comgate se ukáže „brzy“."""
    radios = "".join(f'<label class="pay-amt"><input type="radio" name="amount" value="{a}"{" checked" if a == 250 else ""}><span>{a} Kč</span></label>'
                     for a in AMOUNTS)
    return (f'<section class="x-sec x-pay" id="karta"><div class="wrap"><div class="pay-box rv">'
            f'<p class="x-k">Platba kartou</p><h2>Podpořit kartou</h2>'
            f'<p class="x-lead">Jednorázový nákup digitální služby <b>Podpora vývoje aplikací EasyForLife</b> – příspěvek na vývoj, provoz serverů '
            f'a nové funkce aplikací. Cena je konečná, nejsem plátce DPH. Služba je poskytnuta ihned po zaplacení, '
            f'potvrzení přijde na zadaný e-mail od platební brány.</p>'
            f'<form id="pay-form" class="pay-form" novalidate><fieldset><legend>Částka</legend><div class="pay-amts">{radios}'
            f'<label class="pay-amt pay-own"><input type="radio" name="amount" value="own"><span>Vlastní</span></label>'
            f'<label class="pay-own-in"><input type="number" name="own" min="50" max="20000" step="1" inputmode="numeric" placeholder="min. 50" disabled aria-label="Vlastní částka v Kč"> Kč</label></div></fieldset>'
            f'<label class="pay-field">E-mail pro potvrzení platby<input type="email" name="email" required autocomplete="email" maxlength="120"></label>'
            f'<label class="pay-hp" aria-hidden="true">Web<input type="text" name="website" tabindex="-1" autocomplete="off"></label>'
            f'<label class="pay-agree"><input type="checkbox" name="agree" required><span>Souhlasím s <a href="/obchodni-podminky/" target="_blank">obchodními podmínkami</a> '
            f'a s <a href="/dodaci-a-platebni-podminky/" target="_blank">dodacími a platebními podmínkami</a>, beru na vědomí '
            f'<a href="/soukromi.html#platby" target="_blank">zpracování osobních údajů</a> a výslovně žádám o poskytnutí služby ihned po zaplacení – '
            f'tím podle § 1837 písm. l) občanského zákoníku zaniká právo odstoupit od smlouvy do 14 dnů.</span></label>'
            f'<p class="pay-test" hidden>Testovací režim – platba se skutečně neprovede.</p>'
            f'<p class="x-act"><button type="submit" class="x-btn">Zaplatit kartou <span aria-hidden="true">→</span></button></p>'
            f'<p class="pay-msg" role="status" aria-live="polite"></p></form>'
            f'{logos()}<p class="x-note">{COMGATE_TEXT}</p></div></div></section>' + PAY_SCRIPT)


THANKS_SCRIPT = """<script>(function(){var q=new URLSearchParams(location.search),ref=q.get('refId'),st=q.get('stav'),h=document.getElementById('pay-h'),p=document.getElementById('pay-p'),n=0;
var T={PAID:['Děkuji, platba proběhla','Služba Podpora vývoje aplikací EasyForLife je zaplacená. Potvrzení vám přišlo e-mailem od platební brány Comgate. Moc děkuji za podporu!'],
CANCELLED:['Platba byla zrušena','Platba se neprovedla a nic vám nebylo strženo. Můžete to zkusit znovu.'],
PENDING:['Čekám na potvrzení platby','Platební brána ještě nepotvrdila výsledek. Stránka se sama obnoví, jakmile bude platba dokončená.']};
function show(s,x){var t=T[s]||T.PENDING;h.textContent=t[0]+(x?' (test)':'');p.textContent=t[1];document.getElementById('pay-again').hidden=s!=='CANCELLED'}
if(!ref){show(st==='ok'?'PENDING':st==='zruseno'?'CANCELLED':'PENDING');return}
(function check(){fetch('/api/platba/stav?refId='+encodeURIComponent(ref),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
if(!d.ok){show(st==='zruseno'?'CANCELLED':'PENDING');return}pid=d.productId||'';show(d.status,d.test);if(d.status!=='PAID'&&d.status!=='CANCELLED'&&n++<30)setTimeout(check,4000)})
.catch(function(){show('PENDING')})})()})();</script>"""


def thanks_body():
    return (f'<section class="page-top"><div class="blobs"><i></i><i></i><i></i></div><div class="wrap"><div class="detail">'
            f'<h1 id="pay-h">Ověřuji stav platby…</h1><p class="lead" id="pay-p">Chvilku strpení, zjišťuji výsledek u platební brány.</p>'
            f'<p class="actions" id="pay-again" hidden><a class="btn big" href="/ke-stazeni/#karta">Zkusit znovu <span>→</span></a></p>'
            f'<p class="note"><span>Dotazy k platbě: <a href="mailto:{EMAIL}">{EMAIL}</a> · {PHONE}. '
            f'<a href="/reklamacni-rad/">Reklamační řád</a></span></p></div></div></section>' + THANKS_SCRIPT)


# ---------- Licence appek ke stažení (14. 12. 2026): 14 dní zdarma, pak trvalá licence; server/licence.js ----------
LICENCE = json.loads((Path(__file__).parent / "site" / "licence.json").read_text(encoding="utf-8"))


def licence_for(app_id):
    """Produkt licence pro položku ze site/downloads.json (Dosah hostitel a Dosah pro Windows = jeden produkt), jinak None."""
    return next((p for p in LICENCE["products"] if app_id in p["apps"]), None)


LIC_SCRIPT = """<script>(function(){var f=document.getElementById('lic-form');if(!f)return;var box=document.getElementById('koupit'),msg=f.querySelector('.pay-msg'),
btn=f.querySelector('button[type=submit]'),sel=f.product,sum=document.getElementById('lic-sum'),ts=Date.now();
function say(t,bad){msg.textContent=t;msg.classList.toggle('bad',!!bad)}
function upd(){var o=sel.options[sel.selectedIndex];sum.textContent=o.value?o.dataset.name+' – '+o.dataset.price+' Kč':'Vyberte appku.'}
function pick(id){if(!id)return;for(var i=0;i<sel.options.length;i++)if(sel.options[i].value===id){sel.selectedIndex=i;upd()}}
pick(new URLSearchParams(location.search).get('licence'));upd();sel.addEventListener('change',upd);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-licence]');if(a&&a.getAttribute('href')==='#koupit')pick(a.dataset.licence)});
fetch('/api/licence/stav',{cache:'no-store'}).then(function(r){return r.json()}).then(function(s){if(!s.enabled){box.classList.add('off');btn.disabled=true;
say('Nákup licence spustíme brzy. Do té doby appky běží ve zkušební době.');return}if(s.test)f.querySelector('.pay-test').hidden=false})
.catch(function(){btn.disabled=true;say('Nákup se nepodařilo načíst, zkuste to prosím později.',1)});
f.addEventListener('submit',function(e){e.preventDefault();if(!sel.value){say('Vyberte appku.',1);sel.focus();return}
if(!f.email.checkValidity()||!f.email.value){say('Vyplňte prosím platný e-mail, klíč pošleme na něj.',1);f.email.focus();return}
if(!f.agree.checked){say('Pro nákup je potřeba souhlas s obchodními podmínkami.',1);return}
if(!f.consent.checked){say('Klíč dodáváme hned po zaplacení – potvrďte prosím souhlas s okamžitým dodáním.',1);return}
btn.disabled=true;btn.classList.add('busy');say('Přesměrovávám na platební bránu…');
fetch('/api/licence',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({product:sel.value,email:f.email.value,agree:true,consent:true,website:f.website.value,ts:ts})})
.then(function(r){return r.json()}).then(function(d){if(d.ok&&d.redirect){location.href=d.redirect}else{say(d.error||'Objednávku se nepodařilo založit.',1);btn.disabled=false;btn.classList.remove('busy')}})
.catch(function(){say('Spojení selhalo, zkuste to prosím znovu.',1);btn.disabled=false;btn.classList.remove('busy')})})})();</script>"""


def licence_block():
    """Nákup licence (jen česky): výběr appky nebo balíčku, e-mail, souhlasy (§ 1837 písm. l) OZ), tlačítko podle § 1826a OZ."""
    opt = lambda p: f'<option value="{p["id"]}" data-name="{esc(p["name"])}" data-price="{p["price"]:,}">{esc(p["name"])} – {p["price"]:,} Kč</option>'.replace(",", " ")
    groups = "".join(f'<optgroup label="{price} Kč">{"".join(opt(p) for p in LICENCE["products"] if p["price"] == price)}</optgroup>'
                     for price in sorted({p["price"] for p in LICENCE["products"]}))
    b = LICENCE["bundle"]
    faces = "".join(opt(p) for p in LICENCE.get("ciferniky", []))
    return (f'<section class="x-sec x-pay" id="koupit"><div class="wrap"><div class="pay-box rv">'
            f'<p class="x-k">Licence</p><h2>Koupit licenci</h2>'
            f'<p class="x-lead">Každou appku ke stažení můžete 14 dní používat zdarma a bez omezení. Potom si koupíte jednorázovou trvalou licenci: '
            f'platí až pro 3 zařízení a aktualizace v rámci zakoupené verze dostáváte zdarma. Licenční klíč se ukáže hned po zaplacení a přijde i e-mailem. '
            f'Po zkušební době appka bez klíče ukáže jen nabídku licence – vaše data zůstanou, jak byla. Ciferníkář je zdarma; hotové ciferníky do něj '
            f'se kupují po jednom a klíč je v aplikaci rovnou odemkne. Ceny jsou konečné, nejsem plátce DPH.</p>'
            f'<form id="lic-form" class="pay-form" novalidate>'
            f'<label class="pay-field">Appka<select name="product" required><option value="">Vyberte appku</option>{groups}'
            + (f'<optgroup label="Ciferníky pro Garmin (Ciferníkář)">{faces}</optgroup>' if faces else '')
            + f'<optgroup label="Balíček"><option value="{b["id"]}" data-name="{esc(b["name"])}" data-price="{b["price"]:,}">{esc(b["name"])} – {b["price"]:,} Kč</option></optgroup></select></label>'
            .replace(f'{b["price"]:,}', f'{b["price"]:,}'.replace(",", " "))
            + f'<label class="pay-field">E-mail, na který pošleme klíč<input type="email" name="email" required autocomplete="email" maxlength="120"></label>'
            f'<label class="pay-hp" aria-hidden="true">Web<input type="text" name="website" tabindex="-1" autocomplete="off"></label>'
            f'<label class="pay-agree"><input type="checkbox" name="agree" required><span>Souhlasím s <a href="/obchodni-podminky/" target="_blank">obchodními podmínkami</a> '
            f'a s <a href="/dodaci-a-platebni-podminky/" target="_blank">dodacími a platebními podmínkami</a> a beru na vědomí '
            f'<a href="/soukromi.html#platby" target="_blank">zpracování osobních údajů</a>.</span></label>'
            f'<label class="pay-agree"><input type="checkbox" name="consent" required><span>Výslovně žádám o dodání licenčního klíče ihned po zaplacení, '
            f'tedy před uplynutím lhůty 14 dnů pro odstoupení od smlouvy, a beru na vědomí, že dodáním klíče právo na odstoupení od smlouvy '
            f'zaniká (§ 1837 písm. l) občanského zákoníku).</span></label>'
            f'<p class="lic-sum">Objednávka: <b id="lic-sum">Vyberte appku.</b></p>'
            f'<p class="pay-test" hidden>Testovací režim – platba se skutečně neprovede.</p>'
            f'<p class="x-act"><button type="submit" class="x-btn">Objednávka zavazující k platbě <span aria-hidden="true">→</span></button></p>'
            f'<p class="pay-msg" role="status" aria-live="polite"></p></form>'
            f'{logos()}<p class="x-note">Prodávající: {SELLER}, IČ {ICO}, není plátcem DPH. {COMGATE_TEXT}</p></div></div></section>' + LIC_SCRIPT)


LIC_THANKS_SCRIPT = """<script>(function(){var q=new URLSearchParams(location.search),ref=q.get('refId'),tk=q.get('t'),st=q.get('stav'),h=document.getElementById('pay-h'),p=document.getElementById('pay-p'),
kb=document.getElementById('lic-key'),kv=kb.querySelector('code'),cp=kb.querySelector('button'),n=0;
var T={PAID:['Děkuji, licence je zaplacená','Tady je váš licenční klíč. V appce zvolte Licence, vložte celý klíč a potvrďte. Klíč vám přišel i e-mailem.'],
CANCELLED:['Platba byla zrušena','Platba se neprovedla a nic vám nebylo strženo. Můžete to zkusit znovu.'],
PENDING:['Čekám na potvrzení platby','Platební brána ještě nepotvrdila výsledek. Stránka se sama obnoví, jakmile bude platba dokončená.']};
var pid='';function show(s,x,key,mail){var t=T[s]||T.PENDING;h.textContent=t[0]+(x?' (test)':'');p.textContent=key&&mail!=='sent'?t[1].replace('Klíč vám přišel i e-mailem.','E-mail s klíčem se ještě odesílá, klíč si zatím zkopírujte.'):t[1];document.getElementById('pay-again').hidden=s!=='CANCELLED';
if(key){kv.textContent=key;kb.hidden=false;var ap=document.getElementById('lic-app');if(ap&&pid&&pid.indexOf('cifernik-')===0){ap.href='cifernikar://licence?klic='+encodeURIComponent(key);ap.style.display=''}}}
cp.addEventListener('click',function(){navigator.clipboard.writeText(kv.textContent).then(function(){cp.textContent='Zkopírováno'},function(){cp.textContent='Označte klíč a zkopírujte ho ručně'})});
if(!ref||!tk){show(st==='zruseno'?'CANCELLED':'PENDING');return}
(function check(){fetch('/api/licence/stav?refId='+encodeURIComponent(ref)+'&t='+encodeURIComponent(tk),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
if(!d.ok){show(st==='zruseno'?'CANCELLED':'PENDING');return}show(d.status,d.test,d.key,d.mail);if((d.status!=='PAID'||!d.key||d.mail!=='sent')&&d.status!=='CANCELLED'&&n++<30)setTimeout(check,4000)})
.catch(function(){show('PENDING')})})()})();</script>"""


def licence_thanks_body():
    return (f'<section class="page-top"><div class="blobs"><i></i><i></i><i></i></div><div class="wrap"><div class="detail">'
            f'<h1 id="pay-h">Ověřuji stav platby…</h1><p class="lead" id="pay-p">Chvilku strpení, zjišťuji výsledek u platební brány.</p>'
            f'<div class="lic-key" id="lic-key" hidden><code></code><p class="x-act"><button type="button" class="x-btn">Zkopírovat klíč</button> <a class="x-btn" id="lic-app" style="display:none">Odemknout v Ciferníkáři</a></p></div>'
            f'<p class="actions" id="pay-again" hidden><a class="btn big" href="/ke-stazeni/#koupit">Zkusit znovu <span>→</span></a></p>'
            f'<p class="note"><span>Dotazy k licenci: <a href="mailto:{EMAIL}">{EMAIL}</a> · {PHONE}. '
            f'<a href="/obchodni-podminky/">Obchodní podmínky</a> · <a href="/reklamacni-rad/">Reklamační řád</a></span></p></div></div></section>' + LIC_THANKS_SCRIPT)


SELLER_LINE = f"{SELLER}, IČ {ICO}, se sídlem {ADDRESS}, fyzická osoba podnikající podle živnostenského zákona, není plátcem DPH"
CONTACT_LINE = f"e-mail {EMAIL}, telefon {PHONE}"

LEGAL = {
    "obchodni-podminky": ("Obchodní podmínky", "Podmínky prodeje služeb a digitálního obsahu na webu easyforlife.cz.", [
        ("1. Prodávající", f"Prodávajícím a poskytovatelem služeb je {SELLER_LINE} (dále „prodávající“). Kontakt: {CONTACT_LINE}. "
         "Tyto obchodní podmínky upravují prodej služeb a digitálního obsahu přes web easyforlife.cz. Podmínky užití samotných aplikací "
         "jsou zvlášť na stránce Podmínky užití (/podminky/)."),
        ("2. Nabízené služby", "a) Podpora vývoje aplikací EasyForLife – jednorázová digitální služba placená kartou na webu (příspěvek na vývoj, "
         "provoz serverů a nové funkce aplikací); nejde o dar ani o charitativní sbírku. "
         "b) Služby studia na zakázku (weby, aplikace, animace, 3D, firemní data, automatizace) podle individuální nabídky; orientační ceny jsou "
         "na stránce Ceník (/cenik/). c) Licence k aplikacím ke stažení na stránce Ke stažení (/ke-stazeni/) – jednorázová trvalá licence k jedné aplikaci, nebo balíček všech aplikací, a hotové ciferníky do aplikace Ciferníkář "
         "(licence k jednomu ciferníku, nahrání nejvýš do 2 hodinek; aplikace Ciferníkář sama je zdarma a ciferník si v ní lze před koupí prohlédnout ve všech motivech); "
         "cena každé licence je uvedena u aplikace a ve formuláři nákupu. Před koupí lze každou aplikaci 14 dní zdarma vyzkoušet. "
         "Aplikace v App Storu se prodávají zvlášť přes Apple za podmínek App Storu; na ty se tyto podmínky nevztahují."),
        ("3. Objednávka a uzavření smlouvy", "U Podpory vývoje kupující zvolí částku (100, 250, 500 Kč nebo vlastní, nejméně 50 Kč), zadá e-mail, "
         "potvrdí souhlas s těmito podmínkami a zaplatí kartou. Smlouva je uzavřena okamžikem úspěšného zaplacení. U licence kupující vybere aplikaci nebo balíček, zadá e-mail, potvrdí souhlas s těmito podmínkami a souhlas s dodáním klíče "
         "před uplynutím lhůty pro odstoupení, odešle objednávku tlačítkem „Objednávka zavazující k platbě“ a zaplatí na platební bráně. "
         "Před odesláním vidí název licence a cenu; do té doby může údaje měnit. U služeb na zakázku je smlouva "
         "uzavřena přijetím písemné (i e-mailové) nabídky prodávajícího, která obsahuje rozsah, cenu a termín. Smlouva se uzavírá v českém jazyce; "
         "prodávající ji archivuje v elektronické podobě (záznam o platbě nebo e-mailová korespondence)."),
        ("4. Cena", "Všechny ceny jsou uvedeny v korunách českých (Kč) a jsou konečné. Prodávající není plátcem DPH, DPH se proto neúčtuje. "
         "U platby kartou nejsou účtovány žádné další poplatky."),
        ("5. Platba", f"Platit lze platební kartou (Visa, Mastercard) a dalšími metodami, které nabídne platební brána (např. Apple Pay, Google Pay, "
         f"bankovní převod). {COMGATE_TEXT} Údaje o kartě zadáváte přímo na zabezpečené stránce brány, prodávající k nim nemá přístup. "
         "Služby na zakázku lze uhradit také převodem na účet podle faktury."),
        ("6. Dodání a poskytnutí", "Podpora vývoje je poskytnuta okamžikem úspěšného zaplacení; potvrzení přijde e-mailem a zobrazí se na děkovné stránce. "
         "Licenční klíč se zobrazí ihned po zaplacení na stránce objednávky a zároveň přijde na zadaný e-mail spolu s potvrzením objednávky "
         "a potvrzením souhlasu s okamžitým dodáním. "
         "Služby na zakázku jsou dodány v termínu a způsobem podle nabídky (předání souborů, zveřejnění webu, zpřístupnění aplikace). "
         "Digitální obsah je dodán elektronicky (stažením nebo zpřístupněním). Podrobnosti uvádějí Dodací a platební podmínky."),
        ("7. Odstoupení od smlouvy", "Spotřebitel může od smlouvy uzavřené distančním způsobem odstoupit do 14 dnů od jejího uzavření bez udání důvodu. "
         "U digitálního obsahu, který není dodán na hmotném nosiči (licenční klíč, Podpora vývoje), spotřebitel podle § 1837 písm. l) občanského zákoníku "
         "od smlouvy odstoupit nemůže poté, co bylo s plněním započato s jeho předchozím výslovným souhlasem před uplynutím lhůty pro odstoupení, "
         "byl poučen, že tím právo odstoupit od smlouvy zaniká, a prodávající mu poskytl potvrzení (e-mail s klíčem a potvrzením souhlasu). "
         "U služby poskytnuté v plném rozsahu platí obdobně § 1837 písm. a). Souhlas a poučení kupující potvrzuje zaškrtnutím políčka před odesláním objednávky. "
         "Kdo souhlas nechce udělit, může aplikaci zatím zdarma používat ve zkušební době. U služeb na zakázku, jejichž plnění začalo na žádost spotřebitele "
         "během lhůty, uhradí spotřebitel poměrnou část ceny za již poskytnuté plnění (§ 1834 OZ). Odstoupení lze poslat e-mailem na "
         f"{EMAIL}; peníze vrátíme do 14 dnů stejným způsobem, jakým byly přijaty."),
        ("8. Licence", "Zaplacením nevzniká kupujícímu žádné vlastnické právo k aplikacím EasyForLife. Licence k aplikaci ke stažení je nevýhradní, "
         "nepřenosná, časově neomezená a platí až pro 3 zařízení kupujícího. Aktualizace v rámci zakoupené verze licence jsou zdarma; verze licence je "
         "uvedena v klíči (např. Směšovač 1). Případná budoucí nová verze aplikace s novou verzí licence se kupuje zvlášť, dosavadní verze zůstává "
         "plně funkční. Po 14 dnech zkušební doby aplikace bez platného klíče ukáže jen nabídku licence a pole pro zadání klíče; data uživatele "
         "se nemažou a po zadání klíče jsou opět k dispozici. Balíček zahrnuje licence ke všem aplikacím ke stažení nabízeným v den nákupu. "
         "Klíč je určen jen kupujícímu, jeho zveřejnění nebo předání dalším osobám není dovoleno. U ostatního digitálního obsahu "
         "získává kupující nevýhradní, nepřenosnou licenci k osobnímu užití v rozsahu podle Podmínek užití. U děl na zakázku přechází licence "
         "v rozsahu sjednaném v nabídce po úplném zaplacení ceny."),
        ("9. Odpovědnost za vady a reklamace", "Práva z vadného plnění a postup reklamace upravuje Reklamační řád (/reklamacni-rad/)."),
        ("10. Ochrana osobních údajů", "Osobní údaje kupujících zpracováváme jen v rozsahu nutném pro uzavření a plnění smlouvy a vedení účetnictví, "
         "podrobně v Zásadách ochrany soukromí (/soukromi.html#platby)."),
        ("11. Mimosoudní řešení sporů", "K mimosoudnímu řešení spotřebitelských sporů je příslušná Česká obchodní inspekce, Štěpánská 567/15, "
         "120 00 Praha 2, IČ 00020869, https://adr.coi.cz. "
         "Dozor nad dodržováním povinností prodávajícího vykonává Česká obchodní inspekce a v oblasti živnostenského podnikání příslušný živnostenský úřad."),
        ("12. Závěrečná ustanovení", "Vztahy neupravené těmito podmínkami se řídí právem České republiky, zejména občanským zákoníkem (zákon č. 89/2012 Sb.) "
         "a zákonem o ochraně spotřebitele (zákon č. 634/1992 Sb.). Prodávající může podmínky změnit; pro smlouvu platí znění účinné v den jejího uzavření."),
    ]),
    "reklamacni-rad": ("Reklamační řád", "Jak reklamovat službu nebo digitální obsah a jak vracíme peníze.", [
        ("1. Rozsah", f"Reklamační řád platí pro služby a digitální obsah, které prodává {SELLER_LINE}. Kontakt pro reklamace: {CONTACT_LINE}."),
        ("2. Práva z vadného plnění", "Prodávající odpovídá za to, že služba nebo digitální obsah odpovídá popisu a sjednanému rozsahu a je bez vad. "
         "Spotřebitel může vady uplatnit bez zbytečného odkladu, nejpozději do dvou let od dodání; u digitálního obsahu a služeb dodávaných "
         "průběžně po celou dobu dodávání."),
        ("3. Jak reklamovat", f"Reklamaci pošlete e-mailem na {EMAIL} s popisem vady, datem a identifikací platby (číslo platby z potvrzení nebo faktury). "
         "Přijetí reklamace potvrdíme e-mailem bez zbytečného odkladu."),
        ("4. Vyřízení", "Reklamaci vyřídíme bez zbytečného odkladu, nejpozději do 30 dnů od jejího uplatnění, pokud se nedohodneme na delší lhůtě. "
         "Podle povahy vady ji odstraníme (oprava, nové dodání), poskytneme přiměřenou slevu, nebo vrátíme cenu."),
        ("5. Chybná nebo dvojitá platba", "Pokud platba proběhla omylem, dvakrát nebo v jiné částce, než jste zamýšleli, napište nám do 14 dnů – "
         "peníze vrátíme v plné výši."),
        ("6. Storno služby na zakázku", "Objednanou službu na zakázku můžete zrušit e-mailem. Do zahájení prací vracíme celou zaplacenou částku; "
         "po zahájení prací účtujeme jen poměrnou část odpovídající již odvedené práci, zbytek vracíme. Podmínky konkrétní zakázky mohou být upraveny v nabídce."),
        ("7. Vrácení peněz", "Peníze vracíme do 14 dnů od uznání reklamace nebo odstoupení, stejným způsobem, jakým byly přijaty – u platby kartou "
         "zpět na kartu přes platební bránu Comgate, u převodu na účet, ze kterého platba přišla."),
        ("8. Mimosoudní řešení", "Pokud s vyřízením nebudete spokojeni, můžete se obrátit na Českou obchodní inspekci (https://adr.coi.cz)."),
    ]),
    "dodaci-a-platebni-podminky": ("Dodací a platební podmínky", "Jak platit a jak dodáváme služby a digitální obsah.", [
        ("Způsoby platby", "Platební karta (Visa, Mastercard), Apple Pay, Google Pay a další metody nabídnuté platební bránou Comgate; "
         "u služeb na zakázku také bankovní převod podle faktury. Platba kartou je okamžitá, bez dalších poplatků."),
        ("Platební brána", f"{COMGATE_TEXT} Platba probíhá na zabezpečené stránce brány (3-D Secure), údaje o kartě prodávající nevidí ani neukládá."),
        ("Měna a cena", "Ceny jsou v korunách českých (Kč), konečné; prodávající není plátcem DPH."),
        ("Dodání", "Podpora vývoje aplikací EasyForLife: poskytnuta ihned po zaplacení, potvrzení e-mailem. Licence k aplikacím: licenční klíč ihned po zaplacení na stránce objednávky a e-mailem; aplikace se stahují zdarma ze stránky Ke stažení. "
         "Ostatní digitální obsah: elektronicky (odkaz ke stažení nebo zpřístupnění) ihned po zaplacení, nejpozději do 2 pracovních dnů. Služby na zakázku: v termínu podle nabídky. "
         "Nic se nedoručuje fyzicky, poštovné ani dopravné se neúčtuje."),
        ("Doklad", "Potvrzení o platbě zasílá e-mailem platební brána. Na požádání vystavíme doklad (nejsme plátci DPH, nejde o daňový doklad s DPH)."),
        ("Kontakt", f"{SELLER_LINE}. {CONTACT_LINE[0].upper() + CONTACT_LINE[1:]}."),
    ]),
}


def legal_body(slug, cs_url):
    title, lead, parts = LEGAL[slug]
    link = lambda x: re.sub(r"\((/[a-z-]+/|/soukromi\.html#platby)\)", r'(<a href="\1">easyforlife.cz\1</a>)', x) \
        .replace("https://adr.coi.cz", '<a href="https://adr.coi.cz" rel="noopener">adr.coi.cz</a>') \
        .replace("https://ec.europa.eu/consumers/odr", '<a href="https://ec.europa.eu/consumers/odr" rel="noopener">ec.europa.eu/consumers/odr</a>')
    secs = "".join(f'<h2 class="sub">{esc(h)}</h2><p>{link(esc(x))}</p>' for h, x in parts)
    return (f'<section class="page-top"><div class="blobs"><i></i><i></i><i></i></div><div class="wrap"><div class="detail">'
            f'<h1>{esc(title)}</h1><p class="lead">{esc(lead)}</p></div></div></section>'
            f'<div class="wrap"><div class="detail">{secs}{logos()}<p class="note"><span>{EFFECTIVE} · '
            + " · ".join(f'<a href="/{s}/">{n}</a>' for s, n in LEGAL_LINKS if s != slug)
            + f'</span></p></div></div>'), title, lead


CSS = """
.pay-logos{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 0}
.pay-logos img{height:26px;width:auto;background:#fff;border:1px solid var(--line,#ddd);border-radius:6px;padding:3px 6px;box-sizing:content-box}
.pay-logos a{display:inline-flex}
.pay-box{max-width:44rem}.pay-form fieldset{border:0;padding:0;margin:18px 0 10px}.pay-form legend{font-weight:700;margin-bottom:8px}
.pay-amts{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.pay-amt input{position:absolute;opacity:0;pointer-events:none}
.pay-amt span{display:inline-block;padding:10px 18px;border:1.5px solid var(--line,#ccc);border-radius:999px;font-weight:700;cursor:pointer;transition:background .2s,border-color .2s,color .2s,transform .15s}
.pay-amt span:hover{transform:translateY(-1px)}.pay-amt input:focus-visible+span{outline:2px solid currentColor;outline-offset:2px}
.pay-amt input:checked+span{background:var(--ink,#111);color:var(--bg,#fff);border-color:var(--ink,#111)}
.pay-own-in input{width:7.5em;padding:9px 12px;border:1.5px solid var(--line,#ccc);border-radius:10px;font:inherit;background:transparent;color:inherit}
.pay-own-in input:disabled{opacity:.45}
.pay-field{display:grid;gap:6px;font-weight:700;margin:14px 0;max-width:26rem}
.pay-field input{padding:11px 13px;border:1.5px solid var(--line,#ccc);border-radius:10px;font:inherit;font-weight:400;background:transparent;color:inherit}
.pay-agree{display:flex;gap:10px;align-items:flex-start;font-size:.92rem;margin:10px 0}.pay-agree input{margin-top:4px;width:18px;height:18px;flex:none}
.pay-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.pay-test{display:inline-block;padding:6px 12px;border-radius:8px;background:#fff4d6;color:#6b4e00;font-weight:700;font-size:.9rem}
.pay-msg{min-height:1.4em;margin:6px 0 0;font-weight:600;transition:color .2s}.pay-msg.bad{color:#c0392b}
.x-pay.off .pay-form fieldset,.x-pay.off .pay-field,.x-pay.off .pay-agree{opacity:.5;pointer-events:none}
.x-btn.busy{opacity:.7;cursor:progress}.x-btn:disabled{opacity:.55;cursor:not-allowed}
footer .pay-logos{margin-top:8px}
.pay-field select{padding:11px 13px;border:1.5px solid var(--line,#ccc);border-radius:10px;font:inherit;font-weight:400;background:transparent;color:inherit}
.pay-field select option,.pay-field select optgroup{color:#111;background:#fff}
.lic-sum{margin:12px 0 4px}.x-pay.off .lic-sum{opacity:.5}
.x-price{margin:10px 0 0}.x-price b{font-size:1.1rem}
.lic-key{margin:18px 0}.lic-key code{display:block;padding:14px;border-radius:10px;background:var(--soft,rgb(127 127 127/.12));font:14px/1.45 ui-monospace,Menlo,monospace;word-break:break-all;user-select:all}
"""
