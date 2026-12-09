/* Firemní přehled – ukázka studia EasyForLife (kolo 2). Smyšlená pražírna kávy se třemi kanály.
   Filtry (období, kanál, kategorie), přepínání metrik, proklik do měsíce / kategorie / produktu,
   porovnání s loňskem (druhá řada + rozdíly v %), řazení a hledání v tabulce, export CSV. Bez knihoven. */
(function () {
  'use strict';
  var root = document.getElementById('dash');
  if (!root || root.dataset.on) return;
  root.dataset.on = '1';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var nf = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 });
  var n1 = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  var kc = function (v) { return nf.format(Math.round(v)) + ' Kč'; };
  var mk = function (v) { var a = Math.abs(v); return a >= 1e6 ? n1.format(v / 1e6) + ' mil. Kč' : a >= 1e4 ? nf.format(v / 1e3) + ' tis. Kč' : kc(v); };
  var ax = function (v) { var a = Math.abs(v); return a >= 1e6 ? n1.format(v / 1e6).replace(/,0$/, '') + ' mil.' : a >= 1e3 ? nf.format(v / 1e3) + ' tis.' : nf.format(v); };
  var pc = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '±') + n1.format(Math.abs(v * 100)) + ' %'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var MS = ['led', 'úno', 'bře', 'dub', 'kvě', 'čvn', 'čvc', 'srp', 'zář', 'říj', 'lis', 'pro'];
  var MF = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
  function rng(s) { return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- smyšlená data: 24 měsíců × 3 kanály × 18 produktů ----------
  var CH = [{ id: 'eshop', n: 'E-shop', k: 1, ipo: 2.3, col: 'var(--b1)' }, { id: 'praha', n: 'Prodejna Praha', k: .72, ipo: 1.6, col: 'var(--b2)' }, { id: 'brno', n: 'Prodejna Brno', k: .46, ipo: 1.5, col: 'var(--b3)' }];
  var CAT = [{ id: 'zrn', n: 'Zrnková káva', col: '#8a5a3c' }, { id: 'kap', n: 'Kapsle a mletá', col: '#d08a3a' }, { id: 'caj', n: 'Čaje', col: '#3f9a6b' },
    { id: 'kav', n: 'Kávovary', col: '#3b6fd8' }, { id: 'mly', n: 'Mlýnky a doplňky', col: '#8b5bd6' }, { id: 'dar', n: 'Dárkové sady', col: '#d6457a' }];
  var P = [['Espresso Classico 1 kg', 'zrn', 459, .52, 70], ['Brazílie Santos 1 kg', 'zrn', 429, .5, 55], ['Etiopie Sidamo 250 g', 'zrn', 289, .45, 60], ['Kolumbie Huila 250 g', 'zrn', 279, .46, 45],
    ['Kapsle Lungo 50 ks', 'kap', 349, .55, 50], ['Kapsle Ristretto 50 ks', 'kap', 349, .55, 38], ['Mletá Moka 250 g', 'kap', 179, .5, 30],
    ['Zelený čaj Sencha 100 g', 'caj', 189, .4, 25], ['Earl Grey 250 g', 'caj', 229, .42, 18], ['Rooibos vanilka 100 g', 'caj', 159, .4, 15],
    ['Pákový kávovar Barista S', 'kav', 12990, .68, 3], ['Automat Crema One', 'kav', 18990, .7, 2], ['Moka konvička 6 šálků', 'kav', 890, .55, 9],
    ['Ruční mlýnek Kónus', 'mly', 1490, .5, 9], ['Elektrický mlýnek Burr 2', 'mly', 3290, .58, 5], ['Mléčná konvice 0,6 l', 'mly', 590, .48, 12],
    ['Dárková sada Ochutnávka', 'dar', 690, .5, 8], ['Adventní kalendář kávy', 'dar', 1290, .52, 4]];
  var now = new Date(), endM = now.getMonth() - 1, endY = now.getFullYear();
  if (endM < 0) { endM = 11; endY--; }
  var SEA = [.85, .8, .9, .95, 1, .95, .9, .92, 1, 1.08, 1.3, 1.5];
  var M = [], r = rng(7);
  for (var i = 0; i < 24; i++) {
    var abs = endY * 12 + endM - 23 + i, m = abs % 12, mo = { m: m, y: Math.floor(abs / 12), d: {} };
    CH.forEach(function (c) {
      mo.d[c.id] = P.map(function (p) {
        var s = SEA[m], kk = c.k * (p[1] === 'kap' && c.id === 'eshop' ? 1.35 : p[1] === 'dar' && c.id !== 'eshop' ? 1.4 : 1);
        if (p[1] === 'dar') s *= m >= 10 ? 3.4 : m === 1 ? 1.6 : .7;
        if (p[0].indexOf('Advent') === 0) s = m === 10 ? 6 : m === 11 ? 4 : m === 9 ? 1.2 : 0;
        var u = Math.round(p[4] * kk * s * (1 + .011 * i) * (.82 + .36 * r()));
        var price = p[2] * (c.id === 'eshop' ? .97 : 1);
        return { u: u, rev: u * price, cogs: u * price * p[3] };
      });
    });
    M.push(mo);
  }

  // ---------- stav ----------
  var S = { per: 12, ch: 'all', cats: [], met: 'rev', cmp: false, sort: 'rev', dir: -1, q: '', open: -1, prod: -1 };
  var MET = { rev: ['Obrat', mk], gp: ['Hrubý zisk', mk], ord: ['Objednávky', function (v) { return nf.format(v); }], aov: ['Průměrná objednávka', kc] };
  var chs = function () { return S.ch === 'all' ? CH : CH.filter(function (c) { return c.id === S.ch; }); };
  var pOk = function (j) { return !S.cats.length || S.cats.indexOf(P[j][1]) >= 0; };
  // součet za měsíc (volitelně jen kanál / kategorie / produkt)
  function agg(mi, o) {
    o = o || {};
    var a = { u: 0, rev: 0, cogs: 0, ord: 0 };
    (o.ch ? CH.filter(function (c) { return c.id === o.ch; }) : chs()).forEach(function (c) {
      var uu = 0;
      M[mi].d[c.id].forEach(function (x, j) {
        if (o.p != null ? j !== o.p : (o.cat ? P[j][1] !== o.cat : !pOk(j))) return;
        a.u += x.u; a.rev += x.rev; a.cogs += x.cogs; uu += x.u;
      });
      a.ord += uu / c.ipo;
    });
    a.gp = a.rev - a.cogs; a.aov = a.ord ? a.rev / a.ord : 0; a.ord = Math.round(a.ord);
    return a;
  }
  function sumA(list) { var s = { u: 0, rev: 0, cogs: 0, ord: 0 }; list.forEach(function (a) { s.u += a.u; s.rev += a.rev; s.cogs += a.cogs; s.ord += a.ord; }); s.gp = s.rev - s.cogs; s.aov = s.ord ? s.rev / s.ord : 0; s.mar = s.rev ? s.gp / s.rev : 0; return s; }
  var cur = function () { var o = []; for (var k = 24 - S.per; k < 24; k++) o.push(k); return o; };
  var ly = function (k) { return k - 12; };
  var prev = function (k) { return k - S.per; };
  var mval = function (a) { return S.met === 'aov' ? a.aov : a[S.met]; };

  // ---------- kostra ----------
  var segs = function (id, label, opts, v) { return '<div class="cfg-row" id="' + id + '" role="group" aria-label="' + label + '">' + opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === v) + '">' + o[1] + '</button>'; }).join('') + '</div>'; };
  root.innerHTML =
    '<div class="b-bar"><div class="b-f">' + segs('b-per', 'Období', [['3', 'Čtvrtletí'], ['6', '6 měsíců'], ['12', '12 měsíců']], '12')
    + segs('b-ch', 'Kanál', [['all', 'Všechny kanály']].concat(CH.map(function (c) { return [c.id, c.n]; })), 'all') + '</div>'
    + '<div class="b-f"><button type="button" class="b-tg" id="b-cmp" aria-pressed="false"><i aria-hidden="true"></i>Porovnat s loňskem</button><button type="button" class="b-tg" id="b-csv">Stáhnout CSV</button></div></div>'
    + '<div class="b-cats" id="b-cats" role="group" aria-label="Kategorie produktů"><button type="button" data-v="" aria-pressed="true">Všechny kategorie</button>'
    + CAT.map(function (c) { return '<button type="button" data-v="' + c.id + '" aria-pressed="false" style="--k:' + c.col + '"><i></i>' + c.n + '</button>'; }).join('') + '</div>'
    + '<p class="b-crumb" id="b-crumb" aria-live="polite"></p>'
    + '<div class="b-kpis" id="b-kpis" role="group" aria-label="Ukazatele – klepnutím přepnete graf"></div>'
    + '<div class="b-grid"><section class="b-card wide"><header><h3 id="b-mt">Obrat po měsících</h3>' + segs('b-met', 'Metrika grafu', [['rev', 'Obrat'], ['gp', 'Zisk'], ['ord', 'Objednávky'], ['aov', 'Prům. objednávka']], 'rev') + '</header>'
    + '<div class="b-chart" id="b-main"></div><p class="b-hint">Klepněte na měsíc pro detail.</p><div class="b-detail" id="b-det" hidden></div></section>'
    + '<section class="b-card"><header><h3>Podle kategorií</h3></header><div id="b-catl"></div><p class="b-hint">Klepnutím kategorii vyfiltrujete.</p></section>'
    + '<section class="b-card"><header><h3>Podle kanálů</h3></header><div id="b-chl"></div><p class="b-hint">Klepnutím zobrazíte jen jeden kanál.</p></section>'
    + '<section class="b-card wide"><header><h3>Produkty</h3><label class="b-search"><span class="b-vh">Hledat produkt</span><input type="search" id="b-q" placeholder="Hledat produkt…" autocomplete="off"></label></header>'
    + '<div class="b-scroll"><table class="b-tbl" id="b-tbl"></table></div></section></div>'
    + '<p class="t-hint">Smyšlená pražírna kávy, smyšlená čísla. Vše se počítá ve vašem prohlížeči.</p>';
  var $ = function (id) { return document.getElementById(id); };
  var tip = document.createElement('div'); tip.className = 'b-tip'; tip.setAttribute('aria-hidden', 'true'); root.appendChild(tip);
  function showTip(e, html) { tip.innerHTML = html; var rb = root.getBoundingClientRect(), x = (e.clientX || 0) - rb.left, y = (e.clientY || 0) - rb.top; tip.style.left = Math.max(90, Math.min(rb.width - 90, x)) + 'px'; tip.style.top = y + 'px'; tip.classList.add('on'); }
  function hideTip() { tip.classList.remove('on'); }
  function el(tag, at, par) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }
  function anim(e, kf, o) { if (!RM && e && e.animate) return e.animate(kf, Object.assign({ duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }, o)); }
  function tween(e, to, fmt) {
    var from = e.dataset.v == null ? null : +e.dataset.v; e.dataset.v = to;
    if (RM || from == null) { e.textContent = fmt(to); return; }
    var t0 = performance.now();
    (function st(t) { var k = Math.min(1, (t - t0) / 650), q = 1 - Math.pow(1 - k, 3); e.textContent = fmt(from + (to - from) * q); if (k < 1) requestAnimationFrame(st); })(t0);
  }
  function nice(v) { var p = Math.pow(10, Math.floor(Math.log10(v || 1))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }

  // ---------- KPI ----------
  function kpis() {
    var C = cur(), now_ = sumA(C.map(function (k) { return agg(k); })), L = sumA(C.map(function (k) { return agg(ly(k)); })), PV = S.per <= 12 ? sumA(C.map(function (k) { return prev(k) >= 0 ? agg(prev(k)) : agg(k); })) : null;
    var K = [['rev', 'Obrat', now_.rev, L.rev, PV.rev, mk], ['gp', 'Hrubý zisk', now_.gp, L.gp, PV.gp, mk], ['mar', 'Marže', now_.mar, L.mar, PV.mar, function (v) { return n1.format(v * 100) + ' %'; }],
      ['ord', 'Objednávky', now_.ord, L.ord, PV.ord, function (v) { return nf.format(v); }], ['aov', 'Průměrná objednávka', now_.aov, L.aov, PV.aov, kc]];
    var box = $('b-kpis');
    if (!box.children.length) box.innerHTML = K.map(function (k) { return '<button type="button" class="b-kpi" data-m="' + k[0] + '"><small>' + k[1] + '</small><b></b><span class="b-d"></span><span class="b-ly"></span><svg class="b-spk" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path class="ly"/><path class="cu" pathLength="1"/></svg></button>'; }).join('');
    K.forEach(function (k, i) {
      var b = box.children[i], base = S.cmp ? k[3] : k[4], d = k[0] === 'mar' ? k[2] - base : k[2] / base - 1, dd = b.querySelector('.b-d');
      b.setAttribute('aria-pressed', k[0] === S.met ? 'true' : 'false'); b.disabled = k[0] === 'mar';
      tween(b.querySelector('b'), k[2], k[5]);
      dd.textContent = (k[0] === 'mar' ? (d >= 0 ? '+' : '−') + n1.format(Math.abs(d * 100)) + ' p. b.' : pc(d)) + (S.cmp ? ' proti loňsku' : ' proti předchozímu období');
      dd.className = 'b-d ' + (Math.abs(d) < .002 ? '' : d > 0 ? 'up' : 'down') + (S.cmp ? ' cmp' : '');
      b.querySelector('.b-ly').textContent = S.cmp ? 'loni ' + k[5](k[3]) : '';
      var fn = function (a) { return k[0] === 'mar' ? (a.rev ? a.gp / a.rev : 0) : k[0] === 'aov' ? a.aov : a[k[0]]; };
      var cv = C.map(function (x) { return fn(agg(x)); }), lv = C.map(function (x) { return fn(agg(ly(x))); }), all = cv.concat(S.cmp ? lv : []), lo = Math.min.apply(0, all), hi = Math.max.apply(0, all);
      var pth = function (v) { return 'M' + v.map(function (y, j) { return (j / (v.length - 1 || 1) * 100).toFixed(1) + ',' + (23 - (y - lo) / (hi - lo || 1) * 20).toFixed(1); }).join('L'); };
      b.querySelector('.cu').setAttribute('d', pth(cv)); b.querySelector('.ly').setAttribute('d', S.cmp ? pth(lv) : '');
      anim(b.querySelector('.b-spk'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900 });
    });
  }

  // ---------- hlavní graf ----------
  function main(an) {
    var host = $('b-main'), C = cur(), n = C.length, W = Math.max(300, host.clientWidth), H = W < 520 ? 230 : 290, pl = 52, pr = 10, pt = 22, pb = 26;
    var cv = C.map(function (k) { return mval(agg(k)); }), lv = C.map(function (k) { return mval(agg(ly(k))); });
    var hi = Math.max.apply(0, cv.concat(S.cmp ? lv : [])) * 1.08, st = nice(hi / 4), top = Math.ceil(hi / st) * st;
    var Y = function (v) { return pt + (1 - v / top) * (H - pt - pb); }, gw = (W - pl - pr) / n, X = function (j) { return pl + gw * j + gw / 2; };
    host.innerHTML = '';
    var sv = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'b-svg', role: 'group', 'aria-label': MET[S.met][0] + ' za ' + n + ' měsíců' + (S.cmp ? ' s porovnáním s loňskem' : '') }, host);
    for (var v = 0; v <= top + st / 2; v += st) { el('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'zero' }, sv); el('text', { x: pl - 8, y: Y(v) + 4, class: 'ax', 'text-anchor': 'end' }, sv).textContent = S.met === 'ord' ? nf.format(v) : ax(v); }
    var bw = Math.min(34, gw * (S.cmp ? .36 : .58));
    C.forEach(function (k, j) {
      var g = el('g', { class: 'hit' + (S.open === k ? ' sel' : ''), tabindex: 0, role: 'button', 'aria-label': MF[M[k].m] + ' ' + M[k].y + ': ' + MET[S.met][1](cv[j]) + (S.cmp ? ', loni ' + MET[S.met][1](lv[j]) : '') }, sv), x = X(j);
      el('rect', { x: x - gw / 2, y: 0, width: gw, height: H - pb, class: 'bg' }, g);
      if (S.cmp) { var lr = el('rect', { x: x - bw - 1, y: Y(lv[j]), width: bw, height: Math.max(1, Y(0) - Y(lv[j])), rx: Math.min(5, bw / 3), class: 'b ly' }, g); if (an) anim(lr, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: j * 25 }); }
      var cr = el('rect', { x: S.cmp ? x + 1 : x - bw / 2, y: Y(cv[j]), width: bw, height: Math.max(1, Y(0) - Y(cv[j])), rx: Math.min(5, bw / 3), class: 'b cu' }, g);
      if (an) anim(cr, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: j * 25 + 60 });
      if (S.cmp && gw > 30) { var d = cv[j] / lv[j] - 1, t = el('text', { x: x, y: Math.min(Y(cv[j]), Y(lv[j])) - 6, class: 'dl ' + (d >= 0 ? 'up' : 'down'), 'text-anchor': 'middle' }, g); t.textContent = (d >= 0 ? '+' : '−') + nf.format(Math.abs(d * 100)) + '%'; if (an) anim(t, [{ opacity: 0 }, { opacity: 1 }], { delay: 400 + j * 25 }); }
      if (gw >= 26 || j % 2 === (n - 1) % 2) el('text', { x: x, y: H - 8, class: 'ax', 'text-anchor': 'middle' }, sv).textContent = MS[M[k].m];
      var html = '<b>' + MF[M[k].m] + ' ' + M[k].y + '</b><span>' + MET[S.met][0] + '</span><span>' + MET[S.met][1](cv[j]) + '</span>' + (S.cmp ? '<span>Loni</span><span>' + MET[S.met][1](lv[j]) + '</span><span>Změna</span><span>' + pc(cv[j] / lv[j] - 1) + '</span>' : '') + '<em>Klepnutím zobrazíte detail</em>';
      g.addEventListener('pointermove', function (e) { showTip(e, html); }); g.addEventListener('pointerleave', hideTip);
      var go = function () { hideTip(); S.open = S.open === k ? -1 : k; main(false); detail(true); };
      g.addEventListener('click', go); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    var avgT = '';
    if (!S.cmp) {
      var line = C.map(function (k, j) { return X(j).toFixed(1) + ',' + (Y(cv[j]) - 0).toFixed(1); });
      var avg = cv.reduce(function (a, b) { return a + b; }, 0) / n, ay = Y(avg);
      el('line', { x1: pl, x2: W - pr, y1: ay, y2: ay, class: 'avg' }, sv);
      avgT = 'průměr ' + (S.met === 'ord' ? nf.format(avg) : ax(avg)); // popisek v legendě, ne v grafu (překrýval sloupce)
    }
    var lg = document.createElement('p'); lg.className = 'b-leg';
    lg.innerHTML = '<span class="k cu">' + MET[S.met][0] + ' ' + (M[C[0]].y === M[C[n - 1]].y ? M[C[0]].y : M[C[0]].y + '/' + String(M[C[n - 1]].y).slice(2)) + '</span>' + (S.cmp ? '<span class="k ly">Stejné období loni</span>' : '<span class="k avg">' + avgT + '</span>');
    host.appendChild(lg);
    $('b-mt').textContent = MET[S.met][0] + ' po měsících';
  }

  // ---------- detail měsíce ----------
  function detail(an) {
    var box = $('b-det'), k = S.open;
    if (k < 0) { if (!box.hidden) { var a = anim(box, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 220, fill: 'forwards' }); var fin = function () { box.hidden = true; box.innerHTML = ''; }; if (a) a.onfinish = fin; else fin(); } return; }
    var A = agg(k), L = agg(ly(k)), rowsC = (S.ch === 'all' ? CH : CH.filter(function (c) { return c.id === S.ch; })).map(function (c) { var x = agg(k, { ch: c.id }); return [c.n, mval(x), c.col]; });
    var rowsK = CAT.filter(function (c) { return !S.cats.length || S.cats.indexOf(c.id) >= 0; }).map(function (c) { var x = agg(k, { cat: c.id }); return [c.n, mval(x), c.col]; }).sort(function (a, b) { return b[1] - a[1]; });
    var prods = P.map(function (p, j) { return [p[0], agg(k, { p: j })]; }).filter(function (x, j) { return pOk(j); }).sort(function (a, b) { return b[1].rev - a[1].rev; }).slice(0, 5);
    var bar = function (rows) { var mx = Math.max.apply(0, rows.map(function (x) { return x[1]; })) || 1; return '<ul class="b-bars">' + rows.map(function (x, i) { return '<li><span>' + esc(x[0]) + '</span><b>' + MET[S.met][1](x[1]) + '</b><i><s style="--w:' + (x[1] / mx * 100).toFixed(1) + '%;--k:' + x[2] + ';--dl:' + i * 50 + 'ms"></s></i></li>'; }).join('') + '</ul>'; };
    box.innerHTML = '<div class="b-dh"><h4>' + MF[M[k].m] + ' ' + M[k].y + '</h4><button type="button" class="b-x" aria-label="Zavřít detail">×</button></div>'
      + '<div class="b-ds"><div><small>Obrat</small><b>' + mk(A.rev) + '</b><span class="' + (A.rev >= L.rev ? 'up' : 'down') + '">' + pc(A.rev / L.rev - 1) + ' proti loňsku</span></div><div><small>Hrubý zisk</small><b>' + mk(A.gp) + '</b><span>marže ' + n1.format(A.gp / A.rev * 100) + ' %</span></div>'
      + '<div><small>Objednávky</small><b>' + nf.format(A.ord) + '</b><span>průměr ' + kc(A.aov) + '</span></div></div>'
      + '<div class="b-dg"><div><h5>' + (S.ch === 'all' ? 'Kanály' : 'Kanál') + '</h5>' + bar(rowsC) + '</div><div><h5>Kategorie</h5>' + bar(rowsK) + '</div>'
      + '<div><h5>Nejprodávanější</h5><ol class="b-top">' + prods.map(function (x) { return '<li><span>' + esc(x[0]) + '</span><b>' + mk(x[1].rev) + ' <small>' + nf.format(x[1].u) + ' ks</small></b></li>'; }).join('') + '</ol></div></div>';
    box.querySelector('.b-x').addEventListener('click', function () { S.open = -1; main(false); detail(); });
    var was = box.hidden; box.hidden = false;
    if (was || an) anim(box, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
    requestAnimationFrame(function () { [].forEach.call(box.querySelectorAll('s'), function (s) { s.classList.add('on'); }); });
    if (was && box.scrollIntoView && !RM) { var bb = box.getBoundingClientRect(); if (bb.bottom > innerHeight) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  // ---------- kategorie a kanály ----------
  function cats() {
    var C = cur(), rows = CAT.map(function (c) { var s = sumA(C.map(function (k) { return agg(k, { cat: c.id }); })), l = sumA(C.map(function (k) { return agg(ly(k), { cat: c.id }); })); return [c, mval(s), mval(l)]; });
    var mx = Math.max.apply(0, rows.map(function (x) { return Math.max(x[1], S.cmp ? x[2] : 0); })) || 1;
    var host = $('b-catl');
    host.innerHTML = '<ul class="b-rows">' + rows.map(function (x, i) {
      var on = !S.cats.length || S.cats.indexOf(x[0].id) >= 0, d = x[1] / x[2] - 1;
      return '<li><button type="button" data-c="' + x[0].id + '" class="' + (on ? '' : 'off') + '" aria-pressed="' + (S.cats.length === 1 && S.cats[0] === x[0].id) + '"><span class="n"><i style="background:' + x[0].col + '"></i>' + x[0].n + '</span><b>' + MET[S.met][1](x[1]) + (S.cmp ? ' <em class="' + (d >= 0 ? 'up' : 'down') + '">' + pc(d) + '</em>' : '') + '</b>'
        + '<span class="t">' + (S.cmp ? '<s class="ly" style="--w:' + (x[2] / mx * 100).toFixed(1) + '%"></s>' : '') + '<s style="--w:' + (x[1] / mx * 100).toFixed(1) + '%;--k:' + x[0].col + ';--dl:' + i * 45 + 'ms"></s></span></button></li>';
    }).join('') + '</ul>';
    requestAnimationFrame(function () { [].forEach.call(host.querySelectorAll('s'), function (s) { s.classList.add('on'); }); });
  }
  function chans() {
    var C = cur(), rows = CH.map(function (c) { var s = sumA(C.map(function (k) { return agg(k, { ch: c.id }); })), l = sumA(C.map(function (k) { return agg(ly(k), { ch: c.id }); })); return [c, s, l]; });
    var tot = rows.reduce(function (a, x) { return a + x[1].rev; }, 0), host = $('b-chl');
    host.innerHTML = '<div class="b-stack" role="img" aria-label="Podíl kanálů na obratu">' + rows.map(function (x) { return '<span style="--w:' + (x[1].rev / tot * 100).toFixed(2) + '%;--k:' + x[0].col + '" class="' + (S.ch === 'all' || S.ch === x[0].id ? '' : 'off') + '"></span>'; }).join('') + '</div>'
      + '<ul class="b-chs">' + rows.map(function (x) {
        var d = mval(x[1]) / mval(x[2]) - 1;
        return '<li><button type="button" data-ch="' + x[0].id + '" aria-pressed="' + (S.ch === x[0].id) + '" class="' + (S.ch === 'all' || S.ch === x[0].id ? '' : 'off') + '"><i style="background:' + x[0].col + '"></i><span>' + x[0].n + '<small>' + n1.format(x[1].rev / tot * 100) + ' % obratu · ' + nf.format(x[1].ord) + ' objednávek</small></span><b>' + MET[S.met][1](mval(x[1])) + (S.cmp ? '<em class="' + (d >= 0 ? 'up' : 'down') + '">' + pc(d) + '</em>' : '') + '</b></button></li>';
      }).join('') + '</ul>';
    [].forEach.call(host.querySelectorAll('.b-stack span'), function (s, i) { anim(s, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { delay: i * 90, duration: 700 }); });
  }

  // ---------- tabulka produktů ----------
  var COLS = [['n', 'Produkt'], ['cat', 'Kategorie'], ['u', 'Prodáno'], ['rev', 'Obrat'], ['mar', 'Marže'], ['d', 'Změna']];
  function table(an) {
    var C = cur(), q = S.q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    var rows = P.map(function (p, j) {
      var s = sumA(C.map(function (k) { return agg(k, { p: j }); })), l = sumA(C.map(function (k) { return agg(S.cmp ? ly(k) : Math.max(0, prev(k)), { p: j }); }));
      return { j: j, n: p[0], cat: CAT.filter(function (c) { return c.id === p[1]; })[0], u: s.u, rev: s.rev, mar: s.mar, d: l.rev ? s.rev / l.rev - 1 : 0, trend: C.map(function (k) { return agg(k, { p: j }).rev; }) };
    }).filter(function (x) { return pOk(x.j) && (!q || x.n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(q) >= 0); });
    rows.sort(function (a, b) { var va = S.sort === 'cat' ? a.cat.n : a[S.sort], vb = S.sort === 'cat' ? b.cat.n : b[S.sort]; return (typeof va === 'string' ? va.localeCompare(vb, 'cs') : va - vb) * S.dir; });
    var tb = $('b-tbl');
    tb.innerHTML = '<caption class="b-vh">Produkty – klepnutím na záhlaví řadíte, na řádek zobrazíte vývoj</caption><thead><tr>' + COLS.map(function (c) {
      var on = S.sort === c[0];
      return '<th scope="col" aria-sort="' + (on ? (S.dir > 0 ? 'ascending' : 'descending') : 'none') + '"><button type="button" data-s="' + c[0] + '">' + (c[0] === 'd' ? (S.cmp ? 'Proti loňsku' : 'Proti před. období') : c[1]) + '<i aria-hidden="true">' + (on ? (S.dir > 0 ? '↑' : '↓') : '↕') + '</i></button></th>';
    }).join('') + '</tr></thead><tbody>' + (rows.length ? rows.map(function (x, i) {
      var mx = Math.max.apply(0, x.trend) || 1, pts = x.trend.map(function (v, k) { return (k / (x.trend.length - 1 || 1) * 100).toFixed(1) + ',' + (22 - v / mx * 19).toFixed(1); }).join('L');
      return '<tr tabindex="0" data-j="' + x.j + '" class="' + (S.prod === x.j ? 'sel' : '') + '" style="--dl:' + Math.min(i, 12) * 28 + 'ms"><th scope="row">' + esc(x.n) + '</th><td><span class="b-chip" style="--k:' + x.cat.col + '">' + x.cat.n + '</span></td><td>' + nf.format(x.u) + ' ks</td><td>' + mk(x.rev) + '</td><td>' + n1.format(x.mar * 100) + ' %</td><td class="' + (x.d >= 0 ? 'up' : 'down') + '">' + pc(x.d) + '</td></tr>'
        + (S.prod === x.j ? '<tr class="b-exp"><td colspan="6"><div class="b-pd"><svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M' + pts + '"/></svg><div>' + CH.map(function (c) { var s = sumA(C.map(function (k) { return agg(k, { p: x.j, ch: c.id }); })); return '<span><i style="background:' + c.col + '"></i>' + c.n + ': <b>' + nf.format(s.u) + ' ks</b></span>'; }).join('') + '<span>Cena ' + kc(P[x.j][2]) + '</span></div></div></td></tr>' : '');
    }).join('') : '<tr><td colspan="6" class="b-empty">Nic nenalezeno. Zkuste jiný název nebo zrušte filtr kategorie.</td></tr>') + '</tbody>';
    if (an) [].forEach.call(tb.querySelectorAll('tbody tr:not(.b-exp)'), function (tr) { tr.classList.add('in'); });
    var ex = tb.querySelector('.b-pd svg'); if (ex) anim(ex, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 800 });
  }

  // ---------- drobečky / stav ----------
  function crumb() {
    var parts = [S.per === 3 ? 'poslední čtvrtletí' : 'posledních ' + S.per + ' měsíců', S.ch === 'all' ? 'všechny kanály' : CH.filter(function (c) { return c.id === S.ch; })[0].n, S.cats.length ? S.cats.map(function (id) { return CAT.filter(function (c) { return c.id === id; })[0].n; }).join(', ') : 'všechny kategorie'];
    var any = S.ch !== 'all' || S.cats.length || S.q;
    $('b-crumb').innerHTML = 'Zobrazeno: <b>' + parts.join(' · ') + '</b>' + (S.cmp ? ' · porovnání s loňskem' : '') + (any ? ' <button type="button" class="b-reset">Zrušit filtry</button>' : '');
  }
  function press(id, v) { [].forEach.call($(id).querySelectorAll('button[data-v]'), function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); }); }
  function catsUI() { [].forEach.call($('b-cats').querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', b.dataset.v ? (S.cats.indexOf(b.dataset.v) >= 0 ? 'true' : 'false') : (S.cats.length ? 'false' : 'true')); }); }
  function render(an) { crumb(); kpis(); main(an); detail(false); cats(); chans(); table(an); }

  $('b-per').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.per = +b.dataset.v; press('b-per', b.dataset.v); if (cur().indexOf(S.open) < 0) S.open = -1; render(true); });
  $('b-ch').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.ch = b.dataset.v; press('b-ch', S.ch); render(true); });
  $('b-met').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.met = b.dataset.v; press('b-met', S.met); render(true); });
  $('b-kpis').addEventListener('click', function (e) { var b = e.target.closest('.b-kpi'); if (!b || b.disabled) return; S.met = b.dataset.m; press('b-met', S.met); render(true); });
  $('b-cats').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var v = b.dataset.v;
    if (!v) S.cats = []; else { var i = S.cats.indexOf(v); if (i >= 0) S.cats.splice(i, 1); else S.cats.push(v); if (S.cats.length === CAT.length) S.cats = []; }
    catsUI(); render(true);
  });
  $('b-catl').addEventListener('click', function (e) { var b = e.target.closest('button[data-c]'); if (!b) return; var c = b.dataset.c; S.cats = S.cats.length === 1 && S.cats[0] === c ? [] : [c]; catsUI(); render(true); });
  $('b-chl').addEventListener('click', function (e) { var b = e.target.closest('button[data-ch]'); if (!b) return; S.ch = S.ch === b.dataset.ch ? 'all' : b.dataset.ch; press('b-ch', S.ch); render(true); });
  $('b-cmp').addEventListener('click', function () { S.cmp = !S.cmp; this.setAttribute('aria-pressed', S.cmp ? 'true' : 'false'); render(true); });
  $('b-crumb').addEventListener('click', function (e) { if (!e.target.closest('.b-reset')) return; S.ch = 'all'; S.cats = []; S.q = ''; $('b-q').value = ''; press('b-ch', 'all'); catsUI(); render(true); });
  var qt = 0; $('b-q').addEventListener('input', function () { var v = this.value; clearTimeout(qt); qt = setTimeout(function () { S.q = v; crumb(); table(true); }, 120); });
  $('b-tbl').addEventListener('click', function (e) {
    var h = e.target.closest('button[data-s]');
    if (h) { var s = h.dataset.s; if (S.sort === s) S.dir *= -1; else { S.sort = s; S.dir = s === 'n' || s === 'cat' ? 1 : -1; } table(true); return; }
    var tr = e.target.closest('tr[data-j]'); if (!tr) return; var j = +tr.dataset.j; S.prod = S.prod === j ? -1 : j; table(false);
  });
  $('b-tbl').addEventListener('keydown', function (e) { var tr = e.target.closest && e.target.closest('tr[data-j]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tr.click(); } });
  function csv() {
    var C = cur(), rows = [['Měsíc', 'Obrat', 'Hrubý zisk', 'Objednávky', 'Průměrná objednávka'].concat(S.cmp ? ['Obrat loni'] : [])].concat(C.map(function (k) { var a = agg(k); return [MF[M[k].m] + ' ' + M[k].y, Math.round(a.rev), Math.round(a.gp), a.ord, Math.round(a.aov)].concat(S.cmp ? [Math.round(agg(ly(k)).rev)] : []); }));
    var b = new Blob(['﻿' + rows.map(function (x) { return x.join(';'); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'prehled-ukazka-' + S.ch + '-' + S.per + 'm.csv'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    var btn = $('b-csv'), t0 = btn.textContent; btn.textContent = 'Staženo ✓'; setTimeout(function () { btn.textContent = t0; }, 1600);
    return b;
  }
  $('b-csv').addEventListener('click', csv);
  window.EFLDash = { csv: csv, state: S, render: render };
  render(true);
  var lw = $('b-main').clientWidth, rt = 0;
  if ('ResizeObserver' in window) new ResizeObserver(function () { var w = $('b-main').clientWidth; if (Math.abs(w - lw) < 4) return; lw = w; clearTimeout(rt); rt = setTimeout(function () { main(false); }, 120); }).observe($('b-main'));
})();
