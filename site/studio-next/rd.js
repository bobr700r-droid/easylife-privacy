/* EasyForLife – redesign 2026-12: plynulý scroll, kurzor, magnetická tlačítka, shader v úvodu, připnutá galerie, čísla.
   Vlastní kód bez knihoven. Vše je vylepšení: bez JS i s prefers-reduced-motion zůstává obsah celý a statický. */
(function () {
  'use strict';
  if (window.__rd) return; window.__rd = 1;
  var d = document, de = d.documentElement, W = window;
  var mm = function (q) { return W.matchMedia && matchMedia(q).matches; };
  var RM = mm('(prefers-reduced-motion: reduce)');
  var FINE = mm('(hover: hover) and (pointer: fine)');
  var conn = navigator.connection || {}, SAVE = !!conn.saveData;
  var qa = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var frames = [];
  var sy = W.scrollY, vy = 0, lastT = 0;

  // ---------- hlavička: výška do CSS, schovávání, průběh čtení ----------
  var hdr = d.querySelector('.wrap > .top');
  var hdrBox = hdr && hdr.parentNode;
  function measure() { if (hdrBox) de.style.setProperty('--hdr-h', hdrBox.offsetHeight + 'px'); }
  measure(); W.addEventListener('resize', measure);
  var hideAcc = 0;
  frames.push(function () {
    var max = de.scrollHeight - innerHeight;
    if (hdrBox) hdrBox.style.setProperty('--prog', max > 0 ? (sy / max).toFixed(4) : 0);
    if (RM) return;
    hideAcc = vy > 0 ? Math.min(hideAcc + vy, 200) : Math.max(hideAcc + vy * 2, 0);
    var hide = sy > 320 && hideAcc > 60 && !d.querySelector('.top :focus');
    de.classList.toggle('rd-hide', hide);
  });

  // ---------- plynulý scroll kolečkem (jen myš; klávesnice, dotyk a posuvník zůstávají nativní) ----------
  var ss = { on: FINE && !RM, t: sy, c: sy, act: false };
  function scrollable(el, dy) {
    for (; el && el !== d.body && el !== de; el = el.parentElement) {
      var o = getComputedStyle(el).overflowY;
      if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
      }
    }
    return false;
  }
  if (ss.on) {
    de.classList.add('rd-ss');
    W.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (scrollable(e.target, e.deltaY)) return;
      var dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      e.preventDefault();
      if (!ss.act) ss.t = ss.c = W.scrollY;
      ss.t = clamp(ss.t + dy, 0, de.scrollHeight - innerHeight);
      ss.act = true;
    }, { passive: false });
    var stop = function () { ss.act = false; ss.t = ss.c = W.scrollY; };
    W.addEventListener('keydown', stop); W.addEventListener('pointerdown', stop); W.addEventListener('touchstart', stop, { passive: true });
  }
  function scrollToY(y) {
    y = clamp(y, 0, de.scrollHeight - innerHeight);
    if (ss.on) { if (!ss.act) ss.c = W.scrollY; ss.t = y; ss.act = true; } else W.scrollTo(0, y);
  }
  // kotvy na stejné stránce (plynule, se zaměřením cíle kvůli klávesnici a čtečkám)
  if (ss.on) d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var u = new URL(a.href, location.href);
    if (u.pathname !== location.pathname || u.origin !== location.origin || u.hash.length < 2) return;
    var t = d.getElementById(decodeURIComponent(u.hash.slice(1))); if (!t) return;
    e.preventDefault();
    var y = t.getBoundingClientRect().top + W.scrollY - (t.classList.contains('rd-hs') ? 0 : 70);
    scrollToY(y);
    history.pushState(null, '', u.hash);
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  });

  // ---------- slova nadpisů sekcí ----------
  if (!RM) qa('.rd-home .x-head h2, .rd-cta h2').forEach(function (h) {
    if (h.children.length) return;
    var ws = h.textContent.trim().split(/\s+/);
    h.innerHTML = ws.map(function (w, i) { return '<span class="rd-w"><span style="--i:' + i + '">' + w.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '</span></span>'; }).join(' ');
    h.classList.add('rd-split');
    if (!h.closest('.rv')) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { h.classList.add('in'); io.disconnect(); } }); }, { rootMargin: '0px 0px -10% 0px' });
      io.observe(h);
    }
  });

  // ---------- místní čas v úvodu ----------
  var clk = d.querySelector('[data-clock]');
  if (clk && W.Intl) {
    var fmt = new Intl.DateTimeFormat(de.lang || 'cs', { timeZone: 'Europe/Prague', hour: '2-digit', minute: '2-digit' });
    var tick = function () { clk.textContent = fmt.format(new Date()) + ' CET'; };
    tick(); setInterval(tick, 20000);
  }

  // ---------- čísla, která se dopočítají při zobrazení ----------
  var nums = qa('[data-count]');
  if (!RM && nums.length && 'IntersectionObserver' in W) {
    var nf = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; cio.unobserve(e.target);
        var el = e.target, txt = el.textContent, m = txt.match(/\d[\d\s ]*\d|\d/);
        if (!m) return;
        var to = parseInt(m[0].replace(/\D/g, ''), 10), pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length);
        var t0 = performance.now(), dur = 1400 + Math.min(to, 50000) / 60;
        el.setAttribute('aria-label', txt);
        var step = function (now) {
          var p = clamp((now - t0) / dur, 0, 1), k = 1 - Math.pow(1 - p, 4);
          el.textContent = pre + nf(Math.round(to * k)) + post;
          if (p < 1) requestAnimationFrame(step); else { el.textContent = txt; el.removeAttribute('aria-label'); }
        };
        requestAnimationFrame(step);
      });
    }, { threshold: .6 });
    nums.forEach(function (n) { cio.observe(n); });
  }

  // ---------- běžící pás: rychlost a směr podle scrollu ----------
  var mq = d.querySelector('.rd-mq'), mqT = mq && mq.firstElementChild, mqX = 0, mqDir = 1, mqVis = false;
  if (mq && !RM) {
    mq.classList.add('js-run');
    new IntersectionObserver(function (es) { mqVis = es[0].isIntersecting; }).observe(mq);
    frames.push(function (dt) {
      if (!mqVis) return;
      if (vy) mqDir = vy > 0 ? 1 : -1;
      var w = mqT.scrollWidth / 2;
      mqX -= (0.05 + Math.min(Math.abs(vy), 80) * 0.012) * dt * mqDir;
      if (mqX <= -w) mqX += w; if (mqX > 0) mqX -= w;
      mqT.style.transform = 'translate3d(' + mqX.toFixed(1) + 'px,0,0)';
    });
  }

  // ---------- připnutá vodorovná galerie ----------
  var hs = d.querySelector('.rd-hs');
  if (hs) {
    var tr = hs.querySelector('.rd-hs-track'), cards = qa('.x-wt', hs), nEl = hs.querySelector('.rd-hs-n'), bar = hs.querySelector('.rd-hs-bar');
    var dist = 0, pinned = false, top0 = 0;
    var setup = function () {
      var want = !RM && innerWidth >= 900 && innerHeight >= 560;
      if (want !== pinned) { pinned = want; hs.classList.toggle('rd-pin', pinned); if (!pinned) { hs.style.height = ''; tr.style.transform = ''; } }
      if (!pinned) return;
      dist = Math.max(0, tr.scrollWidth - innerWidth);
      hs.style.height = (dist + innerHeight) + 'px';
      top0 = hs.getBoundingClientRect().top + W.scrollY;
    };
    setup(); W.addEventListener('resize', setup); W.addEventListener('load', setup);
    // klávesnice: zaměřená karta mimo obraz → posunout stránku tak, aby byla vidět
    tr.addEventListener('focusin', function (e) {
      if (!pinned) return;
      var c = e.target.closest('.x-wt, .rd-hs-end'); if (!c) return;
      scrollToY(top0 + clamp(c.offsetLeft - innerWidth * .2, 0, dist));
    });
    frames.push(function () {
      if (!pinned) return;
      var r = hs.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var p = dist ? clamp(-r.top / dist, 0, 1) : 0;
      tr.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
      bar.style.setProperty('--p', p.toFixed(4));
      var cur = 0, mid = innerWidth / 2;
      cards.forEach(function (c, i) {
        var b = c.getBoundingClientRect(), cx = b.left + b.width / 2;
        if (b.left < mid) cur = i;
        c.style.setProperty('--px', ((cx - mid) / innerWidth * -36).toFixed(1) + 'px');
      });
      nEl.textContent = (cur + 1 < 10 ? '0' : '') + (cur + 1);
    });
  }

  // ---------- magnetická tlačítka ----------
  if (FINE && !RM) qa('.rd-mag, .nav-cta').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.classList.add('is-mag');
      el.style.transform = 'translate(' + (x * .3).toFixed(1) + 'px,' + (y * .4).toFixed(1) + 'px)';
    });
    el.addEventListener('pointerleave', function () { el.classList.remove('is-mag'); el.style.transform = ''; });
  });

  // ---------- vlastní kurzor ----------
  var cur = null, ring = null, label = null, mx = -100, my = -100, rx = -100, ry = -100;
  if (FINE && !RM) {
    cur = d.createElement('div'); cur.className = 'rd-cur'; cur.setAttribute('aria-hidden', 'true');
    ring = d.createElement('div'); ring.className = 'rd-cur-r'; ring.setAttribute('aria-hidden', 'true');
    label = d.createElement('em'); ring.appendChild(label);
    d.body.appendChild(ring); d.body.appendChild(cur);
    if (d.querySelector('.rd-home')) de.classList.add('rd-nocur');
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!de.classList.contains('rd-cur-on')) { rx = mx; ry = my; de.classList.add('rd-cur-on'); }
    }, { passive: true });
    d.addEventListener('pointerover', function (e) {
      var t = e.target.closest ? e.target : null; if (!t) return;
      var txt = t.closest('input, textarea, select, [contenteditable], canvas, iframe');
      var lab = t.closest('[data-cursor]');
      var lnk = t.closest('a, button, summary, label, [role="button"]');
      de.classList.toggle('rd-cur-text', !!txt);
      de.classList.toggle('rd-cur-label', !!lab && !txt);
      de.classList.toggle('rd-cur-link', !!lnk && !lab && !txt);
      if (lab) label.textContent = lab.getAttribute('data-cursor');
    });
    d.addEventListener('pointerdown', function () { de.classList.add('rd-cur-down'); });
    d.addEventListener('pointerup', function () { de.classList.remove('rd-cur-down'); });
    d.documentElement.addEventListener('pointerleave', function () { de.classList.remove('rd-cur-on'); });
    frames.push(function (dt) {
      var k = 1 - Math.pow(1 - .2, dt / 16.7);
      rx += (mx - rx) * k; ry += (my - ry) * k;
      cur.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
    });
  }

  // ---------- hlavní smyčka ----------
  var prevY = W.scrollY;
  function loop(t) {
    var dt = lastT ? Math.min(t - lastT, 50) : 16.7; lastT = t;
    if (ss.act) {
      var k = 1 - Math.pow(1 - .1, dt / 16.7);
      ss.c += (ss.t - ss.c) * k;
      if (Math.abs(ss.t - ss.c) < .5) { ss.c = ss.t; ss.act = false; }
      W.scrollTo(0, ss.c);
    }
    sy = W.scrollY; vy = sy - prevY; prevY = sy;
    for (var i = 0; i < frames.length; i++) frames[i](dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ---------- shader v úvodu (WebGL, až po načtení stránky; pauza mimo obraz) ----------
  var cv = d.querySelector('.rd-gl');
  if (cv && !RM && !SAVE) {
    var start = function () { setTimeout(function () { (W.requestIdleCallback || function (f) { f(); })(initGL); }, 200); };
    if (d.readyState === 'complete') start(); else W.addEventListener('load', start);
  }
  function initGL() {
    var gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return;
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = [
      'precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;',
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}',
      'float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}',
      'void main(){vec2 uv=gl_FragCoord.xy/r;float ar=r.x/r.y;vec2 p=vec2(uv.x*ar,uv.y);vec2 q=vec2(m.x*ar,m.y);float dm=length(p-q);',
      'vec2 w=vec2(fb(p*1.5+t*.045),fb(p*1.5+vec2(5.2,1.3)-t*.038));w+=(q-p)*.55*exp(-dm*2.2);',
      'float f=fb(p*1.3+w*1.9+vec2(0.,t*.02));',
      'vec3 col=vec3(.035,.035,.043);',
      'col=mix(col,vec3(.16,.3,1.)*.7,smoothstep(.36,.8,f)*.9);',
      'col=mix(col,vec3(1.,.35,.17),smoothstep(.5,.92,f+w.x*.3)*.95);',
      'col=mix(col,vec3(.55,.27,.85)*.7,smoothstep(.55,.95,w.y)*.3);',
      'col+=vec3(1.,.4,.2)*.3*exp(-dm*4.);',
      'float v=smoothstep(1.25,.15,length((uv-vec2(.78,.68))*vec2(1.,1.25)));col*=.22+.78*v;',
      'col*=1.-s*.75;col+=(h(gl_FragCoord.xy+fract(t))-.5)*.04;',
      'gl_FragColor=vec4(col,1.);}'
    ].join('\n');
    function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; }
    var a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); if (!a || !b) return;
    var pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm'), uS = gl.getUniformLocation(pr, 's');
    var hero = cv.parentNode, scale = FINE ? .5 : .35, vis = true, tm = 0, pmx = .72, pmy = .6, tmx = .72, tmy = .6, auto = !FINE;
    function size() { var w = hero.clientWidth, h = hero.clientHeight; cv.width = Math.max(1, Math.round(w * scale)); cv.height = Math.max(1, Math.round(h * scale)); gl.viewport(0, 0, cv.width, cv.height); }
    size(); W.addEventListener('resize', size);
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(hero);
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return; auto = false;
      var r = hero.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = 1 - (e.clientY - r.top) / r.height;
    }, { passive: true });
    var first = true, acc = 0;
    frames.push(function (dt) {
      if (!vis || d.hidden) return;
      acc += dt; if (!FINE && acc < 33) return; // na dotyku 30 snímků/s stačí
      tm += acc / 1000; acc = 0;
      if (auto) { tmx = .7 + Math.sin(tm * .3) * .18; tmy = .62 + Math.cos(tm * .23) * .16; }
      pmx += (tmx - pmx) * .05; pmy += (tmy - pmy) * .05;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, tm + 12.); gl.uniform2f(uM, pmx, pmy);
      gl.uniform1f(uS, clamp(sy / (hero.offsetHeight || 1), 0, 1));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (first) { first = false; cv.classList.add('on'); }
    });
  }
})();
