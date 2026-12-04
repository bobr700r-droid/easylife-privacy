(function () {
  'use strict';
  var root = document.getElementById('dash');
  if (!root || root.dataset.on) return;
  root.dataset.on = '1';
  var $ = function (i) { return document.getElementById(i); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var nf = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 });
  var n1 = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  var n2 = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  var pf = new Intl.NumberFormat('cs-CZ', { style: 'percent', maximumFractionDigits: 1, minimumFractionDigits: 1 });
  var kc = function (v) { return nf.format(Math.round(v)) + ' Kč'; };
  var mk = function (v) { var a = Math.abs(v); return a >= 1e6 ? n2.format(v / 1e6) + ' mil. Kč' : a >= 1e4 ? nf.format(v / 1e3) + ' tis. Kč' : kc(v); };
  var ax = function (v) { var a = Math.abs(v); return a >= 1e6 ? n1.format(v / 1e6).replace(/,0$/, '') + ' mil.' : a >= 1e3 ? nf.format(v / 1e3) + ' tis.' : nf.format(v); };
  var sgn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + pf.format(Math.abs(v)); };
  var MS = ['led', 'úno', 'bře', 'dub', 'kvě', 'čvn', 'čvc', 'srp', 'zář', 'říj', 'lis', 'pro'];
  var MF = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
  function rng(s) { return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var now = new Date(), endM = now.getMonth() - 1, endY = now.getFullYear();
  if (endM < 0) { endM = 11; endY--; }
  var CATS = [['Zrnková káva', .38, 420e3, 180e3], ['Mletá káva a kapsle', .14, 160e3, 90e3], ['Čaje', .08, 110e3, 70e3], ['Kávovary', .22, 980e3, 520e3], ['Mlýnky a příslušenství', .12, 340e3, 210e3], ['Dárkové sady', .06, 150e3, 160e3]];
  var PRODS = [['Espresso směs Classico 1 kg', 459, 60, 34], ['Brazílie Santos 1 kg', 429, 48, 30], ['Etiopie Sidamo 250 g', 289, 52, 41], ['Kapsle Lungo 50 ks', 349, 40, 22], ['Pákový kávovar Barista S', 12990, 3, 2], ['Ruční mlýnek Kónus', 1490, 9, 7], ['Dárková sada Ochutnávka', 690, 8, 16], ['Zelený čaj Sencha 100 g', 189, 20, 26]];
  var DEAD = [['Kávovar Barista S – limitovaná edice', 214, 4, 41200, 'eshop'], ['Moka konvička 9 šálků', 167, 11, 9900, 'shop'], ['Kapsle Decaf 50 ks', 131, 38, 8740, 'eshop'], ['Dárková krabice Vánoce 2025', 302, 26, 10400, 'shop'], ['Mléčná konvice 1 l', 96, 14, 5460, 'eshop'], ['Čaj Earl Grey plech 250 g', 122, 19, 4180, 'shop']];

  function gen(u) {
    var r = rng(u === 'eshop' ? 11 : 23), es = u === 'eshop', out = [];
    for (var i = 0; i < 24; i++) {
      var m = (endM - 23 + i + 48) % 12, win = m < 2 || m > 9;
      var se = es ? [.85, .8, .9, .95, 1, .95, .9, .92, 1, 1.08, 1.3, 1.45][m] : [.8, .82, .95, 1.05, 1.1, 1.05, .92, .9, 1.02, 1.05, 1.12, 1.35][m];
      var rev = (es ? 820e3 : 560e3) * (1 + .012 * i) * se * (.93 + .14 * r());
      var c = {
        goods: rev * (.49 + .04 * r()),
        wages: (es ? 128e3 : 172e3) * (1 + .004 * i),
        rent: es ? 38e3 : 74e3,
        mkt: es ? rev * .075 : 18e3 + rev * .01,
        energy: (es ? 11e3 : 24e3) * (win ? 1.45 : 1),
        other: rev * .025 + 5e3
      };
      var cost = 0; for (var k in c) cost += c[k];
      var inc = rev * (.95 + .08 * r()), outc = cost * (.96 + .07 * r()) + (m === 3 || m === 9 ? (es ? 60e3 : 45e3) : 0);
      var units = PRODS.map(function (p) { return Math.round((es ? p[2] : p[3]) * se * (1 + .01 * i) * (.8 + .4 * r())); });
      out.push({ m: m, y: Math.floor((endY * 12 + endM - 23 + i) / 12), rev: rev, c: c, cost: cost, inc: inc, out: outc, units: units, stockF: .92 + .16 * r() });
    }
    return out;
  }
  var DATA = { eshop: gen('eshop'), shop: gen('shop') };
  DATA.all = DATA.eshop.map(function (a, i) {
    var b = DATA.shop[i], c = {};
    for (var k in a.c) c[k] = a.c[k] + b.c[k];
    return { m: a.m, y: a.y, rev: a.rev + b.rev, c: c, cost: a.cost + b.cost, inc: a.inc + b.inc, out: a.out + b.out, units: a.units.map(function (v, j) { return v + b.units[j]; }), stockF: (a.stockF + b.stockF) / 2 };
  });

  var S = { per: 12, unit: 'all', cmp: false };
  var sum = function (a, f) { return a.reduce(function (s, d) { return s + f(d); }, 0); };
  var stockOf = function (u) { return sum(CATS, function (c) { return u === 'eshop' ? c[2] : u === 'shop' ? c[3] : c[2] + c[3]; }); };

  function compute() {
    var d = DATA[S.unit], cur = d.slice(24 - S.per), prev = d.slice(24 - 12 - S.per, 24 - 12), st = stockOf(S.unit);
    var R = { cur: cur, rev: sum(cur, function (x) { return x.rev; }), cost: sum(cur, function (x) { return x.cost; }), goods: sum(cur, function (x) { return x.c.goods; }) };
    R.prof = R.rev - R.cost; R.mar = R.prof / R.rev; R.stock = st; R.turn = R.goods * 12 / S.per / st;
    var pr = sum(prev, function (x) { return x.rev; }), pc = sum(prev, function (x) { return x.cost; }), pg = sum(prev, function (x) { return x.c.goods; }), pst = st * 1.09;
    R.y = { rev: R.rev / pr - 1, cost: R.cost / pc - 1, prof: R.prof / (pr - pc) - 1, mar: R.mar - (pr - pc) / pr, stock: st / pst - 1, turn: R.turn / (pg * 12 / S.per / pst) - 1 };
    return R;
  }

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function anim(e, kf, o) { if (!RM && e.animate) e.animate(kf, Object.assign({ duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }, o)); }
  function nice(v) { var p = Math.pow(10, Math.floor(Math.log10(v || 1))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
  function scale(lo, hi, n) { var st = nice((hi - lo) / n), a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st, t = []; for (var v = a; v <= b + st / 2; v += st) t.push(v); return t; }
  function spark(vals, cls) {
    var lo = Math.min.apply(0, vals), hi = Math.max.apply(0, vals), n = vals.length - 1;
    var pts = vals.map(function (v, i) { return (i / n * 100).toFixed(1) + ',' + (25 - (v - lo) / (hi - lo || 1) * 21).toFixed(1); });
    return '<svg class="d-spark ' + cls + '" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><path d="M' + pts.join('L') + '" pathLength="1"/></svg>';
  }
  function tween(e, to, fmt) {
    var from = +e.dataset.v || 0; e.dataset.v = to;
    if (RM || !from) { e.textContent = fmt(to); return; }
    var t0 = performance.now();
    (function step(t) { var k = Math.min(1, (t - t0) / 600), q = 1 - Math.pow(1 - k, 3); e.textContent = fmt(from + (to - from) * q); if (k < 1) requestAnimationFrame(step); })(t0);
  }

  function kpis(R) {
    var c = R.cur, box = $('d-kpis');
    var K = [
      ['Obrat', R.rev, mk, R.y.rev, 1, c.map(function (x) { return x.rev; })],
      ['Náklady', R.cost, mk, R.y.cost, -1, c.map(function (x) { return x.cost; })],
      ['Zisk', R.prof, mk, R.y.prof, 1, c.map(function (x) { return x.rev - x.cost; })],
      ['Marže', R.mar, function (v) { return pf.format(v); }, R.y.mar, 1, c.map(function (x) { return (x.rev - x.cost) / x.rev; }), 1],
      ['Hodnota skladu', R.stock, mk, R.y.stock, -1, c.map(function (x) { return R.stock * x.stockF; })],
      ['Obrátka skladu', R.turn, function (v) { return n1.format(v) + '× za rok'; }, R.y.turn, 1, c.map(function (x) { return x.c.goods * 12 / R.stock; })]
    ];
    if (!box.children.length) box.innerHTML = K.map(function (k) { return '<div class="d-kpi"><small>' + k[0] + '</small><b></b><span class="d-yoy"></span><i></i></div>'; }).join('');
    K.forEach(function (k, i) {
      var card = box.children[i], good = k[3] * k[4] >= 0;
      tween(card.querySelector('b'), k[1], k[2]);
      var y = card.querySelector('.d-yoy');
      y.textContent = (k[6] ? (k[3] >= 0 ? '+' : '−') + n1.format(Math.abs(k[3] * 100)) + ' p. b.' : sgn(k[3])) + ' meziročně';
      y.className = 'd-yoy ' + (Math.abs(k[3]) < .005 ? '' : good ? 'up' : 'down');
      card.querySelector('i').innerHTML = spark(k[5], good ? 'up' : 'down');
      anim(card.querySelector('path'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900 });
    });
  }

  function tipFor(host) {
    var t = host.querySelector('.d-tip');
    if (!t) { t = document.createElement('div'); t.className = 'd-tip'; t.setAttribute('aria-hidden', 'true'); host.appendChild(t); }
    return t;
  }
  function hook(g, host, x, html) {
    var tip = tipFor(host);
    var show = function () { tip.innerHTML = html; tip.style.left = Math.max(70, Math.min(host.clientWidth - 70, x)) + 'px'; tip.classList.add('on'); g.classList.add('hl'); };
    var hide = function () { tip.classList.remove('on'); g.classList.remove('hl'); };
    g.addEventListener('pointerenter', show); g.addEventListener('pointerleave', hide);
    g.addEventListener('focus', show); g.addEventListener('blur', hide);
    g.addEventListener('click', function () { tip.classList.contains('on') && g.classList.contains('hl') ? hide() : show(); });
  }
  function frame(host, H, lo, hi, n) {
    var W = Math.max(280, host.clientWidth), pl = 46, pr = 8, pt = 10, pb = 24, sv = host.querySelector('svg.d-svg');
    if (sv) sv.remove();
    sv = el('svg', { class: 'd-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img' });
    host.insertBefore(sv, host.firstChild);
    var tk = scale(lo, hi, 4), a = tk[0], b = tk[tk.length - 1], Y = function (v) { return pt + (b - v) / (b - a) * (H - pt - pb); };
    tk.forEach(function (v) {
      el('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v), class: v === 0 ? 'zero' : 'grid' }, sv);
      el('text', { x: pl - 6, y: Y(v) + 4, class: 'ax', 'text-anchor': 'end' }, sv).textContent = ax(v);
    });
    var gw = (W - pl - pr) / n;
    return { sv: sv, Y: Y, gw: gw, X: function (i) { return pl + gw * i + gw / 2; }, W: W, H: H, pb: pb, every: gw < 30 ? 2 : 1 };
  }
  function label(F, i, d, n) { if ((n - 1 - i) % F.every === 0) el('text', { x: F.X(i), y: F.H - 6, class: 'ax', 'text-anchor': 'middle' }, F.sv).textContent = MS[d.m]; }

  function main(R, an) {
    var host = $('d-main'), c = R.cur, n = c.length;
    var hi = Math.max.apply(0, c.map(function (d) { return Math.max(d.rev, d.cost); })), lo = Math.min(0, Math.min.apply(0, c.map(function (d) { return d.rev - d.cost; })));
    var F = frame(host, host.clientWidth < 500 ? 220 : 260, lo, hi, n), Y = F.Y, bw = Math.min(22, F.gw * .32), pts = [];
    F.sv.setAttribute('aria-label', 'Graf za ' + n + ' měsíců: obrat celkem ' + mk(R.rev) + ', náklady ' + mk(R.cost) + ', zisk ' + mk(R.prof) + '. Podrobná čísla jsou v tabulce pod grafem.');
    c.forEach(function (d, i) {
      var g = el('g', { class: 'hit', tabindex: 0 }, F.sv), x = F.X(i), p = d.rev - d.cost;
      el('rect', { x: x - F.gw / 2, y: 0, width: F.gw, height: F.H - F.pb, class: 'bg' }, g);
      [[d.rev, 'b rev', -bw - 1], [d.cost, 'b cost', 1]].forEach(function (b, j) {
        var r = el('rect', { x: x + b[2], y: Y(b[0]), width: bw, height: Math.max(1, Y(0) - Y(b[0])), rx: Math.min(4, bw / 3), class: b[1] }, g);
        if (an) anim(r, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: i * 30 + j * 60 });
      });
      pts.push(x.toFixed(1) + ',' + Y(p).toFixed(1));
      label(F, i, d, n);
      var ly0 = S.cmp ? DATA[S.unit][24 - 12 - n + i] : null;
      hook(g, host, x, '<b>' + MF[d.m] + ' ' + d.y + '</b><span class="k rev">Obrat</span>' + kc(d.rev) + '<span class="k cost">Náklady</span>' + kc(d.cost) + '<span class="k prof">Zisk</span>' + kc(p)
        + (ly0 ? '<span class="k ly">Obrat loni</span>' + kc(ly0.rev) + '<span class="k">Změna</span>' + sgn(d.rev / ly0.rev - 1) : ''));
    });
    if (S.cmp) {
      var ly = DATA[S.unit].slice(24 - 12 - S.per, 24 - 12), lp = ly.map(function (d, i) { return F.X(i).toFixed(1) + ',' + Y(Math.min(d.rev, hi * 1.05)).toFixed(1); });
      var lpath = el('path', { d: 'M' + lp.join('L'), class: 'ln ly', pathLength: 1 }, F.sv);
      anim(lpath, [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 900 });
      [].forEach.call(F.sv.querySelectorAll('g.hit'), function (g, i) { g.dataset.ly = ly[i] ? kc(ly[i].rev) : ''; });
    }
    var path = el('path', { d: 'M' + pts.join('L'), class: 'ln prof', pathLength: 1 }, F.sv);
    pts.forEach(function (p) { var q = p.split(','); el('circle', { cx: q[0], cy: q[1], r: 3.5, class: 'dot prof' }, F.sv); });
    if (an) anim(path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, delay: 200 });
    var legend = host.querySelector('.d-leg') || host.appendChild(Object.assign(document.createElement('p'), { className: 'd-leg' }));
    legend.innerHTML = '<span class="k rev">Obrat</span><span class="k cost">Náklady</span><span class="k prof">Zisk</span>' + (S.cmp ? '<span class="k ly">Obrat loni</span>' : '');
    var tb = host.querySelector('table') || host.appendChild(Object.assign(document.createElement('table'), { className: 'd-sr' }));
    tb.innerHTML = '<caption>Obrat, náklady a zisk po měsících</caption><tr><th>Měsíc</th><th>Obrat</th><th>Náklady</th><th>Zisk</th></tr>' +
      c.map(function (d) { return '<tr><td>' + MF[d.m] + ' ' + d.y + '</td><td>' + kc(d.rev) + '</td><td>' + kc(d.cost) + '</td><td>' + kc(d.rev - d.cost) + '</td></tr>'; }).join('');
  }

  function cash(R, an) {
    var host = $('d-cash'), c = R.cur, n = c.length, bal = (S.unit === 'eshop' ? 900e3 : S.unit === 'shop' ? 600e3 : 1.5e6), B = [], ti = 0, to = 0;
    c.forEach(function (d) { bal += d.inc - d.out; B.push(bal); ti += d.inc; to += d.out; });
    var lo = Math.min.apply(0, B), hi = Math.max.apply(0, B), pad = (hi - lo) * .25 || hi * .1;
    var F = frame(host, 200, Math.max(0, lo - pad), hi + pad * .4, n), Y = F.Y, base = Y(scale(Math.max(0, lo - pad), hi + pad * .4, 4)[0]);
    var mx = Math.max.apply(0, c.map(function (d) { return Math.max(d.inc, d.out); })), bh = (F.H - F.pb - 12) * .3, bw = Math.min(8, F.gw * .22);
    F.sv.setAttribute('aria-label', 'Cash flow: příjmy ' + mk(ti) + ', výdaje ' + mk(to) + ', zůstatek na konci období ' + mk(bal) + '.');
    c.forEach(function (d, i) {
      var g = el('g', { class: 'hit', tabindex: 0 }, F.sv), x = F.X(i);
      el('rect', { x: x - F.gw / 2, y: 0, width: F.gw, height: F.H - F.pb, class: 'bg' }, g);
      [[d.inc, 'b inc', -bw - 1], [d.out, 'b out', 1]].forEach(function (b) {
        var h = b[0] / mx * bh, r = el('rect', { x: x + b[2], y: base - h, width: bw, height: h, rx: 2, class: b[1] }, g);
        if (an) anim(r, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: i * 30 });
      });
      label(F, i, d, n);
      hook(g, host, x, '<b>' + MF[d.m] + ' ' + d.y + '</b><span class="k inc">Příjmy</span>' + kc(d.inc) + '<span class="k out">Výdaje</span>' + kc(d.out) + '<span class="k prof">Zůstatek</span>' + kc(B[i]));
    });
    var line = B.map(function (v, i) { return F.X(i).toFixed(1) + ',' + Y(v).toFixed(1); });
    var area = el('path', { d: 'M' + F.X(0) + ',' + base + 'L' + line.join('L') + 'L' + F.X(n - 1) + ',' + base + 'Z', class: 'area' }, F.sv);
    var ln = el('path', { d: 'M' + line.join('L'), class: 'ln prof', pathLength: 1 }, F.sv);
    F.sv.insertBefore(area, F.sv.querySelector('g'));
    if (an) { anim(area, [{ opacity: 0 }, { opacity: 1 }], { duration: 800 }); anim(ln, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100 }); }
    var leg = host.querySelector('.d-leg') || host.appendChild(Object.assign(document.createElement('p'), { className: 'd-leg' }));
    leg.innerHTML = '<span class="k inc">Příjmy ' + mk(ti) + '</span><span class="k out">Výdaje ' + mk(to) + '</span><span class="k prof">Zůstatek ' + mk(bal) + '</span>';
  }

  function bars(host, rows) {
    var list = host.querySelector('.d-bars') || host.appendChild(Object.assign(document.createElement('ul'), { className: 'd-bars' }));
    while (list.children.length > rows.length) list.lastChild.remove();
    rows.forEach(function (r, i) {
      var li = list.children[i];
      if (!li) { li = document.createElement('li'); li.innerHTML = '<span class="l"></span><span class="v"></span><i><b style="width:0"></b></i>'; list.appendChild(li); }
      li.querySelector('.l').innerHTML = r[0];
      li.querySelector('.v').innerHTML = r[1];
      var b = li.querySelector('b');
      b.style.background = r[3] || '';
      requestAnimationFrame(function () { b.style.width = Math.max(1, r[2] * 100).toFixed(1) + '%'; });
    });
  }

  function flow(R) {
    var c = R.cur, K = [['goods', 'Zboží a materiál'], ['wages', 'Mzdy'], ['rent', 'Nájem'], ['mkt', 'Marketing'], ['energy', 'Energie'], ['other', 'Ostatní']];
    var v = K.map(function (k) { return sum(c, function (d) { return d.c[k[0]]; }); }), mx = Math.max.apply(0, v);
    bars($('d-flow'), K.map(function (k, i) { return [k[1], mk(v[i]) + ' · ' + pf.format(v[i] / R.cost), v[i] / mx, 'var(--d-x' + (i + 1) + ')']; }));
  }

  function top(R) {
    var c = R.cur, t = PRODS.map(function (p, j) { var u = sum(c, function (d) { return d.units[j]; }); return [p[0], u, u * p[1]]; }).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 5);
    bars($('d-top'), t.map(function (p) { return [p[0], nf.format(p[1]) + ' ks · ' + mk(p[2]), p[2] / t[0][2]]; }));
  }

  function dead() {
    var host = $('d-dead'), rows = DEAD.filter(function (d) { return S.unit === 'all' || d[4] === S.unit; }).sort(function (a, b) { return b[3] - a[3]; });
    var tot = sum(rows, function (d) { return d[3]; });
    host.innerHTML = '<p class="d-sum">Vázáno v ležácích: <b>' + kc(tot) + '</b></p><ul class="d-list">' + rows.map(function (d) {
      var t = d[1] > 180 ? ['bad', 'Výprodej'] : d[1] > 120 ? ['warn', 'Do balíčku'] : ['ok', 'Sledovat'];
      return '<li><span class="l">' + d[0] + '<small>' + d[1] + ' dní bez prodeje · ' + d[2] + ' ks</small></span><span class="v">' + kc(d[3]) + '</span><span class="d-tag ' + t[0] + '">' + t[1] + '</span></li>';
    }).join('') + '</ul>';
    [].forEach.call(host.querySelectorAll('li'), function (li, i) { anim(li, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { delay: i * 50, duration: 400 }); });
  }

  function stock(R) {
    var c = R.cur, rows = CATS.map(function (k) {
      var val = S.unit === 'eshop' ? k[2] : S.unit === 'shop' ? k[3] : k[2] + k[3];
      var t = sum(c, function (d) { return d.c.goods; }) * k[1] * 12 / S.per / val;
      return [k[0], val, t, 365 / t];
    }), mx = Math.max.apply(0, rows.map(function (r) { return r[1]; }));
    $('d-stock').innerHTML = '<div class="d-scroll"><table class="d-tbl"><caption class="d-vh">Sklad podle kategorií</caption><thead><tr><th scope="col">Kategorie</th><th scope="col">Hodnota skladu</th><th scope="col">Obrátka</th><th scope="col">Dny zásoby</th><th scope="col">Hodnocení</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var t = r[2] >= 8 ? ['ok', 'Výborná'] : r[2] >= 4 ? ['warn', 'V pořádku'] : ['bad', 'Pomalá'];
        return '<tr><th scope="row">' + r[0] + '</th><td><span class="d-cell"><i style="--w:' + (r[1] / mx * 100).toFixed(1) + '%"></i>' + mk(r[1]) + '</span></td><td>' + n1.format(r[2]) + '×/rok</td><td>' + nf.format(r[3]) + ' dní</td><td><span class="d-tag ' + t[0] + '">' + t[1] + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';
    [].forEach.call($('d-stock').querySelectorAll('.d-cell i'), function (e) { anim(e, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 700 }); });
  }

  function donut(R) {
    var host = $('d-donut'), K = [['goods', 'Zboží'], ['wages', 'Mzdy'], ['rent', 'Nájem'], ['mkt', 'Marketing'], ['energy', 'Energie'], ['other', 'Ostatní']];
    var v = K.map(function (k) { return sum(R.cur, function (d) { return d.c[k[0]]; }); }), tot = sum(v, function (x) { return x; }), acc = 0, r = 42, C = 2 * Math.PI * r;
    host.innerHTML = '';
    var sv = el('svg', { viewBox: '0 0 120 120', class: 'd-dsvg', role: 'img', 'aria-label': 'Náklady celkem ' + mk(tot) + ': ' + K.map(function (k, i) { return k[1] + ' ' + pf.format(v[i] / tot); }).join(', ') }, host);
    var mid = el('text', { x: 60, y: 57, 'text-anchor': 'middle', class: 'd-dv' }, sv), sub = el('text', { x: 60, y: 73, 'text-anchor': 'middle', class: 'd-dl' }, sv);
    var reset = function () { mid.textContent = ax(tot); sub.textContent = 'náklady'; };
    reset();
    K.forEach(function (k, i) {
      var len = v[i] / tot * C, gap = Math.min(1.6, len * .3);
      var c = el('circle', { cx: 60, cy: 60, r: r, class: 'd-seg', tabindex: 0, stroke: 'var(--d-x' + (i + 1) + ')', 'stroke-dasharray': (len - gap).toFixed(2) + ' ' + (C - len + gap).toFixed(2), 'stroke-dashoffset': (-acc).toFixed(2), transform: 'rotate(-90 60 60)' }, sv);
      acc += len;
      var on = function () { mid.textContent = pf.format(v[i] / tot); sub.textContent = k[1].toLowerCase(); c.classList.add('on'); };
      var off = function () { reset(); c.classList.remove('on'); };
      c.addEventListener('pointerenter', on); c.addEventListener('pointerleave', off); c.addEventListener('focus', on); c.addEventListener('blur', off);
      anim(c, [{ strokeDasharray: '0 ' + C }, { strokeDasharray: c.getAttribute('stroke-dasharray') }], { duration: 900, delay: i * 70 });
    });
  }

  var ALERTS = [
    ['bad', 'Faktura po splatnosti', function () { return 'FV-2026-0' + (400 + Math.floor(Math.random() * 90)) + ' · ' + (5 + Math.floor(Math.random() * 20)) + ' dní · ' + kc(4e3 + Math.random() * 3e4); }],
    ['warn', 'Dochází zásoba', function () { var p = PRODS[Math.floor(Math.random() * PRODS.length)]; return p[0] + ' · vydrží ' + (3 + Math.floor(Math.random() * 6)) + ' dní'; }],
    ['warn', 'Konkurence zlevnila', function () { var p = PRODS[Math.floor(Math.random() * 4)]; return p[0] + ' · o ' + (4 + Math.floor(Math.random() * 9)) + ' %'; }],
    ['ok', 'Nová objednávka', function () { return '#' + (10200 + Math.floor(Math.random() * 800)) + ' · ' + kc(300 + Math.random() * 2400) + ' · e-shop'; }],
    ['ok', 'Platba spárována', function () { return 'Banka → FV-2026-0' + (300 + Math.floor(Math.random() * 99)) + ' · ' + kc(2e3 + Math.random() * 2e4); }],
    ['warn', 'Marže pod plánem', function () { return (S.unit === 'eshop' ? 'E-shop' : 'Prodejna') + ' · ' + n1.format(17 + Math.random() * 3) + ' % (plán 22 %)'; }]
  ];
  var al = { n: 0, t: 0, vis: false };
  function alert1(first) {
    var list = $('d-alerts').querySelector('ul') || $('d-alerts').appendChild(Object.assign(document.createElement('ul'), { className: 'd-alist' }));
    var a = ALERTS[al.n++ % ALERTS.length], li = document.createElement('li'), d = new Date(Date.now() - (first ? (6 - al.n) * 7 * 6e4 : 0));
    li.className = 'd-al ' + a[0];
    li.innerHTML = '<i aria-hidden="true"></i><span><b>' + a[1] + '</b><small>' + a[2]() + '</small></span><time>' + d.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }) + '</time>';
    list.insertBefore(li, list.firstChild);
    if (!first) anim(li, [{ opacity: 0, transform: 'translateY(-10px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 500 });
    while (list.children.length > 4) list.lastChild.remove();
  }
  function alerts() {
    if (!$('d-alerts').querySelector('li')) for (var i = 0; i < 4; i++) alert1(true);
    clearInterval(al.t);
    if (!RM) al.t = setInterval(function () { if (al.vis && !document.hidden) alert1(false); }, 4200);
  }

  function heat() {
    var host = $('d-heat'), r = rng(S.unit === 'eshop' ? 5 : S.unit === 'shop' ? 9 : 7), D = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'], H = [8, 10, 12, 14, 16, 18, 20], M = [], mx = 0;
    D.forEach(function (_, di) {
      M.push(H.map(function (h) {
        var shop = (di < 5 ? (h >= 10 && h <= 18 ? 1 : .25) : di === 5 ? (h >= 8 && h <= 12 ? 1.2 : .2) : .05) * (h === 16 ? 1.25 : 1);
        var es = (h >= 18 ? 1.3 : h >= 12 ? .9 : .5) * (di >= 5 ? 1.25 : 1);
        var v = (S.unit === 'eshop' ? es : S.unit === 'shop' ? shop : es * .6 + shop * .5) * (.75 + .5 * r());
        mx = Math.max(mx, v); return v;
      }));
    });
    host.innerHTML = '<div class="d-heat" role="img" aria-label="Nejvíc se prodává ' + (S.unit === 'eshop' ? 'večer a o víkendu' : S.unit === 'shop' ? 've všední dny odpoledne a v sobotu dopoledne' : 'odpoledne a večer') + '"><span></span>' + H.map(function (h) { return '<small>' + h + '</small>'; }).join('') +
      D.map(function (d, di) { return '<small>' + d + '</small>' + M[di].map(function (v, hi) { var k = v / mx; return '<b style="--k:' + k.toFixed(2) + ';--dl:' + ((di * 7 + hi) * 12) + 'ms" title="' + d + ' ' + H[hi] + '–' + (H[hi] + 2) + ' h: ' + nf.format(Math.round(k * 100)) + ' % špičky"></b>'; }).join(''); }).join('') + '</div>' +
      '<p class="d-leg"><span>méně</span><span class="d-grad" aria-hidden="true"></span><span>víc objednávek</span></p>';
  }

  function csv() {
    var c = compute().cur, rows = [['Měsíc', 'Obrat', 'Náklady', 'Zisk', 'Příjmy', 'Výdaje']].concat(c.map(function (d) { return [MF[d.m] + ' ' + d.y, d.rev, d.cost, d.rev - d.cost, d.inc, d.out].map(function (v) { return typeof v === 'number' ? Math.round(v) : v; }); }));
    var b = new Blob(['﻿' + rows.map(function (r) { return r.join(';'); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'prehled-ukazka-' + S.unit + '-' + S.per + 'm.csv'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    var btn = $('d-csv'), t0 = btn.textContent; btn.textContent = 'Staženo ✓'; setTimeout(function () { btn.textContent = t0; }, 1600);
    return b;
  }
  window.EFLDash = { csv: csv, state: S };

  var R = null;
  function render(an) { R = compute(); kpis(R); main(R, an); donut(R); flow(R); cash(R, an); top(R); dead(); stock(R); heat(); }
  function group(id, key) {
    var g = $(id);
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
      [].forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      S[key] = key === 'per' ? +b.dataset.v : b.dataset.v;
      render(true);
    });
  }
  group('d-period', 'per'); group('d-unit', 'unit');
  $('d-cmp').addEventListener('click', function () { S.cmp = !S.cmp; this.setAttribute('aria-pressed', S.cmp); main(R, false); });
  $('d-csv').addEventListener('click', csv);
  render(true); alerts();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { al.vis = es[0].isIntersecting; }).observe(root); else al.vis = true;
  var lw = $('d-main').clientWidth, rt = 0;
  if ('ResizeObserver' in window) new ResizeObserver(function () {
    var w = $('d-main').clientWidth; if (Math.abs(w - lw) < 4) return; lw = w;
    clearTimeout(rt); rt = setTimeout(function () { main(R, false); cash(R, false); }, 120);
  }).observe($('d-main'));
})();
