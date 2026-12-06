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

  // ---------- sekvence snímků ----------
  var cache = {};
  function frameUrl(c, f, small) { return BASE + (small ? 'seq-s/' : 'seq/') + c + '/' + pad(f) + '.webp'; }
  function Seq(c) {
    if (cache[c]) return cache[c];
    var s = { c: c, img: new Array(FR), ok: new Array(FR), n: 0, started: false };
    s.load = function (first) {
      if (s.started) return; s.started = true;
      var order = [], seen = {};
      [first || 0].concat([0, 6, 12, 18, 24, 30, 36, 42], [3, 9, 15, 21, 27, 33, 39, 45]).forEach(function (f) { if (!seen[f]) { seen[f] = 1; order.push(f); } });
      for (var f = 0; f < FR; f++) if (!seen[f]) order.push(f);
      var i = 0, active = 0;
      function next() {
        while (active < 6 && i < order.length) {
          (function (f) {
            var im = new Image(); im.decoding = 'async'; active++;
            im.onload = function () {
              var done = function () { s.img[f] = im; s.ok[f] = true; s.n++; active--; progress(s); draw(); next(); };
              if (im.decode) im.decode().then(done, done); else done();
            };
            im.onerror = function () { active--; next(); };
            im.src = frameUrl(c, f, SMALL);
          })(order[i++]);
        }
      }
      next();
    };
    cache[c] = s; return s;
  }
  function nearest(s, f) {
    if (s.ok[f]) return s.img[f];
    for (var k = 1; k < FR / 2; k++) { var a = (f + k) % FR, b = (f - k + FR) % FR; if (s.ok[a]) return s.img[a]; if (s.ok[b]) return s.img[b]; }
    return null;
  }

  // ---------- hero: canvas 360° ----------
  var viewer = $('#viewer'), cv = $('#cv'), ctx = cv.getContext('2d'), poster = $('#poster'), loadEl = $('#load');
  var ang = 0, drag = null, vel = 0, autoSpin = !RM, live = true, raf = 0, lastT = 0, scrollBase = 0, lastFrame = -1, seq = null;
  if (SMALL) { cv.width = 720; cv.height = 480; }
  function progress(s) { if (s !== seq) return; loadEl.style.setProperty('--p', Math.round(s.n / FR * 100) + '%'); loadEl.classList.toggle('done', s.n >= FR); }
  function frameIdx() { var a = ang + scrollBase; return ((Math.round(a) % FR) + FR) % FR; }
  function draw(force) {
    if (!seq) return;
    var f = frameIdx(); if (!force && f === lastFrame && seq.ok[f]) return;
    var im = nearest(seq, f); if (!im) return;
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(im, 0, 0, cv.width, cv.height);
    lastFrame = seq.ok[f] ? f : -1;
    if (!viewer.classList.contains('ready')) viewer.classList.add('ready');
  }
  function loop(t) {
    raf = 0; if (!live) return;
    var dt = Math.min(64, t - (lastT || t)); lastT = t;
    if (!drag) {
      if (Math.abs(vel) > .01) { ang += vel; vel *= .94; }
      else if (autoSpin) ang += dt * .0035;
    }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && live) raf = requestAnimationFrame(loop); }
  viewer.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, a: ang, id: e.pointerId, horiz: null, lx: e.clientX, lt: performance.now() };
    vel = 0;
  });
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.horiz === null && Math.hypot(dx, dy) > 6) { drag.horiz = Math.abs(dx) > Math.abs(dy); if (drag.horiz) { try { viewer.setPointerCapture(e.pointerId); } catch (_) {} autoSpin = false; $('#hint').classList.add('gone'); } }
    if (drag.horiz) {
      ang = drag.a - dx / viewer.offsetWidth * FR * 1.1;
      var now = performance.now(); vel = -(e.clientX - drag.lx) / viewer.offsetWidth * FR * 1.1 * Math.min(1, 16 / Math.max(1, now - drag.lt)); drag.lx = e.clientX; drag.lt = now;
      kick();
    }
  });
  function endDrag(e) { if (!drag || e.pointerId !== drag.id) return; drag = null; setTimeout(function () { if (!drag && !RM) autoSpin = true; }, 4000); }
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  viewer.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); autoSpin = false; ang += e.key === 'ArrowRight' ? -2 : 2; draw(true); } });
  viewer.tabIndex = 0; viewer.setAttribute('aria-label', 'Otočný pohled na botu, šipkami doleva a doprava otáčíte');
  addEventListener('scroll', function () { scrollBase = scrollY / 22; kick(); }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { live = en[0].isIntersecting; if (live) kick(); }).observe($('#hero'));
  d.addEventListener('visibilitychange', function () { live = !d.hidden; if (live) kick(); });

  // ---------- barvy ----------
  function swBtn(c, i, cls) { return '<button class="sw' + (cls || '') + '" type="button" data-i="' + i + '" aria-pressed="false" aria-label="' + c.name + '" title="' + c.name + '" style="--a:' + c.sw[0] + ';--b:' + c.sw[1] + ';--c:' + c.sw[2] + '"></button>'; }
  $('#hsw').innerHTML = CW.map(function (c, i) { return swBtn(c, i); }).join('');
  $('#sw').innerHTML = CW.map(function (c, i) { return swBtn(c, i); }).join('');
  $('#coll').innerHTML = CW.map(function (c, i) {
    return '<li class="rv" style="transition-delay:' + i * 60 + 'ms"><button type="button" data-i="' + i + '" aria-pressed="false" style="--c:' + c.v.bg + ';--i:' + c.v.ink + '"><img src="' + frameUrl(c.id, 4, true) + '" width="720" height="480" alt="" loading="lazy" decoding="async"><b>' + esc(c.name) + '</b><span>' + kc(c.price) + ' · ' + esc(c.badge) + '</span></button></li>';
  }).join('');
  function applyVars(v) { for (var k in v) root.style.setProperty('--' + k, v[k]); var m = $('meta[name="theme-color"]'); if (m) m.content = v.bg; }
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
    cv.setAttribute('aria-label', 'Bota Odraz Vlna 01 v barvě ' + c.name + ', otočný pohled 360°');
    $$('.sw').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.i === i ? 'true' : 'false'); });
    $$('#coll button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.i === i ? 'true' : 'false'); });
    seq = Seq(c.id); seq.load(frameIdx()); progress(seq);
    poster.src = frameUrl(c.id, 0, SMALL); poster.removeAttribute('srcset');
    if (!first && !RM) viewer.animate([{ transform: 'scale(.94) rotate(-3deg)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.34,1.45,.5,1)' });
    draw(true);
    renderSizes(); renderGallery(); exSrc();
    if (!first) say('Barva ' + c.name + ', ' + kc(c.price));
    // ostatní barvy přednačíst v klidu
    if (first && 'requestIdleCallback' in window) requestIdleCallback(function () { CW.forEach(function (x) { var im = new Image(); im.src = frameUrl(x.id, 0, SMALL); }); });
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
  gmain.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; gd = { x: e.clientX, y: e.clientY, f: gFrame, id: e.pointerId, h: null }; Seq(CW[cur].id).load(gFrame); });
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
  $('#cart-list').addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) { cart.splice(+b.dataset.i, 1); renderCart(); } });
  $('#add').addEventListener('click', function () {
    var b = this;
    if (!size) { $('#size-msg').textContent = 'Vyberte prosím velikost.'; var s = $('#sizes'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); var f = $('.sz:not(:disabled)', s); if (f) f.focus(); return; }
    cart.push({ c: cur, s: size }); renderCart();
    cartBtn.classList.remove('pop'); void cartBtn.offsetWidth; cartBtn.classList.add('pop');
    b.classList.add('ok'); $('span', b).textContent = 'Přidáno ✓';
    setTimeout(function () { b.classList.remove('ok'); $('span', b).textContent = 'Přidat do košíku'; }, 1500);
    toast('Vlna 01 ' + CW[cur].name + ', velikost ' + size + ' je v košíku');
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
  function exScroll() {
    var r = tech.getBoundingClientRect(), span = r.height - innerHeight, p = Math.max(0, Math.min(1, -r.top / Math.max(1, span)));
    var e = RM ? (p > .15 ? 1 : 0) : Math.min(1, p / .55), k = e < .5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
    exImgs.forEach(function (im) { im.style.setProperty('--e', k.toFixed(4)); });
    var act = p < .6 ? null : ['laces', 'upper', 'mid', 'out'][Math.min(3, Math.floor((p - .6) / .1))];
    exItems.forEach(function (li) { li.classList.toggle('on', act === li.dataset.l || (act === null && k > .98 && false)); });
    exImgs.forEach(function (im) { im.classList.toggle('dim', !!act && im.dataset.l !== act); });
  }
  if ('IntersectionObserver' in window) { var eo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { exOn = true; exSrc(); eo.disconnect(); } }, { rootMargin: '600px' }); eo.observe(tech); } else { exOn = true; exSrc(); }
  addEventListener('scroll', exScroll, { passive: true });

  // ---------- hlavička, odhalování, čísla ----------
  var top = $('#top'), hero = $('#hero');
  function onSc() { top.classList.toggle('solid', scrollY > hero.offsetHeight - 80); }
  addEventListener('scroll', onSc, { passive: true });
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

  setColor(0, true); renderCart(); onSc(); exScroll(); kick();
})();
