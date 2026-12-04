"""Texty studia EasyForLife (studio.py). Ceny a balíčky podle plánu „Vývoj na zakázku“ (11/2026) – při změně ceníku upravit tady."""

VAT = "Ceny jsou konečné, nejsme plátci DPH. Vícepráce nad dohodnutý rozsah účtujeme 990 Kč/h nebo pevnou nabídkou."

# Pořadí = pořadí na úvodu. art = malá animovaná ilustrace karty (studio.css .h-art)
SERVICES = [
    dict(id="webdesign", slug="webdesign", c="#2563eb", ico="globe", price="od 14 900 Kč", art='<i class="a-web"><b></b><u></u><u></u><u></u></i>'),
    dict(id="aplikace", slug="aplikace", c="#8b46d9", ico="phone", price="od 89 000 Kč", art='<i class="a-app"><b></b><u></u><u></u></i>'),
    dict(id="animace", slug="animace", c="#e8457a", ico="play", price="pevná nabídka", art='<i class="a-ani"><b></b><b></b><b></b></i>'),
    dict(id="3d", slug="3d-pudorysy", c="#f0761f", ico="cube", price="pevná nabídka", art='<i class="a-3d"><b></b><b></b><b></b></i>'),
    dict(id="data", slug="firemni-data", c="#10a36a", ico="chart", price="audit 4 900 Kč", art='<i class="a-dat"><b></b><b></b><b></b><b></b><b></b></i>'),
    dict(id="automatizace", slug="automatizace", c="#0f8b8d", ico="flow", price="od 14 900 Kč", art='<i class="a-aut"><b></b><b></b><b></b></i>'),
]
# název a krátký popis služby: cs, en, sk, de, es, pl
SVC_T = {
    "webdesign": [("Weby a e-shopy", "Návrh na míru, animace a rychlost, kterou ocení zákazník i Google."), ("Websites & e-shops", "Custom design, motion and speed that both customers and Google appreciate."),
                  ("Weby a e-shopy", "Návrh na mieru, animácie a rýchlosť, ktorú ocení zákazník aj Google."), ("Websites & Onlineshops", "Individuelles Design, Animationen und Tempo, das Kunden und Google schätzen."),
                  ("Webs y tiendas online", "Diseño a medida, animaciones y velocidad que gustan a clientes y a Google."), ("Strony i sklepy internetowe", "Projekt na miarę, animacje i szybkość, którą docenią klienci i Google.")],
    "aplikace": [("Aplikace na míru", "iPhone, iPad, Mac, Apple Watch i Android. Pro zákazníky i provoz firmy."), ("Custom apps", "iPhone, iPad, Mac, Apple Watch and Android. For your customers or your team."),
                 ("Aplikácie na mieru", "iPhone, iPad, Mac, Apple Watch aj Android. Pre zákazníkov aj prevádzku firmy."), ("Apps nach Maß", "iPhone, iPad, Mac, Apple Watch und Android. Für Kunden oder Ihr Team."),
                 ("Apps a medida", "iPhone, iPad, Mac, Apple Watch y Android. Para tus clientes o tu equipo."), ("Aplikacje na miarę", "iPhone, iPad, Mac, Apple Watch i Android. Dla klientów lub zespołu.")],
    "animace": [("Animace", "Animované logo, vysvětlující video i pohyb přímo ve vašem webu."), ("Animation", "Logo animation, explainer videos and motion built right into your website."),
                ("Animácie", "Animované logo, vysvetľujúce video aj pohyb priamo vo vašom webe."), ("Animation", "Logo-Animation, Erklärvideos und Bewegung direkt in Ihrer Website."),
                ("Animación", "Logotipos animados, vídeos explicativos y movimiento dentro de tu web."), ("Animacje", "Animowane logo, filmy objaśniające i ruch bezpośrednio na stronie.")],
    "3d": [("3D z půdorysu", "Z plochého plánku 3D model a vizualizace, které pochopí každý."), ("3D from floor plans", "Turn a flat floor plan into a 3D model and visuals anyone can read."),
           ("3D z pôdorysu", "Z plochého plánika 3D model a vizualizácie, ktoré pochopí každý."), ("3D aus Grundrissen", "Aus dem flachen Grundriss wird ein 3D-Modell, das jeder versteht."),
           ("3D desde planos", "De un plano 2D a un modelo 3D y visualizaciones fáciles de entender."), ("3D z rzutu", "Z płaskiego rzutu model 3D i wizualizacje zrozumiałe dla każdego.")],
    "data": [("Firemní data", "Náklady, zisky, obrat, cash flow a sklad v jednom živém přehledu."), ("Business dashboards", "Costs, profit, revenue, cash flow and stock in one live overview."),
             ("Firemné dáta", "Náklady, zisky, obrat, cash flow a sklad v jednom živom prehľade."), ("Unternehmensdaten", "Kosten, Gewinn, Umsatz, Cashflow und Lager in einer Live-Übersicht."),
             ("Datos de empresa", "Costes, beneficios, ingresos, flujo de caja y stock en un panel vivo."), ("Dane firmowe", "Koszty, zyski, obrót, cash flow i magazyn w jednym przeglądzie.")],
    "automatizace": [("Automatizace a AI", "Propojíme systémy a rutinu za vás odpracují stroje."), ("Automation & AI", "We connect your systems so machines handle the routine."),
                     ("Automatizácia a AI", "Prepojíme systémy a rutinu za vás odpracujú stroje."), ("Automatisierung & KI", "Wir verbinden Ihre Systeme, Routine erledigen die Maschinen."),
                     ("Automatización e IA", "Conectamos tus sistemas y las máquinas hacen la rutina."), ("Automatyzacja i AI", "Łączymy systemy, a rutynę wykonują maszyny.")],
}
# Texty úvodu: cs, en, sk, de, es, pl
H = {
    "nav": ["Služby", "Services", "Služby", "Leistungen", "Servicios", "Usługi"],
    "cta": ["Poptat projekt", "Start a project", "Dopytovať projekt", "Projekt anfragen", "Pedir presupuesto", "Zapytaj o projekt"],
    "cta2": ["Co děláme", "What we do", "Čo robíme", "Was wir tun", "Qué hacemos", "Co robimy"],
    "title": ["EasyForLife – weby, e-shopy, aplikace a animace na míru", "EasyForLife – websites, apps and animation studio", "EasyForLife – weby, e-shopy, aplikácie a animácie na mieru",
              "EasyForLife – Websites, Apps und Animationen nach Maß", "EasyForLife – webs, apps y animación a medida", "EasyForLife – strony, aplikacje i animacje na miarę"],
    "desc": ["Digitální studio EasyForLife: weby a e-shopy, aplikace pro iPhone, Mac i Android, animace, 3D vizualizace z půdorysu, firemní přehledy a automatizace. Pevná cena a termín.",
             "EasyForLife is a digital studio: websites and e-shops, apps for iPhone, Mac and Android, animation, 3D floor-plan visuals, business dashboards and automation. Plus our own family of apps.",
             "Digitálne štúdio EasyForLife: weby a e-shopy, aplikácie pre iPhone, Mac aj Android, animácie, 3D vizualizácie z pôdorysu, firemné prehľady a automatizácia.",
             "Digitalstudio EasyForLife: Websites und Onlineshops, Apps für iPhone, Mac und Android, Animationen, 3D-Visualisierungen aus Grundrissen, Dashboards und Automatisierung.",
             "Estudio digital EasyForLife: webs y tiendas online, apps para iPhone, Mac y Android, animación, visualizaciones 3D de planos, paneles de empresa y automatización.",
             "Studio cyfrowe EasyForLife: strony i sklepy internetowe, aplikacje na iPhone'a, Maca i Androida, animacje, wizualizacje 3D z rzutów, pulpity firmowe i automatyzacja."],
    "kick": ["Digitální studio a vlastní aplikace", "Digital studio and our own apps", "Digitálne štúdio a vlastné aplikácie", "Digitalstudio und eigene Apps", "Estudio digital y apps propias", "Studio cyfrowe i własne aplikacje"],
    "h1": ["Weby, aplikace a animace, které pracují za vás", "Websites, apps and motion that work for you", "Weby, aplikácie a animácie, ktoré pracujú za vás",
           "Websites, Apps und Animationen, die für Sie arbeiten", "Webs, apps y animaciones que trabajan por ti", "Strony, aplikacje i animacje, które pracują za Ciebie"],
    "h1_hl": ["pracují za vás", "work for you", "pracujú za vás", "für Sie arbeiten", "trabajan por ti", "pracują za Ciebie"],
    "lead": ["Navrhujeme a stavíme weby, e-shopy, aplikace, animace, 3D vizualizace i firemní přehledy. Z ověřených dílů, za pevnou cenu a s péčí o každý detail.",
             "We design and build websites, e-shops, apps, animation, 3D visuals and business dashboards. From proven building blocks, at a fixed price, with care for every detail.",
             "Navrhujeme a staviame weby, e-shopy, aplikácie, animácie, 3D vizualizácie aj firemné prehľady. Z overených dielov, za pevnú cenu a so starostlivosťou o každý detail.",
             "Wir gestalten und bauen Websites, Onlineshops, Apps, Animationen, 3D-Visualisierungen und Dashboards. Aus bewährten Bausteinen, zum Festpreis, mit Liebe zum Detail.",
             "Diseñamos y creamos webs, tiendas online, apps, animación, visualizaciones 3D y paneles de empresa. Con piezas probadas, precio cerrado y cuidado por cada detalle.",
             "Projektujemy i budujemy strony, sklepy, aplikacje, animacje, wizualizacje 3D i pulpity firmowe. Ze sprawdzonych elementów, w stałej cenie, z dbałością o każdy detal."],
    "facts": [["vlastních aplikací v katalogu", "jazyků, ve kterých tvoříme", "pracovních dnů na menší web"], ["apps of our own in the catalogue", "languages we build in", "working days for a small website"],
              ["vlastných aplikácií v katalógu", "jazykov, v ktorých tvoríme", "pracovných dní na menší web"], ["eigene Apps im Katalog", "Sprachen, in denen wir bauen", "Werktage für eine kleine Website"],
              ["apps propias en el catálogo", "idiomas en los que creamos", "días laborables para una web pequeña"], ["własnych aplikacji w katalogu", "języków, w których tworzymy", "dni roboczych na małą stronę"]],
    "mq": [["Weby", "E-shopy", "Aplikace", "Animace", "3D vizualizace", "Firemní data", "Automatizace", "AI"], ["Websites", "E-shops", "Apps", "Animation", "3D visuals", "Dashboards", "Automation", "AI"],
           ["Weby", "E-shopy", "Aplikácie", "Animácie", "3D vizualizácie", "Firemné dáta", "Automatizácia", "AI"], ["Websites", "Onlineshops", "Apps", "Animation", "3D-Visualisierung", "Dashboards", "Automatisierung", "KI"],
           ["Webs", "Tiendas online", "Apps", "Animación", "3D", "Paneles", "Automatización", "IA"], ["Strony", "Sklepy", "Aplikacje", "Animacje", "Wizualizacje 3D", "Pulpity", "Automatyzacja", "AI"]],
    "svc_h": ["Co pro vás uděláme", "What we can do for you", "Čo pre vás urobíme", "Was wir für Sie tun", "Qué podemos hacer por ti", "Co możemy dla Ciebie zrobić"],
    "svc_p": ["Jeden tým od návrhu po provoz. Vyberte si, co potřebujete, nebo to zkombinujte.", "One team from design to operations. Pick what you need, or combine it.",
              "Jeden tím od návrhu po prevádzku. Vyberte si, čo potrebujete, alebo to skombinujte.", "Ein Team vom Entwurf bis zum Betrieb. Wählen Sie, was Sie brauchen, oder kombinieren Sie.",
              "Un solo equipo, del diseño a la operación. Elige lo que necesitas o combínalo.", "Jeden zespół od projektu po utrzymanie. Wybierz, czego potrzebujesz, albo połącz."],
    "cs_only": ["", "Service pages are currently available in Czech. Write to us in English and we will reply in English.", "Stránky služieb sú zatiaľ v češtine. Napíšte nám po slovensky.",
                "Die Leistungsseiten sind derzeit auf Tschechisch. Schreiben Sie uns gern auf Deutsch oder Englisch.", "Las páginas de servicios están por ahora en checo. Escríbenos en inglés o español.",
                "Strony usług są na razie po czesku. Napisz do nas po polsku lub angielsku."],
    "why_h": ["Proč s námi", "Why work with us", "Prečo s nami", "Warum mit uns", "Por qué con nosotros", "Dlaczego z nami"],
    "why": [[("Rychle", "Stavíme z hotových, odladěných dílů. Menší web je hotový za pět pracovních dnů, aplikace za týdny."), ("Pevná cena a termín", "Rozsah, cenu i termín znáte předem z nabídky. Bez hodinových překvapení."), ("Všechno pod jednou střechou", "Web, aplikace, animace, data i provoz. Jeden partner, který rozumí celku.")],
            [("Fast", "We build from finished, proven parts. A small website takes five working days, an app takes weeks."), ("Fixed price and deadline", "You know the scope, price and date up front. No hourly surprises."), ("Everything under one roof", "Web, apps, animation, data and operations. One partner who sees the whole picture.")],
            [("Rýchlo", "Staviame z hotových, odladených dielov. Menší web je hotový za päť pracovných dní, aplikácia za týždne."), ("Pevná cena a termín", "Rozsah, cenu aj termín poznáte vopred z ponuky. Bez hodinových prekvapení."), ("Všetko pod jednou strechou", "Web, aplikácie, animácie, dáta aj prevádzka. Jeden partner, ktorý rozumie celku.")],
            [("Schnell", "Wir bauen aus fertigen, erprobten Teilen. Eine kleine Website dauert fünf Werktage, eine App Wochen."), ("Festpreis und Termin", "Umfang, Preis und Termin kennen Sie vorab. Keine Stundenüberraschungen."), ("Alles aus einer Hand", "Web, Apps, Animation, Daten und Betrieb. Ein Partner mit Blick fürs Ganze.")],
            [("Rápido", "Construimos con piezas listas y probadas. Una web pequeña en cinco días laborables, una app en semanas."), ("Precio y plazo cerrados", "Conoces alcance, precio y fecha de antemano. Sin sorpresas por horas."), ("Todo bajo un mismo techo", "Web, apps, animación, datos y operación. Un socio que entiende el conjunto.")],
            [("Szybko", "Budujemy z gotowych, sprawdzonych elementów. Mała strona w pięć dni roboczych, aplikacja w kilka tygodni."), ("Stała cena i termin", "Zakres, cenę i termin znasz z góry. Bez godzinowych niespodzianek."), ("Wszystko pod jednym dachem", "Strona, aplikacje, animacje, dane i utrzymanie. Jeden partner, który widzi całość.")]],
    "demo_h": ["Vzorové weby a e-shopy", "Sample websites and shops", "Vzorové weby a e-shopy", "Beispiel-Websites und Shops", "Webs y tiendas de muestra", "Przykładowe strony i sklepy"],
    "demo_p": ["Šest plně prohlížitelných ukázek. Značky jsou smyšlené, řemeslo skutečné.", "Six fully browsable demos. The brands are fictional, the craft is real.", "Šesť plne prehliadateľných ukážok. Značky sú vymyslené, remeslo skutočné.",
               "Sechs voll bedienbare Demos. Die Marken sind erfunden, das Handwerk ist echt.", "Seis demos totalmente navegables. Las marcas son ficticias, el oficio es real.", "Sześć w pełni działających dem. Marki są fikcyjne, rzemiosło prawdziwe."],
    "eco_k": ["{n} vlastních aplikací", "{n} apps of our own", "{n} vlastných aplikácií", "{n} eigene Apps", "{n} apps propias", "{n} własnych aplikacji"],
    "eco_h": ["A k tomu náš vlastní ekosystém appek", "Plus our own ecosystem of apps", "A k tomu náš vlastný ekosystém aplikácií", "Dazu unser eigenes App-Ökosystem", "Y además, nuestro propio ecosistema de apps", "A do tego nasz własny ekosystem aplikacji"],
    "eco_p": ["Appky pro každý den, které sami vyvíjíme a používáme. Na nich si ověřujeme všechno, co pak stavíme pro vás.", "Everyday apps we build and use ourselves. They are where we prove everything we later build for you.",
              "Appky na každý deň, ktoré sami vyvíjame a používame. Na nich si overujeme všetko, čo potom staviame pre vás.", "Alltags-Apps, die wir selbst entwickeln und nutzen. An ihnen erproben wir alles, was wir später für Sie bauen.",
              "Apps para el día a día que creamos y usamos nosotros mismos. En ellas probamos todo lo que luego construimos para ti.", "Aplikacje na co dzień, które sami tworzymy i używamy. Na nich sprawdzamy wszystko, co potem budujemy dla Ciebie."],
    "band_h": ["Máte projekt? Pojďme na to", "Have a project? Let's talk", "Máte projekt? Poďme na to", "Sie haben ein Projekt? Legen wir los", "¿Tienes un proyecto? Hablemos", "Masz projekt? Porozmawiajmy"],
    "band_p": ["Napište pár vět. Do dvou pracovních dnů pošleme návrh řešení s pevnou cenou a termínem.", "Send us a few lines. Within two working days you get a proposal with a fixed price and date.",
               "Napíšte pár viet. Do dvoch pracovných dní pošleme návrh riešenia s pevnou cenou a termínom.", "Schreiben Sie uns ein paar Zeilen. Innerhalb von zwei Werktagen erhalten Sie ein Angebot mit Festpreis und Termin.",
               "Escríbenos unas líneas. En dos días laborables te enviamos una propuesta con precio y plazo cerrados.", "Napisz kilka zdań. W ciągu dwóch dni roboczych wyślemy propozycję ze stałą ceną i terminem."],
}

PAGES = [
    dict(id="webdesign", slug="webdesign", c="#2563eb", name="Weby a e-shopy", title="Tvorba webů a e-shopů na míru od 14 900 Kč – EasyForLife",
         desc="Webdesign na míru: rychlé weby a e-shopy s animacemi, SEO a pevnou cenou. Web Start od 14 900 Kč za 5 pracovních dní, e-shop na míru od 79 000 Kč. Prohlédněte si vzorové weby."),
    dict(id="aplikace", slug="aplikace", c="#8b46d9", name="Aplikace na míru", title="Vývoj aplikací pro iPhone, iPad, Mac a Android – EasyForLife",
         desc="Nativní aplikace na míru pro iPhone, iPad, Mac, Apple Watch a Android. Mobilní aplikace od 89 000 Kč, hotová aplikace pod vaší značkou od 19 900 Kč. Ukázky z našich vlastních aplikací."),
    dict(id="animace", slug="animace", c="#e8457a", name="Animace", title="Výroba animací: animované logo, explainer, animace na web – EasyForLife",
         desc="Výroba animací na zakázku: animované logo, vysvětlující video, animace pro sociální sítě a web. Vyzkoušejte si jednoduchou animaci s vlastním textem přímo na stránce."),
    dict(id="3d", slug="3d-pudorysy", c="#f0761f", name="3D z půdorysu", title="3D model a vizualizace z půdorysu – EasyForLife",
         desc="Z půdorysu bytu, domu nebo provozovny vytvoříme 3D model, vizualizace a interaktivní prohlídku na web. Vyzkoušejte si 3D ukázku z půdorysu přímo v prohlížeči."),
    dict(id="data", slug="firemni-data", c="#10a36a", name="Firemní data", title="Firemní dashboardy: náklady, zisk, cash flow a sklad přehledně – EasyForLife",
         desc="Přehledy a dashboardy z firemních dat: náklady, zisky, obrat, cash flow, prodejnost, ležáky, hodnota a obrátka skladu. Vyzkoušejte interaktivní ukázku. Audit dat za 4 900 Kč."),
    dict(id="automatizace", slug="automatizace", c="#0f8b8d", name="Automatizace a AI", title="Automatizace a AI pro firmy od 14 900 Kč – EasyForLife",
         desc="Automatizace firemních procesů a AI: poptávky, objednávky, faktury a propojení systémů bez ručního přepisování. Audit procesů 4 900 Kč, automatizace od 14 900 Kč."),
    dict(id="reference", slug="reference", c="#2563eb", name="Reference", title="Reference a ukázky naší tvorby – EasyForLife",
         desc="Ukázky tvorby studia EasyForLife: weby, e-shop na míru, vlastní aplikace pro iPhone a Mac a vzorové weby pro různé obory."),
    dict(id="ukazky", slug="ukazky", c="#2563eb", name="Vzorové weby", title="Vzorové weby a e-shopy k prohlédnutí – EasyForLife",
         desc="Šest plně prohlížitelných vzorových webů a e-shopů: kavárna, architekt, kadeřnictví, truhlář, čajový e-shop a obchod se svíčkami. Ukázka našeho webdesignu."),
    dict(id="poptavka", slug="poptavka", c="#2563eb", name="Poptávka", title="Nezávazná poptávka projektu – EasyForLife",
         desc="Poptejte web, e-shop, aplikaci, animaci, 3D vizualizaci nebo firemní přehled. Ozveme se do dvou pracovních dnů s pevnou cenou a termínem."),
]

CARE = [
    ("Základ", "490 Kč", ["Hosting, SSL certifikát a zálohy", "Hlídání dostupnosti", "Bezpečnostní aktualizace", "30 minut úprav měsíčně"]),
    ("Standard", "1 490 Kč", ["Vše ze Základu", "2 hodiny úprav měsíčně", "Aktualizace aplikace na nové iOS", "Odezva do 2 pracovních dnů"]),
    ("Pro", "3 990 Kč", ["Vše ze Standardu", "6 hodin vývoje měsíčně", "Odezva do 1 pracovního dne", "Čtvrtletní konzultace a reporty"]),
]

# ---------- webdesign ----------
WEB_BENTO = [
    ("wide bt-speed", '<svg viewBox="0 0 120 66"><path d="M10 60a50 50 0 0 1 100 0"/><path class="on" d="M10 60a50 50 0 0 1 100 0"/></svg><b>95+</b>', "Rychlost na prvním místě",
     "Cílíme na 95 a více bodů v Lighthouse na mobilu. Bez těžkých knihoven, s moderními formáty obrázků a písmy uloženými přímo na webu."),
    ("bt-anim", "<i></i><i></i><i></i>", "Animace se smyslem", "Plynulé přechody, pohyb při posouvání a drobné reakce na dotyk. Web působí živě, ale neruší."),
    ("bt-resp", '<div class="dv"><span></span><span></span><span></span></div>', "Mobil, tablet i počítač", "Každou stránku ladíme na všech velikostech. Nejdřív na telefonu, protože tam je většina návštěv."),
    ("bt-seo", '<div class="sn"><small>vasefirma.cz</small><b>Vaše firma: co děláte a kde</b><span></span><span></span></div>', "Připraveno pro vyhledávače",
     "Titulky, popisy, strukturovaná data, mapa webu a profil Google Business. Aby vás lidé našli."),
    ("bt-mode", '<div class="tg"><i></i></div>', "Světlý i tmavý režim", "Web se sám přizpůsobí nastavení telefonu nebo počítače."),
    ("bt-lang", '<div class="lg"><span>CS</span><span>EN</span><span>DE</span><span>SK</span><span>PL</span><span>ES</span></div>', "Až 6 jazyků", "Vícejazyčný web se správnými odkazy mezi jazyky a automatickým výběrem podle prohlížeče."),
    ("bt-a11y", '<div class="ax">Aa</div>', "Přístupnost", "Kontrast, ovládání klávesnicí a čitelnost podle WCAG AA. Web použije opravdu každý."),
    ("wide bt-form", '<div class="fm"><span></span><span></span><b>Odeslat</b></div>', "Formuláře a rezervace, které fungují",
     "Poptávky i rezervace vám chodí rovnou do e-mailu, s ochranou proti spamu a bez cookies lišt. Analytiku návštěvnosti řešíme bez sledování."),
]
CFG_STYLES = [("elegant", "Elegantní"), ("hravy", "Hravý"), ("technicky", "Technický")]
CFG_COLORS = [("#2563eb", "Modrá"), ("#10a36a", "Zelená"), ("#e8457a", "Růžová"), ("#f0761f", "Oranžová"), ("#8b46d9", "Fialová"), ("#141518", "Černá")]
WEB_STEPS = [
    ("Poptávka a krátký rozhovor", "Zjistíme, co web má umět, kdo jsou vaši zákazníci a co už máte připravené.", "1. den"),
    ("Návrh vzhledu a nabídka", "Dostanete návrh úvodní stránky ve vaší značce a nabídku s pevnou cenou a termínem.", "do 2 pracovních dnů"),
    ("Stavba na testovací adrese", "Web roste před vašima očima. Průběžně připomínkujete texty, obrázky i animace.", "dny až týdny podle balíčku"),
    ("Ladění rychlosti a SEO", "Měříme rychlost, kontrolujeme mobil, přístupnost a nastavujeme vyhledávače.", "před spuštěním"),
    ("Spuštění a péče", "Přepneme doménu, nastavíme zálohy a hlídání. Dál se o web staráme v rámci měsíčního provozu.", "den spuštění"),
]
WEB_PRICES = [
    ("Web Start", "12 900 Kč", "provoz 490 Kč/měs.", "5 pracovních dní", ["Jednostránkový web nebo landing page", "Kontaktní formulář", "Základ SEO a profil Google Business", "6 jazyků volitelně"], False),
    ("Web Firma", "24 900 Kč", "provoz 990 Kč/měs.", "2–3 týdny", ["Až 8 podstránek", "Blog nebo novinky, galerie", "Rezervace nebo poptávkový formulář", "Analytika bez cookies"], True),
    ("E-shop na míru", "od 69 000 Kč", "provoz od 1 990 Kč/měs.", "5–8 týdnů", ["Vlastní řešení, bez tarifu platformy", "Katalog a import feedu dodavatele", "Platební brána, dopravci, fakturace a ARES", "Správa objednávek i z iPhonu"], False),
    ("E-shop s napojeními", "od 119 000 Kč", "provoz 1 990–2 990 Kč/měs.", "podle nabídky", ["Feedy více dodavatelů, ceny a sklad samy", "Hlídání cen konkurence", "Výběr zboží podle parametrů, pokladna", "Správcovská aplikace pro iPhone"], False),
]
WEB_FAQ = [
    ("Kolik stojí web na míru?", "Jednostránkový web (Web Start) stojí od 12 900 Kč a je hotový do 5 pracovních dnů. Firemní web až s 8 podstránkami (Web Firma) stojí od 24 900 Kč. Přesnou cenu vždy potvrdíme v nabídce předem."),
    ("Co potřebujete, abyste mohli začít?", "Stačí logo (pokud ho máte), stručný popis toho, co děláte, a představa, co má návštěvník na webu udělat. S texty i výběrem obrázků pomůžeme."),
    ("Budu si moci web upravovat sám?", "Ano, pokud chcete. U balíčku Web Firma připravíme správu novinek a galerie. Drobné úpravy jsou navíc součástí měsíčního provozu, takže je můžete nechat na nás."),
    ("Co obnáší měsíční provoz?", "Hosting, SSL certifikát, zálohy, hlídání dostupnosti, bezpečnostní aktualizace a podle tarifu i čas na úpravy. U webů je provoz doporučený, ne povinný."),
    ("Děláte i e-shopy?", "Ano, vlastní e-shopy stavíme sami, stejně jako naše motobaterie.cz a motokoutek.cz. E-shop na míru od 69 000 Kč, s napojením na více dodavatelů a hlídáním cen konkurence od 119 000 Kč. Bez tarifu platformy a bez procent z obratu."),
    ("Jak rychlé weby stavíte?", "Cílíme na 95 a více bodů v nástroji Lighthouse na mobilním zařízení. Weby jsou statické nebo velmi lehké, bez zbytečných knihoven, a před spuštěním je měříme."),
]

DEMOS = [
    dict(id="kavarna", name="Mlsná sova", kind="kavárna", text="Hřejivá kavárna s nabídkou dne, rezervací stolu a příběhem pražírny.", c="#b4532a", shop=False, h=2000),
    dict(id="architekt", name="Ateliér Kvádr", kind="architekt", text="Minimalistické portfolio s velkou typografií a klidným rytmem.", c="#3d4a3a", shop=False, h=2000),
    dict(id="kadernictvi", name="Salon Vlnka", kind="kadeřnictví", text="Jemný salon s ceníkem, týmem a rezervací termínu.", c="#c06c84", shop=False, h=2000),
    dict(id="truhlar", name="Dílna Hoblina", kind="řemeslník", text="Poctivé truhlářství: realizace, postup zakázky a rychlá poptávka.", c="#8a5a2b", shop=False, h=2000),
    dict(id="eshop-caj", name="Čajový lístek", kind="čaje", text="Čajový obchod s filtrem, detailem čaje a funkčním košíkem.", c="#2f7d5b", shop=True, h=2000),
    dict(id="eshop-svicky", name="Plamínkov", kind="svíčky", text="Ručně lité svíčky: výběr vůně, dárkové sady a košík.", c="#7a4ea3", shop=True, h=2000),
]

# ---------- aplikace ----------
APP_PLATFORMS = [("phone", "iPhone", "nativně ve SwiftUI"), ("layers", "iPad", "rozložení pro velkou obrazovku"), ("globe", "Mac", "plnohodnotná desktopová verze"),
                 ("watch", "Apple Watch", "rychlé akce na zápěstí"), ("blocks", "Android", "Kotlin a Compose, +40 000 Kč")]
APP_FEATS = [
    ("lock", "Přihlášení a účty", "Přihlášení přes Apple, e-mail nebo vlastní firemní účty. Face ID a zámek aplikace."),
    ("layers", "Synchronizace", "Data mezi telefonem, tabletem a počítačem přes iCloud nebo vlastní server."),
    ("bell", "Oznámení a widgety", "Upozornění ve správnou chvíli, widgety na plochu a zkratky."),
    ("globe", "6 jazyků", "Čeština, angličtina, slovenština, němčina, španělština a polština jako standard."),
    ("box", "Publikace v App Storu", "Postaráme se o účet, podklady, schvalování i testovací verze přes TestFlight."),
    ("coins", "Platby a fakturace", "Předplatné i jednorázové nákupy v aplikaci, napojení na fakturaci a e-mail."),
]
APP_SHOTS = [("cestovnicek", "overview-light", "Cestovníček: přehled cesty"), ("cestovnicek", "map-light", "Cestovníček: mapa cesty"), ("rozpocet", "overview-light", "Rozpočet: přehled domácnosti"),
             ("rozpocet", "plan-light", "Rozpočet: plán výdajů"), ("cestovnicek", "day-dark", "Cestovníček: plán dne v tmavém režimu")]
APP_STEPS = [("Nápad a rozsah", "Projdeme, co má první verze umět a co počká. Výsledkem je pevná nabídka."), ("Návrh obrazovek", "Proklikávací návrh hlavních obrazovek ve vaší značce."),
             ("Vývoj a testování", "Průběžné testovací verze do vašeho telefonu přes TestFlight."), ("Publikace a provoz", "Vydání v App Storu, sledování chyb, aktualizace na nové systémy.")]
APP_PRICES = [
    ("Aplikace z ekosystému", "19 900–49 000 Kč", "provoz 990–2 990 Kč/měs.", "1–3 týdny", ["Hotová aplikace EasyForLife pod vaší značkou", "Vaše barvy, logo a texty", "Vlastní doména a data", "Nejrychlejší cesta k vlastní aplikaci"], False),
    ("Mobilní aplikace", "od 89 000 Kč", "provoz 1 990–4 990 Kč/měs.", "4–8 týdnů", ["iPhone, iPad a Mac v jednom projektu", "Přihlášení, synchronizace, oznámení", "Publikace v App Storu", "Android za příplatek 40 000 Kč"], True),
    ("Webová aplikace / portál", "od 99 000 Kč", "provoz 1 990–4 990 Kč/měs.", "4–10 týdnů", ["Klientský portál, rezervace, objednávky", "Role a práva, jednotné přihlášení", "API, importy a exporty", "Hosting u nás nebo v cloudu"], False),
]
APP_FAQ = [
    ("Kolik stojí vývoj mobilní aplikace?", "Nativní aplikace pro iPhone, iPad a Mac začíná na 89 000 Kč, verze pro Android je za příplatek 40 000 Kč. Cena vychází z rozsahu první verze a potvrzujeme ji pevnou nabídkou."),
    ("Jak dlouho vývoj trvá?", "Aplikace na míru obvykle 4 až 8 týdnů. Úprava hotové aplikace z našeho ekosystému pod vaši značku 1 až 3 týdny."),
    ("Co znamená aplikace z ekosystému?", "Vezmeme některou z našich hotových aplikací a upravíme ji pro vás: barvy, logo, texty, vlastní data a doména. Je to nejrychlejší a nejlevnější cesta k vlastní aplikaci."),
    ("Proč je k aplikaci měsíční provoz?", "Aplikace potřebuje průběžné aktualizace na nové verze systémů, provoz serveru, zálohy a podporu. U aplikací a portálů je provoz povinný prvních 12 měsíců."),
    ("Bude aplikace patřit mně?", "Ano. Aplikace vychází pod vaším vývojářským účtem a vaší značkou. Podrobnosti licence k použitým stavebním dílům upravuje smlouva."),
]

# ---------- animace ----------
ANIM_STYLES = [("pismena", "Písmena"), ("vlna", "Vlna"), ("stroj", "Psací stroj"), ("neon", "Neon"), ("castice", "Částice"), ("logo", "Odhalení"),
               ("preklop", "3D překlopení"), ("preliv", "Přeliv"), ("glitch", "Glitch"), ("obrys", "Kresba obrysu"), ("pruzina", "Pružina"), ("lista", "Lišta")]
ANIM_FEATS = [
    ("spark", "Animované logo", "Logo, které se umí představit. Pro úvod videa, web, prezentace i sociální sítě."),
    ("play", "Vysvětlující video", "Krátký animovaný spot, který ukáže, co děláte a proč je to dobré."),
    ("phone", "Animace pro sociální sítě", "Smyčky a krátká videa ve formátech pro Instagram, Facebook, TikTok i YouTube."),
    ("globe", "Pohyb ve webu", "Animace přímo v prohlížeči: lehké, ostré na každém displeji a bez videa."),
    ("type", "Titulky a grafika do videa", "Úvodní znělky, jmenovky, titulky a animované grafy do vašich videí."),
    ("chart", "Animovaná data", "Čísla a grafy, které se rozpohybují a vyprávějí příběh vaší firmy."),
]
ANIM_SAMPLES = [
    ("a-logo", '<svg viewBox="0 0 120 120"><rect x="14" y="14" width="42" height="42" rx="12"/><rect x="64" y="14" width="42" height="42" rx="21"/><rect x="14" y="64" width="42" height="42" rx="21"/><rect x="64" y="64" width="42" height="42" rx="12"/></svg>', "Odhalení loga", "Tvary se složí do značky."),
    ("a-chart", '<i style="--h:40%"></i><i style="--h:65%"></i><i style="--h:52%"></i><i style="--h:88%"></i><svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M5 50 30 34 55 40 95 8"/></svg>', "Rostoucí graf", "Čísla, která se dají pochopit za vteřinu."),
    ("a-morph", "<i></i>", "Proměna tvaru", "Plynulý přechod pro ikony a přepínače."),
    ("a-type", "<b>Dobrý den</b>", "Animovaný text", "Titulek, který se sám napíše."),
]
ANIM_STEPS = [("Zadání", "Řeknete, co má animace sdělit, kde poběží a jak dlouhá má být."), ("Scénář a styl", "Navrhneme scénář po záběrech a výtvarný styl ve vaší značce."),
              ("Výroba", "Animujeme, přidáme zvuk a titulky. Uvidíte pracovní verzi k připomínkám."), ("Předání", "Dostanete soubory ve všech potřebných formátech, případně animaci nasadíme na web.")]
ANIM_QUOTE = ["Nabídka do 2 pracovních dnů", "Scénář, výroba a jedno kolo připomínek v ceně", "Výstupy pro web i sociální sítě", "Hodinová sazba pro drobné úpravy 990 Kč"]
ANIM_FAQ = [
    ("Kolik stojí animace?", "Záleží na délce a složitosti. Jednoduchá animace loga je otázka hodin práce, vysvětlující video dnů. Cenu vždy pošleme jako pevnou nabídku předem, hodinová sazba je 990 Kč."),
    ("V jakých formátech animaci dostanu?", "Video MP4 ve formátech pro web a sociální sítě, na přání průhledné video, GIF nebo animaci přímo pro web (kód), která je ostrá na každém displeji."),
    ("Umíte animaci rovnou vložit na můj web?", "Ano. Animace umíme vyrobit přímo jako součást webu, takže se načítají rychle a nezpomalují stránku."),
    ("Co je to ta hračka na této stránce?", "Malá ukázka toho, co umí animace přímo v prohlížeči. Text i barvy zadáte sami a výsledek si můžete stáhnout jako video nebo obrázek. Nic se neodesílá na server."),
]

# ---------- 3D ----------
PLAN_PRESETS = [("1kk", "Garsonka"), ("3kk", "Byt 3+kk"), ("dum", "Rodinný dům"), ("obchod", "Provozovna")]
PLAN_FEATS = [
    ("cube", "3D model", "Přesný model podle půdorysu: stěny, okna, dveře, podlahy."),
    ("eye", "Vizualizace", "Obrázky z pohledů, které si vyberete. Prázdný prostor i zařízený interiér."),
    ("globe", "Prohlídka na web", "Interaktivní model, kterým návštěvník otáčí přímo na vašem webu nebo v inzerátu."),
    ("layers", "Varianty", "Různá rozmístění nábytku, barvy a materiály vedle sebe, ať se dobře rozhoduje."),
    ("play", "Animovaný průlet", "Krátké video, které prostorem provede. Hodí se pro sítě i prezentace."),
    ("pen", "Úpravy půdorysu", "Zakreslíme změny dispozice a ukážeme, jak bude prostor vypadat po přestavbě."),
]
PLAN_WHO = [("home", "Realitní makléři", "Inzerát, který vynikne a ušetří zbytečné prohlídky."), ("blocks", "Developeři", "Byty, které ještě nestojí, představené srozumitelně."),
            ("pen", "Architekti a projektanti", "Rychlá vizualizace pro klienta bez dlouhého modelování."), ("users", "Majitelé a provozovny", "Rekonstrukce, zařízení bytu, rozvržení obchodu nebo kanceláře.")]
PLAN_STEPS = [("Pošlete půdorys", "Fotka, sken, PDF nebo náčrt s rozměry. Čím přesnější, tím lépe."), ("Postavíme model", "Stěny, otvory a výšky podle podkladů. Ověříme si s vámi nejasnosti."),
              ("Materiály a zařízení", "Podlahy, barvy, nábytek a světlo podle vašeho zadání."), ("Předání", "Obrázky, video nebo interaktivní prohlídka připravená k vložení na web.")]
PLAN_QUOTE = ["Nabídka do 2 pracovních dnů od zaslání půdorysu", "Model, pohledy a jedno kolo úprav v ceně", "Výstupy pro web, inzerci i tisk", "Hodinová sazba pro dodatečné úpravy 990 Kč"]
PLAN_FAQ = [
    ("Jaký podklad potřebujete?", "Stačí půdorys s rozměry: fotka, sken, PDF i ruční náčrt. Pokud rozměry chybí, pomůže alespoň jedna známá délka, podle které model nastavíme."),
    ("Kolik 3D vizualizace stojí?", "Cenu určuje plocha, počet místností a míra detailu (jen stěny, nebo i zařízený interiér a prohlídka na web). Pošleme pevnou nabídku do dvou pracovních dnů."),
    ("Jde model vložit na můj web?", "Ano. Připravíme interaktivní prohlídku, která běží přímo v prohlížeči na počítači i mobilu, podobně jako ukázka na této stránce."),
    ("Nahrává se můj půdorys v ukázce někam na server?", "Ne. Obrázek, který si v ukázce vyberete jako podklad, zůstává jen ve vašem prohlížeči."),
]

# ---------- firemní data ----------
DATA_FEATS = [
    ("coins", "Náklady a zisky", "Co kolik stojí, kde se utrácí nejvíc a kolik skutečně zbývá. Po střediscích, zakázkách i produktech."),
    ("chart", "Obrat a marže", "Vývoj tržeb v čase, srovnání s minulým rokem a marže podle sortimentu."),
    ("flow", "Kam tečou peníze", "Cash flow přehledně: příjmy, výdaje a zůstatek, který můžete čekat na konci měsíce."),
    ("cart", "Co se prodává a co ne", "Nejprodávanější položky, propadáky a ležáky, které jen vážou peníze."),
    ("box", "Sklad a jeho obrátka", "Hodnota zásob, obrátka podle kategorií a zboží, které je čas doprodat nebo doobjednat."),
    ("bell", "Hlídání a upozornění", "Přehled sám upozorní, když něco vybočí: náklady, neuhrazené faktury, docházející zásoby."),
]
DATA_SRC = [("coins", "Účetnictví a fakturace", "Vydané a přijaté faktury, pokladna, banka."), ("cart", "E-shop a pokladna", "Objednávky, košíky, platby, doprava."),
            ("box", "Sklad a ERP", "Zásoby, příjemky, výdejky, ceníky."), ("layers", "Tabulky", "Excel a Google Tabulky, které už ve firmě žijí.")]
DATA_STEPS = [("Audit dat", "Za dvě hodiny projdeme, jaká data máte, kde leží a co z nich jde zjistit."), ("Návrh přehledu", "Vybereme ukazatele, které dávají smysl vašemu podnikání, a nakreslíme obrazovky."),
              ("Napojení a stavba", "Propojíme zdroje dat a postavíme přehled pro počítač i telefon."), ("Provoz", "Data se obnovují sama. Přidáváme pohledy podle toho, na co se začnete ptát.")]
DATA_PRICES = [
    ("Audit dat", "4 900 Kč", "při objednávce se odečte", "2 hodiny", ["Soupis zdrojů dat a jejich stavu", "Návrh ukazatelů pro vaši firmu", "Doporučení dalšího postupu"], False),
    ("Přehled na míru", "Pevná nabídka", "podle počtu zdrojů dat", "termín z nabídky", ["Dashboard s vašimi ukazateli", "Automatické obnovování dat", "Počítač i telefon", "Export do PDF a Excelu"], True),
    ("Firemní portál", "od 99 000 Kč", "provoz 1 990–4 990 Kč/měs.", "4–10 týdnů", ["Přehledy pro víc lidí s různými právy", "Vlastní přihlášení a role", "Napojení na další systémy", "Rozšiřitelné o objednávky či rezervace"], False),
]
DATA_FAQ = [
    ("Musíme kvůli přehledu měnit účetní nebo skladový systém?", "Ne. Napojíme se na systémy, které už používáte, případně na exporty a tabulky. Nic se nepřepisuje ručně."),
    ("Jak často se data obnovují?", "Podle zdroje: od průběžného obnovování po denní aktualizaci. Domluvíme se podle toho, jak rychle potřebujete čísla vidět."),
    ("Kdo data uvidí?", "Jen lidé, kterým dáte přístup. Různým lidem můžeme zpřístupnit různé pohledy, například vedení vše a obchodu jen prodeje."),
    ("Kde budou naše data uložená?", "Na našem vlastním serveru v Česku, nebo ve vašem prostředí. Data nikomu nepředáváme."),
    ("Kolik firemní přehled stojí?", "Začínáme auditem dat za 4 900 Kč, který se při objednávce odečte. Cena přehledu pak záleží na počtu a stavu zdrojů dat a dostanete ji jako pevnou nabídku."),
]

# ---------- automatizace ----------
AUTO_EX = [
    (["E-mail", "CRM", "Nabídka"], "Poptávka se zpracuje sama", "Poptávka z e-mailu nebo webu se zapíše k zákazníkovi a připraví se návrh odpovědi i nabídky. Vy jen zkontrolujete a odešlete."),
    (["Objednávka", "Faktura", "Sklad"], "Objednávky bez přepisování", "Objednávka z e-shopu vystaví fakturu, odečte sklad a pošle zákazníkovi potvrzení. Bez kopírování mezi programy."),
    (["Účtenka", "Sken", "Účetnictví"], "Doklady z fotky", "Účtenku nebo fakturu vyfotíte, údaje se přečtou samy a doklad se zařadí, kam patří."),
    (["Web", "AI asistent", "Odpověď"], "AI asistent nad vašimi daty", "Asistent na webu, který odpovídá z vašich podkladů: ceník, otevírací doba, návody, stav objednávky."),
    (["Schůzka", "Zápis", "Úkoly"], "Zápisy ze schůzek", "Ze záznamu schůzky vznikne přehledný zápis a seznam úkolů pro konkrétní lidi."),
    (["Starý program", "Robot", "Nový systém"], "Robot pro programy bez napojení", "Když systém neumí propojení, naučíme robota klikat za vás: přepisy, exporty a opakované úkony podle plánu."),
]
AUTO_BLOCKS = [
    ("mail", "E-mail a rozesílky", "Vlastní poštovní systém: příjem poptávek, šablony odpovědí, hromadné zprávy."),
    ("coins", "Fakturace", "Vystavování faktur, párování plateb, pokladna a napojení na ARES."),
    ("users", "CRM", "Zákazníci, zakázky a obchodní případy s oborovými šablonami."),
    ("blocks", "Centrální hub", "Jedno přihlášení, oznámení a společná data všech napojených systémů."),
    ("flow", "Robotizace", "Naučené postupy, které ovládají i programy bez rozhraní pro napojení."),
    ("spark", "AI tam, kde pomáhá", "Čtení dokladů, třídění zpráv, návrhy odpovědí. Vždy s možností lidské kontroly."),
]
AUTO_STEPS = [("Audit procesů", "Za dvě hodiny sepíšeme, co se u vás dělá ručně, a spočítáme, co se vyplatí automatizovat."), ("Návrh", "Popíšeme, jak bude postup fungovat a kde zůstane lidská kontrola."),
              ("Stavba a zkouška", "Automatizaci postavíme a necháme běžet vedle vaší současné práce, dokud si nebudete jistí."), ("Ostrý provoz", "Hlídáme, že vše běží, a ladíme podle toho, co praxe ukáže.")]
AUTO_PRICES = [
    ("Audit procesů", "4 900 Kč", "při objednávce se odečte", "2 hodiny", ["Seznam činností vhodných k automatizaci", "Odhad úspory času u každé z nich", "Doporučené pořadí"], False),
    ("AI automatizace", "14 900–39 000 Kč", "provoz 990–2 990 Kč/měs.", "1–3 týdny", ["Propojení e-mailu, CRM a fakturace", "AI asistent nad vašimi daty", "Napojení na ARES, banku a další systémy", "Zkušební provoz vedle současné práce"], True),
]
AUTO_FAQ = [
    ("Co se dá ve firmě automatizovat?", "Typicky všechno, co se opakuje: zpracování poptávek a objednávek, vystavování faktur, přepisování údajů mezi programy, třídění e-mailů, připomínky a reporty."),
    ("Kolik automatizace stojí?", "Audit procesů stojí 4 900 Kč a při objednávce se odečte. Samotná automatizace vychází na 14 900 až 39 000 Kč podle rozsahu, měsíční provoz na 990 až 2 990 Kč."),
    ("Je AI bezpečná pro naše data?", "AI nasazujeme jen tam, kde dává smysl, a vždy řešíme, kde se data zpracovávají. U citlivých údajů volíme zpracování, které data nepředává dál, a necháváme rozhodnutí na člověku."),
    ("Náš program nemá žádné rozhraní pro napojení. Jde to i tak?", "Často ano. Pro takové případy používáme robota, který program ovládá stejně jako člověk: kliká, přepisuje a exportuje podle naučeného postupu."),
]

# ---------- reference ----------
REFS = [
    ("easyforlife", "EasyForLife.cz", "Web a katalog aplikací", "https://easyforlife.cz/", "#2563eb",
     "Tento web. Generuje se z jednoho katalogu aplikací, běží v šesti jazycích a přizpůsobí se světlému i tmavému režimu.",
     ["6 jazyků s automatickým výběrem podle prohlížeče", "Stránka, zásady soukromí a podpora pro každou aplikaci", "Vlastní hosting, bez reklam a sledování"]),
    ("motobaterie", "Motobaterie.cz", "E-shop na míru", "https://motobaterie.cz/", "#E60012",
     "E-shop postavený na vlastním řešení, ze kterého vycházejí i e-shopy pro naše zákazníky. Ukázka výběru zboží podle parametrů vozidla.",
     ["Výběr baterie podle značky a modelu motocyklu", "Vestavěná fakturace, pokladna a napojení na ARES", "Správcovská aplikace pro iPhone"]),
    ("luksafoto", "Luksafoto.cz", "Web fotografa", "https://luksafoto.cz/", "#b08d3c",
     "Prezentace fotografa, kde hlavní roli hrají fotografie. Ukázka webu postaveného na vlastní šabloně.",
     ["Vlastní šablona na míru značce", "Poptávkový formulář s vlastní ochranou proti spamu", "Písma uložená přímo na webu kvůli rychlosti"]),
]

# ---------- poptávka ----------
F_TYPES = [("webdesign", "Web"), ("eshop", "E-shop"), ("aplikace", "Aplikace"), ("animace", "Animace"), ("3d", "3D z půdorysu"), ("data", "Firemní data"), ("automatizace", "Automatizace a AI"), ("jine", "Něco jiného")]
F_BUDGET = [("", "Zatím nevím"), ("do 15 000 Kč", "do 15 000 Kč"), ("15 000–30 000 Kč", "15 000–30 000 Kč"), ("30 000–80 000 Kč", "30 000–80 000 Kč"), ("80 000–150 000 Kč", "80 000–150 000 Kč"), ("nad 150 000 Kč", "nad 150 000 Kč")]
F_TERM = [("", "Nespěchá"), ("Co nejdřív", "Co nejdřív"), ("Do měsíce", "Do měsíce"), ("Do 3 měsíců", "Do 3 měsíců")]
