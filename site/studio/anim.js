/* Animace textu – hračka studia EasyForLife. Bez knihoven, vše se kreslí v prohlížeči.
   Pracuje jen s prvky uvnitř .t-anim, lze inicializovat i později: window.EFLAnim.init(root). */
(function () {
  'use strict';
  if (window.EFLAnim) { window.EFLAnim.init(); return; }

  // ---------- společné ----------
  var STY = ['castice', 'neon', 'preklop', 'obrys', 'lista']; // ostatní styly (písmena, vlna, …) ze stránky vyřazeny, kód zůstává
  var NAMES = { pismena: 'Písmena', vlna: 'Vlna', stroj: 'Psací stroj', neon: 'Neon', castice: 'Částice', logo: 'Odhalení', preklop: '3D překlopení',
    preliv: 'Přeliv', glitch: 'Glitch', obrys: 'Kresba obrysu', pruzina: 'Pružina', lista: 'Lišta' };
  // formát: logické rozměry kreslení a měřítko exportu (→ 1920×1080, 1080×1080, 1080×1920)
  var AR = { '16:9': [960, 540, 2], '1:1': [720, 720, 1.5], '9:16': [540, 960, 2] };
  var INTRO = 2.6, HOLD = 1.9, OUT = .7, GAP = .35, LOOP = INTRO + HOLD + OUT + GAP, FIN = INTRO + .9;
  var FAM = "'Bricolage Grotesque', system-ui, -apple-system, 'Segoe UI', sans-serif";
  var PAL = [['#151412', '#f3efe6', '#e4572e'], ['#0b1020', '#e8f0ff', '#3fd0ff'], ['#fff4e0', '#1d1630', '#ff3d7f'], ['#0f2a1d', '#f2ffe9', '#b6f23a'], ['#1b0b2e', '#fff1fb', '#ff9f1c']];
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var eo = function (t) { t = cl(t); return 1 - Math.pow(1 - t, 3); };
  var eo5 = function (t) { t = cl(t); return 1 - Math.pow(1 - t, 5); };
  var ex = function (t) { t = cl(t); return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };
  var ei = function (t) { t = cl(t); return t * t * t; };
  var eio = function (t) { t = cl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var eb = function (t) { t = cl(t); var u = t - 1, s = 1.9; return 1 + (s + 1) * u * u * u + s * u * u; };
  // tlumená pružina 0 → 1 (z, w = tlumení, frekvence)
  var spr = function (t, z, w) { return t <= 0 ? 0 : 1 - Math.exp(-z * t) * Math.cos(w * t); };
  var hash = function (a, b) { var s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, k) { a = rgb(a); b = rgb(b); return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }
  function lum(h) { var c = rgb(h); return (c[0] * .299 + c[1] * .587 + c[2] * .114) / 255; }
  function rnd(s) { return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function cssOnce() {
    if (document.querySelector('link[href*="/anim.css"]')) return;
    var me = document.querySelector('script[src*="/anim.js"]'), l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = me ? me.src.replace('/anim.js', '/anim.css') : '/s/anim.css';
    document.head.appendChild(l);
  }

  function setup(root) {
    if (root.dataset.on) return;
    var $ = function (s) { return root.querySelector(s); };
    var c = $('#an-c'), iT = $('#an-text'), grp = $('#an-styles');
    if (!c || !iT || !grp) return;
    root.dataset.on = '1';
    var iBg = $('#an-bg'), iFg = $('#an-fg'), iAc = $('#an-ac'), iSp = $('#an-speed'), msg = $('#an-msg'), gAr = $('#an-ratio'), iFps = $('#an-fps'), iAl = $('#an-alpha'),
      gPal = $('#an-pal'), bRec = $('#an-rec'), stage = c.parentNode, prog = $('.an-prog i');
    var S = { t: iT.value || 'Vaše značka', s: 'castice', bg: iBg.value, fg: iFg.value, ac: iAc.value, sp: +iSp.value || 1, ar: '16:9', fps: 60 };
    var W = 960, H = 540, ES = 2, dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    var x = c.getContext('2d'), PX = dpr, EX = 0, TR = false;
    var L = null, parts = null, partKey = '', off = null;

    function say(t) { if (!msg) return; msg.textContent = t; msg.classList.remove('an-in'); void msg.offsetWidth; msg.classList.add('an-in'); }
    function label() { c.setAttribute('aria-label', 'Náhled animace „' + S.t.trim() + '“, styl ' + NAMES[S.s] + ', formát ' + S.ar); }

    function resize(scale) {
      var a = AR[S.ar]; W = a[0]; H = a[1]; ES = a[2];
      PX = scale || dpr;
      c.width = Math.round(W * PX); c.height = Math.round(H * PX);
      root.setAttribute('data-ar', S.ar);
      L = null; partKey = '';
    }

    // ---------- sazba: zalomení do řádků a velikost ----------
    function font(sz, wg) { return (wg || 800) + ' ' + sz + 'px ' + FAM; }
    function lay() {
      var t = S.t.trim() || ' ', words = t.split(/\s+/), maxW = W * .84, maxH = H * (S.ar === '16:9' ? .58 : .62), sz = Math.min(W, H) * (S.ar === '16:9' ? .31 : .27), lines;
      var greedy = function (mw) {
        var out = [], cur = '';
        words.forEach(function (w) { var tr = cur ? cur + ' ' + w : w; if (cur && x.measureText(tr).width > mw) { out.push(cur); cur = w; } else cur = tr; });
        out.push(cur); return out;
      };
      // vyvážené řádky: nejužší šířka, která ještě nepřidá řádek (žádná osiřelá slova)
      var wrap = function () {
        var g = greedy(maxW), lo = 0, hi = maxW;
        if (g.length < 2) return g;
        for (var i = 0; i < 14; i++) { var m = (lo + hi) / 2; if (greedy(m).length <= g.length) hi = m; else lo = m; }
        return greedy(hi);
      };
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.font = font(sz);
      var one = Math.min(sz, sz * maxW / Math.max(1, x.measureText(t).width)), thr = { '16:9': .4, '1:1': .7, '9:16': .9 }[S.ar];
      if (one >= sz * thr || words.length < 2) { sz = Math.max(22, one); words = [t]; }
      for (var k = 0; k < 60; k++) {
        x.font = font(sz); lines = wrap();
        var wide = Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; }));
        if ((lines.length <= 3 && wide <= maxW && lines.length * sz * 1.02 <= maxH) || sz < 22) break;
        sz *= .95;
      }
      x.font = font(sz);
      var lh = sz * 1.02, top = H / 2 - lines.length * lh / 2, ls = [], ln = [], idx = 0;
      lines.forEach(function (s, j) {
        var tw = x.measureText(s).width, left = (W - tw) / 2, y = top + j * lh + sz * .8, acc = '';
        ln.push({ t: s, x: left, y: y, w: tw, i0: idx });
        Array.from(s).forEach(function (k) { var px = x.measureText(acc).width; acc += k; ls.push({ k: k, x: left + px, w: x.measureText(k).width, y: y, j: j, i: idx++ }); });
      });
      L = { f: font(sz), size: sz, ls: ls, ln: ln, n: ls.length, t: t, top: top, bot: top + lines.length * lh,
        left: Math.min.apply(null, ln.map(function (l) { return l.x; })), right: Math.max.apply(null, ln.map(function (l) { return l.x + l.w; })) };
    }

    // ---------- částice z obrysu písma ----------
    function makeParts() {
      var key = L.t + L.size + W + 'x' + H;
      if (key === partKey) return;
      partKey = key;
      var o = document.createElement('canvas'); o.width = W; o.height = H;
      var ox = o.getContext('2d', { willReadFrequently: true }); ox.font = L.f; ox.fillStyle = '#000';
      L.ln.forEach(function (l) { ox.fillText(l.t, l.x, l.y); });
      var d = ox.getImageData(0, 0, W, H).data, pts = [], step = 3, r = rnd(11);
      for (;;) {
        pts = [];
        for (var yy = 0; yy < H; yy += step) for (var xx = 0; xx < W; xx += step) if (d[(yy * W + xx) * 4 + 3] > 120) pts.push([xx + step / 2, yy + step / 2]);
        if (pts.length < 2600 || step > 10) break;
        step++;
      }
      var R = Math.hypot(W, H) * .6;
      parts = pts.map(function (p, i) {
        var a = r() * Math.PI * 2, rr = R * (.55 + r() * .6), b = Math.atan2(p[1] - H / 2, p[0] - W / 2) + (r() - .5) * 1.2;
        return { tx: p[0], ty: p[1], a: a, rr: rr, d: r() * .75 + (p[0] / W) * .25, ac: r() < .3, z: step * (.55 + r() * .5),
          ox: p[0] + Math.cos(b) * (120 + r() * 260), oy: p[1] + Math.sin(b) * (120 + r() * 260) - 60 * r(), sw: (r() - .5) * 2.4 };
      });
    }

    // ---------- kreslení ----------
    function glyph(o, dx, dy, sc, rot, col, al, sx, sy) {
      // společný odchod: písmena odplují nahoru se zpožděním po řádcích
      var e = EX ? eio(EX * 1.6 - (o.i / Math.max(1, L.n)) * .6) : 0;
      al *= 1 - e; if (al <= .003) return;
      x.save(); x.globalAlpha *= al;
      x.translate(o.x + o.w / 2 + dx, o.y + dy - e * L.size * .35);
      if (rot) x.rotate(rot);
      sx = (sx == null ? 1 : sx) * sc * (1 - e * .15); sy = (sy == null ? 1 : sy) * sc * (1 - e * .15);
      if (sx !== 1 || sy !== 1) x.scale(sx, sy);
      x.fillStyle = col; x.fillText(o.k, -o.w / 2, 0); x.restore();
    }
    function exitAlpha() { return 1 - eio(EX * 1.3); }
    function rrect(px, py, w, h, r) { x.beginPath(); if (x.roundRect) x.roundRect(px, py, w, h, r); else x.rect(px, py, w, h); }
    function layer() {
      var w = x.canvas.width, h = x.canvas.height;
      if (!off || off.width !== w || off.height !== h) { off = document.createElement('canvas'); off.width = w; off.height = h; }
      return off;
    }
    // nakreslí do pomocné vrstvy (fn), pak přes ni (atop) a výsledek zpět
    function viaLayer(fn, atop, put) {
      var main = x, o = layer(), ox = o.getContext('2d');
      ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, 0, o.width, o.height);
      ox.setTransform(PX, 0, 0, PX, 0, 0); ox.font = L.f; ox.textBaseline = 'alphabetic'; ox.globalAlpha = 1;
      x = ox; fn();
      if (atop) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-atop'; atop(); x.globalCompositeOperation = 'source-over'; }
      x = main;
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
      if (put) put(o); else x.drawImage(o, 0, 0);
      x.restore();
    }

    var DRAW = {
      pismena: function (T) {
        var st = Math.min(.085, 1.15 / L.n);
        L.ls.forEach(function (o) {
          var p = cl((T - .1 - o.i * st) / .8);
          if (p <= 0) return;
          var e = eo(p), s = eb(p);
          glyph(o, 0, (1 - e) * L.size * .6, .35 + .65 * s, (1 - e) * .5 * (o.i % 2 ? 1 : -1), mix(S.ac, S.fg, eo(p * 1.4)), cl(p * 3));
        });
        L.ln.forEach(function (l, j) {
          var b = ex((T - 1.25 - j * .12) / .9);
          if (b <= 0) return;
          x.globalAlpha = exitAlpha(); x.fillStyle = S.ac;
          var h = Math.max(4, L.size * .065), w = l.w * b;
          rrect(l.x + (l.w - w) / 2, l.y + L.size * .17, w, h, h / 2); x.fill(); x.globalAlpha = 1;
        });
      },
      vlna: function (T) {
        var st = Math.min(.07, 1 / L.n);
        L.ls.forEach(function (o) {
          var p = cl((T - o.i * st) / .7);
          if (p <= 0) return;
          var ph = T * 3.4 - o.i * .52, w = Math.sin(ph), dw = Math.cos(ph), amp = .5 + .5 * eo(p);
          glyph(o, 0, w * L.size * .13 * amp + (1 - eo(p)) * L.size * .5, 1, dw * .07 * amp, mix(S.fg, S.ac, (w + 1) / 2), eo(p * 1.5), 1 - dw * .05, 1 + dw * .07);
        });
      },
      stroj: function (T) {
        var dt = Math.min(.12, INTRO * .72 / L.n), k = Math.min(L.n, Math.floor(T / dt) + (T > 0 ? 1 : 0)), j = 0, cx = L.ln[0].x;
        for (var i = 0; i < k; i++) {
          var o = L.ls[i], a = (T - i * dt) / .14, r = hash(i, 3);
          glyph(o, 0, (r - .5) * L.size * .03, 1 + .25 * (1 - eo(a)), (hash(i, 9) - .5) * .05, i === k - 1 && a < 1 ? mix(S.ac, S.fg, eo(a)) : S.fg, 1);
          cx = o.x + o.w; j = o.j;
        }
        if (k < L.n && k > 0 && L.ls[k].j !== j) { cx = L.ln[L.ls[k].j].x; j = L.ls[k].j; }
        if (!k) cx = L.ln[0].x;
        var blink = k < L.n ? 1 : .5 + .5 * Math.cos(T * Math.PI * 2.2);
        x.globalAlpha = blink * exitAlpha(); x.fillStyle = S.ac;
        rrect(cx + L.size * .05, L.ln[j].y - L.size * .76, Math.max(3, L.size * .07), L.size * .92, 2); x.fill(); x.globalAlpha = 1;
      },
      neon: function (T) {
        x.lineJoin = 'round'; x.lineWidth = Math.max(1.5, L.size * .024);
        var ea = exitAlpha();
        L.ls.forEach(function (o) {
          var t0 = .2 + hash(o.i, 1) * 1.1, u = T - t0, on;
          if (u < 0) on = 0;
          else if (u < .5) on = hash(Math.floor(T * 22), o.i) > .55 - u ? 1 : .1;
          else on = .9 + .1 * Math.sin(T * 9 + o.i);
          if (T > 3.1 && T < 3.25 && o.i % 4 === 1) on = .15;
          x.save(); x.translate(o.x, o.y);
          x.globalAlpha = .16 * ea; x.strokeStyle = mix(S.bg, S.ac, .5); x.shadowBlur = 0; x.strokeText(o.k, 0, 0);
          if (on > .12) {
            x.globalAlpha = on * ea; x.strokeStyle = S.ac; x.shadowColor = S.ac;
            x.shadowBlur = L.size * .35 * PX * on; x.strokeText(o.k, 0, 0);
            x.shadowBlur = L.size * .1 * PX; x.strokeText(o.k, 0, 0);
            x.shadowBlur = 0; x.globalAlpha = on * ea * .95; x.strokeStyle = mix(S.ac, '#ffffff', .65); x.lineWidth *= .4; x.strokeText(o.k, 0, 0); x.lineWidth /= .4;
          }
          x.restore();
        });
        var f = eo((T - 1.6) / .8) * ea;
        if (f > 0) {
          x.globalAlpha = f * .2; x.fillStyle = S.ac;
          var g = x.createRadialGradient(W / 2, (L.top + L.bot) / 2, 0, W / 2, (L.top + L.bot) / 2, (L.right - L.left) * .7);
          g.addColorStop(0, S.ac); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
        }
      },
      castice: function (T) {
        makeParts();
        var solid = cl((T - 2.05) / .45), outp = EX ? ei(EX / .85) : 0, cx = W / 2, cy = H / 2;
        x.lineCap = 'round';
        var pos = function (p, q) {
          var sw = (1 - q) * (2.2 + p.sw), a = p.a + sw, rr = p.rr * (1 - q);
          var bx = cx + Math.cos(a) * rr, by = cy + Math.sin(a) * rr;
          return [lerp(bx, p.tx, q * q * (3 - 2 * q)), lerp(by, p.ty, q * q * (3 - 2 * q))];
        };
        [[false, S.fg], [true, S.ac]].forEach(function (g) {
          x.strokeStyle = g[1]; x.fillStyle = g[1];
          parts.forEach(function (p) {
            if (p.ac !== g[0]) return;
            var q = eo5((T - p.d) / 1.35);
            if (q <= 0) return;
            var al = cl(q * 4) * (1 - solid * .92), a, b;
            if (outp > 0) {
              var u = cl(outp * 1.3 - p.d * .3);
              a = [lerp(p.tx, p.ox, u), lerp(p.ty, p.oy, u) - u * u * 40]; b = [lerp(p.tx, p.ox, u * .92), lerp(p.ty, p.oy, u * .92)];
              al = (outp > 0 ? Math.max(al, cl(outp * 6)) : al) * (1 - u);
            } else { a = pos(p, q); b = pos(p, eo5((T - .05 - p.d) / 1.35)); }
            if (al <= .01) return;
            x.globalAlpha = al; x.lineWidth = p.z;
            var dx = a[0] - b[0], dy = a[1] - b[1];
            if (dx * dx + dy * dy > 2) { x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(a[0], a[1]); x.stroke(); }
            else x.fillRect(a[0] - p.z / 2, a[1] - p.z / 2, p.z, p.z);
          });
        });
        x.globalAlpha = 1;
        var sa = solid * (1 - cl(outp * 4));
        if (sa > 0) { x.globalAlpha = sa; x.fillStyle = S.fg; L.ln.forEach(function (l) { x.fillText(l.t, l.x, l.y); }); x.globalAlpha = 1; }
      },
      logo: function (T) {
        var R = Math.hypot(W, H) / 2 + 10, cy = (L.top + L.bot) / 2, a = ex(T / .9) * R, b = ex((T - .55) / 1) * R, ea = exitAlpha();
        if (b < R - 1 && a > 0) { x.fillStyle = S.ac; x.beginPath(); x.arc(W / 2, cy, a, 0, 7); x.fill(); }
        if (b > 0) {
          x.save(); x.beginPath(); x.arc(W / 2, cy, b, 0, 7); x.clip();
          bgFill(T);
          var st = Math.min(.05, .7 / L.n);
          L.ls.forEach(function (o) { var p = cl((T - .8 - o.i * st) / .7); if (p > 0) glyph(o, 0, (1 - eo(p)) * L.size * .25, .9 + .1 * eo(p), 0, S.fg, eo(p * 1.5)); });
          x.restore();
          x.strokeStyle = S.ac; x.lineWidth = 3; x.globalAlpha = (1 - cl((T - .55) / 1)) * ea; x.beginPath(); x.arc(W / 2, cy, b, 0, 7); x.stroke();
          x.globalAlpha = (1 - cl((T - .75) / 1)) * .6 * ea; x.beginPath(); x.arc(W / 2, cy, b * .82, 0, 7); x.stroke(); x.globalAlpha = 1;
        }
        var d = cl((T - 1.7) / .7);
        if (d > 0) {
          var last = L.ln[L.ln.length - 1], r = Math.max(5, L.size * .085), dy = (1 - spr(d * 1.2, 5, 14)) * L.size * 1.2;
          x.globalAlpha = ea; x.fillStyle = S.ac; x.beginPath(); x.arc(last.x + last.w + r * 1.7, last.y - r - dy, r, 0, 7); x.fill(); x.globalAlpha = 1;
        }
      },
      preklop: function (T) {
        var st = Math.min(.07, 1 / L.n);
        L.ls.forEach(function (o) {
          var p = cl((T - .1 - o.i * st) / 1.05);
          if (p <= 0) return;
          var th = -Math.PI * (1 - eb(p)), cs = Math.cos(th), sn = Math.sin(th), back = cs < 0;
          var sh = Math.abs(sn) * .55, col = back ? mix(S.ac, '#000000', sh * .5) : mix(S.fg, S.bg, sh);
          var cy = -L.size * .36;
          glyph(o, 0, cy * (1 - Math.abs(cs)) + sn * L.size * .06, 1, 0, col, cl(p * 4), 1 + Math.abs(sn) * .12, Math.max(.02, Math.abs(cs)));
        });
      },
      preliv: function (T) {
        var ea = exitAlpha(), shift = T * .35;
        viaLayer(function () {
          var st = Math.min(.05, .8 / L.n);
          L.ls.forEach(function (o) { var p = cl((T - o.i * st) / .7); if (p > 0) glyph(o, 0, (1 - eo(p)) * L.size * .3, 1, 0, '#000', eo(p * 1.3)); });
        }, function () {
          var gx = -((shift * W) % W), g = x.createLinearGradient(gx, 0, gx + 2 * W, 0), cols = [S.fg, S.ac, mix(S.ac, S.fg, .5), S.ac];
          for (var i = 0; i <= 8; i++) g.addColorStop(i / 8, cols[i % 4]);
          x.fillStyle = g; x.fillRect(0, 0, W, H);
          [1.3, 3.3].forEach(function (t0) {
            var u = (T - t0) / .9;
            if (u <= 0 || u >= 1) return;
            var px = lerp(L.left - L.size, L.right + L.size, eio(u)), sg = x.createLinearGradient(px - L.size * .6, 0, px + L.size * .6, 0);
            sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
            x.save(); x.translate(px, H / 2); x.transform(1, 0, -.35, 1, 0, 0); x.translate(-px, -H / 2); x.fillStyle = sg; x.fillRect(px - L.size, 0, L.size * 2, H); x.restore();
          });
        }, function (o) { x.globalAlpha = ea; x.drawImage(o, 0, 0); });
      },
      glitch: function (T) {
        var f = Math.floor(T * 24), g = T < 1.4 ? 1 - eo(T / 1.4) * .85 : 0, ea = exitAlpha();
        if ((T > 2.5 && T < 2.68) || (T > 3.55 && T < 3.65)) g = .7;
        if (EX) g = Math.max(g, EX);
        var appear = cl(T / .25);
        viaLayer(function () { x.fillStyle = '#fff'; L.ln.forEach(function (l) { x.fillText(l.t, l.x, l.y); }); }, null, function (o) {
          var sc = PX, d = L.size * .05 * g * sc * (.5 + hash(f, 2));
          x.globalAlpha = appear * ea;
          var tint = function (col) { var t = layer2(o); var tx = t.getContext('2d'); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = col; tx.fillRect(0, 0, t.width, t.height); tx.globalCompositeOperation = 'source-over'; return t; };
          if (g > .02) {
            x.globalCompositeOperation = lum(S.bg) < .5 ? 'lighter' : 'multiply';
            var cA = lum(S.bg) < .5 ? '#ff2f6d' : '#00e5ff', cB = lum(S.bg) < .5 ? '#29e1ff' : '#ff2f6d';
            x.globalAlpha = .9 * ea * appear; x.drawImage(tint(cA), -d, 0); x.drawImage(tint(cB), d, d * .3);
            x.globalCompositeOperation = 'source-over';
          }
          var t = tint(S.fg), n = 14, hh = t.height / n;
          for (var i = 0; i < n; i++) {
            var r = hash(f, i), sh = r > 1 - g * .6 ? (hash(i, f) - .5) * L.size * .6 * g * sc : 0;
            x.globalAlpha = appear * ea * (r > 1 - g * .25 ? .4 : 1);
            x.drawImage(t, 0, i * hh, t.width, hh, sh, i * hh, t.width, hh);
          }
          if (g > .05) {
            x.globalAlpha = g * .5 * ea; x.fillStyle = S.ac;
            for (var k = 0; k < 4; k++) { var yy = hash(f, k + 40) * t.height; x.fillRect(hash(k, f) * t.width * .6, yy, t.width * (.15 + hash(f, k) * .4), 2 * sc + hash(k + 1, f) * 6 * sc); }
          }
          x.globalAlpha = .07 * ea; x.fillStyle = '#000';
          for (var y = 0; y < t.height; y += 4 * sc) x.fillRect(0, y, t.width, sc);
          x.globalAlpha = 1;
        });
      },
      obrys: function (T) {
        var st = Math.min(.09, 1.2 / L.n), len = L.size * 5.5, ea = exitAlpha();
        x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = Math.max(1.5, L.size * .022);
        L.ls.forEach(function (o) {
          var p = eio((T - o.i * st) / 1.2), f = eo((T - .9 - o.i * st) / .7);
          if (p <= 0) return;
          x.save(); x.translate(o.x, o.y); x.globalAlpha = ea;
          if (f > 0) { x.globalAlpha = f * ea; x.fillStyle = S.fg; x.fillText(o.k, 0, 0); x.globalAlpha = ea; }
          x.setLineDash([len, len]); x.lineDashOffset = len * (1 - p); x.strokeStyle = f > 0 ? mix(S.ac, S.fg, f * .6) : S.ac; x.globalAlpha = ea * (1 - f * .7);
          x.strokeText(o.k, 0, 0); x.restore();
        });
        x.setLineDash([]);
      },
      pruzina: function (T) {
        var st = Math.min(.075, 1.05 / L.n), z = 4.2, w = 13;
        L.ls.forEach(function (o) {
          var u = T - .05 - o.i * st;
          if (u <= 0) return;
          var A = L.size * (1.4 + hash(o.i, 5) * .8) + (o.y), d = function (t) { return (1 - spr(t, z, w)) * A; };
          var y = -d(u), v = (d(u - .016) - d(u)) / .016 / A;
          var sq = Math.max(-.35, Math.min(.35, v * .09)), sy = 1 + sq, sx = 1 - sq * .6;
          // stopa pohybu: dvě slabé kopie za písmenem
          if (Math.abs(v) > 2 && !EX) { [.035, .07].forEach(function (k, n) { glyph(o, 0, -d(u - k), 1, 0, S.ac, .18 / (n + 1), sx, sy); }); }
          glyph(o, 0, y, 1, (hash(o.i, 7) - .5) * .5 * (1 - cl(u * 1.6)), u < .45 ? mix(S.ac, S.fg, cl(u / .45)) : S.fg, cl(u * 6), sx, sy);
        });
      },
      lista: function (T) {
        var ea = exitAlpha();
        L.ln.forEach(function (l, j) {
          var t = T - .1 - j * .16, a = eio(t / .55), b = eio((t - .6) / .55), pad = L.size * .08, top = l.y - L.size * .82, h = L.size * 1.02;
          if (a <= 0) return;
          var x0 = l.x - pad, w = l.w + pad * 2, bx = x0 + w * b, bw = w * a - w * b;
          if (b > 0) {
            x.save(); x.beginPath(); x.rect(x0 - L.size, top - L.size, bx - x0 + L.size, h + L.size * 2); x.clip();
            for (var i = l.i0; i < l.i0 + Array.from(l.t).length; i++) {
              var o = L.ls[i], q = eo((t - .6 - (i - l.i0) * .015) / .7);
              glyph(o, (1 - q) * -L.size * .35, 0, 1, 0, S.fg, 1);
            }
            x.restore();
          }
          if (bw > .5) { x.globalAlpha = ea; x.fillStyle = S.ac; x.fillRect(bx, top, bw, h); x.globalAlpha = 1; }
          var u = ex((t - 1.25) / .8);
          if (u > 0) { x.globalAlpha = ea; x.fillStyle = S.ac; x.fillRect(x0, l.y + L.size * .16, w * u, Math.max(3, L.size * .045)); x.globalAlpha = 1; }
        });
      }
    };
    var tmp2 = null;
    function layer2(o) {
      if (!tmp2 || tmp2.width !== o.width || tmp2.height !== o.height) { tmp2 = document.createElement('canvas'); tmp2.width = o.width; tmp2.height = o.height; }
      var t = tmp2.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.setTransform(1, 0, 0, 1, 0, 0);
      t.clearRect(0, 0, o.width, o.height); t.drawImage(o, 0, 0); return tmp2;
    }

    function bgFill(T) {
      if (TR) { x.clearRect(0, 0, W, H); return; }
      x.fillStyle = S.bg; x.fillRect(0, 0, W, H);
      var gx = W / 2 + Math.sin(T * .9) * W * .06, gy = H / 2 + Math.cos(T * .7) * H * .05;
      var g = x.createRadialGradient(gx, gy, 0, gx, gy, Math.max(W, H) * .62);
      g.addColorStop(0, mix(S.bg, S.ac, .2)); g.addColorStop(1, S.bg);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }

    function draw(T, ctx, px, transparent) {
      var keep = x, keepPx = PX;
      if (ctx) { x = ctx; PX = px; TR = !!transparent; }
      if (!L) lay();
      x.setTransform(PX, 0, 0, PX, 0, 0);
      x.imageSmoothingQuality = 'high';
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0;
      if (TR) { x.clearRect(0, 0, W, H); } else bgFill(T);
      EX = T <= INTRO + HOLD ? 0 : cl((T - INTRO - HOLD) / OUT);
      if (T < LOOP - GAP) { x.font = L.f; x.textBaseline = 'alphabetic'; DRAW[S.s](T); }
      x.globalAlpha = 1; EX = 0;
      if (ctx) { x = keep; PX = keepPx; TR = false; }
    }

    // ---------- přehrávání ----------
    var t0 = 0, run = false, vis = true, once = false, raf = 0, rec = null, recStart = 0;
    function frame(now) {
      raf = 0;
      if (!t0) t0 = now;
      var T = (now - t0) / 1000 * S.sp;
      if (rec) {
        if (prog) prog.style.transform = 'scaleX(' + cl(T / LOOP) + ')';
        if (T >= LOOP) { draw(0); if (rec.state !== 'inactive') rec.stop(); return; }
        draw(T); kick(); return;
      }
      if (once && T >= FIN) { draw(FIN); run = false; return; }
      draw(T % LOOP);
      kick();
    }
    function kick() { if (!raf && (run || rec) && (vis || rec)) raf = requestAnimationFrame(frame); }
    function start(force) {
      t0 = 0;
      if (RM && !force && !rec) { run = false; draw(FIN); return; }
      run = true; once = RM && !rec; kick();
    }
    function still() { if (!run && !rec) draw(FIN); }

    function press(g, v) { if (g) [].forEach.call(g.querySelectorAll('button[data-v]'), function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); }); }
    function setStyle(v) { if (STY.indexOf(v) < 0) return; S.s = v; press(grp, v); label(); }
    function setRatio(v, anim) {
      if (!AR[v] || rec) return;
      S.ar = v; press(gAr, v); resize(); label();
      if (anim && !RM && c.animate) c.animate([{ opacity: .2, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1,.3,1)' });
    }

    function readHash() {
      var h = location.hash.slice(1);
      if (!/(^|&)t=/.test(h)) return;
      var p = {};
      h.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) try { p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) {} });
      var hx = /^[0-9a-f]{6}$/i;
      if (p.t) { S.t = p.t.slice(0, 40); iT.value = S.t; }
      if (p.s) setStyle(p.s);
      if (p.r && AR[p.r] && gAr) S.ar = p.r;
      if (hx.test(p.bg || '')) S.bg = iBg.value = '#' + p.bg;
      if (hx.test(p.fg || '')) S.fg = iFg.value = '#' + p.fg;
      if (hx.test(p.ac || '')) S.ac = iAc.value = '#' + p.ac;
      var sp = parseFloat(p.sp);
      if (sp >= .5 && sp <= 2) S.sp = iSp.value = sp;
    }

    function save(blob, name) {
      var a = document.createElement('a'), u = URL.createObjectURL(blob);
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 8000);
    }
    var slug = function () { return (S.t.normalize ? S.t.normalize('NFD').replace(/[̀-ͯ]/g, '') : S.t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'animace'; };
    function busy(b, on) { if (!b) return; b.disabled = on; b.setAttribute('aria-busy', on ? 'true' : 'false'); }

    iT.addEventListener('input', function () { S.t = iT.value || ' '; L = null; partKey = ''; label(); start(); });
    grp.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) { setStyle(b.dataset.v); start(); } });
    if (gAr) gAr.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) { setRatio(b.dataset.v, true); start(); } });
    if (gPal) gPal.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-p]'); if (!b) return;
      var p = PAL[+b.dataset.p]; if (!p) return;
      S.bg = iBg.value = p[0]; S.fg = iFg.value = p[1]; S.ac = iAc.value = p[2]; still();
      [].forEach.call(gPal.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
    [[iBg, 'bg'], [iFg, 'fg'], [iAc, 'ac']].forEach(function (p) { p[0].addEventListener('input', function () { S[p[1]] = p[0].value; if (gPal) [].forEach.call(gPal.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', 'false'); }); still(); }); });
    iSp.addEventListener('input', function () { S.sp = +iSp.value || 1; start(); });
    if (iFps) iFps.addEventListener('change', function () { S.fps = +iFps.value === 30 ? 30 : 60; });
    $('#an-play').addEventListener('click', function () { start(true); });

    // obrázek v plném rozlišení (1920×1080 / 1080×1080 / 1080×1920), volitelně průhledný
    function png(cb) {
      var o = document.createElement('canvas'); o.width = Math.round(W * ES); o.height = Math.round(H * ES);
      draw(FIN, o.getContext('2d'), ES, !!(iAl && iAl.checked));
      if (!o.toBlob) return cb(null);
      o.toBlob(cb, 'image/png');
    }
    var bPng = $('#an-png');
    bPng.addEventListener('click', function () {
      busy(bPng, true);
      png(function (b) {
        busy(bPng, false);
        if (!b) return say('Váš prohlížeč neumí obrázek uložit.');
        save(b, slug() + '-' + S.ar.replace(':', 'x') + '.png');
        say('Obrázek je stažený (' + Math.round(W * ES) + ' × ' + Math.round(H * ES) + ' px' + (iAl && iAl.checked ? ', průhledné pozadí' : '') + ').');
      });
    });

    $('#an-link').addEventListener('click', function () {
      var q = 't=' + encodeURIComponent(S.t) + '&s=' + S.s + '&r=' + S.ar + '&bg=' + S.bg.slice(1) + '&fg=' + S.fg.slice(1) + '&ac=' + S.ac.slice(1) + '&sp=' + S.sp;
      var url = location.href.split('#')[0] + '#' + q;
      try { history.replaceState(null, '', '#' + q); } catch (e) {}
      var ok = function () { say('Odkaz je zkopírovaný. Kdo ho otevře, uvidí stejnou animaci.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { say('Odkaz: ' + url); });
      else say('Odkaz: ' + url);
    });

    // video: přesně jedna smyčka ve vysokém rozlišení, MP4 když to prohlížeč umí, jinak WebM
    bRec.addEventListener('click', function () {
      if (rec) return;
      if (!c.captureStream || !window.MediaRecorder) return say('Tento prohlížeč neumí nahrávat video z animace. Zkuste Chrome, Edge nebo Firefox, případně si stáhněte obrázek.');
      var types = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'], mt = '';
      for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { mt = types[i]; break; }
      resize(ES); draw(0);
      var chunks = [], r, fps = S.fps, bps = Math.round((fps === 60 ? 16e6 : 10e6) * (W * H) / (960 * 540));
      try { r = new MediaRecorder(c.captureStream(fps), mt ? { mimeType: mt, videoBitsPerSecond: bps } : { videoBitsPerSecond: bps }); }
      catch (e) { resize(); still(); return say('Nahrávání videa se nepodařilo spustit: ' + e.message); }
      rec = r; busy(bRec, true); root.classList.add('an-rec');
      r.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      r.onstop = function () {
        rec = null; busy(bRec, false); root.classList.remove('an-rec'); if (prog) prog.style.transform = '';
        var type = (r.mimeType || mt || 'video/webm').split(';')[0], ext = type.indexOf('mp4') >= 0 ? 'mp4' : 'webm';
        resize(); if (RM) { run = false; draw(FIN); } else start();
        if (!chunks.length) return say('Video se nepodařilo nahrát.');
        var blob = new Blob(chunks, { type: type });
        root._lastVideo = blob;
        save(blob, slug() + '-' + S.ar.replace(':', 'x') + '.' + ext);
        say('Video je stažené (' + ext.toUpperCase() + ', ' + Math.round(W * ES) + ' × ' + Math.round(H * ES) + ', ' + fps + ' snímků/s, ' + (LOOP / S.sp).toFixed(1).replace('.', ',') + ' s).');
      };
      r.onstart = function () { t0 = 0; recStart = performance.now(); if (raf) { cancelAnimationFrame(raf); raf = 0; } kick(); };
      say('Nahrávám jednu smyčku animace…');
      r.start(200);
    });

    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; kick(); }).observe(c);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); });

    readHash(); setStyle(S.s); setRatio(S.ar); start();
    if (document.fonts && document.fonts.load) document.fonts.load('800 100px "Bricolage Grotesque"').then(function () { L = null; partKey = ''; still(); }, function () {});
    root._anim = { draw: draw, png: png, S: S, styles: STY, setStyle: function (v) { setStyle(v); start(); }, setRatio: function (v) { setRatio(v); start(); } };
  }

  window.EFLAnim = { init: function (r) { cssOnce(); [].forEach.call((r || document).querySelectorAll('.t-anim'), setup); }, styles: STY };
  window.EFLAnim.init();
})();
