# Galerie obrazovek aplikací pro stránku ukázek (kategorie „Aplikace“).
# Obrázky: site/studio-next/img/apps/<file>.avif + .webp
APP_GALLERY = [
    dict(file="prostor-1", app="Prostor", cap="3D model bytu z půdorysu – světlo, barvy stěn, podlahy", dev="ipad", w=1200, h=1600, c="#F0761F", biz=False),
    dict(file="kucharka-1", app="Kuchařka", cap="Recepty s kategoriemi, časem přípravy a oblíbenými", dev="iphone", w=600, h=1304, c="#c92a2a", biz=False),
    dict(file="strizna-1", app="Střižna", cap="Barvení videa – barevná kola, uzly a waveform", dev="mac", w=1200, h=787, c="#D7263D", biz=False),
    dict(file="hudebnicek-1", app="Hudebníček", cap="Přehrávač hudby z vlastního serveru s hodnocením", dev="iphone", w=600, h=1298, c="#2EE6C5", biz=False),
    dict(file="kancl-1", app="Kanclík", cap="Tabulky s kontingenčním přehledem a grafem", dev="ipad", w=1200, h=1600, c="#2B5BA8", biz=True),
    dict(file="domov-1", app="Domeček", cap="Chytrá domácnost – spotřeba, výroba FVE, teploty", dev="iphone", w=600, h=1298, c="#6B5CFA", biz=False),
    dict(file="casomira-1", app="Časomíra", cap="Kam jde čas – práce, zakázky, cesty po dnech", dev="mac", w=1200, h=799, c="#0A14F0", biz=False),
    dict(file="dosah-1", app="Dosah", cap="Naučené postupy robota na vzdálené ploše", dev="iphone", w=600, h=1298, c="#E84A00", biz=True),
    dict(file="letopis-1", app="Letopis", cap="Mapa míst z fotek a zážitků za celý rok", dev="iphone", w=600, h=1298, c="#1B3A6B", biz=False),
    dict(file="fakturant-1", app="Fakturant", cap="Neuhrazené faktury se splatností na první pohled", dev="ipad", w=1200, h=1600, c="#4f46e5", biz=True),
    dict(file="animator-1", app="Animátor", cap="Průvodce animací – hotové logo za pár kroků", dev="iphone", w=600, h=1298, c="#7C4DFF", biz=False),
    dict(file="jizdy-1", app="Jízdy", cap="Kniha jízd – služební a soukromé km za měsíc", dev="iphone", w=600, h=1298, c="#2F43A8", biz=True),
    dict(file="smenarna-1", app="Směnárna", cap="Vývoj kurzu ČNB a rada, zda měnit teď", dev="mac", w=1200, h=750, c="#149ddc", biz=False),
    dict(file="cestovnicek-1", app="Cestovníček", cap="Plán cesty po dnech s mapou zajímavých míst", dev="iphone", w=600, h=1304, c="#1f6f5c", biz=False),
    dict(file="albumnik-1", app="Albumník", cap="Automatický návrh fotoknihy po dvojstranách", dev="ipad", w=1200, h=1727, c="#E8B4A0", biz=False),
    dict(file="kancl-2", app="Kanclík", cap="Dokumenty, tabulky, prezentace a PDF v jedné appce", dev="iphone", w=600, h=1298, c="#2B5BA8", biz=True),
]

# Kolo 3 (5. 12.): Fakturant, Plakátník, Komandér – jen tři appky, každá na iPhonu, iPadu i Macu – přehledové obrazovky s ukázkovými daty.
APP_ROWS = [
    dict(id="fakturant", app="Fakturant", c="#4f46e5", biz=True, lead="Faktury, platby, náklady a upomínky. Přehled celé firmy na jedné obrazovce – tržby, neuhrazené doklady i kurzy ČNB.",
         shots=[("iphone", 600, 1304, "Přehled firmy na iPhonu"), ("ipad", 1000, 1333, "Přehled firmy na iPadu"), ("mac", 1400, 954, "Přehled firmy na Macu")]),
    dict(id="plakatnik", app="Plakátník", c="#e0338f", biz=True, lead="Plakáty, pozvánky a příspěvky ze šablon. Stejný návrh dokončíte na telefonu, tabletu i počítači.",
         shots=[("iphone", 600, 1298, "Šablony na iPhonu"), ("ipad", 1000, 1333, "Editor se šablonami na iPadu"), ("mac", 1400, 875, "Editor s panelem vlastností na Macu")]),
    dict(id="komander", app="Komandér", c="#C2410C", biz=True, lead="Správce souborů se dvěma panely: kopírování, archivy, FTP/SFTP, rychlé F-klávesy a náhled souborů.",
         shots=[("iphone", 600, 1304, "Složky na iPhonu"), ("ipad", 1000, 1333, "Dva panely na iPadu"), ("mac", 1400, 869, "Dva panely na Macu")]),
]
