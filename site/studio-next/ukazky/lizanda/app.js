/* LÍZANDA – zmrzlinárna (smyšlená značka). Ukázka EasyForLife. Bez knihoven. */
(function () {
  'use strict';
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg', INK = '#2A1748';
  var say = function (t) { var a = $('#announce'); a.textContent = ''; setTimeout(function () { a.textContent = t; }, 30); };
  var kc = function (n) { return n.toLocaleString('cs-CZ') + ' Kč'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  // id, název, barva kopečku, barva karty, text na kartě, štítky, popis
  var FL = [
    ['malina', 'Malina s bazalkou', '#E8316F', '#FFD23F', '', ['ovoce', 'vegan'], 'Maliny z Hostýnských vrchů a lístky bazalky z našeho okna. Svěží, trošku pepřivá.'],
    ['karamel', 'Slaný karamel', '#D98A3D', '#3B6CFF', '#fff', ['smetana'], 'Karamel pálíme v měděném kotlíku a solíme vločkovou solí. Nejprodávanější kopeček.'],
    ['pistacie', 'Pistácie', '#9BCB5A', '#FF5FA2', '', ['smetana'], 'Celé pražené pistácie, žádná zelená barva. Proto je spíš do hněda, a tak to má být.'],
    ['mango', 'Mango s chilli', '#FFB020', '#2FD3A5', '', ['ovoce', 'vegan'], 'Zralé mango a špetka chilli, které se ozve až na konci. Sorbet bez mléka.'],
    ['citron', 'Citron s mátou', '#F4F18A', '#FF7A3D', '', ['ovoce', 'vegan'], 'Šťáva i kůra z citronů a čerstvá máta. Nejlepší, když je venku přes třicet.'],
    ['cokolada', 'Hořká čokoláda', '#6B3A2A', '#FFF', '', ['vegan'], 'Sedmdesátiprocentní čokoláda, voda a třtinový cukr. Hutná jako dort, a přitom bez mléka.'],
    ['vanilka', 'Vanilka z lusku', '#FFF1C9', '#3B6CFF', '#fff', ['smetana'], 'Vanilkové lusky louhujeme celou noc ve smetaně. Ty černé tečky jsou semínka.'],
    ['boruvka', 'Borůvkový tvaroh', '#7B6CF0', '#FFD23F', '', ['smetana', 'ovoce'], 'Jako borůvkové knedlíky od babičky, jen studené. Tvaroh z farmy za kopcem.'],
    ['orisek', 'Lískový oříšek', '#B98552', '#FF5FA2', '', ['smetana'], 'Lískové ořechy pražíme sami a melem nahrubo, ať je cítit každý kousek.']
  ];
  var TAGN = { ovoce: 'ovocná', smetana: 'smetanová', vegan: 'veganská' };
  var BASES = [['vafle', 'Vafle', 0], ['coko', 'Čoko vafle', 12], ['kelimek', 'Kelímek', 0]];
  var TOPS = [['posyp', 'Barevný posyp', 10], ['poleva', 'Čoko poleva', 15], ['jahoda', 'Jahoda', 12], ['oplatka', 'Oplatka', 8]];
  var SCOOP = 45, MAX = 3;

  // ---------- nadpis: rozskákaná písmena ----------
  $$('[data-bounce]').forEach(function (h) {
    var t = h.textContent; h.setAttribute('aria-label', t); h.textContent = '';
    var w = d.createElement('span'); w.setAttribute('aria-hidden', 'true');
    var i = 0;
    t.split(' ').forEach(function (word, j) {
      if (j) w.appendChild(d.createTextNode(' '));
      var wd = d.createElement('span'); wd.className = 'wd';
      Array.from(word).forEach(function (ch) { var s = d.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = ch; wd.appendChild(s); });
      w.appendChild(wd);
    });
    h.appendChild(w);
  });


  // ---------- otevírací doba podle data ----------
  (function () {
    var n = new Date(), m = n.getMonth(), h = n.getHours() + n.getMinutes() / 60, pill = $('#open-pill'), txt = $('#now-text');
    var span = m >= 3 && m <= 5 ? [11, 19] : m >= 6 && m <= 7 ? [10, 21] : m >= 8 && m <= 9 ? [12, 18] : null;
    if (!span) { pill.lastChild.textContent = 'Zimní pauza'; txt.textContent = 'Teď zimujeme a vymýšlíme nové příchutě. Otevíráme zase 1. dubna.'; return; }
    var on = h >= span[0] && h < span[1];
    pill.classList.toggle('on', on);
    pill.lastChild.textContent = on ? 'Otevřeno do ' + span[1] + ' h' : 'Dnes od ' + span[0] + ' h';
    txt.textContent = on ? 'Právě máme otevřeno, do ' + span[1] + ' hodin.' : 'Teď je zavřeno. Dnes otevíráme v ' + span[0] + ' hodin.';
  })();

  // ---------- karty příchutí + filtr ----------
  var grid = $('#fl-grid');
  grid.innerHTML = FL.map(function (f, i) {
    return '<li class="fl" data-tags="' + f[5].join(' ') + '" style="view-transition-name:fl-' + f[0] + ';--bg:' + f[3] + ';--sc:' + f[2] + (f[4] ? ';--fg:' + f[4] : '') + ';--tilt:' + (i % 2 ? 1.5 : -1.5) + 'deg;--k:' + i + '">'
      + '<button type="button" aria-expanded="false" aria-controls="fl-' + f[0] + '"><span class="blob" aria-hidden="true"></span><h3>' + esc(f[1]) + '</h3>'
      + '<span class="tags">' + f[5].map(function (t) { return '<i>' + TAGN[t] + '</i>'; }).join('') + '</span>'
      + '<p class="more" id="fl-' + f[0] + '">' + esc(f[6]) + '</p></button></li>';
  }).join('');
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var li = b.parentNode, op = !li.classList.contains('is-open');
    var go = function () { li.classList.toggle('is-open', op); b.setAttribute('aria-expanded', op ? 'true' : 'false'); };
    if (document.startViewTransition && !RM && !document.hidden) document.startViewTransition(go); else go();
  });
  $('.chips').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-f]'); if (!b) return;
    var f = b.dataset.f, k = 0;
    $$('.chips button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    $$('.fl', grid).forEach(function (li) {
      var ok = f === 'vse' || li.dataset.tags.split(' ').indexOf(f) >= 0;
      li.classList.remove('in'); li.classList.toggle('out', !ok);
      if (ok) { li.style.setProperty('--k', k++); void li.offsetWidth; li.classList.add('in'); }
    });
    say(k + ' příchutí');
  });

  // ---------- skládání kornoutu ----------
  var st = { base: 'vafle', sc: [], tops: [] };
  var gS = $('#b-scoops'), gC = $('#b-cone'), gT = $('#b-top');
  function el(tag, at, par) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }
  var scY = function (k) { return 214 - k * 58; };

  function drawCone(anim) {
    gC.textContent = '';
    var g = el('g', { 'class': anim ? 'cone-in' : '' }, gC);
    if (st.base === 'kelimek') {
      el('path', { d: 'M62 236h176l-24 160a10 10 0 0 1-10 8H96a10 10 0 0 1-10-8Z', fill: '#FF5FA2', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
      for (var i = 0; i < 5; i++) el('path', { d: 'M' + (84 + i * 33) + ' 244l' + (-4 + i * 2) + ' 152', stroke: '#fff', 'stroke-width': 10, opacity: .7 }, g);
      el('rect', { x: 54, y: 228, width: 192, height: 18, rx: 9, fill: '#fff', stroke: INK, 'stroke-width': 6 }, g);
    } else {
      el('path', { d: 'M70 236 150 412 230 236Z', fill: '#F2A65A', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
      el('path', { d: 'M92 250l104 52M80 238l132 66M114 244l-30 32M150 244l-52 62M190 244l-76 92M224 244l-92 128', stroke: INK, 'stroke-width': 3, opacity: .28 }, g);
      if (st.base === 'coko') el('path', { d: 'M66 236h168l-12 26c-6 10-12 2-16 14-4 12-14 8-18-2-6-10-12 4-20 0s-10-14-18-4-14 12-20 2-10-10-18 0-16 4-20-6-8-8-14-4Z', fill: '#5B2E1F', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
      el('rect', { x: 60, y: 226, width: 180, height: 18, rx: 9, fill: st.base === 'coko' ? '#5B2E1F' : '#E8904A', stroke: INK, 'stroke-width': 6 }, g);
    }
  }
  function scoopNode(k, f, anim) {
    var y = scY(k), c = f[2], g = el('g', { 'class': 'scoop' + (anim ? ' drop' : ''), 'data-k': k });
    el('path', { d: 'M88 ' + (y + 8) + 'a62 58 0 1 1 124 0q-8 18-20 6t-22 8-22-6-22 8-22-8-16-8Z', fill: c, stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
    el('ellipse', { cx: 126, cy: y - 26, rx: 13, ry: 9, fill: '#fff', opacity: .55, transform: 'rotate(-30 126 ' + (y - 26) + ')' }, g);
    if (f[0] === 'vanilka') for (var i = 0; i < 6; i++) el('circle', { cx: 112 + i * 15, cy: y - 10 + (i % 2) * 14, r: 2, fill: INK }, g);
    return g;
  }
  function drawTops(added) {
    gT.textContent = '';
    if (!st.sc.length) return;
    var y = scY(st.sc.length - 1) - 50;
    st.tops.forEach(function (t) {
      var g = el('g', { 'class': t === added ? 'top-in' : '' }, gT);
      if (t === 'poleva') el('path', { d: 'M102 ' + (y + 20) + 'q48-36 96 0q6 14-2 22-6 6-8-4-4 18-12 20-8 2-8-12-6 20-16 18-8-2-8-16-6 10-14 8-10-2-8-14-8 6-12-2-4-8-8-20Z', fill: '#4A2216', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
      if (t === 'posyp') ['#FFD23F', '#3B6CFF', '#fff', '#2FD3A5', '#FF5FA2', '#FFD23F', '#3B6CFF', '#fff'].forEach(function (c, i) {
        var px = 110 + (i * 37) % 82, py = y + 14 + (i * 23) % 34;
        el('rect', { x: px, y: py, width: 14, height: 5, rx: 2.5, fill: c, stroke: INK, 'stroke-width': 1.5, transform: 'rotate(' + (i * 47 % 180) + ' ' + (px + 7) + ' ' + (py + 2) + ')' }, g);
      });
      if (t === 'oplatka') el('rect', { x: 176, y: y - 46, width: 22, height: 84, rx: 6, fill: '#F7D9A0', stroke: INK, 'stroke-width': 5, transform: 'rotate(18 187 ' + (y + 30) + ')' }, g);
      if (t === 'jahoda') {
        el('path', { d: 'M150 ' + (y + 6) + 'c-18-4-26-22-20-36 6-12 34-12 40 0 6 14-2 32-20 36Z', fill: '#E8316F', stroke: INK, 'stroke-width': 5 }, g);
        el('path', { d: 'M138 ' + (y - 30) + 'l12 8 12-8-6 10-6-4-6 4Z', fill: '#2FD3A5', stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      }
    });
  }
  function total() { var b = BASES.filter(function (x) { return x[0] === st.base; })[0]; return st.sc.length * SCOOP + (st.sc.length ? b[2] : 0) + st.tops.reduce(function (s, t) { return s + TOPS.filter(function (x) { return x[0] === t; })[0][2]; }, 0); }
  var lastTotal = 0;
  function sum() {
    var b = BASES.filter(function (x) { return x[0] === st.base; })[0], rows = [];
    if (st.sc.length) rows.push([b[1], b[2] ? '+' + kc(b[2]) : 'v ceně']);
    st.sc.forEach(function (f) { rows.push(['Kopeček: ' + f[1], kc(SCOOP)]); });
    if (st.sc.length) st.tops.forEach(function (t) { var x = TOPS.filter(function (y) { return y[0] === t; })[0]; rows.push([x[1], '+' + kc(x[2])]); });
    $('#b-list').innerHTML = rows.length ? rows.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><span>' + r[1] + '</span></li>'; }).join('') : '<li><span>Zatím nic</span><span></span></li>';
    var t = total(), tb = $('#b-total');
    tb.textContent = kc(t);
    if (t !== lastTotal && !RM) { tb.classList.remove('bump'); void tb.offsetWidth; tb.classList.add('bump'); }
    lastTotal = t;
    $('#b-count').textContent = st.sc.length + ' ze ' + MAX;
    $('#b-empty').classList.toggle('hide', st.sc.length > 0);
    $$('#b-flavors button').forEach(function (x) { x.disabled = st.sc.length >= MAX; });
    $('#b-order').disabled = !st.sc.length; $('#b-undo').disabled = !st.sc.length;
    $('#b-desc').textContent = st.sc.length ? 'Tvůj kornout: ' + b[1] + ', ' + st.sc.map(function (f) { return f[1]; }).join(', ') + (st.tops.length ? ', navrch ' + st.tops.length + '×' : '') : 'Prázdný kornout';
  }
  $('#b-base').innerHTML = BASES.map(function (b, i) { return '<button type="button" data-b="' + b[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + b[1] + (b[2] ? ' <small>+' + b[2] + ' Kč</small>' : '') + '</button>'; }).join('');
  $('#b-flavors').innerHTML = FL.map(function (f, i) { return '<button type="button" data-i="' + i + '" style="--sc:' + f[2] + '"><i aria-hidden="true"></i>' + esc(f[1]) + '</button>'; }).join('');
  $('#b-tops').innerHTML = TOPS.map(function (t) { return '<button type="button" data-t="' + t[0] + '" aria-pressed="false">' + t[1] + ' <small>+' + t[2] + ' Kč</small></button>'; }).join('');

  $('#b-base').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    st.base = b.dataset.b; $$('#b-base button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    drawCone(!RM); sum(); say('Základ: ' + b.textContent);
  });
  $('#b-flavors').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || st.sc.length >= MAX) return;
    var f = FL[+b.dataset.i]; st.sc.push(f);
    gS.appendChild(scoopNode(st.sc.length - 1, f, !RM)); drawTops(); sum();
    say('Přidán kopeček ' + f[1] + '. ' + st.sc.length + ' ze ' + MAX + '.');
  });
  $('#b-tops').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var t = b.dataset.t, i = st.tops.indexOf(t), on = i < 0;
    if (on) st.tops.push(t); else st.tops.splice(i, 1);
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); drawTops(on && !RM ? t : null); sum();
    if (on && !st.sc.length) $('#b-msg').textContent = 'Navrch to přidáme, až bude aspoň jeden kopeček.';
  });
  $('#b-undo').addEventListener('click', function () {
    if (!st.sc.length) return;
    var f = st.sc.pop(), n = gS.lastChild;
    if (RM) n.remove(); else { n.classList.remove('drop'); n.classList.add('gone'); setTimeout(function () { n.remove(); }, 340); }
    drawTops(); sum(); say('Odebrán kopeček ' + f[1] + '.');
  });
  $('#b-reset').addEventListener('click', function () {
    st.sc = []; st.tops = []; gS.textContent = ''; drawTops();
    $$('#b-tops button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
    sum(); $('#b-msg').textContent = 'Začínáme znovu.';
  });
  var tt = 0;
  $('#b-order').addEventListener('click', function () {
    var n = st.sc.length, b = $('#b-order'), msg = $('#b-msg');
    b.disabled = true; b.textContent = 'Připravujeme…';
    setTimeout(function () {
      b.textContent = 'Připravit k vyzvednutí'; b.disabled = !st.sc.length;
      msg.textContent = 'Hotovo: ' + (n === 1 ? '1 kopeček' : n + ' kopečky') + ' za ' + kc(total()) + '. Vyzvedni si ho do 15 minut u okénka.';
      var t = $('#toast'); t.hidden = false; t.textContent = 'Tvůj kornout je v přípravě. Tohle je jen ukázka, nic se neodesílá.';
      t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
      clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 4200);
    }, 700);
  });
  drawCone(false); sum();

  // ---------- odhalování při scrollu ----------
  if (!RM && 'IntersectionObserver' in window) {
    var items = $$('.sec-head, .chips, .b-wrap, .how-c, .where, .foot-logo');
    items.forEach(function (x, i) { x.classList.add('rv'); x.style.transitionDelay = (x.classList.contains('how-c') ? (i % 3) * 90 : 0) + 'ms'; });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (x) { io.observe(x); });
    // karty naskočí postupně
    var gio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { $$('.fl', grid).forEach(function (li) { li.classList.add('in'); }); gio.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' });
    $$('.fl', grid).forEach(function (li) { li.style.opacity = 0; });
    gio.observe(grid);
    grid.addEventListener('animationstart', function (e) { if (e.target.classList && e.target.classList.contains('fl')) e.target.style.opacity = ''; });
  }
})();

/* Redesign 12/2026 – barva dne: celé úvodní pole se přebarví z místa kliknutí */
(function () {
  var hero = document.querySelector('.hero'), name = document.getElementById('sw-name');
  var SW = [['Malina s bazalkou', '#FF5FA2', '#E8316F', '#FF9EC6', '#FFD23F', '#FF5FA2'],
            ['Pistácie', '#B7E07A', '#9BCB5A', '#2FD3A5', '#FFF1C9', '#B7E07A'],
            ['Mango s chilli', '#FFB020', '#FF7A3D', '#FFD23F', '#FF5FA2', '#FFB020'],
            ['Borůvkový tvaroh', '#A99CFF', '#7B6CF0', '#3B6CFF', '#FFF1C9', '#A99CFF']];
  // tmavý režim: stejné příchutě, jen jako večerní vitrína (tlumené, tmavší)
  var SWD = [['', '#8E2F5C', '#C23A73', '#E48AB0', '#E8C24A', '#8E2F5C'],
             ['', '#4E6B2E', '#7FA34A', '#2BAE8A', '#EFE2B8', '#4E6B2E'],
             ['', '#8A5414', '#D0662F', '#E8C24A', '#E06A9A', '#8A5414'],
             ['', '#4A3F8F', '#6F62D6', '#3C64D8', '#EFE2B8', '#4A3F8F']];
  var DARK = matchMedia('(prefers-color-scheme: dark)'), curSw = 0;
  var metas = document.querySelectorAll('meta[name=theme-color]');
  function apply(i) {
    curSw = i;
    var c = (DARK.matches ? SWD : SW)[i];
    hero.style.setProperty('--hb', c[1]); hero.style.setProperty('--s1', c[2]); hero.style.setProperty('--s2', c[3]); hero.style.setProperty('--s3', c[4]);
    [].forEach.call(metas, function (m) { m.content = /dark/.test(m.media) ? SWD[i][5] : SW[i][5]; });
    name.textContent = SW[i][0];
    document.querySelectorAll('[data-sw]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.sw === i)); });
  }
  document.querySelectorAll('[data-sw]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      var i = +b.dataset.sw, r = b.getBoundingClientRect();
      document.documentElement.style.setProperty('--vx', (r.left + r.width / 2) + 'px');
      document.documentElement.style.setProperty('--vy', (r.top + r.height / 2) + 'px');
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden) {
        var h = document.documentElement; h.classList.add('vt-pour');
        var off = function () { h.classList.remove('vt-pour'); };
        document.startViewTransition(function () { apply(i); }).finished.then(off, off);
      } else apply(i);
    });
  });
  var onScheme = function () { apply(curSw); };
  if (DARK.addEventListener) DARK.addEventListener('change', onScheme); else if (DARK.addListener) DARK.addListener(onScheme);
  if (DARK.matches) apply(0);

  // kotvy: s Lenisem je řeší Lenis, jinak plynulý posun z JS (CSS scroll-behavior by brzdil i programové scrollTo)
  var RMq = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || (window.M && window.M.lenis)) return;
    var id = a.getAttribute('href').slice(1), t = id && document.getElementById(id); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: RMq ? 'auto' : 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  });

  var M = window.M; if (!M) return;
  M.gsap.to('.hero-cone', { yPercent: 14, rotate: -6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  M.gsap.from('.price-blob', { scale: 0, rotate: -40, duration: .9, ease: 'back.out(2.4)', delay: .7 });
})();
