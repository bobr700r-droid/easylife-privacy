/* Programové scrollování (12/2026): číselné scrollTo/scroll skočí hned (i přes CSS smooth) a s Lenisem se srovná i jeho cíl,
   jinak Lenis stránku dotáhne zpět doprostřed. Vnitřní volání Lenisu ({behavior:'instant'}) jdou rovnou do prohlížeče. */
(function () {
  var nat = window.scrollTo.bind(window);
  function go(a, b) {
    var o = a && typeof a === 'object' ? a : { left: a, top: b };
    var x = o.left != null ? +o.left : scrollX, y = o.top != null ? +o.top : scrollY;
    if (o.behavior === 'instant') return nat({ left: x, top: y, behavior: 'instant' });
    var L = window.M && window.M.lenis;
    if (L && o.behavior === 'smooth') return L.scrollTo(y);
    nat({ left: x, top: y, behavior: o.behavior === 'smooth' ? 'smooth' : 'instant' });
    if (L) L.scrollTo(y, { immediate: true, force: true });
  }
  window.scrollTo = window.scroll = go;
})();
/* Propadlo – sestup: scroll řídí kameru, hloubkoměr, scéna WebGL, ukázková rezervace. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, win = window;
  var mqReduce = win.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = mqReduce.matches;
  if (reduce) root.classList.add('no-motion');

  /* ---------- hloubka podle scrollu ---------- */
  var MAX = 120;
  var sections = [].slice.call(doc.querySelectorAll('.st[data-depth]'));
  var links = [].slice.call(doc.querySelectorAll('.gauge a[data-to]'));
  var elDepth = doc.getElementById('g-depth');
  var elTemp = doc.getElementById('g-temp');
  var elNow = doc.getElementById('g-now');
  var scale = doc.querySelector('.gauge__scale');
  var anchors = []; // {y, d, id}
  var depth = 0, lastShown = -1, lastActive = null, scaleRect = { w: 0, h: 0, vertical: true };

  function measure() {
    var maxY = Math.max(1, doc.documentElement.scrollHeight - win.innerHeight);
    anchors = sections.map(function (s, i) {
      var y;
      if (i === 0) y = 0;
      else if (i === sections.length - 1) y = maxY;
      else y = Math.min(maxY, Math.max(0, s.offsetTop - win.innerHeight * 0.12));
      return { y: y, d: +s.getAttribute('data-depth'), id: s.id };
    });
    var r = scale.getBoundingClientRect();
    scaleRect = { w: r.width, h: r.height, vertical: r.height > r.width };
    update(true);
  }

  function depthAt(y) {
    if (!anchors.length) return 0;
    if (y <= anchors[0].y) return anchors[0].d;
    for (var i = 1; i < anchors.length; i++) {
      var a = anchors[i - 1], b = anchors[i];
      if (y <= b.y) return a.d + (b.d - a.d) * ((y - a.y) / Math.max(1, b.y - a.y));
    }
    return anchors[anchors.length - 1].d;
  }

  // 8 °C po celý rok; nahoře listopadové 4 °C, ve vstupní šachtě se teplota srovná
  function tempAt(d) {
    var t = Math.min(1, d / 24);
    t = t * t * (3 - 2 * t);
    return 4 + 4 * t;
  }

  function update(force) {
    depth = depthAt(win.scrollY || win.pageYOffset || 0);
    var shown = Math.round(depth);
    if (shown !== lastShown || force) {
      lastShown = shown;
      elDepth.textContent = shown === 0 ? '0' : '−' + shown;
      elTemp.textContent = tempAt(depth).toFixed(1).replace('.', ',') + ' °C';
    }
    var p = depth / MAX;
    elNow.style.transform = scaleRect.vertical
      ? 'translateY(' + (p * scaleRect.h - 1).toFixed(1) + 'px)'
      : 'translate(' + (p * scaleRect.w - 1).toFixed(1) + 'px,-50%)';
    // aktivní místo = nejbližší nad aktuální hloubkou
    var active = anchors[0] && anchors[0].id;
    for (var i = 0; i < anchors.length; i++) if (depth >= anchors[i].d - 4) active = anchors[i].id;
    if (active !== lastActive) {
      lastActive = active;
      links.forEach(function (a) {
        if (a.getAttribute('data-to') === active) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
  }

  function goTo(id) {
    for (var i = 0; i < anchors.length; i++) {
      if (anchors[i].id === id) {
        win.scrollTo({ top: anchors[i].y, behavior: reduce ? 'auto' : 'smooth' });
        var sec = doc.getElementById(id);
        var h = sec && sec.querySelector('h1,h2');
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        if (history.replaceState) history.replaceState(null, '', '#' + id);
        return;
      }
    }
  }

  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('data-to') || a.getAttribute('href').slice(1);
    if (!doc.getElementById(id) || !doc.getElementById(id).hasAttribute('data-depth')) return;
    e.preventDefault();
    goTo(id);
  });

  var ticking = false;
  win.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); poke(); });
  }, { passive: true });
  win.addEventListener('resize', function () { measure(); resize(); });
  measure();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measure);
  win.addEventListener('load', measure);
  if ('ResizeObserver' in win) new ResizeObserver(function () { measure(); }).observe(doc.querySelector('main'));

  /* ---------- odhalování textu ---------- */
  var rv = doc.querySelectorAll('.rv');
  if ('IntersectionObserver' in win && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    [].forEach.call(rv, function (el) { io.observe(el); });
  } else {
    [].forEach.call(rv, function (el) { el.classList.add('in'); });
  }

  /* ---------- scéna WebGL (načte se až po prvním vykreslení) ---------- */
  var canvas = doc.getElementById('scene');
  var gl = null, prog = null, U = {}, raf = 0, running = false;
  var camD = 0, lamp = [0.12, -0.14], lampT = [0.12, -0.14], hasPointer = false;
  var lastFrame = 0, lastPoke = 0, t0 = 0;

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 R;uniform float T;uniform float C;uniform vec2 L;uniform float E;',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}',
    'float fbm(vec2 p){return .55*n(p)+.3*n(p*2.1+7.)+.15*n(p*4.3+3.);}',
    /* skalní pole: > 0 = skála */
    'float rock(vec2 p,float s){',
    ' float surf=.3+.1*n(vec2(p.x*2.,s));',
    ' float edge=(.5+.16*sin(p.y*.9+s*3.)+.36*fbm(vec2(p.y*1.4,s*5.)))*E+.04*n(p*9.);',
    ' float fu=max(0.,.75-(surf-p.y));',
    ' edge+=fu*.42*E;',
    ' float d=abs(p.x)-edge;',
    ' if(p.y>surf) return -1.;',
    ' float P=1.7;float b=floor(p.y/P);float ly=fract(p.y/P);',
    ' float on=step(p.y,surf-.85);',
    ' float sd=h(vec2(b,s))>.5?1.:-1.;',
    ' float lw=(.15+.45*h(vec2(b,s+1.)))*E;',
    ' float lt=.84+.05*n(vec2(p.x*6.,b));',
    ' float ltp=.97+.03*n(vec2(p.x*4.,b+2.));',
    ' float ledge=min(min(ly-lt,ltp-ly)*P,p.x*sd-(edge-lw));',
    ' if(on>.5) d=max(d,ledge);',
    /* krápníky pod římsou */
    ' float cw=.11;float cx=floor(p.x/cw);float lx=fract(p.x/cw)-.5;',
    ' float r=h(vec2(cx,b+s*9.));',
    ' float len=.06+.42*r*r;',
    ' float t=(lt-ly)/len;',
    ' float cov=step(edge-lw,(cx+.5)*cw*sd)+step(edge-.12,abs((cx+.5)*cw));',
    ' if(on>.5&&r>.28&&cov>.5&&t>0.&&t<1.){',
    '  float st=((1.-t)*(1.-t*.3)*(.22+.2*r)-abs(lx))*cw;',
    '  d=max(d,st);',
    ' }',
    ' return d;',
    '}',
    'void main(){',
    ' vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;',
    ' vec3 warm=vec3(1.,.62,.3);',
    ' float fl=.9+.1*n(vec2(T*3.1,1.));',
    ' vec2 dl=uv-L;',
    ' float lg=exp(-dot(dl,dl)*2.6)*fl;',
    ' float wyN=uv.y*.85-C;',
    ' float sky=smoothstep(.04,.4,wyN+.04*n(vec2(uv.x*3.,1.)));',
    ' vec3 col=mix(vec3(.05,.07,.085),vec3(.36,.41,.44),sky);',
    ' col+=vec3(.07,.085,.095)*exp(-uv.x*uv.x*5.)*smoothstep(-.9,.4,wyN)*exp(-C*1.5)*(1.-sky);',
    ' col+=warm*lg*.17*(1.-sky);',
    ' for(int i=0;i<3;i++){',
    '  float fi=float(i);',
    '  float sc=1.7-fi*.425;',
    '  float k=.42+fi*.29;',
    '  vec2 p=uv*sc+vec2(0.,-C*k);',
    '  if(i==1) p.x=-p.x;',
    '  float d=rock(p,fi+1.);',
    '  float px=2.*sc/R.y;',
    '  float m=smoothstep(-px,px,d);',
    '  vec3 base=mix(vec3(.12,.145,.16),vec3(.028,.038,.046),fi*.5);',
    '  float str=.75+.5*fbm(vec2(p.x*2.5,p.y*16.));',
    '  vec3 rc=base*str;',
    '  float rim=exp(-max(d,0.)*55.);',
    '  rc+=warm*lg*(.07+.34*rim)*(.45+fi*.3);',
    '  rc+=vec3(.06,.075,.085)*rim*(1.-fi*.3)*.35;',
    '  col=mix(col,rc,m);',
    ' }',
    /* jezírko Tichá na dně */
    ' float lake=-14.62;',
    ' if(wyN<lake){',
    '  float dd=lake-wyN;',
    '  float rip=.55+.45*sin(dd*140.+T*1.6+n(vec2(uv.x*14.,dd*30.))*4.);',
    '  vec3 w=vec3(.018,.03,.038)+warm*exp(-abs(uv.x-L.x)*7.)*.22*rip*exp(-dd*3.)*fl;',
    '  w+=vec3(.05,.065,.075)*exp(-dd*90.);',
    '  col=w;',
    ' }',
    /* prach ve světle lampy */
    ' float du=0.;',
    ' for(int j=0;j<2;j++){',
    '  float sc=11.+float(j)*13.;',
    '  vec2 q=uv*sc+vec2(T*.03*(1.+float(j)),T*.06+C*sc*.35);',
    '  vec2 ci=floor(q);vec2 f=fract(q)-.5;',
    '  float r=h(ci+float(j)*17.);',
    '  vec2 o=(vec2(h(ci+1.3),h(ci+7.1))-.5)*.6+.12*vec2(sin(T*.7+r*6.),cos(T*.5+r*5.));',
    '  float s=smoothstep(.07*r+.015,0.,length(f-o))*step(.6,r);',
    '  du+=s*(.6+.4*sin(T*2.+r*30.));',
    ' }',
    ' col+=du*(warm*lg*.55+vec3(.03,.04,.045));',
    ' col*=1.-.55*dot(uv,uv);',
    ' col+=(h(gl_FragCoord.xy+T)-.5)*.012;',
    ' gl_FragColor=vec4(max(col,0.),1.);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (win.console) console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }

  function initGL() {
    if (reduce || !canvas) return;
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
    } catch (e) { gl = null; }
    if (!gl) return;
    var v = compile(gl.VERTEX_SHADER, VS), f = compile(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) { gl = null; return; }
    prog = gl.createProgram();
    gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return; }
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['R', 'T', 'C', 'L', 'E'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); canvas.classList.remove('on'); gl = null; });
    camD = depth;
    t0 = performance.now();
    resize();
    start();
    requestAnimationFrame(function () { canvas.classList.add('on'); });
  }

  function resize() {
    if (!gl) return;
    var w = win.innerWidth, h = win.innerHeight;
    var dpr = Math.min(win.devicePixelRatio || 1, 1.5);
    var k = dpr * (w < 700 ? 0.5 : 0.42);           // záměrně nízké rozlišení
    var px = w * h * k * k;
    if (px > 520000) k *= Math.sqrt(520000 / px);    // strop počtu pixelů
    canvas.width = Math.max(2, Math.round(w * k));
    canvas.height = Math.max(2, Math.round(h * k));
    gl.viewport(0, 0, canvas.width, canvas.height);
    poke();
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    var idle = now - lastPoke > 6000;
    var minDt = idle ? 1000 / 12 : 1000 / 30;          // max 30 fps, v klidu 12 fps
    if (now - lastFrame >= minDt) {
      var dt = Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;
      camD += (depth - camD) * Math.min(1, dt * 5);
      if (!hasPointer) { lampT[0] = 0.1 + Math.sin(now / 2600) * 0.05; lampT[1] = -0.16 + Math.sin(now / 1900) * 0.02; }
      lamp[0] += (lampT[0] - lamp[0]) * Math.min(1, dt * 2.5);
      lamp[1] += (lampT[1] - lamp[1]) * Math.min(1, dt * 2.5);
      gl.uniform2f(U.R, canvas.width, canvas.height);
      gl.uniform1f(U.E, Math.max(0.36, Math.min(1, canvas.width / canvas.height / 1.6)));
      gl.uniform1f(U.T, (now - t0) / 1000);
      gl.uniform1f(U.C, camD * 0.12);
      gl.uniform2f(U.L, lamp[0], lamp[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!gl || running || doc.hidden) return; running = true; lastFrame = performance.now() - 100; raf = requestAnimationFrame(frame); }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  function poke() { lastPoke = performance.now(); }

  doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else { poke(); start(); } });
  win.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    hasPointer = true;
    var h = win.innerHeight;
    // lampa sleduje kurzor jen napůl – světlo nese průvodce, ne myš
    var x = (e.clientX - win.innerWidth / 2) / h, y = -(e.clientY - h / 2) / h;
    lampT[0] = 0.1 + (x - 0.1) * 0.45;
    lampT[1] = -0.14 + (y + 0.14) * 0.45;
    poke();
  }, { passive: true });
  mqReduce.addEventListener && mqReduce.addEventListener('change', function (e) {
    reduce = e.matches;
    root.classList.toggle('no-motion', reduce);
    if (reduce) { stop(); canvas.classList.remove('on'); }
    else if (gl) { canvas.classList.add('on'); start(); } else initGL();
  });

  function later() {
    if ('requestIdleCallback' in win) requestIdleCallback(initGL, { timeout: 1200 });
    else setTimeout(initGL, 600);
  }
  if (doc.readyState === 'complete') later(); else win.addEventListener('load', later);

  /* ---------- rezervace (jen ukázka, nic se neodesílá) ---------- */
  var TOURS = {
    klasicka: { price: 280, max: 40, min: 1, unit: 'osob', times: ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00'], days: [0, 2, 3, 4, 5, 6], note: '' },
    bludiste: { price: 990, max: 8, min: 1, unit: 'osob', times: ['9:30', '12:30'], days: [0, 2, 3, 4, 5, 6], note: 'Bludiště je od 12 let. Výstroj je v ceně.' },
    nocni: { price: 1400, max: 6, min: 1, unit: 'osob', times: ['20:30'], days: [5, 6], note: 'Noční ticho chodí jen v pátek a v sobotu, nejvýš 6 lidí.' },
    skola: { price: 120, max: 35, min: 15, unit: 'žáků', times: ['8:30', '10:30'], days: [2, 3, 4, 5], note: 'Školy út–pá, od 15 žáků. Pedagogický doprovod zdarma.' }
  };
  var form = doc.getElementById('book');
  if (!form) return;
  var elTimes = doc.getElementById('b-times'), elDate = doc.getElementById('b-date'), elCount = doc.getElementById('b-count');
  var elCountL = doc.getElementById('b-count-l'), elNote = doc.getElementById('b-note');
  var elSum = doc.getElementById('b-sum'), elTotal = doc.getElementById('b-total'), elMsg = doc.getElementById('b-msg');
  var send = form.querySelector('.book__send');
  var DAYIN = ['V neděli', 'V pondělí', 'V úterý', 'Ve středu', 'Ve čtvrtek', 'V pátek', 'V sobotu'];
  var DAYN = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];

  function kc(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Kč'; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function tour() { return TOURS[form.querySelector('input[name=tour]:checked').value]; }
  function nextDay(t) {
    var d = new Date(); d.setDate(d.getDate() + 1);
    for (var i = 0; i < 14 && t.days.indexOf(d.getDay()) < 0; i++) d.setDate(d.getDate() + 1);
    return d;
  }
  var today = new Date();
  elDate.min = iso(today);
  var lim = new Date(); lim.setMonth(lim.getMonth() + 6); elDate.max = iso(lim);

  function renderTimes() {
    var t = tour();
    var cur = (form.querySelector('input[name=time]:checked') || {}).value;
    elTimes.innerHTML = '';
    t.times.forEach(function (tm, i) {
      var l = doc.createElement('label');
      var inp = doc.createElement('input');
      inp.type = 'radio'; inp.name = 'time'; inp.value = tm;
      if (tm === cur || (!cur && i === 0) || (t.times.indexOf(cur) < 0 && i === 0)) inp.checked = true;
      var s = doc.createElement('span'); s.textContent = tm;
      l.appendChild(inp); l.appendChild(s); elTimes.appendChild(l);
    });
  }
  function dayOk(t) {
    if (!elDate.value) return true;
    var d = new Date(elDate.value + 'T12:00:00');
    return t.days.indexOf(d.getDay()) >= 0;
  }
  function refresh(changedTour) {
    var t = tour();
    if (changedTour) {
      renderTimes();
      if (!dayOk(t)) elDate.value = iso(nextDay(t));
    }
    elCount.min = t.min; elCount.max = t.max;
    var c = parseInt(elCount.value, 10);
    if (isNaN(c)) c = t.min;
    c = Math.max(t.min, Math.min(t.max, c));
    if (String(c) !== elCount.value) elCount.value = c;
    elCountL.textContent = t.unit === 'žáků' ? 'Počet žáků' : 'Počet osob';
    var note = t.note;
    if (!dayOk(t)) {
      var d = new Date(elDate.value + 'T12:00:00');
      note = DAYIN[d.getDay()] + ' tahle prohlídka nechodí. ' + t.note;
      if (d.getDay() === 1) note = 'V pondělí je mimo sezónu zavřeno. ' + t.note;
    }
    elNote.textContent = note;
    elSum.textContent = c + ' × ' + kc(t.price);
    elTotal.textContent = kc(c * t.price);
  }
  form.addEventListener('change', function (e) {
    elMsg.textContent = ''; elMsg.className = 'book__msg';
    var ch = e.target.name === 'tour';
    if (ch && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(function () { refresh(true); });
    else refresh(ch);
  });
  elCount.addEventListener('input', function () { refresh(false); });
  form.addEventListener('click', function (e) {
    var b = e.target.closest('.step__b');
    if (!b) return;
    elCount.value = (parseInt(elCount.value, 10) || 0) + (+b.getAttribute('data-step'));
    refresh(false);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = tour(), bad = null;
    var name = form.elements.name, mail = form.elements.mail;
    if (!elDate.value) bad = [elDate, 'Vyberte den prohlídky.'];
    else if (!dayOk(t)) bad = [elDate, 'V tento den prohlídka nechodí – vyberte jiný.'];
    else if (!name.value.trim()) bad = [name, 'Doplňte jméno, na které rezervaci napíšeme.'];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) bad = [mail, 'E-mail nevypadá úplně – zkontrolujte ho.'];
    [elDate, name, mail].forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (bad) {
      bad[0].setAttribute('aria-invalid', 'true');
      bad[0].focus();
      elMsg.className = 'book__msg err';
      elMsg.textContent = bad[1];
      return;
    }
    send.setAttribute('aria-busy', 'true');
    send.textContent = 'Zamlouvám…';
    setTimeout(function () {
      send.removeAttribute('aria-busy');
      send.textContent = 'Zamluvit';
      var d = new Date(elDate.value + 'T12:00:00');
      var time = (form.querySelector('input[name=time]:checked') || {}).value || t.times[0];
      elMsg.className = 'book__msg ok';
      elMsg.textContent = 'Hotovo – ale jen naoko: ' + DAYN[d.getDay()] + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '. v ' + time + ', ' + elTotal.textContent + '. Tohle je ukázkový web studia EasyForLife, rezervace se nikam neodeslala.';
    }, 650);
  });
  elDate.value = iso(nextDay(TOURS.klasicka));
  renderTimes();
  refresh(false);
})();

/* Redesign 12/2026 – jeskyně ve 2,5D: fotka + mapa hloubky (Depth Anything V2), posun podle myši/náklonu a scrollu */
(function () {
  var wrap = document.querySelector('.cave'); if (!wrap) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var img = wrap.querySelector('img'), cv = wrap.querySelector('.cave__gl');
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return;
  var dimg = new Image(); dimg.src = '/ukazky/propadlo/img/jeskyne-hloubka.webp';
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision mediump float;varying vec2 v;uniform sampler2D C,D;uniform vec2 M,K;uniform float S;' +
    'void main(){vec2 uv=(v-.5)*K+vec2(.5,.56);float d=texture2D(D,uv).r;' +
    'uv=(uv-vec2(.5,.62))/(1.+S*(.04+.22*d))+vec2(.5,.62);uv+=M*(d-.35)*.03;' +
    'vec3 c=texture2D(C,uv).rgb;c*=1.-S*.55;gl_FragColor=vec4(c,1.);}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = { C: gl.getUniformLocation(pr, 'C'), D: gl.getUniformLocation(pr, 'D'), M: gl.getUniformLocation(pr, 'M'), K: gl.getUniformLocation(pr, 'K'), S: gl.getUniformLocation(pr, 'S') };
  function tex(unit, im) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
  }
  var mx = 0, my = 0, tx = 0, ty = 0, live = true, raf = 0, ready = false, fine = matchMedia('(pointer:fine)').matches;
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; kick(); }, { passive: true });
  addEventListener('scroll', kick, { passive: true });
  function size() {
    var r = wrap.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.max(2, Math.round(r.width * k)); cv.height = Math.max(2, Math.round(r.height * k)); gl.viewport(0, 0, cv.width, cv.height);
    var a = r.width / r.height; // obrázek 1:1 → object-fit: cover
    gl.uniform2f(U.K, a > 1 ? 1 : a, a > 1 ? 1 / a : 1);
  }
  function draw(t) {
    raf = 0; if (!ready || !live) return;
    if (!fine) { tx = Math.sin(t / 2600) * .6; ty = Math.cos(t / 3400) * .3; }
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    var s = Math.min(1, Math.max(0, scrollY / (wrap.offsetHeight || 1)));
    gl.uniform2f(U.M, mx, my); gl.uniform1f(U.S, s);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!fine || Math.abs(tx - mx) + Math.abs(ty - my) > .002) kick();
  }
  function kick() { if (!raf && ready && live) raf = requestAnimationFrame(draw); }
  function start() {
    if (ready || !img.complete || !dimg.complete || !img.naturalWidth || !dimg.naturalWidth) return;
    try { tex(0, img); tex(1, dimg); } catch (e) { return; }
    gl.uniform1i(U.C, 0); gl.uniform1i(U.D, 1);
    ready = true; size(); kick(); requestAnimationFrame(function () { cv.classList.add('on'); });
  }
  img.addEventListener('load', start); dimg.addEventListener('load', start); start();
  addEventListener('resize', function () { if (ready) { size(); kick(); } });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { live = en[0].isIntersecting; kick(); }).observe(wrap);
})();
