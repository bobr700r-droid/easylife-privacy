/* ODRAZ – boty (smyšlená značka). Ukázka EasyForLife. Bez knihoven. */
(function () {
  'use strict';
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, SHOE = window.ODRAZ_SHOE, root = d.documentElement;
  var kc = function (n) { return n.toLocaleString('cs-CZ') + ' Kč'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var say = function (t) { var a = $('#announce'); a.textContent = ''; setTimeout(function () { a.textContent = t; }, 30); };
  var toastT, toast = function (t) { var el = $('#toast'); el.textContent = t; el.hidden = false; el.style.animation = 'none'; el.offsetWidth; el.style.animation = ''; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2800); };

  var CW = [
    { id: 'lava', name: 'Láva', price: 3290, badge: 'Novinka', out: [36, 46],
      v: { bg: '#FF6B3D', wordc: '#FF8C61', ink: '#1E1726', c1: '#E8401F', c2: '#2A2733', c3: '#FFD23F', c3d: '#E0A800', mid: '#FBF7EE', mid2: '#D9D2C4', sole: '#2A2733', lace: '#FFF8EE', lin: '#15131B' } },
    { id: 'led', name: 'Led', price: 3290, badge: 'Bestseller', out: [39],
      v: { bg: '#8FD3FF', wordc: '#B4E2FF', ink: '#0B1D33', c1: '#2F7FE0', c2: '#0F2A4A', c3: '#FFFFFF', c3d: '#C9DDF0', mid: '#FFFFFF', mid2: '#CFE0EF', sole: '#0F2A4A', lace: '#FFFFFF', lin: '#0A1A2E' } },
    { id: 'mech', name: 'Mech', price: 3290, badge: 'Do terénu', out: [36, 37, 45, 46],
      v: { bg: '#A6DB78', wordc: '#C1EA9A', ink: '#142416', c1: '#3F8F3C', c2: '#1F3A22', c3: '#F4EE7A', c3d: '#D2C64A', mid: '#F6F3E4', mid2: '#D3CDB4', sole: '#1F3A22', lace: '#F6F3E4', lin: '#142416' } },
    { id: 'pulnoc', name: 'Půlnoc', price: 3590, badge: 'Limitovaná', out: [],
      v: { bg: '#2E2566', wordc: '#3F338C', ink: '#F4F1FF', c1: '#7A5CF0', c2: '#17122F', c3: '#FF5FA2', c3d: '#D93C80', mid: '#EDE9FF', mid2: '#B8AEE6', sole: '#17122F', lace: '#FF8DC0', lin: '#0D0A1C' } },
    { id: 'citron', name: 'Citron', price: 3290, badge: 'Léto', out: [41, 42],
      v: { bg: '#FFE15A', wordc: '#FFEC97', ink: '#1E1A10', c1: '#F5B700', c2: '#26222A', c3: '#FF4F79', c3d: '#D92C57', mid: '#FFFFFF', mid2: '#E3DCCB', sole: '#26222A', lace: '#FFFFFF', lin: '#111111' } }
  ];
  var SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46];
  var cur = 0, size = null, busy = false;

  $('#tilt').innerHTML = SHOE('h');
  var shoe = $('#shoe'), tilt = $('#tilt'), word = $('#word'), word2 = $('#word2');
  function letters(t) { return Array.from(t).map(function (ch, k) { return '<i style="--k:' + k + '">' + ch + '</i>'; }).join(''); }
  word.innerHTML = word2.innerHTML = letters('VLNA');
  // druhé slovo (obrys) leží přesně na prvním
  function alignWord() { word2.style.top = word.offsetTop + 'px'; }

  // ---------- barvy ----------
  var sws = $('#swatches');
  sws.innerHTML = CW.map(function (c, i) { return '<button class="sw" type="button" data-i="' + i + '" aria-pressed="false" aria-label="' + c.name + '" title="' + c.name + '" style="--a:' + c.v.c1 + ';--b:' + c.v.c2 + ';--c:' + c.v.c3 + '"></button>'; }).join('');
  var bgfx = $('#bgfx');
  function paintBg(c) {
    var el = d.createElement('i'); el.style.background = c; bgfx.appendChild(el);
    el.offsetWidth; el.className = 'on';
    var old = $$('i', bgfx).slice(0, -1);
    setTimeout(function () { old.forEach(function (o) { o.remove(); }); }, 900);
  }
  function applyVars(v) { for (var k in v) root.style.setProperty('--' + k, v[k]); var m = $('meta[name="theme-color"]'); if (m) m.content = v.bg; }
  function renderSizes() {
    var c = CW[cur];
    if (size && c.out.indexOf(size) >= 0) size = null;
    $('#sizes').innerHTML = SIZES.map(function (s) {
      var off = c.out.indexOf(s) >= 0;
      return '<button class="sz" type="button" data-s="' + s + '" aria-pressed="' + (s === size) + '"' + (off ? ' disabled aria-label="' + s + ', vyprodáno"' : '') + '>' + s + '</button>';
    }).join('');
  }
  function setInfo() {
    var c = CW[cur];
    $('#cname').textContent = c.name; $('#price').textContent = kc(c.price); $('#badge').textContent = c.badge;
    shoe.setAttribute('aria-label', 'Bota Odraz Vlna 01 v barvě ' + c.name);
    $$('.sw', sws).forEach(function (b, i) { b.setAttribute('aria-pressed', i === cur ? 'true' : 'false'); });
    renderSizes();
  }
  function setColor(i, dir) {
    i = (i + CW.length) % CW.length;
    if (i === cur || busy) return;
    dir = dir || (i > cur ? 1 : -1); cur = i;
    var c = CW[i];
    paintBg(c.v.bg);
    if (RM) { applyVars(c.v); setInfo(); say('Barva ' + c.name); return; }
    busy = true;
    var out = tilt.animate([{ transform: 'translateX(0) rotate(0) scale(1)', opacity: 1 }, { transform: 'translateX(' + (-dir * 38) + '%) rotate(' + (-dir * 14) + 'deg) scale(.86)', opacity: 0 }], { duration: 340, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' });
    $('#ball svg').animate([{ transform: 'translateY(0)' }, { transform: 'translate(' + (-dir * 40) + '%,-260%) rotate(' + (dir * 300) + 'deg)' }, { transform: 'translateY(0) rotate(' + (dir * 540) + 'deg)' }], { duration: 900, easing: 'cubic-bezier(.3,.7,.4,1)' });
    burst = dir;
    setTimeout(function () { applyVars(c.v); setInfo(); }, 140);
    out.finished.then(function () {
      out.cancel();
      tilt.animate([{ transform: 'translateX(' + (dir * 42) + '%) rotate(' + (dir * 16) + 'deg) scale(.86)', opacity: 0 }, { transform: 'translateX(0) rotate(0) scale(1)', opacity: 1 }], { duration: 760, easing: 'cubic-bezier(.3,1.35,.5,1)' });
      word.classList.remove('jump'); word2.classList.remove('jump'); word.offsetWidth; word.classList.add('jump'); word2.classList.add('jump');
      setTimeout(function () { busy = false; }, 420);
    });
    say('Barva ' + c.name + ', ' + kc(c.price));
  }
  sws.addEventListener('click', function (e) { var b = e.target.closest('.sw'); if (b) setColor(+b.dataset.i); });
  $('#prev').addEventListener('click', function () { setColor(cur - 1, -1); });
  $('#next').addEventListener('click', function () { setColor(cur + 1, 1); });
  $('#sizes').addEventListener('click', function (e) {
    var b = e.target.closest('.sz'); if (!b || b.disabled) return;
    size = +b.dataset.s; $('#size-msg').textContent = '';
    $$('.sz').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
  });
  d.addEventListener('keydown', function (e) {
    if ((e.target.closest && e.target.closest('input,select,textarea,dialog')) || e.altKey || e.metaKey || e.ctrlKey) return;
    var r = $('#hero').getBoundingClientRect(); if (r.bottom < 120) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); setColor(cur + 1, 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setColor(cur - 1, -1); }
  });
  var wl = 0;
  $('#hero').addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) { e.preventDefault(); var n = Date.now(); if (n < wl) return; wl = n + 800; setColor(cur + (e.deltaX > 0 ? 1 : -1), e.deltaX > 0 ? 1 : -1); }
  }, { passive: false });

  // ---------- tažení = otáčení boty, švih = další barva ----------
  var drag = null, rotY = 0, rotX = 0;
  shoe.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, horiz: null, dx: 0 };
  });
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.horiz === null && Math.hypot(dx, dy) > 8) { drag.horiz = Math.abs(dx) > Math.abs(dy); if (drag.horiz) { shoe.classList.add('drag'); try { shoe.setPointerCapture(e.pointerId); } catch (_) {} } }
    if (drag.horiz) { drag.dx = dx; rotY = Math.max(-28, Math.min(28, dx / 6)); }
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = drag.dx, h = drag.horiz; drag = null; shoe.classList.remove('drag'); rotY = 0;
    if (h && Math.abs(dx) > 140) setColor(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);

  // ---------- poletující prvky ----------
  var PT = [['dot', 8, 30, .6], ['ring', 90, 22, .4], ['plus', 24, 40, .9], ['sq', 82, 64, .7], ['wave', 70, 14, .5], ['dot', 30, 12, .3], ['plus', 94, 46, .8], ['ring', 4, 52, 1], ['sq', 40, 84, .5], ['dot', 62, 88, .9]];
  var parts = $('#parts'), pts = [];
  PT.forEach(function (p, j) {
    var el = d.createElement('div'); el.className = 'pt'; el.style.left = p[1] + '%'; el.style.top = p[2] + '%';
    el.innerHTML = '<i style="--t:' + (5 + j % 4) + 's;animation-delay:' + (-j * .7) + 's">' + (p[0] === 'wave' ? '<svg viewBox="0 0 44 20"><path d="M3 12c6-9 10 5 19-2s12-4 19-3" stroke="var(--c3)" stroke-width="5" fill="none" stroke-linecap="round"/></svg>' : '<span class="' + p[0] + '" style="display:block"></span>') + '</i>';
    parts.appendChild(el); pts.push({ el: el, k: p[3], j: j });
  });

  // ---------- smyčka: náklon za myší, parallaxa vrstev ----------
  var mx = 0, my = 0, sx = 0, sy = 0, ry = 0, burst = 0, bp = 0, live = false, raf = 0;
  var layers = ['l-lace', 'l-tongue', 'l-up', 'l-mid', 'l-out'].map(function (c, i) { return { el: $('.' + c, tilt), k: [1.6, 1.2, .8, .2, -.4][i] }; });
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  function frame() {
    raf = 0; if (!live) return;
    sx += (mx - sx) * .08; sy += (my - sy) * .08; ry += ((rotY || sx * 22) - ry) * .12;
    rotX = -sy * 12;
    bp += (burst - bp) * .14; burst *= .88;
    tilt.style.transform = 'rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + rotX.toFixed(2) + 'deg)';
    layers.forEach(function (l) { l.el.style.transform = 'translate(' + (sx * 14 * l.k).toFixed(1) + 'px,' + (sy * 8 * l.k).toFixed(1) + 'px)'; });
    pts.forEach(function (p) { p.el.style.transform = 'translate3d(' + (-sx * 70 * p.k + bp * 90 * p.k * (p.j % 2 ? 1 : -1)).toFixed(1) + 'px,' + (-sy * 50 * p.k - Math.abs(bp) * 40 * p.k).toFixed(1) + 'px,0)'; });
    raf = requestAnimationFrame(frame);
  }
  if (!RM && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { live = en[0].isIntersecting; if (live && !raf) raf = requestAnimationFrame(frame); }).observe($('#hero'));
    d.addEventListener('visibilitychange', function () { if (d.hidden) live = false; else { live = true; if (!raf) raf = requestAnimationFrame(frame); } });
  }

  // ---------- rozložená bota (rolování) – vykreslí se až před doskrolováním ----------
  var ex = $('#tech'), exShoe = $('#ex-shoe'), exL = null, exItems = $$('#ex-list li');
  var EXD = { 'l-lace': -150, 'l-tongue': -110, 'l-up': -50, 'l-mid': 40, 'l-out': 110 };
  function buildEx() { if (exL) return; exShoe.innerHTML = SHOE('e', '', '40 -110 960 720'); exL = Object.keys(EXD).map(function (c) { return { el: $('.' + c, exShoe), dy: EXD[c] }; }); exScroll(); }
  function exScroll() {
    if (!exL) return;
    var r = ex.getBoundingClientRect(), span = r.height - innerHeight, p = Math.max(0, Math.min(1, -r.top / Math.max(1, span)));
    var e = RM ? (p > .2 ? 1 : 0) : Math.min(1, p / .75), k = 1 - Math.pow(1 - e, 3);
    exL.forEach(function (l) { l.el.style.transform = 'translateY(' + (l.dy * k).toFixed(1) + 'px)'; });
    var on = { 'lace': .15, 'up': .35, 'mid': .55, 'out': .72 };
    exItems.forEach(function (li) { li.classList.toggle('on', e >= on[li.dataset.l]); });
  }
  if ('IntersectionObserver' in window) { var eo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { buildEx(); eo.disconnect(); } }, { rootMargin: '400px' }); eo.observe(ex); } else buildEx();
  addEventListener('scroll', exScroll, { passive: true });

  // ---------- košík ----------
  var cart = [], cartEl = $('#cart'), cartBtn = $('#cart-btn'), mini = 0;
  function renderCart() {
    var sum = 0;
    $('#cart-list').innerHTML = cart.map(function (it, i) {
      var c = CW[it.c]; sum += c.price;
      var st = Object.keys(c.v).map(function (k) { return '--' + k + ':' + c.v[k]; }).join(';');
      return '<li><span class="mini" style="' + st + ';background:' + c.v.bg + '">' + SHOE('m' + (mini++)) + '</span><div><b>Vlna 01 · ' + esc(c.name) + '</b><small>Velikost ' + it.s + ' · ' + kc(c.price) + '</small></div><button type="button" data-i="' + i + '">Odebrat</button></li>';
    }).join('');
    $('#cart-empty').hidden = cart.length > 0; $('#cart-sum').textContent = kc(sum); $('#cart-n').textContent = cart.length; $('#checkout').disabled = !cart.length;
  }
  function openCart(o) { cartEl.hidden = !o; cartBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  cartBtn.addEventListener('click', function () { openCart(cartEl.hidden); });
  $('#cart-x').addEventListener('click', function () { openCart(false); cartBtn.focus(); });
  $('#cart-list').addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) { cart.splice(+b.dataset.i, 1); renderCart(); } });
  $('#add').addEventListener('click', function () {
    var b = this;
    if (!size) { $('#size-msg').textContent = 'Vyberte velikost.'; var s = $('#sizes'); s.classList.remove('shake'); s.offsetWidth; s.classList.add('shake'); var f = $('.sz:not(:disabled)', s); if (f) f.focus(); return; }
    cart.push({ c: cur, s: size }); renderCart();
    cartBtn.classList.remove('pop'); cartBtn.offsetWidth; cartBtn.classList.add('pop');
    b.classList.add('ok'); $('span', b).textContent = 'Přidáno ✓';
    setTimeout(function () { b.classList.remove('ok'); $('span', b).textContent = 'Do košíku'; }, 1500);
    toast('Vlna 01 ' + CW[cur].name + ', velikost ' + size + ' je v košíku');
  });
  $('#checkout').addEventListener('click', function () {
    var b = this; b.disabled = true; b.textContent = 'Chvilku…';
    setTimeout(function () { b.textContent = 'K pokladně'; b.disabled = false; toast('Ukázka: pokladna tu není, nic se neobjednalo.'); }, 600);
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cartEl.hidden) { openCart(false); cartBtn.focus(); } });

  // ---------- tabulka velikostí ----------
  var sd = $('#size-dlg');
  $('#sd-body').innerHTML = SIZES.map(function (s) { return '<tr><td>' + s + '</td><td>' + (22.5 + (s - 36) * .65).toFixed(1).replace('.', ',') + ' cm</td></tr>'; }).join('');
  $('#size-help').addEventListener('click', function () { if (sd.showModal) sd.showModal(); else sd.setAttribute('open', ''); });
  $('#sd-x').addEventListener('click', function () { sd.close ? sd.close() : sd.removeAttribute('open'); });
  sd.addEventListener('click', function (e) { if (e.target === sd) sd.close(); });

  // ---------- čísla ----------
  if (!RM && 'IntersectionObserver' in window) {
    var fo = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return; fo.unobserve(x.target);
        var el = x.target, end = +el.dataset.count, t0 = performance.now();
        (function tick(t) { var k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
      });
    }, { threshold: .6 });
    $$('[data-count]').forEach(function (f) { f.textContent = '0'; fo.observe(f); });
  }

  paintBg(CW[0].v.bg); applyVars(CW[0].v); setInfo(); renderCart(); alignWord();
  var top = $('#top'); function onSc() { top.classList.toggle('solid', scrollY > 8); } addEventListener('scroll', onSc, { passive: true }); onSc();
  addEventListener('resize', alignWord);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(alignWord);
})();
