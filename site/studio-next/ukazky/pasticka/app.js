/* PASTIČKA – italské bistro (smyšlená značka). Ukázka EasyForLife. Bez knihoven. */
(function () {
  'use strict';
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, ART = window.PASTICKA_ART, root = d.documentElement;
  var kc = function (n) { return n.toLocaleString('cs-CZ') + ' Kč'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var say = function (t) { var a = $('#announce'); a.textContent = ''; setTimeout(function () { a.textContent = t; }, 30); };
  var toastT, toast = function (t) { var el = $('#toast'); el.textContent = t; el.hidden = false; el.style.animation = 'none'; el.offsetWidth; el.style.animation = ''; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2800); };

  var D = [
    { id: 'carbonara', word: 'CARBONARA', name: 'Spaghetti alla carbonara', price: 239, desc: 'Guanciale, žloutky, pecorino a čerstvě mletý pepř. Žádná smetana: krémové je to jen z vajec a sýra.', tags: ['guanciale', 'žloutky', 'pecorino', 'pepř'],
      c: { bg: '#F2792F', wordc: '#F99D61', ink: '#1F1A2E', acc: '#1F1A2E', accInk: '#FFF8EE' }, ing: ['egg', 'pepper', 'cheese', 'garlic'] },
    { id: 'basilico', word: 'BASILICO', name: 'Pizza Basilico', price: 219, desc: 'Neapolské těsto, které zraje 48 hodin, rajčata San Marzano, fior di latte a hrst bazalky až po upečení.', tags: ['San Marzano', 'fior di latte', 'bazalka'],
      c: { bg: '#3E9D55', wordc: '#5DB872', ink: '#0F2416', acc: '#FFF8EE', accInk: '#0F2416' }, ing: ['basil', 'tomato', 'mozz', 'basil'] },
    { id: 'funghi', word: 'FUNGHI', name: 'Risotto ai funghi', price: 259, desc: 'Rýže carnaroli, sušené i čerstvé hříbky, máslo a parmazán zrající 24 měsíců. Mícháme ho na objednávku, 18 minut.', tags: ['carnaroli', 'hříbky', 'parmazán'],
      c: { bg: '#1F3557', wordc: '#2D4B7B', ink: '#FFF8EE', acc: '#F5C451', accInk: '#1F1A2E' }, ing: ['mushroom', 'garlic', 'cheese', 'basil'] },
    { id: 'lasagne', word: 'LASAGNE', name: 'Lasagne della nonna', price: 249, desc: 'Šest vrstev domácích těstovin, ragù z hovězího dušené přes noc, bešamel a zapečený parmazán.', tags: ['ragù', 'bešamel', 'parmazán'],
      c: { bg: '#EDB531', wordc: '#F6CB62', ink: '#1F1A2E', acc: '#C7352A', accInk: '#FFFFFF' }, ing: ['tomato', 'chilli', 'cheese', 'basil'] },
    { id: 'tiramisu', word: 'TIRAMISÙ', name: 'Tiramisù', price: 119, desc: 'Piškoty namočené v espressu, krém z mascarpone a vajec, kakao navrch. Dělá ho každé ráno Giulia.', tags: ['mascarpone', 'espresso', 'kakao'],
      c: { bg: '#A63C64', wordc: '#BD5682', ink: '#FFF8EE', acc: '#FFE3A3', accInk: '#3A0F22' }, ing: ['coffee', 'biscuit', 'mint', 'coffee'] }
  ];
  var N = D.length, STEP = 360 / N;

  var tour = $('#tour'), stage = $('#stage'), board = $('#board'), spin = $('#spin'), word = $('#word'), info = $('#info'), top = $('#top');
  spin.innerHTML = ART.board(D.map(function (x) { return x.id; }), 'b');

  // ---------- poletující suroviny ----------
  // x, y v %, velikost, hloubka (parallaxa), délka houpání
  var SLOTS = [[6, 17, .95, .5, 6.2], [94, 14, .8, .45, 7.1], [30, 9, .55, .25, 5.4], [70, 8, .6, .3, 6.6], [85, 47, .7, .35, 5.9], [50, 36, .5, .18, 7.4]];
  var FRONT = [[5, 86, 1.2, 1.15, 6.8], [95, 84, 1.15, 1.05, 5.6], [30, 77, .8, .8, 7.2], [71, 75, .85, .85, 6.1]];
  var fls = [];
  function mkSlots(list, host) {
    list.forEach(function (s, j) {
      var el = d.createElement('div'); el.className = 'fl';
      el.style.cssText = 'left:' + s[0] + '%;top:' + s[1] + '%;--s:' + s[2] + ';--t:' + s[4] + 's;--dl:' + (-j * 1.3) + 's';
      el.innerHTML = '<div class="fl-a"><div class="fl-b"></div></div>';
      host.appendChild(el); fls.push({ el: el, b: $('.fl-b', el), depth: s[3], k: fls.length });
    });
  }
  mkSlots(SLOTS, $('#floats')); mkSlots(FRONT, $('#floats2'));
  var ingN = 0;
  function setIngredients(dish, first) {
    fls.forEach(function (f, j) {
      var type = dish.ing[(j + dish.id.length) % dish.ing.length];
      if (f.type === type) return;
      f.type = type;
      var put = function () { f.b.innerHTML = ART.ing(type, 'i' + (ingN++) + '_'); f.b.classList.remove('out'); };
      if (first || RM) { put(); return; }
      f.b.classList.add('out'); setTimeout(put, 300 + (j % 4) * 60);
    });
  }

  // ---------- přepnutí jídla ----------
  var cur = -1, rot = 0, dragRot = 0;
  var dots = $('#dots');
  dots.innerHTML = D.map(function (x, i) { return '<li><button type="button" data-k="' + i + '" aria-label="' + esc(x.name) + '"></button></li>'; }).join('');
  // barvy jen na prvcích kolem prkénka – změna na :root by přepočítala tisíce prvků kresby
  var THEMED = [top, $('.kicker'), info, $('.ctrl'), $('#hint')];
  function applyColors(c) {
    THEMED.forEach(function (el) { for (var k in c) el.style.setProperty('--' + k, c[k]); });
    d.body.style.backgroundColor = c.bg;
    var m = $('meta[name="theme-color"]'); if (m) m.content = c.bg;
  }
  var bgfx = $('#bgfx');
  function paintBg(c) {
    var el = d.createElement('i'); el.style.background = c; bgfx.appendChild(el);
    el.offsetWidth; el.className = 'on';
    var old = $$('i', bgfx).slice(0, -1);
    setTimeout(function () { old.forEach(function (o) { o.remove(); }); }, 1000);
  }
  function setWord(t, col) {
    var old = $$('span', word);
    var s = d.createElement('span'); s.textContent = t; s.style.color = col; s.style.setProperty('--n', Array.from(t).length);
    if (!RM && old.length) s.className = 'in';
    word.appendChild(s);
    old.forEach(function (o) { o.className = 'out'; setTimeout(function () { o.remove(); }, 1000); });
    if (!RM) requestAnimationFrame(function () { requestAnimationFrame(function () { s.className = ''; }); });
  }
  function fillInfo(x, i) {
    $('#num').textContent = String(i + 1).padStart(2, '0');
    $('#dname').textContent = x.name;
    $('#ddesc').textContent = x.desc;
    $('#dtags').innerHTML = x.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('#dprice').textContent = kc(x.price);
  }
  function setDish(i, first) {
    if (i === cur) return;
    var x = D[i], dir = i > cur ? 1 : -1; cur = i;
    rot = -i * STEP;
    spin.style.setProperty('--rot', (rot + dragRot) + 'deg');
    paintBg(x.c.bg);
    if (first || RM) applyColors(x.c); else setTimeout(function () { if (D[cur] === x) applyColors(x.c); }, 300);
    setWord(x.word, x.c.wordc);
    setIngredients(x, first);
    $$('button', dots).forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    if (first || RM) fillInfo(x, i);
    else {
      info.classList.add('swap');
      setTimeout(function () { fillInfo(x, i); info.classList.remove('swap'); }, 320);
      burst = dir;
    }
    if (!first) say(x.name + ', ' + kc(x.price));
  }

  // ---------- rolování řídí prkénko ----------
  var range = { a: 0, b: 1 }, lastCut = -1;
  function measure() {
    var hh = top.offsetHeight, t = tour.getBoundingClientRect().top + scrollY;
    range.a = t - hh; range.b = t + tour.offsetHeight - innerHeight;
  }
  function progress() { return Math.max(0, Math.min(1, (scrollY - range.a) / Math.max(1, range.b - range.a))); }
  function onScroll() {
    var p = progress();
    setDish(Math.min(N - 1, Math.floor(p * N)));
    top.classList.toggle('solid', scrollY > range.b + 4);
    if (scrollY > range.a + 40) $('#hint').classList.add('gone');
    var cut = Math.max(0, stage.getBoundingClientRect().bottom - innerHeight);
    if (cut !== lastCut) { lastCut = cut; info.style.setProperty('--cut', cut + 'px'); }
  }
  var pend = null, pendT;
  function step(k) { goTo((pend !== null ? pend : cur) + k); }
  function goTo(i) {
    i = (i + N) % N; pend = i; clearTimeout(pendT); pendT = setTimeout(function () { pend = null; }, 1300);
    measure();
    var y = range.a + (i + .5) / N * (range.b - range.a);
    if (scrollY < range.a - 2 || scrollY > range.b + 2) { setDish(i); }
    scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', function () { measure(); onScroll(); });

  $('#prev').addEventListener('click', function () { step(-1); });
  $('#next').addEventListener('click', function () { step(1); });
  dots.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) goTo(+b.dataset.k); });
  d.addEventListener('keydown', function (e) {
    if ((e.target.closest && e.target.closest('input,select,textarea,dialog')) || e.altKey || e.metaKey || e.ctrlKey) return;
    var r = stage.getBoundingClientRect(); if (r.bottom < 100 || r.top > innerHeight - 100) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  // vodorovné kolečko / touchpad
  var wheelLock = 0;
  stage.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
      e.preventDefault();
      var now = Date.now(); if (now < wheelLock) return; wheelLock = now + 700;
      step(e.deltaX > 0 ? 1 : -1);
    }
  }, { passive: false });

  // tažení prkénka myší / prstem do strany
  var drag = null;
  board.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, horiz: null };
  });
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.horiz === null && Math.hypot(dx, dy) > 8) {
      drag.horiz = Math.abs(dx) > Math.abs(dy);
      if (drag.horiz) { board.classList.add('drag'); try { board.setPointerCapture(e.pointerId); } catch (_) {} }
    }
    if (drag.horiz) { drag.moved = true; dragRot = dx / board.offsetWidth * 120; spin.style.setProperty('--rot', (rot + dragRot) + 'deg'); }
  });
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var moved = drag.moved, dr = dragRot; drag = null; dragRot = 0;
    board.classList.remove('drag');
    if (moved && Math.abs(dr) > 10) step(dr < 0 ? 1 : -1);
    else spin.style.setProperty('--rot', rot + 'deg');
    if (moved) { board.dataset.justDragged = '1'; setTimeout(function () { delete board.dataset.justDragged; }, 50); }
  }
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  board.addEventListener('click', function (e) {
    if (board.dataset.justDragged) return;
    var g = e.target.closest('.dish'); if (!g) return;
    var k = +g.dataset.k; if (k !== cur) goTo(k);
  });
  // dotyk: vodorovné přejetí po celé scéně
  var tx = null;
  stage.addEventListener('touchstart', function (e) { if (!e.target.closest('#board')) tx = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (!tx) return; var t = e.changedTouches[0], dx = t.clientX - tx[0], dy = t.clientY - tx[1]; tx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ---------- parallaxa (myš + rolování), jen když je scéna vidět ----------
  var mx = 0, my = 0, sx = 0, sy = 0, burst = 0, bp = 0, live = false, raf = 0;
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  function frame() {
    raf = 0; if (!live) return;
    sx += (mx - sx) * .07; sy += (my - sy) * .07;
    bp += (burst - bp) * .12; burst *= .9;
    var p = progress() * N, ph = p - Math.floor(p) - .5;
    fls.forEach(function (f) {
      var k = f.depth, x = -sx * 60 * k + bp * 70 * k * (f.k % 2 ? 1 : -1), y = -sy * 40 * k - ph * 50 * k - Math.abs(bp) * 30 * k;
      f.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    });
    board.style.translate = (sx * -10).toFixed(1) + 'px ' + (sy * -6).toFixed(1) + 'px';
    raf = requestAnimationFrame(frame);
  }
  if (!RM && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { live = en[0].isIntersecting; if (live && !raf) raf = requestAnimationFrame(frame); }).observe(tour);
    d.addEventListener('visibilitychange', function () { if (d.hidden) live = false; else { live = true; if (!raf) raf = requestAnimationFrame(frame); } });
  }

  // ---------- objednávka ----------
  var bag = {}, bagEl = $('#bag'), bagBtn = $('#bag-btn');
  function thumb(id, pre) { return '<span class="thumb">' + ART.dish(id, pre) + '</span>'; }
  function renderBag() {
    var n = 0, sum = 0, html = '';
    D.forEach(function (x, i) {
      var q = bag[i]; if (!q) return; n += q; sum += q * x.price;
      html += '<li>' + thumb(x.id, 'g' + i + '_') + '<div><b>' + esc(x.name) + '</b><small>' + kc(x.price) + '</small></div><div class="qty"><button type="button" data-q="-1" data-k="' + i + '" aria-label="Ubrat ' + esc(x.name) + '">−</button><span>' + q + '</span><button type="button" data-q="1" data-k="' + i + '" aria-label="Přidat ' + esc(x.name) + '">+</button></div></li>';
    });
    $('#bag-list').innerHTML = html; $('#bag-empty').hidden = n > 0; $('#bag-sum').textContent = kc(sum);
    $('#bag-n').textContent = n; $('#bag-send').disabled = !n;
  }
  function openBag(o) { bagEl.hidden = !o; bagBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  bagBtn.addEventListener('click', function () { openBag(bagEl.hidden); });
  $('#bag-x').addEventListener('click', function () { openBag(false); bagBtn.focus(); });
  $('#bag-list').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-q]'); if (!b) return;
    var k = +b.dataset.k; bag[k] = Math.max(0, (bag[k] || 0) + +b.dataset.q); if (!bag[k]) delete bag[k]; renderBag();
  });
  $('#order').addEventListener('click', function () {
    var b = this, x = D[cur]; bag[cur] = (bag[cur] || 0) + 1; renderBag();
    bagBtn.classList.remove('pop'); bagBtn.offsetWidth; bagBtn.classList.add('pop');
    b.classList.add('ok'); b.textContent = 'Přidáno ✓'; setTimeout(function () { b.classList.remove('ok'); b.textContent = 'Objednat'; }, 1400);
    toast(x.name + ' je v objednávce');
  });
  $('#bag-send').addEventListener('click', function () {
    var b = this; b.disabled = true; b.textContent = 'Odesílám…';
    setTimeout(function () { bag = {}; renderBag(); b.textContent = 'Odeslat objednávku'; openBag(false); toast('Ukázka: objednávka se nikam neodeslala. Hotovo za 20 minut.'); }, 700);
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !bagEl.hidden) { openBag(false); bagBtn.focus(); } });

  // ---------- rezervace ----------
  var dlg = $('#res'), form = $('#res-form'), di = $('#res-d'), ts = $('#res-t');
  var iso = function (t) { return new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  var times = []; for (var h = 11; h <= 21; h++) { times.push(h + ':00'); if (h < 21) times.push(h + ':30'); }
  ts.innerHTML = times.map(function (t) { return '<option' + (t === '19:00' ? ' selected' : '') + '>' + t + '</option>'; }).join('');
  function openRes() {
    var now = new Date(); di.min = iso(now); if (!di.value) di.value = iso(now);
    form.hidden = false; $('#res-ok').hidden = true; $('#res-err').textContent = '';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(function () { $('#res-j').focus(); }, 60);
  }
  function closeRes() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  $$('[data-res]').forEach(function (b) { b.addEventListener('click', openRes); });
  $('#res-x').addEventListener('click', closeRes); $('#res-done').addEventListener('click', closeRes);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeRes(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var j = $('#res-j'), p = $('#res-p'), err = '', day = new Date(di.value + 'T12:00');
    [j, p, di].forEach(function (x) { x.removeAttribute('aria-invalid'); });
    if (!di.value || di.value < di.min) { err = 'Vyberte dnešek nebo pozdější den.'; di.setAttribute('aria-invalid', 'true'); }
    else if (day.getDay() === 1) { err = 'V pondělí máme zavřeno, vyberte jiný den.'; di.setAttribute('aria-invalid', 'true'); }
    else if (j.value.trim().length < 2) { err = 'Napište jméno, na které stůl podržíme.'; j.setAttribute('aria-invalid', 'true'); }
    else if (p.value.replace(/\D/g, '').length < 9) { err = 'Telefon potřebujeme, kdybyste se zpozdili.'; p.setAttribute('aria-invalid', 'true'); }
    $('#res-err').textContent = err;
    if (err) { var bad = $('[aria-invalid="true"]', form); if (bad) bad.focus(); return; }
    var btn = $('button[type="submit"]', form); btn.disabled = true; btn.textContent = 'Ověřuji volný stůl…';
    setTimeout(function () {
      btn.disabled = false; btn.textContent = 'Rezervovat';
      var n = +$('#res-n').value;
      $('#res-sum').textContent = day.toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' }) + ' v ' + ts.value + ', ' + n + (n === 1 ? ' osoba' : n < 5 ? ' osoby' : ' osob') + '. Ukázka: nic se neodeslalo.';
      form.hidden = true; $('#res-ok').hidden = false; $('#res-done').focus();
    }, 650);
  });

  // ---------- menu: miniatury až při doskrolování ----------
  var list = $('#menu-list');
  $$('li', list).forEach(function (li, i) { li.style.setProperty('--i', i); li.tabIndex = 0; li.setAttribute('role', 'button'); li.setAttribute('aria-label', $('h3', li).textContent + ' – ukázat na prkénku'); });
  function fillThumbs() { $$('li', list).forEach(function (li, i) { $('.thumb', li).innerHTML = ART.dish(D[i].id, 'm' + i + '_'); li.classList.add('vis'); }); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { fillThumbs(); io.disconnect(); } }, { rootMargin: '300px' }); io.observe(list);
  } else fillThumbs();
  list.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li) goTo(+li.dataset.k); });
  list.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('li')) { e.preventDefault(); goTo(+e.target.dataset.k); } });

  // ---------- čísla v sekci Pec a lidé ----------
  var facts = $$('[data-count]');
  if (!RM && 'IntersectionObserver' in window) {
    var fo = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return; fo.unobserve(x.target);
        var el = x.target, end = +el.dataset.count, t0 = performance.now();
        (function tick(t) { var k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
      });
    }, { threshold: .6 });
    facts.forEach(function (f) { f.textContent = '0'; fo.observe(f); });
  }

  // ---------- otevírací doba ----------
  (function () {
    var n = new Date(), dw = n.getDay(), h = n.getHours() + n.getMinutes() / 60, span = dw === 1 ? null : dw === 0 ? [12, 21] : dw >= 5 ? [11, 23] : [11, 22];
    $('#now').textContent = !span ? 'Dnes je pondělí, máme zavřeno. Zítra od 11 h.' : h >= span[0] && h < span[1] ? 'Teď máme otevřeno, do ' + span[1] + ' h.' : h < span[0] ? 'Dnes otevíráme v ' + span[0] + ' h.' : 'Dnes už máme zavřeno. Zítra se těšíme.';
  })();

  measure(); setDish(0, true); onScroll();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
  addEventListener('load', function () { measure(); onScroll(); });
})();
