(function () {
  'use strict';
  var c = document.getElementById('an-c');
  if (!c || c.dataset.on) return;
  c.dataset.on = '1';
  var $ = function (i) { return document.getElementById(i); };
  var x = c.getContext('2d'), W = 960, H = 540, dpr = Math.min(2, window.devicePixelRatio || 1);
  var iT = $('an-text'), grp = $('an-styles'), iBg = $('an-bg'), iFg = $('an-fg'), iAc = $('an-ac'), iSp = $('an-speed'), msg = $('an-msg');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STY = ['pismena', 'vlna', 'stroj', 'neon', 'castice', 'logo'];
  var S = { t: iT.value || 'Vaše značka', s: 'pismena', bg: iBg.value, fg: iFg.value, ac: iAc.value, sp: +iSp.value || 1 };
  var INTRO = 2.4, HOLD = 1.8, OUT = .5, GAP = .6, LOOP = INTRO + HOLD + OUT + GAP, FIN = INTRO + .7;
  var FAM = "'Bricolage Grotesque', system-ui, sans-serif";
  var L = null, parts = null, partKey = '';
  c.width = W * dpr; c.height = H * dpr;

  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var eo = function (t) { return 1 - Math.pow(1 - t, 3); };
  var eb = function (t) { var u = t - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, k) { a = rgb(a); b = rgb(b); return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }
  function rnd(s) { return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function say(t) { if (msg) msg.textContent = t; }

  function lay() {
    var t = S.t.trim() || ' ', size = 150;
    x.font = '800 ' + size + 'px ' + FAM;
    var w = x.measureText(t).width;
    size = Math.max(28, Math.min(150, size * 820 / Math.max(w, 1)));
    var f = '800 ' + size + 'px ' + FAM;
    x.font = f;
    var ch = Array.from(t), tw = x.measureText(t).width, left = (W - tw) / 2, acc = '', ls = [];
    ch.forEach(function (k) { var px = x.measureText(acc).width; acc += k; ls.push({ k: k, x: left + px, w: x.measureText(k).width }); });
    L = { f: f, size: size, tw: tw, left: left, y: H / 2 + size * .34, ls: ls, t: t };
  }

  function makeParts() {
    var key = L.t + L.size;
    if (key === partKey) return;
    partKey = key;
    var o = document.createElement('canvas'); o.width = W; o.height = H;
    var ox = o.getContext('2d'); ox.font = L.f; ox.fillStyle = '#000'; ox.fillText(L.t, L.left, L.y);
    var d = ox.getImageData(0, 0, W, H).data, pts = [], step = 4, r = rnd(7);
    for (;;) {
      pts = [];
      for (var yy = 0; yy < H; yy += step) for (var xx = 0; xx < W; xx += step) if (d[(yy * W + xx) * 4 + 3] > 128) pts.push([xx, yy]);
      if (pts.length < 2200 || step > 9) break;
      step++;
    }
    parts = pts.map(function (p, i) {
      var a = r() * Math.PI * 2, rr = 300 + r() * 500;
      return { tx: p[0], ty: p[1], sx: W / 2 + Math.cos(a) * rr, sy: H / 2 + Math.sin(a) * rr, d: r() * .7, a: i % 3 === 0, z: step * .8 };
    });
  }

  function letter(o, cx, cy, sc, rot, col, al) {
    x.save(); x.globalAlpha *= al; x.translate(cx, cy); if (rot) x.rotate(rot); if (sc !== 1) x.scale(sc, sc);
    x.fillStyle = col; x.fillText(o.k, -o.w / 2, 0); x.restore();
  }

  var DRAW = {
    pismena: function (T) {
      var n = L.ls.length, st = Math.min(.12, 1.3 / n);
      L.ls.forEach(function (o, i) {
        var p = cl((T - i * st) / .6);
        if (p <= 0) return;
        letter(o, o.x + o.w / 2, L.y + (1 - eo(p)) * 70, .55 + .45 * eb(p), (1 - eo(p)) * .3, S.fg, cl(p * 2));
      });
      var b = eo(cl((T - 1.3) / .7));
      if (b > 0) { x.fillStyle = S.ac; x.beginPath(); x.roundRect ? x.roundRect(L.left, L.y + L.size * .2, L.tw * b, Math.max(6, L.size * .07), 6) : x.rect(L.left, L.y + L.size * .2, L.tw * b, 8); x.fill(); }
    },
    vlna: function (T) {
      var n = L.ls.length, st = Math.min(.1, 1.2 / n);
      L.ls.forEach(function (o, i) {
        var p = cl((T - i * st) / .5);
        if (p <= 0) return;
        var w = Math.sin(T * 3.2 - i * .55);
        letter(o, o.x + o.w / 2, L.y + w * L.size * .12 + (1 - eo(p)) * 40, 1, 0, mix(S.fg, S.ac, (w + 1) / 2), p);
      });
    },
    stroj: function (T) {
      var n = L.ls.length, k = Math.min(n, Math.floor(cl(T / (INTRO * .8)) * (n + .99))), end = k ? L.ls[k - 1].x + L.ls[k - 1].w : L.left;
      x.fillStyle = S.fg;
      for (var i = 0; i < k; i++) x.fillText(L.ls[i].k, L.ls[i].x, L.y);
      if (k < n || Math.floor(T * 2.4) % 2 === 0) { x.fillStyle = S.ac; x.fillRect(end + 6, L.y - L.size * .78, Math.max(4, L.size * .06), L.size * .92); }
    },
    neon: function (T) {
      var off = [[0, .3], [.5, .62], [.8, .95], [1.12, 1.18]], on = 1;
      off.forEach(function (r) { if (T >= r[0] && T < r[1]) on = 0; });
      var k = on ? cl((T - .3) / 1.2) * .8 + .2 : .06;
      x.save(); x.lineJoin = 'round'; x.lineWidth = Math.max(2, L.size * .025);
      x.shadowColor = S.ac; x.shadowBlur = 40 * k; x.strokeStyle = S.ac; x.globalAlpha *= .35 + .65 * k;
      x.strokeText(L.t, L.left, L.y); x.shadowBlur = 14 * k; x.strokeText(L.t, L.left, L.y);
      x.shadowBlur = 24 * k; x.fillStyle = mix(S.bg, S.fg, k); x.globalAlpha = x.globalAlpha * k; x.fillText(L.t, L.left, L.y);
      x.restore();
    },
    castice: function (T) {
      makeParts();
      var f = cl((T - 1.9) / .5);
      [[false, S.fg], [true, S.ac]].forEach(function (g) {
        x.fillStyle = g[1];
        parts.forEach(function (p) {
          if (p.a !== g[0]) return;
          var q = eo(cl((T - p.d) / 1.5));
          if (q <= 0) return;
          x.globalAlpha = q * (1 - f * .9);
          x.fillRect(p.sx + (p.tx - p.sx) * q, p.sy + (p.ty - p.sy) * q, p.z, p.z);
        });
      });
      x.globalAlpha = 1;
      if (f > 0) { x.globalAlpha = f; x.fillStyle = S.fg; x.fillText(L.t, L.left, L.y); x.globalAlpha = 1; }
    },
    logo: function (T) {
      var R = Math.hypot(W, H) / 2 + 10, a = eo(cl(T / .8)) * R, b = eo(cl((T - .7) / .9)) * R;
      if (a > 0) { x.fillStyle = S.ac; x.beginPath(); x.arc(W / 2, H / 2, a, 0, 7); x.fill(); }
      if (b > 0) {
        x.save(); x.beginPath(); x.arc(W / 2, H / 2, b, 0, 7); x.clip();
        x.fillStyle = S.bg; x.fillRect(0, 0, W, H); glow();
        var s = .85 + .15 * eo(cl((T - .9) / 1));
        x.translate(W / 2, L.y - L.size * .34); x.scale(s, s); x.fillStyle = S.fg; x.fillText(L.t, L.left - W / 2, L.size * .34);
        x.restore();
        x.strokeStyle = S.ac; x.lineWidth = 4; x.globalAlpha = 1 - cl((T - .7) / .9); x.beginPath(); x.arc(W / 2, H / 2, b, 0, 7); x.stroke(); x.globalAlpha = 1;
      }
      var d = cl((T - 1.6) / .5);
      if (d > 0) { var r = Math.max(6, L.size * .09) * eb(d); x.fillStyle = S.ac; x.beginPath(); x.arc(L.left + L.tw + r * 1.6, L.y - r, r, 0, 7); x.fill(); }
    }
  };

  function glow() {
    var g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .55);
    g.addColorStop(0, mix(S.bg, S.ac, .22)); g.addColorStop(1, S.bg);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }

  function draw(T) {
    if (!L) lay();
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.globalAlpha = 1; x.fillStyle = S.bg; x.fillRect(0, 0, W, H); glow();
    var a = T < INTRO + HOLD ? 1 : T < LOOP - GAP ? 1 - (T - INTRO - HOLD) / OUT : 0;
    if (a <= 0) return;
    x.font = L.f; x.textBaseline = 'alphabetic'; x.globalAlpha = a;
    DRAW[S.s](T);
    x.globalAlpha = 1;
  }

  var t0 = 0, run = false, vis = true, once = false, raf = 0, rec = null;
  function frame(now) {
    raf = 0;
    if (!t0) t0 = now;
    var T = (now - t0) / 1000 * S.sp;
    if (once && T >= FIN) { draw(FIN); run = false; return; }
    draw(T % LOOP);
    kick();
  }
  function kick() { if (!raf && run && (vis || rec)) raf = requestAnimationFrame(frame); }
  function start(force) {
    t0 = 0;
    if (RM && !force && !rec) { run = false; draw(FIN); return; }
    run = true; once = RM && !rec; kick();
  }
  function still() { if (!run) draw(FIN); }

  function setStyle(v) {
    if (STY.indexOf(v) < 0) return;
    S.s = v;
    [].forEach.call(grp.querySelectorAll('button[data-v]'), function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); });
  }

  function readHash() {
    var h = location.hash.slice(1);
    if (!/(^|&)t=/.test(h)) return;
    var p = {};
    h.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) try { p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) {} });
    var hx = /^[0-9a-f]{6}$/i;
    if (p.t) { S.t = p.t.slice(0, 40); iT.value = S.t; }
    if (p.s) setStyle(p.s);
    if (hx.test(p.bg || '')) S.bg = iBg.value = '#' + p.bg;
    if (hx.test(p.fg || '')) S.fg = iFg.value = '#' + p.fg;
    if (hx.test(p.ac || '')) S.ac = iAc.value = '#' + p.ac;
    var sp = parseFloat(p.sp);
    if (sp >= .5 && sp <= 2) S.sp = iSp.value = sp;
  }

  function save(blob, name) {
    var a = document.createElement('a'), u = URL.createObjectURL(blob);
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }
  var slug = function () { return (S.t.normalize ? S.t.normalize('NFD').replace(/[̀-ͯ]/g, '') : S.t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'animace'; };

  iT.addEventListener('input', function () { S.t = iT.value || ' '; lay(); start(); });
  grp.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) { setStyle(b.dataset.v); start(); } });
  [[iBg, 'bg'], [iFg, 'fg'], [iAc, 'ac']].forEach(function (p) { p[0].addEventListener('input', function () { S[p[1]] = p[0].value; still(); }); });
  iSp.addEventListener('input', function () { S.sp = +iSp.value || 1; start(); });
  $('an-play').addEventListener('click', function () { start(true); });

  $('an-png').addEventListener('click', function () {
    if (!c.toBlob) return say('Váš prohlížeč neumí obrázek uložit.');
    c.toBlob(function (b) { if (b) { save(b, slug() + '.png'); say('Obrázek je stažený.'); } }, 'image/png');
  });

  $('an-link').addEventListener('click', function () {
    var q = 't=' + encodeURIComponent(S.t) + '&s=' + S.s + '&bg=' + S.bg.slice(1) + '&fg=' + S.fg.slice(1) + '&ac=' + S.ac.slice(1) + '&sp=' + S.sp;
    var url = location.href.split('#')[0] + '#' + q;
    try { history.replaceState(null, '', '#' + q); } catch (e) {}
    var ok = function () { say('Odkaz je zkopírovaný. Kdo ho otevře, uvidí stejnou animaci.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { say('Odkaz: ' + url); });
    else say('Odkaz: ' + url);
  });

  var bRec = $('an-rec');
  bRec.addEventListener('click', function () {
    if (rec) return;
    if (!c.captureStream || !window.MediaRecorder) return say('Tento prohlížeč neumí nahrávat video z animace. Zkuste Chrome, Edge nebo Firefox, případně si stáhněte obrázek.');
    var types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'], mt = '';
    for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { mt = types[i]; break; }
    var chunks = [], r;
    try { r = new MediaRecorder(c.captureStream(30), mt ? { mimeType: mt, videoBitsPerSecond: 6e6 } : undefined); }
    catch (e) { return say('Nahrávání videa se nepodařilo spustit: ' + e.message); }
    rec = r; bRec.disabled = true;
    r.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    r.onstop = function () {
      rec = null; bRec.disabled = false;
      var type = r.mimeType || mt || 'video/webm', ext = type.indexOf('mp4') >= 0 ? 'mp4' : 'webm';
      if (!chunks.length) return say('Video se nepodařilo nahrát.');
      save(new Blob(chunks, { type: type }), slug() + '.' + ext);
      say('Video je stažené (' + ext.toUpperCase() + ', ' + Math.round(LOOP / S.sp) + ' s).');
      if (RM) { run = false; draw(FIN); }
    };
    say('Nahrávám jednu smyčku animace…');
    start(true); r.start(250);
    setTimeout(function () { if (r.state !== 'inactive') r.stop(); }, LOOP / S.sp * 1000 + 150);
  });

  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; kick(); }).observe(c);

  readHash(); setStyle(S.s); lay(); start();
  if (document.fonts && document.fonts.load) document.fonts.load('800 100px "Bricolage Grotesque"').then(function () { lay(); partKey = ''; still(); }, function () {});
})();
