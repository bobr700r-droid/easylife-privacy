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
- **Při nasazení na NAS (zatím NEnasazeno):** do secrets kontejneru `nas-web` přidat `KAMPAN_SECRET` = obsah `~/.easylife-nas/secrets/kampan` (stejný klíč používá Projektník); `DATA_DIR` není potřeba, server bere `/data` (svazek s poptávkami, v nočních zálohách → `kampan.json`). Obraz kopíruje i `server/kampan.js` (Dockerfile).
