/* ODRAZ – boty (smyšlená značka). Ukázka EasyForLife. Bez knihoven: 360° sekvence renderů z Blenderu na canvasu. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BASE = '/ukazky/odraz/img/', FR = 48, SMALL = matchMedia('(max-width: 699px)').matches;
  var kc = function (n) { return n.toLocaleString('cs-CZ') + ' Kč'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var say = function (t) { var a = $('#announce'); a.textContent = ''; setTimeout(function () { a.textContent = t; }, 40); };
  var toastT, toast = function (t) { var el = $('#toast'); el.textContent = t; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2800); };

  var CW = [
    { id: 'lava', name: 'Láva', price: 3290, badge: 'Novinka', out: [36, 46], sw: ['#E8401F', '#2A2733', '#FFD23F'],
      v: { bg: '#FF6B3D', wordc: '#FF8558', ink: '#1E1726', acc: '#1E1726', accInk: '#FFFFFF' } },
    { id: 'led', name: 'Led', price: 3290, badge: 'Bestseller', out: [39], sw: ['#2F7FE0', '#0F2A4A', '#FFFFFF'],
      v: { bg: '#8FD3FF', wordc: '#A9DDFF', ink: '#0B1D33', acc: '#0B1D33', accInk: '#FFFFFF' } },
    { id: 'mech', name: 'Mech', price: 3290, badge: 'Do terénu', out: [36, 37, 45, 46], sw: ['#3F8F3C', '#1F3A22', '#F4EE7A'],
      v: { bg: '#A6DB78', wordc: '#B9E592', ink: '#142416', acc: '#142416', accInk: '#FFFFFF' } },
    { id: 'pulnoc', name: 'Půlnoc', price: 3590, badge: 'Limitovaná', out: [], sw: ['#4B3BB0', '#17122F', '#FF5FA2'],
      v: { bg: '#2E2566', wordc: '#3A2F80', ink: '#F4F1FF', acc: '#FF5FA2', accInk: '#17122F' } },
    { id: 'citron', name: 'Citron', price: 3290, badge: 'Léto', out: [41, 42], sw: ['#FFCC00', '#26222A', '#FF4F79'],
      v: { bg: '#FFE15A', wordc: '#FFEA85', ink: '#1E1A10', acc: '#1E1A10', accInk: '#FFFFFF' } }
  ];
  var SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46];
  var VIEWS = [[0, '3/4 pohled'], [4, 'Bok'], [16, 'Pata'], [28, 'Vnitřní strana'], [40, 'Špička']];
  var cur = 0, size = null;

  // ---------- sekvence: atlasy (sprite sheety) ----------
  // Každá barva: lo = 48 snímků (každý druhý) 240×160 v jednom souboru (okamžitá odezva při přepnutí),
  // hi/md = 12 souborů po 8 snímcích (1200×800 desktop, 720×480 mobil). Dekódování přes createImageBitmap mimo hlavní vlákno.
  var HF = 96, ATL = BASE + 'atlas/', AV = '3', CH = 8, NCH = HF / CH; // 96 snímků po 3,75°
  var HI = SMALL ? { tag: 'md', w: 720, h: 480 } : { tag: 'hi', w: 1200, h: 800 }, LW = 240, LH = 160;
  var conn = navigator.connection || {}, LITE = !!conn.saveData || /(^|-)2g/.test(conn.effectiveType || '');
  var EXT = 'webp', extReady;
  var noop = function () {};
  function aurl(c, part) { return ATL + c + '-' + part + '.' + EXT + '?v=' + AV; }
  function getBlob(u, pri) {
    var o = {}; if (pri) o.priority = pri;
    return fetch(u, o).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); });
  }
  function viaImg(b) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(b), im = new Image();
      im.onload = function () { var ok = function () { res(im); }; if (im.decode) im.decode().then(ok, ok); else ok(); };
      im.onerror = rej; im.src = u;
    });
  }
  function decodeBlob(b) { return window.createImageBitmap ? createImageBitmap(b).catch(function () { return viaImg(b); }) : viaImg(b); }
  // AVIF jen když ho prohlížeč umí dekódovat (2×2 px vzorek)
  extReady = (function () {
    if (!window.createImageBitmap || !window.fetch) return Promise.resolve();
    var b64 = 'AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUEAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAJAAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBIAAAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAALG1kYXQSAAoHOAA2kBDQaTIXHEJi5OmmmmFjYACQNY48ftY2+zccXVw=';
    try {
      var bin = atob(b64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return createImageBitmap(new Blob([u8], { type: 'image/avif' })).then(function (bm) { if (bm.width === 2) EXT = 'avif'; if (bm.close) bm.close(); }, noop);
    } catch (e) { return Promise.resolve(); }
  })();

  var cache = {};
  // jednotlivé snímky (galerie, kolekce, košík)
  function frameUrl(c, f, small) { return BASE + (small ? 'seq-s/' : 'seq/') + c + '/' + pad(f) + '.webp'; }
  function Seq(c) {
    if (cache[c]) return cache[c];
    var s = { c: c, lo: null, hi: new Array(NCH), blob: new Array(NCH), dec: new Array(NCH), nHi: 0 };
    s.loadLo = function (pri) {
      if (!s.loP) s.loP = extReady.then(function () { return getBlob(aurl(c, 'lo'), pri); }).then(decodeBlob).then(function (bm) { s.lo = bm; changed(s); }, function () { s.loP = null; });
      return s.loP;
    };
    s.fetchHi = function (k, pri) { // jen bajty (do paměti a HTTP cache), bez dekódování
      if (!s.blob[k]) s.blob[k] = extReady.then(function () { return getBlob(aurl(c, HI.tag + '-' + k), pri); });
      return s.blob[k];
    };
    s.decHi = function (k, pri) {
      if (s.hi[k]) return Promise.resolve();
      if (!s.dec[k]) s.dec[k] = s.fetchHi(k, pri).then(decodeBlob).then(function (bm) {
        if (s.dropped) { if (bm.close) bm.close(); s.dec[k] = null; return; }
        s.hi[k] = bm; s.nHi++; changed(s);
      }, function () { s.blob[k] = null; s.dec[k] = null; });
      return s.dec[k];
    };
    // všechny bloky od aktuálního úhlu: nejdřív ten se snímkem f, pak ve směru otáčení, max 2 souběžně
    s.loadHi = function (f, pri) {
      s.dropped = false;
      var k0 = Math.floor((((f % HF) + HF) % HF) / CH), order = [];
      for (var j = 0; j < NCH; j++) order.push((k0 + j) % NCH);
      var i = 0; function next() { if (i >= order.length || s.dropped) return Promise.resolve(); return s.decHi(order[i++], i < 3 ? pri : 'low').then(next); }
      next(); next();
    };
    s.drop = function () { // uvolnit dekódovanou paměť (bajty zůstanou → nové dekódování je rychlé)
      s.dropped = true;
      for (var k = 0; k < NCH; k++) { if (s.hi[k] && s.hi[k].close) s.hi[k].close(); s.hi[k] = null; s.dec[k] = null; }
      s.nHi = 0;
    };
    cache[c] = s; return s;
  }
  // nakreslí snímek f barvy s váhou w; vrací kvalitu 2 = ostrý, 1 = náhled, 0 = nic
  function blit(s, f, w) {
    var k = f >> 3, j = f & 7, bm = s.hi[k];
    ctx.globalAlpha = w;
    if (bm) { ctx.drawImage(bm, (j & 3) * HI.w, (j >> 2) * HI.h, HI.w, HI.h, 0, 0, cv.width, cv.height); return 2; }
    if (s.lo) { var g = f >> 1; ctx.drawImage(s.lo, (g & 7) * LW, (g >> 3) * LH, LW, LH, 0, 0, cv.width, cv.height); return 1; }
    return 0;
  }
  function hasAny(s, f) { return !!(s.hi[f >> 3] || s.lo); }

  // ---------- hero: canvas 360° ----------
  var viewer = $('#viewer'), cv = $('#cv'), ctx = cv.getContext('2d'), poster = $('#poster'), loadEl = $('#load');
  // base = úhel z otáčení/tažení (ve snímcích), disp = zobrazený úhel – plynule dojíždí k cíli (pružina v rAF)
  var base = 0, disp = 0, drag = null, vel = 0, autoSpin = !RM, live = true, raf = 0, lastT = 0, seq = null, prev = null, mix = 1, mixT0 = 0;
  var drawnAt = NaN, dirty = true, initial = true, switchT = 0, markFirst = false, markSharp = false;
  var SCROLL_K = 1 / 12; // snímků na pixel rolování
  if (SMALL) { cv.width = 720; cv.height = 480; }
  ctx.imageSmoothingQuality = 'high';
  function changed(s) { if (s === seq || s === prev) { dirty = true; progress(); kick(); } }
  function progress() { if (!seq) return; loadEl.style.setProperty('--p', Math.round(seq.nHi / NCH * 100) + '%'); loadEl.classList.toggle('done', seq.nHi >= NCH); }
  // dvojice sousedních snímků s váhou w; chybí-li jeden, nahradí ho druhý (nikdy průsvitná bota)
  function pair(s, f0, f1, t, w) {
    if (t <= .004) return blit(s, f0, w);
    var h0 = hasAny(s, f0), h1 = hasAny(s, f1);
    if (h0 && h1) return Math.min(blit(s, f0, (1 - t) * w), blit(s, f1, t * w));
    return h0 ? blit(s, f0, w) : h1 ? blit(s, f1, w) : 0;
  }
  function render(a) {
    if (!seq) return 0;
    var fl = Math.floor(a), t = a - fl; t = t < .38 ? 0 : t > .62 ? 1 : (t = (t - .38) / .24, t * t * (3 - 2 * t)); // čisté snímky, prolnutí jen uprostřed
    var f0 = ((fl % HF) + HF) % HF, f1 = (f0 + 1) % HF;
    var sOk = hasAny(seq, f0) || hasAny(seq, f1), pOk = prev && (hasAny(prev, f0) || hasAny(prev, f1));
    if (!sOk && !pOk) return 0;
    var m = sOk ? (pOk ? mix : 1) : 0;
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, cv.width, cv.height);
    // „lighter“ na prázdném plátně = přesný lineární přechod (snímky i barvy) bez průsvitných okrajů
    ctx.globalCompositeOperation = 'lighter';
    if (m < 1) pair(prev, f0, f1, t, 1 - m);
    var q = m > 0 ? pair(seq, f0, f1, t, m) : 0;
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    return sOk ? q : -1; // -1 = nakresleno, ale zatím jen předchozí barva
  }
  function frame(t) {
    raf = 0; if (!live) return;
    var dt = Math.min(64, t - (lastT || t)); lastT = t;
    if (!drag) {
      if (Math.abs(vel) > .002) { base += vel * dt / 16; vel *= Math.pow(.94, dt / 16); }
      else if (autoSpin) base += dt * .007;
    }
    var target = base + (RM ? 0 : scrollY * SCROLL_K);
    if (!drag && !autoSpin && Math.abs(vel) <= .002) target = Math.round(target); // v klidu vždy celý snímek (bez prolnutí)
    // pružné dojetí: rolování kolečkem (skoky po 100 px) se rozprostře do plynulého pohybu
    var k = 1 - Math.exp(-dt / (drag ? 45 : 150));
    disp += (target - disp) * k; if (Math.abs(target - disp) < .0005) disp = target;
    if (mix < 1 && !(hasAny(seq, ((Math.floor(disp) % HF) + HF) % HF))) mixT0 = t; // nová barva ještě nemá ani náhled → držet starou
    if (mix < 1) { mix = Math.min(1, (t - mixT0) / 320); dirty = true; if (mix >= 1 && prev) { var p0 = prev; prev = null; if (p0 !== seq) p0.drop(); } }
    if (dirty || Math.abs(disp - drawnAt) > .0015) {
      var q = render(disp);
      if (q) {
        drawnAt = disp; dirty = false; if (q < 0) q = 0;
        var L = window.__angLog; if (L) L.push(disp * 360 / HF);
        if (switchT && !markFirst && q) { markFirst = true; try { performance.mark('odraz:color-first'); } catch (e) {} }
        if (switchT && !markSharp && q === 2) { markSharp = true; try { performance.mark('odraz:color-sharp'); } catch (e) {} }
        if ((q === 2 || !initial) && !viewer.classList.contains('ready')) viewer.classList.add('ready');
        if (q === 2) initial = false;
      }
    }
    var moving = drag || autoSpin || Math.abs(vel) > .002 || Math.abs(target - disp) > .0005 || mix < 1 || dirty;
    if (moving) raf = requestAnimationFrame(frame); else lastT = 0;
  }
  function kick() { if (!raf && live) raf = requestAnimationFrame(frame); }
  function curFrame() { return Math.round(disp); }
  viewer.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, a: base, id: e.pointerId, horiz: null, lx: e.clientX, lt: performance.now() };
    vel = 0;
  });
  var vw = 1; // šířka vieweru, čte se jen při změně velikosti
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.horiz === null && Math.hypot(dx, dy) > 6) { drag.horiz = Math.abs(dx) > Math.abs(dy); if (drag.horiz) { try { viewer.setPointerCapture(e.pointerId); } catch (_) {} autoSpin = false; $('#hint').classList.add('gone'); } }
    if (drag.horiz) {
      base = drag.a - dx / vw * HF * 1.1;
      var now = performance.now(); vel = -(e.clientX - drag.lx) / vw * HF * 1.1 * Math.min(1, 16 / Math.max(1, now - drag.lt)); drag.lx = e.clientX; drag.lt = now;
      kick();
    }
  });
  function endDrag(e) { if (!drag || e.pointerId !== drag.id) return; drag = null; kick(); setTimeout(function () { if (!drag && !RM) { autoSpin = true; kick(); } }, 4000); }
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  viewer.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); autoSpin = false; base += e.key === 'ArrowRight' ? -4 : 4; kick(); } });
  viewer.tabIndex = 0; viewer.setAttribute('aria-label', 'Otočný pohled na botu, šipkami doleva a doprava otáčíte');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { live = en[0].isIntersecting; if (live) { lastT = 0; kick(); } }).observe($('#hero'));
  d.addEventListener('visibilitychange', function () { live = !d.hidden; if (live) { lastT = 0; kick(); } });

  // přednačtení ostatních barev v pozadí: nejdřív náhledy (lo) všech barev, pak ostré bloky kolem aktuálního úhlu, pak zbytek
  var prefetched = false;
  function prefetchOthers() {
    if (prefetched) return; prefetched = true;
    var others = CW.map(function (c) { return Seq(c.id); }).filter(function (s) { return s !== seq; });
    Promise.all(others.map(function (s) { return s.loadLo('low'); })).then(function () {
      if (LITE) return;
      var k0 = Math.floor((((curFrame() % HF) + HF) % HF) / CH), jobs = [];
      for (var j = 0; j < NCH; j++) others.forEach(function (s) { jobs.push([s, (k0 + j) % NCH]); });
      var i = 0; function next() { if (i >= jobs.length) return; var jb = jobs[i++]; jb[0].fetchHi(jb[1], 'low').then(next, next); }
      next(); next();
    });
  }
  function schedulePrefetch() {
    var go = function () { (window.requestIdleCallback || setTimeout)(prefetchOthers, { timeout: 1500 }); };
    if (d.readyState === 'complete') setTimeout(go, 300); else addEventListener('load', function () { setTimeout(go, 300); });
  }

  // ---------- barvy ----------
  function swBtn(c, i, cls) { return '<button class="sw' + (cls || '') + '" type="button" data-i="' + i + '" aria-pressed="false" aria-label="' + c.name + '" title="' + c.name + '" style="--a:' + c.sw[0] + ';--b:' + c.sw[1] + ';--c:' + c.sw[2] + '"></button>'; }
  $('#hsw').innerHTML = CW.map(function (c, i) { return swBtn(c, i); }).join('');
  $('#sw').innerHTML = CW.map(function (c, i) { return swBtn(c, i); }).join('');
  $('#coll').innerHTML = CW.map(function (c, i) {
    return '<li class="rv" style="transition-delay:' + i * 60 + 'ms"><button type="button" data-i="' + i + '" aria-pressed="false" style="--c:' + c.v.bg + ';--i:' + c.v.ink + '"><picture><source type="image/avif" srcset="' + frameUrl(c.id, 4, true).replace(/\.webp$/, '.avif') + '"><img src="' + frameUrl(c.id, 4, true) + '" width="720" height="480" alt="" loading="lazy" decoding="async"></picture><b>' + esc(c.name) + '</b><span>' + kc(c.price) + ' · ' + esc(c.badge) + '</span></button></li>';
  }).join('');
  function applyVars(v) { for (var k in v) root.style.setProperty('--' + k, v[k]); }
  function renderSizes() {
    var c = CW[cur];
    if (size && c.out.indexOf(size) >= 0) { size = null; }
    $('#sizes').innerHTML = SIZES.map(function (s) {
      var off = c.out.indexOf(s) >= 0;
      return '<button class="sz" type="button" data-s="' + s + '" aria-pressed="' + (s === size) + '"' + (off ? ' disabled aria-label="' + s + ', vyprodáno"' : '') + '>' + s + '</button>';
    }).join('');
  }
  var gView = 1;
  function renderGallery() {
    var c = CW[cur];
    $('#gthumbs').innerHTML = VIEWS.map(function (v, k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === gView) + '" aria-label="' + v[1] + '"><img src="' + frameUrl(c.id, v[0], true) + '" alt="" width="720" height="480" loading="lazy"></button>'; }).join('');
    setG(VIEWS[gView][0]);
  }
  var gFrame = 4, gimg = $('#gimg');
  function setG(f) { gFrame = ((f % FR) + FR) % FR; gimg.src = frameUrl(CW[cur].id, gFrame, SMALL); gimg.alt = 'Odraz Vlna 01, ' + CW[cur].name; }
  function setColor(i, first) {
    i = (i + CW.length) % CW.length; if (i === cur && !first) return; cur = i;
    var c = CW[i];
    applyVars(c.v);
    ['#hname', '#cname', '#pname'].forEach(function (s) { $(s).textContent = c.name; });
    $('#hprice').textContent = $('#price').textContent = kc(c.price); $('#badge').textContent = c.badge;
    cv.setAttribute('aria-label', 'Bota Odraz Vlna 01 v barvě ' + c.name + ', otočný pohled 360°');
    $$('.sw').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.i === i ? 'true' : 'false'); });
    $$('#coll button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.i === i ? 'true' : 'false'); });
    var ns = Seq(c.id);
    if (seq && seq !== ns && !first) {
      if (prev && prev !== ns && prev !== seq) prev.drop();
      prev = seq; mix = RM ? 1 : 0; mixT0 = performance.now();
      if (RM) { prev.drop(); prev = null; }
    }
    seq = ns; dirty = true;
    seq.loadLo('high'); seq.loadHi(curFrame(), 'high'); progress();
    if (first) { schedulePrefetch(); } else {
      switchT = performance.now(); markFirst = markSharp = false;
      try { performance.clearMarks('odraz:color-first'); performance.clearMarks('odraz:color-sharp'); } catch (e) {}
      prefetchOthers();
      poster.src = frameUrl(c.id, 0, SMALL); poster.removeAttribute('srcset');
      var pav = $('#poster-avif'); if (pav) { pav.srcset = frameUrl(c.id, 0, SMALL).replace(/\.webp$/, '.avif'); pav.removeAttribute('sizes'); }
      if (!RM) viewer.animate([{ transform: 'scale(.975)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.45,.5,1)' });
    }
    kick();
    renderSizes(); renderGallery(); exSrc();
    if (!first) say('Barva ' + c.name + ', ' + kc(c.price));
  }
  d.addEventListener('click', function (e) { var b = e.target.closest('.sw,#coll button'); if (b) { setColor(+b.dataset.i); if (b.closest('#coll')) $('#hero').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); } });
  d.addEventListener('keydown', function (e) {
    if ((e.target.closest && e.target.closest('input,select,textarea,dialog,#viewer')) || e.altKey || e.metaKey || e.ctrlKey) return;
    var r = $('#hero').getBoundingClientRect(); if (r.bottom < 120) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); setColor(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setColor(cur - 1); }
  });

  // ---------- galerie v detailu: náhledy + tažení ----------
  $('#gthumbs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; gView = +b.dataset.k; $$('#gthumbs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); setG(VIEWS[gView][0]); });
  var gd = null, gmain = $('#gmain');
  gmain.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; gd = { x: e.clientX, y: e.clientY, f: gFrame, id: e.pointerId, h: null }; });
  addEventListener('pointermove', function (e) {
    if (!gd || e.pointerId !== gd.id) return;
    var dx = e.clientX - gd.x, dy = e.clientY - gd.y;
    if (gd.h === null && Math.hypot(dx, dy) > 6) { gd.h = Math.abs(dx) > Math.abs(dy); if (gd.h) try { gmain.setPointerCapture(e.pointerId); } catch (_) {} }
    if (gd.h) { var f = Math.round(gd.f - dx / gmain.offsetWidth * FR); if (((f % FR) + FR) % FR !== gFrame) setG(f); }
  });
  addEventListener('pointerup', function () { gd = null; }); addEventListener('pointercancel', function () { gd = null; });

  // ---------- velikosti, košík ----------
  $('#sizes').addEventListener('click', function (e) {
    var b = e.target.closest('.sz'); if (!b || b.disabled) return;
    size = +b.dataset.s; $('#size-msg').textContent = '';
    $$('.sz').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
  });
  var cart = [], cartEl = $('#cart'), cartBtn = $('#cart-btn'), scrim = $('#scrim');
  var vt = function (fn) { if (d.startViewTransition && !RM && !d.hidden) d.startViewTransition(fn); else fn(); };
  function renderCart() {
    var sum = 0;
    $('#cart-list').innerHTML = cart.map(function (it, i) {
      var c = CW[it.c]; sum += c.price;
      return '<li><span class="th" style="background:' + c.v.bg + '"><img src="' + frameUrl(c.id, 4, true) + '" alt="" width="720" height="480"></span><div><b>Vlna 01 · ' + esc(c.name) + '</b><small>Velikost ' + it.s + ' · ' + kc(c.price) + '</small></div><button class="rm" type="button" data-i="' + i + '">Odebrat</button></li>';
    }).join('');
    $('#cart-empty').hidden = cart.length > 0; $('#cart-sum').textContent = kc(sum); $('#cart-n').textContent = cart.length; $('#checkout').disabled = !cart.length;
  }
  function openCart(o) { cartEl.hidden = !o; scrim.hidden = !o; cartBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) $('#cart-x').focus(); }
  cartBtn.addEventListener('click', function () { openCart(cartEl.hidden); });
  $('#cart-x').addEventListener('click', function () { openCart(false); cartBtn.focus(); });
  scrim.addEventListener('click', function () { openCart(false); });
  $('#cart-list').addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) { var k = +b.dataset.i; vt(function () { cart.splice(k, 1); renderCart(); var n = $('#cart-list .rm') || $('#cart-x'); if (n) n.focus(); }); } });
  $('#add').addEventListener('click', function () {
    var b = this;
    if (!size) { $('#size-msg').textContent = 'Vyberte prosím velikost.'; var s = $('#sizes'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); var f = $('.sz:not(:disabled)', s); if (f) f.focus(); return; }
    var it = { c: cur, s: size }; vt(function () { cart.push(it); renderCart(); });
    cartBtn.classList.remove('pop'); void cartBtn.offsetWidth; cartBtn.classList.add('pop');
    b.classList.add('ok'); $('span', b).textContent = 'Přidáno ✓';
    setTimeout(function () { b.classList.remove('ok'); $('span', b).textContent = 'Přidat do košíku'; }, 1500);
    toast('Vlna 01 ' + CW[cur].name + ', velikost ' + size + ' je v košíku');
  });
  $('#checkout').addEventListener('click', function () {
    var b = this; b.disabled = true; b.textContent = 'Chvilku…';
    setTimeout(function () { b.textContent = 'K pokladně'; b.disabled = false; toast('Ukázka: pokladna tu není, nic se neobjednalo.'); }, 700);
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cartEl.hidden) { openCart(false); cartBtn.focus(); } });
  var sd = $('#size-dlg');
  $('#sd-body').innerHTML = SIZES.map(function (s) { return '<tr><td>' + s + '</td><td>' + (22.5 + (s - 36) * .65).toFixed(1).replace('.', ',') + ' cm</td></tr>'; }).join('');
  $('#size-help').addEventListener('click', function () { if (sd.showModal) sd.showModal(); else sd.setAttribute('open', ''); });
  $('#sd-x').addEventListener('click', function () { sd.close ? sd.close() : sd.removeAttribute('open'); });
  sd.addEventListener('click', function (e) { if (e.target === sd) sd.close(); });

  // ---------- rozložená bota ----------
  var tech = $('#tech'), exImgs = $$('#ex img'), exItems = $$('#ex-list li'), exOn = false;
  var OFF = { laces: -22, upper: -7, mid: 10, out: 21 };
  function exSrc() { if (!exOn) return; exImgs.forEach(function (im) { im.src = BASE + 'ex/' + CW[cur].id + '-' + im.dataset.l + '.webp'; }); }
  exImgs.forEach(function (im) { im.style.setProperty('--o', OFF[im.dataset.l]); });
  // rozměry se čtou jen při změně velikosti (žádné čtení layoutu při rolování)
  var techTop = 0, techH = 0, heroH = 0, exK = '', exAct = '-';
  function exScroll(y) {
    var span = techH - innerHeight, p = Math.max(0, Math.min(1, (y - techTop) / Math.max(1, span)));
    var e = RM ? (p > .15 ? 1 : 0) : Math.min(1, p / .55), k = e < .5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
    var ks = k.toFixed(4); if (ks !== exK) { exK = ks; exImgs.forEach(function (im) { im.style.setProperty('--e', ks); }); }
    var act = p < .6 ? null : ['laces', 'upper', 'mid', 'out'][Math.min(3, Math.floor((p - .6) / .1))];
    if (act !== exAct) {
      exAct = act;
      exItems.forEach(function (li) { li.classList.toggle('on', act === li.dataset.l); });
      exImgs.forEach(function (im) { im.classList.toggle('dim', !!act && im.dataset.l !== act); });
    }
  }
  if ('IntersectionObserver' in window) { var eo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { exOn = true; exSrc(); eo.disconnect(); } }, { rootMargin: '600px' }); eo.observe(tech); } else { exOn = true; exSrc(); }

  // ---------- hlavička, odhalování, čísla ----------
  var top = $('#top'), hero = $('#hero'), word = $('#word'), solid = null;
  function onSc(y) { var v = y > heroH - 80; if (v !== solid) { solid = v; top.classList.toggle('solid', v); } top.classList.toggle('dim', !v && y > 24); }
  // jediný pasivní posluchač rolování; práce až v rAF (nejdřív čtení, pak zápisy)
  var scq = 0;
  function scrollWork() { scq = 0; var y = scrollY; onSc(y); exScroll(y); }
  addEventListener('scroll', function () { if (!scq) scq = requestAnimationFrame(scrollWork); kick(); }, { passive: true });
  // obří nápis vždy celý v šířce okna (CSS clamp + dorovnání podle skutečné šířky písma)
  function fitWord() {
    word.style.fontSize = '';
    var rg = d.createRange(); rg.selectNodeContents(word);
    var w = rg.getBoundingClientRect().width, max = hero.clientWidth * .94;
    if (w > max) word.style.fontSize = (parseFloat(getComputedStyle(word).fontSize) * max / w).toFixed(1) + 'px';
  }
  function measure() {
    var y = scrollY, r = tech.getBoundingClientRect();
    techTop = r.top + y; techH = r.height; heroH = hero.offsetHeight; vw = viewer.offsetWidth || 1;
    fitWord(); scrollWork();
  }
  var mq = 0; function remeasure() { if (!mq) mq = requestAnimationFrame(function () { mq = 0; measure(); }); }
  addEventListener('resize', remeasure);
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(d.body);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(remeasure);

  if ('IntersectionObserver' in window && !RM) {
    var ro = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vis'); ro.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { ro.observe(el); });
    var fo = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return; fo.unobserve(x.target);
        var el = x.target, end = +el.dataset.count, t0 = performance.now();
        (function tick(t) { var k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
      });
    }, { threshold: .6 });
    $$('[data-count]').forEach(function (f) { f.textContent = '0'; fo.observe(f); });
    var navA = $$('.nav a'), so = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) navA.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + x.target.id ? 'true' : 'false'); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['koupit', 'tech', 'recenze', 'kolekce'].forEach(function (id) { so.observe($('#' + id)); });
  } else $$('.rv').forEach(function (el) { el.classList.add('vis'); });

  // kotvy plynule bez CSS scroll-behavior – programové scrollTo zůstane okamžité
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
    var id = a.getAttribute('href').slice(1), t = id && d.getElementById(id); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  });

  setColor(0, true); renderCart(); measure(); kick();
})();

/* Redesign 12/2026 – čísla parametrů dopočítají při příjezdu, nápis VLNA a bota se při scrollu vzdálí */
(function () {
  var M = window.M; if (!M) return;
  var g = M.gsap;
  document.querySelectorAll('.cnt').forEach(function (el) {
    var o = { v: 0 }, to = +el.dataset.to;
    g.to(o, { v: to, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: function () { el.textContent = Math.round(o.v); } });
  });
  g.to('.word', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  g.to('.viewer', { scale: .86, yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
})();
