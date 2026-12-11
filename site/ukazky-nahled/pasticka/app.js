/* PASTIČKA – italské bistro (smyšlená značka). Ukázka EasyForLife. Bez knihoven, 3D rendery z Blenderu. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IMG = '/ukazky/pasticka/img/';
  var kc = function (n) { return n.toLocaleString('cs-CZ') + ' Kč'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var say = function (t) { var a = $('#announce'); a.textContent = ''; setTimeout(function () { a.textContent = t; }, 40); };
  var toastT, toast = function (t) { var el = $('#toast'); el.textContent = t; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2800); };

  var D = [
    { id: 'carbonara', word: 'Carbonara', name: 'Spaghetti alla carbonara', short: 'Guanciale, žloutky, pecorino, pepř', price: 239,
      desc: 'Guanciale, žloutky, pecorino a čerstvě mletý pepř. Žádná smetana: krémové je to jen z vajec a sýra, jak se to dělá v Římě.', tags: ['guanciale', 'žloutky', 'pecorino', 'pepř'],
      c: { bg: '#F2792F', wordc: '#F7995B', ink: '#1F1A2E', acc: '#1F1A2E', accInk: '#FFF8EE' }, cd: { bg: '#6E3A20', wordc: '#83482A', ink: '#FBEBDD', acc: '#F2A36B', accInk: '#2A160C' }, ing: ['egg', 'pepper', 'cheese', 'garlic', 'egg', 'pepper'] },
    { id: 'basilico', word: 'Basilico', name: 'Pizza Basilico', short: 'San Marzano, fior di latte, bazalka', price: 219,
      desc: 'Neapolské těsto, které zraje 48 hodin, rajčata San Marzano, fior di latte a hrst bazalky až po upečení. V peci 90 vteřin.', tags: ['San Marzano', 'fior di latte', 'bazalka'],
      c: { bg: '#3E9D55', wordc: '#58B26D', ink: '#0F2416', acc: '#FFF8EE', accInk: '#0F2416' }, cd: { bg: '#24492F', wordc: '#2F5A3B', ink: '#EAF3EC', acc: '#A6D7B0', accInk: '#0F2416' }, ing: ['basil', 'tomato', 'mozz', 'basil', 'tomato', 'garlic'] },
    { id: 'funghi', word: 'Funghi', name: 'Risotto ai funghi', short: 'Carnaroli, hříbky, parmazán, petržel', price: 259,
      desc: 'Rýže carnaroli, sušené i čerstvé hříbky, máslo a parmazán zrající 24 měsíců. Mícháme ho na objednávku, 18 minut.', tags: ['carnaroli', 'hříbky', 'parmazán'],
      c: { bg: '#1F3557', wordc: '#2C4A78', ink: '#FFF8EE', acc: '#F5C451', accInk: '#1F1A2E' }, cd: { bg: '#18243A', wordc: '#22324F', ink: '#EEF0F6', acc: '#E6C47A', accInk: '#1F1A2E' }, ing: ['mushroom', 'garlic', 'cheese', 'mushroom', 'basil', 'pepper'] },
    { id: 'lasagne', word: 'Lasagne', name: 'Lasagne della nonna', short: 'Ragù z hovězího, bešamel, parmazán', price: 249,
      desc: 'Pět vrstev domácích těstovin, ragù z hovězího dušené přes noc, bešamel a zapečený parmazán s křupavou kůrčičkou.', tags: ['ragù', 'bešamel', 'parmazán'],
      c: { bg: '#EDB531', wordc: '#F4C65A', ink: '#1F1A2E', acc: '#B8321F', accInk: '#FFFFFF' }, cd: { bg: '#5E4A1E', wordc: '#735B27', ink: '#FBF0D9', acc: '#E8907E', accInk: '#2A0F08' }, ing: ['tomato', 'chilli', 'cheese', 'basil', 'tomato', 'garlic'] },
    { id: 'tiramisu', word: 'Tiramisù', name: 'Tiramisù', short: 'Mascarpone, piškoty, espresso, kakao', price: 119,
      desc: 'Piškoty namočené v espressu, krém z mascarpone a vajec, kakao navrch. Dělá ho každé ráno Giulia a vždycky ho je málo.', tags: ['mascarpone', 'espresso', 'kakao'],
      c: { bg: '#A63C64', wordc: '#BA5280', ink: '#FFF8EE', acc: '#FFE3A3', accInk: '#3A0F22' }, cd: { bg: '#4F2236', wordc: '#642B45', ink: '#F9E8EF', acc: '#F0D39A', accInk: '#3A0F22' }, ing: ['coffee', 'biscuit', 'mint', 'coffee', 'egg', 'biscuit'] }
  ];
  var N = D.length, STEP = 360 / N, cur = -1;

  var tour = $('#uvod'), stage = $('#stage'), tray = $('#tray'), word = $('#word'), info = $('#info'), top = $('#top');

  // ---------- poletující suroviny ----------
  // [x %, y %, velikost, hloubka parallaxy, rozmazané]
  var BACK = [[6, 22, .9, .35, 1], [91, 20, .9, .4, 1], [27, 14, .6, .2, 1], [74, 12, .7, .25, 1], [96, 52, .8, .3, 1], [52, 30, .5, .15, 1]];
  var FRONT = [[36, 92, 1.1, 1.1, 0], [95, 62, 1.15, 1.0, 0], [84, 34, .85, .8, 0]];
  var MOB_B = [[10, 16, .9, .3, 1], [90, 14, .8, .35, 1], [50, 9, .55, .2, 1], [94, 44, .7, .25, 1], [6, 46, .7, .3, 1], [72, 26, .5, .15, 1]];
  var MOB_F = [[12, 36, 1.0, .9, 0], [88, 34, 1.0, .8, 0], [50, 58, .1, .1, 0]];
  var fls = [];
  function mkSlots(list, host, front) {
    list.forEach(function (s, j) {
      var el = d.createElement('div'); el.className = 'fl' + (s[4] ? ' blur' : '');
      el.style.cssText = 'left:' + s[0] + '%;top:' + s[1] + '%;--s:' + s[2] + ';--t:' + (5.4 + (j % 3) * .9) + 's;--dl:' + (-j * 1.3) + 's;--r:' + ((j * 47) % 60 - 30) + 'deg';
      el.innerHTML = '<div class="bob"><img alt="" width="320" height="320" decoding="async"></div>';
      host.appendChild(el); fls.push({ el: el, img: $('img', el), depth: s[3], k: fls.length });
    });
  }
  var mob = matchMedia('(max-width: 899px)').matches;
  mkSlots(mob ? MOB_B : BACK, $('#floats'), false); mkSlots(mob ? MOB_F : FRONT, $('#floats2'), true);
  function setFloats(i, first) {
    fls.forEach(function (f, j) {
      var name = D[i].ing[j % D[i].ing.length];
      if (first) { f.img.src = IMG + 'ing-' + name + '.webp'; return; }
      f.el.classList.add('swap');
      setTimeout(function () { f.img.src = IMG + 'ing-' + name + '.webp'; f.img.onload = function () { f.el.classList.remove('swap'); }; setTimeout(function () { f.el.classList.remove('swap'); }, 500); }, 260 + j * 35);
    });
  }

  // ---------- obří slovo ----------
  function letters(t) { return Array.from(t).map(function (ch, k) { return '<i style="--k:' + k + '">' + esc(ch) + '</i>'; }).join(''); }
  var wordT;
  function setWord(t, first) {
    if (first || RM) { word.innerHTML = letters(t); return; }
    word.classList.add('out'); clearTimeout(wordT);
    wordT = setTimeout(function () {
      word.classList.remove('out'); word.classList.add('in'); word.innerHTML = letters(t); void word.offsetWidth; word.classList.remove('in');
    }, 300);
  }

  // ---------- tečky ----------
  $('#dots').innerHTML = D.map(function (x, i) { return '<li><button type="button" data-k="' + i + '" aria-label="' + esc(x.name) + '"></button></li>'; }).join('');

  var DARK = matchMedia('(prefers-color-scheme: dark)');
  function applyColors(x) {
    var c = DARK.matches ? x.cd : x.c;
    for (var k in c) root.style.setProperty('--' + k, c[k]);
    $$('meta[name="theme-color"]').forEach(function (m) { m.content = /dark/.test(m.media) ? x.cd.bg : x.c.bg; });
  }
  var onScheme = function () { if (cur >= 0) applyColors(D[cur]); };
  if (DARK.addEventListener) DARK.addEventListener('change', onScheme); else if (DARK.addListener) DARK.addListener(onScheme);
  function setDish(i, first) {
    if (i === cur) return; cur = i;
    var x = D[i];
    applyColors(x);
    setWord(x.word, first);
    setFloats(i, first);
    $('#num').textContent = String(i + 1).padStart(2, '0');
    $('#dname').textContent = x.name; $('#ddesc').textContent = x.desc; $('#dprice').textContent = kc(x.price);
    $('#dtags').innerHTML = x.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    if (!first) ['#dname', '#ddesc', '#dprice'].forEach(function (s, k) { var el = $(s); el.classList.remove('swap-a'); void el.offsetWidth; el.style.animationDelay = k * 50 + 'ms'; el.classList.add('swap-a'); });
    $$('#dots button').forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    $('#trayHit').setAttribute('aria-label', 'Otočit podnos na další jídlo (teď ' + x.name + ')');
    if (!first) say(x.name + ', ' + kc(x.price));
  }

  // ---------- rolování → otáčení ----------
  var tTop = 0, tLen = 1;
  function measure() { var r = tour.getBoundingClientRect(); tTop = r.top + scrollY; tLen = Math.max(1, tour.offsetHeight - innerHeight); }
  function progress() { return Math.min(1, Math.max(0, (scrollY - tTop) / tLen)); }
  function goTo(i) {
    i = (i + N) % N;
    var y = tTop + tLen * (i / (N - 1));
    if (scrollY < tTop - 4 || scrollY > tTop + tLen + 4) { setDish(i); y = tTop + tLen * (i / (N - 1)); }
    scrollTo({ top: y + 1, behavior: RM ? 'auto' : 'smooth' });
  }
  function step(dir) { var i = Math.round(progress() * (N - 1)) + dir; if (i < 0 || i > N - 1) { i = (i + N) % N; } goTo(i); }
  $('#prev').addEventListener('click', function () { step(-1); });
  $('#next').addEventListener('click', function () { step(1); });
  $('#dots').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) goTo(+b.dataset.k); });
  d.addEventListener('keydown', function (e) {
    if (e.target.closest('input,select,textarea,dialog')) return;
    var r = stage.getBoundingClientRect(); if (r.bottom < innerHeight * .5 || r.top > innerHeight * .5) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  // tažení podnosu do strany
  var drag = null, dragRot = 0;
  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('button,a,input,.info')) { if (!e.target.closest('#trayHit')) return; }
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, horiz: null };
  });
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.horiz === null && Math.hypot(dx, dy) > 8) { drag.horiz = Math.abs(dx) > Math.abs(dy) * 1.2; }
    if (drag.horiz) { drag.moved = true; dragRot = -dx / Math.max(320, stage.offsetWidth) * 150; kick(); }
  });
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var moved = drag.moved, dr = dragRot; drag = null;
    if (moved && Math.abs(dr) > 12) { var n = Math.round(dr / STEP) || (dr > 0 ? 1 : -1); dragRot = 0; var i = Math.round(progress() * (N - 1)) + n; goTo(Math.max(0, Math.min(N - 1, i))); }
    else dragRot = 0;
    if (moved) { stage.dataset.dragged = '1'; setTimeout(function () { delete stage.dataset.dragged; }, 60); }
    kick();
  }
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  $('#trayHit').addEventListener('click', function () { if (!stage.dataset.dragged) step(1); });

  // ---------- smyčka: plynulé otáčení + parallaxa ----------
  var rot = 0, mx = 0, my = 0, sx = 0, sy = 0, live = true, raf = 0, lastP = 0, vel = 0;
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; kick(); }, { passive: true });
  function frame() {
    raf = 0; if (!live) return;
    var p = progress() * (N - 1);
    var target = p * STEP + dragRot;
    rot += (target - rot) * (RM ? 1 : .14);
    tray.style.setProperty('--rot', rot.toFixed(2) + 'deg');
    vel += ((p - lastP) - vel) * .2; lastP = p;
    sx += (mx - sx) * .06; sy += (my - sy) * .06;
    var ph = p - Math.round(p);
    if (!RM) fls.forEach(function (f) {
      var k = f.depth, x = -sx * 50 * k + vel * 900 * k * (f.k % 2 ? 1 : -1), y = -sy * 34 * k - ph * 90 * k;
      f.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    });
    var i = Math.round(p); if (i !== cur) setDish(i);
    if (Math.abs(target - rot) > .02 || Math.abs(mx - sx) > .001 || Math.abs(vel) > .0005) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && live) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', function () {
    kick();
    var y = scrollY;
    top.classList.toggle('solid', y > tTop + tLen + innerHeight * .6);
    if (y > 40) $('.hint').classList.add('gone');
  }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { live = en[0].isIntersecting; if (live) kick(); }).observe(tour);
  addEventListener('resize', function () { measure(); kick(); });

  // ---------- menu (bento) ----------
  var bento = $('#bento');
  bento.innerHTML = D.map(function (x, i) {
    var sz = i === 0 ? '(min-width: 900px) 56vw, 92vw' : '(min-width: 900px) 28vw, 92vw';
    return '<li class="card rv' + (i === 0 ? ' big' : '') + '" style="--c:' + x.c.bg + ';--ci:' + x.c.ink + ';--cd:' + x.cd.bg + ';--cid:' + x.cd.ink + ';transition-delay:' + (i % 3) * 70 + 'ms">' +
      '<span class="no">0' + (i + 1) + '</span><button class="look" type="button" data-k="' + i + '">Na podnos ↺</button>' +
      '<div class="pic"><picture><source type="image/avif" srcset="' + IMG + 'dish-' + x.id + '-720.avif 720w, ' + IMG + 'dish-' + x.id + '-1200.avif 1200w" sizes="' + sz + '"><img src="' + IMG + 'dish-' + x.id + '-720.webp" srcset="' + IMG + 'dish-' + x.id + '-720.webp 720w, ' + IMG + 'dish-' + x.id + '-1200.webp 1200w" sizes="' + sz + '" width="1200" height="900" alt="' + esc(x.name) + ' na talíři" loading="lazy" decoding="async"></picture></div>' +
      '<div class="meta"><div><h3>' + esc(x.name) + '</h3><p>' + esc(x.short) + '</p></div><b class="pr">' + kc(x.price) + '</b>' +
      '<button class="add" type="button" data-k="' + i + '" aria-label="Přidat ' + esc(x.name) + ' do objednávky"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div></li>';
  }).join('') + '<li class="card info-tile rv"><div><h3>Celý stůl pro partu?</h3><p>Od šesti lidí uděláme degustaci všech pěti jídel za 890 Kč na osobu. Stačí napsat do&nbsp;rezervace.</p></div><button class="btn btn-a" type="button" data-res style="--acc:#F5C451;--accInk:#1F1A2E">Rezervovat stůl</button></li>';
  bento.addEventListener('click', function (e) {
    var a = e.target.closest('.add'), l = e.target.closest('.look');
    if (a) { addToBag(+a.dataset.k, a); }
    if (l) goTo(+l.dataset.k);
  });

  // ---------- spíž ----------
  var PANTRY = [['tomato', 'Rajčata San Marzano', 'Sarno, Kampánie', '#C7352A', '#FFF8EE', '#6A2420', '#F6E6DF'], ['basil', 'Bazalka', 'z našeho dvorku', '#3E9D55', '#FFF8EE', '#24492F', '#EAF3EC'], ['cheese', 'Parmigiano 24\u00a0měs.', 'Reggio Emilia', '#EDB531', '#1F1A2E', '#5E4A1E', '#FBF0D9'],
    ['mushroom', 'Hříbky', 'Šumava, v\u00a0sezóně', '#1F3557', '#FFF8EE', '#18243A', '#EEF0F6'], ['chilli', 'Chilli', 'Kalábrie', '#F2792F', '#1F1A2E', '#6E3A20', '#FBEBDD'], ['coffee', 'Espresso', 'pražírna Kafe Kult', '#A63C64', '#FFF8EE', '#4F2236', '#F9E8EF']];
  $('#pantry').innerHTML = PANTRY.map(function (p, i) {
    return '<li class="rv" style="--c:' + p[3] + ';--ci:' + p[4] + ';--cd:' + p[5] + ';--cid:' + p[6] + ';transition-delay:' + i * 60 + 'ms"><img src="' + IMG + 'ing-' + p[0] + '.webp" width="320" height="320" alt="" loading="lazy" decoding="async"><b>' + esc(p[1]) + '</b><span>' + esc(p[2]) + '</span></li>';
  }).join('');

  // ---------- objednávka ----------
  var bag = {}, bagEl = $('#bag'), bagBtn = $('#bag-btn'), scrim = $('#scrim');
  // změna stavu košíku jako View Transition (jen když prohlížeč umí a uživatel nechce omezit pohyb)
  var vt = function (fn) { if (d.startViewTransition && !RM && !d.hidden) d.startViewTransition(fn); else fn(); };
  function renderBag() {
    var n = 0, sum = 0, html = '';
    D.forEach(function (x, i) {
      var q = bag[i]; if (!q) return; n += q; sum += q * x.price;
      html += '<li style="view-transition-name:bag-' + x.id + '"><img src="' + IMG + 'dish-' + x.id + '-720.webp" alt="" width="64" height="48"><div><b>' + esc(x.name) + '</b><small>' + kc(x.price) + '</small></div><div class="qty"><button type="button" data-q="-1" data-k="' + i + '" aria-label="Ubrat ' + esc(x.name) + '">−</button><span>' + q + '</span><button type="button" data-q="1" data-k="' + i + '" aria-label="Přidat ' + esc(x.name) + '">+</button></div></li>';
    });
    $('#bag-list').innerHTML = html; $('#bag-empty').hidden = n > 0; $('#bag-sum').textContent = kc(sum);
    $('#bag-n').textContent = n; $('#bag-send').disabled = !n;
  }
  function openBag(o) { bagEl.hidden = !o; scrim.hidden = !o; bagBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) $('#bag-x').focus(); }
  function addToBag(k, btn) {
    bag[k] = (bag[k] || 0) + 1; vt(renderBag);
    bagBtn.classList.remove('pop'); void bagBtn.offsetWidth; bagBtn.classList.add('pop');
    if (btn && btn.id === 'order') { var s = $('span', btn); btn.classList.add('ok'); s.textContent = 'Přidáno ✓'; setTimeout(function () { btn.classList.remove('ok'); s.textContent = 'Objednat s sebou'; }, 1400); }
    else if (btn) { btn.animate && btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3) rotate(90deg)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.34,1.45,.5,1)' }); }
    toast(D[k].name + ' je v objednávce');
  }
  bagBtn.addEventListener('click', function () { openBag(bagEl.hidden); });
  $('#bag-x').addEventListener('click', function () { openBag(false); bagBtn.focus(); });
  scrim.addEventListener('click', function () { openBag(false); });
  $('#bag-list').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-q]'); if (!b) return;
    var k = +b.dataset.k; vt(function () { bag[k] = Math.max(0, (bag[k] || 0) + +b.dataset.q); if (!bag[k]) delete bag[k]; renderBag(); });
  });
  $('#order').addEventListener('click', function () { addToBag(cur, this); });
  $('#bag-send').addEventListener('click', function () {
    var b = this; b.disabled = true; b.textContent = 'Odesílám…';
    setTimeout(function () { bag = {}; renderBag(); b.textContent = 'Odeslat objednávku'; openBag(false); toast('Ukázka: objednávka se nikam neodeslala. Jinak hotovo za 20 minut.'); }, 800);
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
  d.addEventListener('click', function (e) { if (e.target.closest('[data-res]')) openRes(); });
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
    }, 700);
  });

  // ---------- odhalování sekcí, čísla, aktivní menu ----------
  if ('IntersectionObserver' in window && !RM) {
    var ro = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vis'); ro.unobserve(x.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
    $$('.rv').forEach(function (el) { ro.observe(el); });
    var fo = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return; fo.unobserve(x.target);
        var el = x.target, end = +el.dataset.count, t0 = performance.now();
        (function tick(t) { var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
      });
    }, { threshold: .6 });
    $$('[data-count]').forEach(function (f) { f.textContent = '0'; fo.observe(f); });
    var navA = $$('.nav a'), so = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) navA.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + x.target.id ? 'true' : 'false'); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['menu', 'pribeh', 'recenze', 'kde'].forEach(function (id) { so.observe($('#' + id)); });
  } else $$('.rv').forEach(function (el) { el.classList.add('vis'); });

  // ---------- otevírací doba ----------
  (function () {
    var n = new Date(), dw = n.getDay(), h = n.getHours() + n.getMinutes() / 60, span = dw === 1 ? null : dw === 0 ? [12, 21] : dw >= 5 ? [11, 23] : [11, 22];
    var open = span && h >= span[0] && h < span[1];
    $('#now span').textContent = !span ? 'Dnes je pondělí, máme zavřeno. Zítra od 11 h.' : open ? 'Teď máme otevřeno, do ' + span[1] + ' h.' : h < span[0] ? 'Dnes otevíráme v ' + span[0] + ' h.' : 'Dnes už máme zavřeno. Zítra se těšíme.';
    $('#now').classList.toggle('open', !!open);
  })();

  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
    var id = a.getAttribute('href').slice(1), t = id && d.getElementById(id); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  });

  measure(); setDish(0, true); kick();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
  addEventListener('load', function () { measure(); kick(); });
})();
