(function () {
  'use strict';
  var gc = document.getElementById('p3-gl');
  if (!gc || gc.dataset.on) return;
  gc.dataset.on = '1';
  var $ = function (i) { return document.getElementById(i); };
  var c2 = $('p3-2d'), msg = $('p3-msg'), iH = $('p3-h'), iC = $('p3-col'), bSpin = $('p3-spin'), grp = $('p3-presets');
  var GW = 16, GH = 12, TH = .2, DPR = Math.min(2, window.devicePixelRatio || 1);
  var P = {
    '1kk': [[0, 0, 6, 0], [6, 0, 6, 5], [6, 5, 1.5, 5], [.5, 5, 0, 5], [0, 5, 0, 0], [2, 0, 2, 2], [0, 2, 1.2, 2]],
    '3kk': [[0, 0, 10, 0], [10, 0, 10, 8], [10, 8, 2, 8], [1, 8, 0, 8], [0, 8, 0, 0], [0, 4, 1, 4], [2, 4, 5, 4], [6, 4, 7, 4], [4, 0, 4, 4], [7, 0, 7, 4], [7, 3, 8, 3], [9, 3, 10, 3]],
    dum: [[0, 0, 12, 0], [12, 0, 12, 9], [12, 9, 6, 9], [5, 9, 0, 9], [0, 9, 0, 0], [0, 5, 1.5, 5], [2.5, 5, 5.5, 5], [6.5, 5, 9, 5], [10, 5, 12, 5], [4, 0, 4, 5], [8, 0, 8, 5], [8, 2.5, 9.5, 2.5], [10.5, 2.5, 12, 2.5], [8, 7, 8, 9]],
    obchod: [[0, 0, 14, 0], [14, 0, 14, 9], [14, 9, 8, 9], [5, 9, 0, 9], [0, 9, 0, 0], [10, 0, 10, 3.5], [10, 4.5, 10, 6], [10, 6, 14, 6], [2, 3, 6, 3], [2, 6, 6, 6]]
  };
  var walls = [], img = null, imgUrl = '', H = +iH.value || 2.6, COL = iC.value, spin = false;
  var cam = { yaw: .7, pitch: .8, dist: 18, tx: 8, tz: 6 };
  function say(t) { if (msg) msg.textContent = t; }
  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

  function load(id) {
    var w = P[id]; if (!w) return;
    var mx = 0, my = 0;
    w.forEach(function (s) { mx = Math.max(mx, s[0], s[2]); my = Math.max(my, s[1], s[3]); });
    var ox = Math.round(GW - mx) / 2, oy = Math.round(GH - my) / 2;
    walls = w.map(function (s) { return [s[0] + ox, s[1] + oy, s[2] + ox, s[3] + oy]; });
    [].forEach.call(grp.querySelectorAll('button[data-v]'), function (b) { b.setAttribute('aria-pressed', b.dataset.v === id ? 'true' : 'false'); });
    var bb = box(); cam.dist = Math.max(bb[2] - bb[0], bb[3] - bb[1]) * 1.7 + 7;
    changed();
  }
  function box() {
    if (!walls.length) return [3, 2, 13, 10];
    var b = [1e9, 1e9, -1e9, -1e9];
    walls.forEach(function (s) { b[0] = Math.min(b[0], s[0], s[2]); b[1] = Math.min(b[1], s[1], s[3]); b[2] = Math.max(b[2], s[0], s[2]); b[3] = Math.max(b[3], s[1], s[3]); });
    return b;
  }
  function changed() { var b = box(); cam.tx = (b[0] + b[2]) / 2; cam.tz = (b[1] + b[3]) / 2; draw2d(); build(); req(); }

  /* ---------- 2D půdorys ---------- */
  var x2 = c2.getContext('2d'), drag = null;
  function sc() { return c2.width / GW; }
  function draw2d() {
    var s = sc(), w = c2.width, h = c2.height, cs = getComputedStyle(c2), ink = cs.color || '#222';
    var ac = (cs.getPropertyValue('--c') || '').trim() || '#2563eb';
    x2.clearRect(0, 0, w, h);
    if (img) { var k = Math.min(w / img.width, h / img.height); x2.globalAlpha = .45; x2.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k); x2.globalAlpha = 1; }
    for (var g = 0; g <= GW * 2; g++) line(g / 2, 0, g / 2, GH, g % 2 ? 'rgba(128,128,128,.16)' : 'rgba(128,128,128,.34)', DPR);
    for (g = 0; g <= GH * 2; g++) line(0, g / 2, GW, g / 2, g % 2 ? 'rgba(128,128,128,.16)' : 'rgba(128,128,128,.34)', DPR);
    x2.lineCap = 'square';
    walls.forEach(function (q) { line(q[0], q[1], q[2], q[3], ink, TH * s); });
    if (drag && drag.b) { line(drag.a[0], drag.a[1], drag.b[0], drag.b[1], ac, TH * s); var L = Math.hypot(drag.b[0] - drag.a[0], drag.b[1] - drag.a[1]); x2.fillStyle = ac; x2.font = 12 * DPR + 'px system-ui'; x2.fillText(L.toFixed(1).replace('.', ',') + ' m', drag.b[0] * s + 8 * DPR, drag.b[1] * s - 8 * DPR); }
    x2.lineCap = 'butt';
  }
  function line(a, b, c, d, col, lw) { var s = sc(); x2.strokeStyle = col; x2.lineWidth = lw; x2.beginPath(); x2.moveTo(a * s, b * s); x2.lineTo(c * s, d * s); x2.stroke(); }
  function pt(e) {
    var r = c2.getBoundingClientRect(), k = GW / r.width, sn = function (v, m) { return Math.max(0, Math.min(m, Math.round(v * 2) / 2)); };
    return [sn((e.clientX - r.left) * k, GW), sn((e.clientY - r.top) * k, GH)];
  }
  c2.addEventListener('pointerdown', function (e) { if (e.button > 0) return; c2.setPointerCapture(e.pointerId); drag = { a: pt(e), b: null }; e.preventDefault(); });
  c2.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var p = pt(e), dx = p[0] - drag.a[0], dy = p[1] - drag.a[1];
    if (Math.abs(dx) < Math.abs(dy) * .2) p[0] = drag.a[0]; else if (Math.abs(dy) < Math.abs(dx) * .2) p[1] = drag.a[1];
    drag.b = p; draw2d();
  });
  function up() {
    if (!drag) return;
    var d = drag; drag = null;
    if (d.b && Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) >= .5) { walls.push([d.a[0], d.a[1], d.b[0], d.b[1]]); say('Zdí v půdorysu: ' + walls.length); changed(); } else draw2d();
  }
  c2.addEventListener('pointerup', up);
  c2.addEventListener('pointercancel', function () { drag = null; draw2d(); });

  /* ---------- matice ---------- */
  function persp(f, a, n, r) { var t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function nrm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function look(e, c) { var z = nrm(sub(e, c)), x = nrm(crs([0, 1, 0], z)), y = crs(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
  function mul(a, b) { var o = []; for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function eye() { var cp = Math.cos(cam.pitch); return [cam.tx + cam.dist * cp * Math.sin(cam.yaw), cam.dist * Math.sin(cam.pitch), cam.tz + cam.dist * cp * Math.cos(cam.yaw)]; }

  /* ---------- geometrie ---------- */
  var V = [];
  function quad(a, b, c, d, n) { [a, b, c, a, c, d].forEach(function (p) { V.push(p[0], p[1], p[2], n[0], n[1], n[2]); }); }
  function wallGeo(s) {
    var dx = s[2] - s[0], dz = s[3] - s[1], l = Math.hypot(dx, dz); if (l < .01) return;
    var ux = dx / l, uz = dz / l, nx = -uz * TH / 2, nz = ux * TH / 2, e = TH / 2;
    var p1 = [s[0] - ux * e, s[1] - uz * e], p2 = [s[2] + ux * e, s[3] + uz * e];
    var A = [p1[0] + nx, p1[1] + nz], B = [p2[0] + nx, p2[1] + nz], C = [p2[0] - nx, p2[1] - nz], D = [p1[0] - nx, p1[1] - nz];
    var v = function (p, y) { return [p[0], y, p[1]]; }, n = [-uz, 0, ux], u = [ux, 0, uz];
    quad(v(A, 0), v(B, 0), v(B, 1), v(A, 1), n);
    quad(v(C, 0), v(D, 0), v(D, 1), v(C, 1), [-n[0], 0, -n[2]]);
    quad(v(B, 0), v(C, 0), v(C, 1), v(B, 1), u);
    quad(v(D, 0), v(A, 0), v(A, 1), v(D, 1), [-u[0], 0, -u[2]]);
    quad(v(A, 1), v(B, 1), v(C, 1), v(D, 1), [0, 1, 0]);
  }

  /* ---------- WebGL ---------- */
  var gl = null, prog, buf, loc = {}, nWall = 0, iso = null;
  try { gl = gc.getContext('webgl', { antialias: true, premultipliedAlpha: true }) || gc.getContext('experimental-webgl'); } catch (e) { gl = null; }
  var VS = 'attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform float uH;varying vec3 vN;varying float vY;varying vec2 vW;' +
    'void main(){vec3 p=vec3(aP.x,aP.y*uH,aP.z);vN=aN;vY=p.y;vW=p.xz;gl_Position=uM*vec4(p,1.);}';
  var FS = 'precision mediump float;varying vec3 vN;varying float vY;varying vec2 vW;uniform vec3 uC;uniform vec3 uL;uniform float uMode;uniform vec2 uO;uniform vec2 uR;' +
    'void main(){if(uMode>.5&&uMode<1.5){float d=length((vW-uO)/uR);float a=(1.-smoothstep(.45,1.,d))*.32;gl_FragColor=vec4(0.,0.,0.,a);return;}' +
    'vec3 n=normalize(vN);float df=max(dot(n,normalize(uL)),0.);vec3 c=uC;' +
    'if(uMode<.5){if(n.y>.5)c*=.6;c*=mix(.6,1.,smoothstep(0.,.9,vY));}' +
    'gl_FragColor=vec4(c*(.52+.55*df),1.);}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  if (gl) {
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
      ['aP', 'aN'].forEach(function (n) { loc[n] = gl.getAttribLocation(prog, n); });
      ['uM', 'uH', 'uC', 'uL', 'uMode', 'uO', 'uR'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
      buf = gl.createBuffer();
    } catch (e) { gl = null; }
  }
  if (!gl) {
    iso = gc.getContext('2d');
    say('Váš prohlížeč nemá zapnutou 3D grafiku (WebGL), proto ukazujeme zjednodušený izometrický náhled.');
  }
  gc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); say('3D grafika se uspala. Obnovte stránku.'); });

  function build() {
    if (!gl) return;
    var b = box(), m = .4, cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2, rx = (b[2] - b[0]) * .9 + 3, rz = (b[3] - b[1]) * .9 + 3;
    V = [];
    quad([cx - rx, -.02, cz - rz], [cx + rx, -.02, cz - rz], [cx + rx, -.02, cz + rz], [cx - rx, -.02, cz + rz], [0, 1, 0]);
    quad([b[0] - m, 0, b[1] - m], [b[2] + m, 0, b[1] - m], [b[2] + m, 0, b[3] + m], [b[0] - m, 0, b[3] + m], [0, 1, 0]);
    walls.forEach(wallGeo);
    nWall = V.length / 6 - 12;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    build.o = [cx, cz]; build.r = [rx * .75, rz * .75];
  }

  function size() {
    var w = Math.round(gc.clientWidth * DPR), h = Math.round(gc.clientHeight * DPR);
    if (w && h && (gc.width !== w || gc.height !== h)) { gc.width = w; gc.height = h; }
    var w2 = Math.round(c2.clientWidth * DPR), h2 = Math.round(c2.clientHeight * DPR);
    if (w2 && h2 && (c2.width !== w2 || c2.height !== h2)) { c2.width = w2; c2.height = h2; draw2d(); }
  }

  function render() {
    size();
    if (!gl) return renderIso();
    gl.viewport(0, 0, gc.width, gc.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc.aP); gl.vertexAttribPointer(loc.aP, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(loc.aN); gl.vertexAttribPointer(loc.aN, 3, gl.FLOAT, false, 24, 12);
    var M = mul(persp(.7, gc.width / gc.height, .1, 300), look(eye(), [cam.tx, H * .3, cam.tz]));
    gl.uniformMatrix4fv(loc.uM, false, new Float32Array(M));
    gl.uniform1f(loc.uH, H); gl.uniform3f(loc.uL, .45, .9, .3);
    gl.uniform2f(loc.uO, build.o[0], build.o[1]); gl.uniform2f(loc.uR, build.r[0], build.r[1]);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    gl.uniform1f(loc.uMode, 1); gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    gl.uniform1f(loc.uMode, 2); gl.uniform3f(loc.uC, .86, .83, .77); gl.drawArrays(gl.TRIANGLES, 6, 6);
    if (nWall > 0) { var c = hex(COL); gl.uniform1f(loc.uMode, 0); gl.uniform3f(loc.uC, c[0], c[1], c[2]); gl.drawArrays(gl.TRIANGLES, 12, nWall); }
  }

  function renderIso() {
    var x = iso, w = gc.width, h = gc.height, b = box(), cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2;
    var k = Math.min(w / ((b[2] - b[0] + b[3] - b[1]) * .9 + 4), h / ((b[2] - b[0] + b[3] - b[1]) * .5 + H + 4));
    var P = function (px, pz, y) { var a = px - cx, c = pz - cz; return [w / 2 + (a - c) * .866 * k, h * .58 + (a + c) * .5 * k - y * k]; };
    x.clearRect(0, 0, w, h);
    x.fillStyle = '#dcd4c4'; poly([P(b[0], b[1], 0), P(b[2], b[1], 0), P(b[2], b[3], 0), P(b[0], b[3], 0)]);
    var cc = hex(COL);
    walls.slice().sort(function (p, q) { return (p[0] + p[2] + p[1] + p[3]) - (q[0] + q[2] + q[1] + q[3]); }).forEach(function (s) {
      var dx = s[2] - s[0], dz = s[3] - s[1], l = Math.hypot(dx, dz) || 1, f = .6 + .35 * Math.abs(dx / l);
      x.fillStyle = 'rgb(' + cc.map(function (v) { return Math.round(v * 255 * f); }).join(',') + ')';
      poly([P(s[0], s[1], 0), P(s[2], s[3], 0), P(s[2], s[3], H), P(s[0], s[1], H)]);
      x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2; x.beginPath(); var a = P(s[0], s[1], H), e = P(s[2], s[3], H); x.moveTo(a[0], a[1]); x.lineTo(e[0], e[1]); x.stroke();
    });
    function poly(p) { x.beginPath(); p.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.closePath(); x.fill(); }
  }

  var raf = 0, last = 0;
  function req() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick(t) {
    raf = 0;
    if (spin && gl) { cam.yaw += Math.min(50, t - (last || t)) * .0004; last = t; req(); } else last = 0;
    render();
  }

  /* ---------- orbit ---------- */
  var pts = {}, pinch = 0;
  gc.addEventListener('pointerdown', function (e) { gc.setPointerCapture(e.pointerId); pts[e.pointerId] = [e.clientX, e.clientY]; pinch = 0; });
  gc.addEventListener('pointermove', function (e) {
    var p = pts[e.pointerId]; if (!p) return;
    var ids = Object.keys(pts);
    if (ids.length === 1) {
      cam.yaw -= (e.clientX - p[0]) * .008;
      cam.pitch = Math.max(.15, Math.min(1.5, cam.pitch + (e.clientY - p[1]) * .006));
    }
    pts[e.pointerId] = [e.clientX, e.clientY];
    if (ids.length === 2) {
      var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) zoom(pinch / d);
      pinch = d;
    }
    req();
  });
  function end(e) { delete pts[e.pointerId]; pinch = 0; }
  gc.addEventListener('pointerup', end); gc.addEventListener('pointercancel', end);
  gc.addEventListener('wheel', function (e) { e.preventDefault(); zoom(Math.exp(e.deltaY * .0012)); req(); }, { passive: false });
  function zoom(f) { cam.dist = Math.max(3, Math.min(60, cam.dist * f)); }

  /* ---------- ovládání ---------- */
  grp.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b) { load(b.dataset.v); say(''); } });
  iH.addEventListener('input', function () { H = +iH.value || 2.6; req(); });
  iC.addEventListener('input', function () { COL = iC.value; req(); });
  $('p3-undo').addEventListener('click', function () { if (walls.length) { walls.pop(); changed(); say('Zdí v půdorysu: ' + walls.length); } });
  $('p3-clear').addEventListener('click', function () { walls = []; changed(); say('Půdorys je prázdný. Tažením v mřížce nakreslete první zeď.'); });
  bSpin.setAttribute('aria-pressed', 'false');
  bSpin.addEventListener('click', function () { spin = !spin; bSpin.setAttribute('aria-pressed', spin ? 'true' : 'false'); req(); });
  $('p3-file').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    if (imgUrl) URL.revokeObjectURL(imgUrl);
    imgUrl = URL.createObjectURL(f);
    var im = new Image();
    im.onload = function () { img = im; draw2d(); say('Podklad je načtený jen ve vašem prohlížeči. Obkreslete ho tažením.'); };
    im.onerror = function () { say('Tento soubor se nepodařilo otevřít jako obrázek.'); };
    im.src = imgUrl;
  });
  if ('ResizeObserver' in window) new ResizeObserver(function () { req(); }).observe(gc.parentNode);
  if ('ResizeObserver' in window) new ResizeObserver(function () { size(); }).observe(c2);
  window.addEventListener('resize', req);

  size(); load('1kk');
})();
