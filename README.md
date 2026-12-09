# EasyForLife – web a ochrana soukromí

Web **https://easyforlife.cz** (čeština) a **https://easyforlife.eu** (angličtina v kořeni, další jazyky pod `/sk/`, `/de/`, `/es/`, `/pl/`).
Dokud easyforlife.eu nemíří na Fly, běží všechny jazyky na .cz pod `/<lang>/` (přepíná se samo podle DNS, `EU_LIVE` ve `web.py`).

- **Generování:** `python3 build.py` → zásady soukromí do `docs/` + web do `dist/cz` a `dist/eu` (`web.py`, z `../EasyLife/catalog.json` a `site/apps/<id>.json`).
- **Nasazení webu:** `./deploy.sh` (build + `fly deploy`, Fly app `easyforlife-redirect`, `server/server.js` vybírá web podle hostu, `dist/routes.json`).
- **Zásady soukromí** appek: seznam `APPS` v `build.py` → `/<slug>.html` na obou doménách i na GitHub Pages (`docs/`, staré adresy z App Store Connect `bobr700r-droid.github.io/easylife-privacy/<slug>.html` dál fungují). Ostatní stránky na GitHub Pages jen přesměrují na novou adresu.
- **Obsah:** detail appky `site/apps/<id>.json` (popis, funkce, stav `testflight`/`dev`/`live`, účet, zásady, ikona), propojení appek `site/eco.py`, texty webu slovník `T` ve `web.py`. Appka s `locales` v katalogu se ukáže jen v těch jazycích (Kulturník jen cs).
- Ikony se berou z `<App>/…/AppIcon.appiconset` (→ `docs/icons/`), favicon a OG obrázek kreslí `site/art.swift` (`python3 build.py --art`).

## Kampaň „Váš web“ (9. 12. 2026)
- **Stránky:** `/pro/` a `/pro/<obor>/` (11 oborů, data `kampan_obory.py`, stránky `kampan.py`, styly `site/studio-next/pro.css`), vzorové weby se smyšlenou firmou `/vas-web/<obor>/` (`site/studio-next/vw.css`, fotky SDXL `site/studio-next/img/vw/`). Krabice a ceny jen z `studio_next_text.PRICES` (Web z krabice od 3 990 Kč, Firemní web, E-shop).
- **Osobní náhled** `/v/<token>/` a **API** obsluhuje `server/kampan.js` (šablony `dist/kampan/<obor>.html` z buildu, data `DATA_DIR/kampan.json`). Testy: `node --test server/`.
- **Podpis API:** `X-Kampan-Cas: <unix s>` (±300 s) a `X-Kampan-Podpis: hex HMAC-SHA256(KAMPAN_SECRET jako text po trim, "<cas>\n" + zpráva)`; zpráva = surové tělo u POST, `"GET <cesta>?<dotaz>"` / `"DELETE <cesta>"` přesně podle řádku požadavku. Chyby `{"error": "…"}`, 401 `cas`/`podpis`, 503 bez klíče.
  - `POST /api/kampan/nahledy` `{"nahledy":[{token(32 hex malými), firma, obor, mesto, barva #rrggbb, telefon?, web?, platnost YYYY-MM-DD}]}` → `{"ulozeno": n}` (upsert podle tokenu, max 1000 v dávce, 10 000 celkem)
  - `GET /api/kampan/stav?tokeny=a,b` → `{"stav": {"<token>": {otevreno, prvni, posledni, chce, krabice}}}` (neznámé tokeny ve výsledku chybí)
  - `DELETE /api/kampan/nahledy/<token>` → `{"smazano": true|false}`
- **Místně:** `KAMPAN_SECRET=$(cat ~/.easylife-nas/secrets/kampan) DIST_DIR=dist DATA_DIR=/tmp/kampan PORT=8830 node server/server.js` (po `python3 build.py`).
- **Cena provozu** u Webu z krabice (od 490 Kč/měs.) = balíček provozu „Základ 490 Kč“ (`CARE` ve `studio_text.py`), stejně jako u ostatních webů.

## Kampaň – nasazení (připraveno, NEspuštěno)
Web běží na NASu v kontejneru `nas-web` (Cloudflare tunel). Nasazuje se jen z **origin/main** tohoto repa (`easylife-privacy`) skriptem repa EasyLife aplikace `nas/deploy.sh web` (build.py proběhne tam, `nas/apps.tsv`), obal je `scripts/deploy.sh` tady (`./deploy.sh`). Spouští Vedení.
1. Sloučit větev `redesign-2026-12` do `main` a pushnout `origin/main`.
2. Klíč do secrets webu (mimo git, jen jednou): přidat řádek do `~/.easylife-nas/secrets/web.env`
   ```bash
   echo "KAMPAN_SECRET=$(cat ~/.easylife-nas/secrets/kampan)" >> ~/.easylife-nas/secrets/web.env
   ```
   (stejný klíč čte Projektník ze `~/.easylife-nas/secrets/kampan`). `DATA_DIR` nenastavovat – server použije svazek `/data` (`/data/kampan.json`, noční zálohy).
3. Nasazení (z worktree EasyLife aplikace na origin/main):
   ```bash
   cd ~/wt/vedeni-main && git fetch -q origin && git checkout -q --detach origin/main && NAS_MODE=prod nas/deploy.sh web && curl -fsS https://easyforlife.cz/healthz
   ```
4. Kontrola po nasazení (testovací token, na konci smazat):
   ```bash
   B=https://easyforlife.cz; S=$(cat ~/.easylife-nas/secrets/kampan); T=$(openssl rand -hex 16)
   curl -s -o /dev/null -w "%{http_code}\n" $B/pro/fotograf/            # 200
   curl -s -o /dev/null -w "%{http_code}\n" $B/vas-web/fotograf/        # 200
   BODY='{"nahledy":[{"barva":"#1d6fb8","firma":"Test kampaně","mesto":"Kutná Hora","obor":"automechanik","platnost":"'$(date -v+7d +%F)'","token":"'$T'"}]}'
   C=$(date +%s); P=$(printf '%s\n%s' "$C" "$BODY" | openssl dgst -sha256 -hmac "$S" -hex | awk '{print $NF}')
   curl -s -X POST $B/api/kampan/nahledy -H 'content-type: application/json' -H "X-Kampan-Cas: $C" -H "X-Kampan-Podpis: $P" --data-binary "$BODY"   # {"ulozeno":1}
   curl -s -D - -o /dev/null $B/v/$T/ | grep -i "HTTP/\|x-robots"    # 200 + noindex
   Q="/api/kampan/stav?tokeny=$T"; C=$(date +%s); P=$(printf '%s\nGET %s' "$C" "$Q" | openssl dgst -sha256 -hmac "$S" -hex | awk '{print $NF}')
   curl -s "$B$Q" -H "X-Kampan-Cas: $C" -H "X-Kampan-Podpis: $P"       # otevreno: 1
   Q="/api/kampan/nahledy/$T"; C=$(date +%s); P=$(printf '%s\nDELETE %s' "$C" "$Q" | openssl dgst -sha256 -hmac "$S" -hex | awk '{print $NF}')
   curl -s -X DELETE "$B$Q" -H "X-Kampan-Cas: $C" -H "X-Kampan-Podpis: $P"   # {"smazano":true}
   curl -s -o /dev/null -w "%{http_code}\n" $B/v/$T/                   # 404 (Odkaz vypršel)
   ```
   Bez klíče v secrets vrací API 503 – pak chybí krok 2.
