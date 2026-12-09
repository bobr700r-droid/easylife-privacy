/* EasyForLife – redesign 2026-12, kolo 3: vzhled (systém/světlý/tmavý), výběr jazyka, plynulý scroll,
   stavba úvodu „Od prázdné stránky“ (sama se přehraje, scroll ji přeskočí), čísla. Vlastní kód bez knihoven.
   Vše je vylepšení: bez JS i s prefers-reduced-motion zůstává obsah celý a v hotovém stavu. */
(function () {
  'use strict';
  if (window.__rd) return; window.__rd = 1;
  var d = document, de = d.documentElement, W = window;
  var mm = function (q) { return W.matchMedia && matchMedia(q).matches; };
  var RM = mm('(prefers-reduced-motion: reduce)');
  var FINE = mm('(hover: hover) and (pointer: fine)');
  var qa = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var frames = [];
  var sy = W.scrollY, lastT = 0;

  // ---------- vzhled: podle systému / světlý / tmavý (uloženo v localStorage) ----------
  var tBtns = qa('[data-theme-set]');
  function setTheme(v, save) {
    if (v === 'light' || v === 'dark') de.setAttribute('data-theme', v); else de.removeAttribute('data-theme');
    tBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === (v === 'light' || v === 'dark' ? v : 'system'))); });
    var dark = v === 'dark' || (v !== 'light' && mm('(prefers-color-scheme: dark)'));
    qa('meta[name="theme-color"]').forEach(function (m) { m.setAttribute('content', dark ? '#09090b' : '#f6f6f3'); m.removeAttribute('media'); });
    if (save) try { if (v === 'light' || v === 'dark') localStorage.setItem('theme', v); else localStorage.removeItem('theme'); } catch (e) {}
  }
  var saved = null; try { saved = localStorage.getItem('theme'); } catch (e) {}
  setTheme(saved, false);
  tBtns.forEach(function (b) { b.addEventListener('click', function () { setTheme(b.getAttribute('data-theme-set'), true); }); });
  if (W.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (!de.getAttribute('data-theme')) setTheme(null, false); });

  // ---------- výběr jazyka (details/summary + Escape, šipky, klik mimo) ----------
  qa('.lsel').forEach(function (dt) {
    var sum = dt.querySelector('summary'), links = qa('a', dt);
    var sync = function () { sum.setAttribute('aria-expanded', String(dt.open)); };
    sync();
    dt.addEventListener('toggle', function () {
      sync();
      if (dt.open && d.activeElement === sum) { var c = dt.querySelector('[aria-current]') || links[0]; if (c) setTimeout(function () { c.focus(); }, 0); }
    });
    dt.addEventListener('keydown', function (e) {
      var i = links.indexOf(d.activeElement);
      if (e.key === 'Escape' && dt.open) { dt.open = false; sum.focus(); e.preventDefault(); }
      else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && dt.open) {
        e.preventDefault(); var n = e.key === 'ArrowDown' ? i + 1 : i - 1;
        links[(n + links.length) % links.length].focus();
      } else if (e.key === 'ArrowDown' && !dt.open && d.activeElement === sum) { e.preventDefault(); dt.open = true; }
      else if (e.key === 'Home' && dt.open) { e.preventDefault(); links[0].focus(); }
      else if (e.key === 'End' && dt.open) { e.preventDefault(); links[links.length - 1].focus(); }
    });
    dt.addEventListener('focusout', function (e) { if (dt.open && e.relatedTarget && !dt.contains(e.relatedTarget)) dt.open = false; });
    d.addEventListener('pointerdown', function (e) { if (dt.open && !dt.contains(e.target)) dt.open = false; });
  });

  // ---------- hlavička: výška do CSS, průběh čtení ----------
  var hdrBox = d.querySelector('.wrap > .top'); hdrBox = hdrBox && hdrBox.parentNode;
  function measure() { if (hdrBox) de.style.setProperty('--hdr-h', hdrBox.offsetHeight + 'px'); }
  measure(); W.addEventListener('resize', measure);
  frames.push(function () {
    var max = de.scrollHeight - innerHeight;
    if (hdrBox) hdrBox.style.setProperty('--prog', max > 0 ? (sy / max).toFixed(4) : 0);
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
  if (ss.on) d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var u = new URL(a.href, location.href);
    if (u.pathname !== location.pathname || u.origin !== location.origin || u.hash.length < 2) return;
    var t = d.getElementById(decodeURIComponent(u.hash.slice(1))); if (!t) return;
    e.preventDefault();
    scrollToY(t.getBoundingClientRect().top + W.scrollY - (hdrBox ? hdrBox.offsetHeight : 0));
    history.pushState(null, '', u.hash);
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  });

  // ---------- úvod „Od prázdné stránky“: etapy .st1–.st5 se samy přehrají (~3 s), scroll / klávesa / dotyk je přeskočí ----------
  // Jen přepínání tříd v časovačích, animují CSS přechody (opacity/transform) – žádná práce v každém snímku.
  var B = d.querySelector('[data-build]');
  if (B && !RM && innerHeight >= 520 && innerWidth >= 760) { // na mobilu bez stavby: text hned čitelný, obrázky jen krátce najedou (CSS)
    var steps = qa('.rd-steps li', B), AT = [120, 560, 1000, 1500, 2100, 2800], timers = [], run = false;
    var stage = function (n) {
      for (var i = 1; i <= 5; i++) B.classList.toggle('st' + i, i <= n);
      steps.forEach(function (li, i) { li.classList.toggle('cur', i === n - 1); li.classList.toggle('done', i < n - 1); });
    };
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var finish = function () { if (!run) return; run = false; clear(); stage(5); B.classList.add('done'); };
    var start = function () {
      clear(); B.classList.add('rs'); B.classList.remove('done'); stage(0); void B.offsetWidth; B.classList.remove('rs'); run = true;
      AT.forEach(function (t, i) { timers.push(setTimeout(function () { if (i < 5) stage(i + 1); else finish(); }, t)); });
    };
    B.classList.add('rs', 'on');
    if (W.scrollY > 40 || location.hash) { stage(5); B.classList.add('done'); void B.offsetWidth; B.classList.remove('rs'); } else start();
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { W.addEventListener(ev, finish, { passive: true }); });
    W.addEventListener('scroll', function () { if (W.scrollY > 20) finish(); }, { passive: true });
    B.addEventListener('pointerdown', function (e) { if (!e.target.closest('.rd-replay')) finish(); });
    var rb = d.createElement('button');
    rb.type = 'button'; rb.className = 'rd-replay';
    rb.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M13.5 8A5.5 5.5 0 1 1 11.9 4.1"/><path d="M12.5 1.5v3h-3"/></svg>';
    rb.appendChild(d.createTextNode(B.getAttribute('data-replay') || 'Replay'));
    rb.addEventListener('click', start);
    B.querySelector('.rd-sheet').appendChild(rb);
  }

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

  // ---------- magnetické kulaté tlačítko výzvy ----------
  if (FINE && !RM) qa('.rd-mag').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.classList.add('is-mag');
      el.style.transform = 'translate(' + (x * .25).toFixed(1) + 'px,' + (y * .25).toFixed(1) + 'px)';
    });
    el.addEventListener('pointerleave', function () { el.classList.remove('is-mag'); el.style.transform = ''; });
  });

  // ---------- hlavní smyčka ----------
  function loop(t) {
    var dt = lastT ? Math.min(t - lastT, 50) : 16.7; lastT = t;
    if (ss.act) {
      var k = 1 - Math.pow(1 - .1, dt / 16.7);
      ss.c += (ss.t - ss.c) * k;
      if (Math.abs(ss.t - ss.c) < .5) { ss.c = ss.t; ss.act = false; }
      W.scrollTo(0, ss.c);
    }
    sy = W.scrollY;
    for (var i = 0; i < frames.length; i++) frames[i](dt);
    requestAnimationFrame(loop);
  }

  // ---------- živé pozadí úvodu: shader reagující na myš (z kola 1, 9. 12.) ----------
  // Den pastelově na papíře, noc tmavě (plynulý přechod při přepnutí); objeví se po dostavění úvodu. Dotyk: vlní se samo, 30 snímků/s, nižší rozlišení; mimo obraz pauza.
  var sheet = d.querySelector('.rd-b .rd-sheet');
  var SAVE = !!(navigator.connection && navigator.connection.saveData);
  if (sheet && !RM && !SAVE) {
    var cv = d.createElement('canvas'); cv.className = 'rd-gl'; cv.setAttribute('aria-hidden', 'true');
    sheet.insertBefore(cv, sheet.firstChild);
    var startGL = function () { setTimeout(function () { (W.requestIdleCallback || function (f) { f(); })(initGL); }, 300); };
    if (d.readyState === 'complete') startGL(); else W.addEventListener('load', startGL);
  }
  function isDark() { var t = de.getAttribute('data-theme'); return t === 'dark' || (t !== 'light' && mm('(prefers-color-scheme: dark)')); }
  function initGL() {
    var gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return;
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = [
      'precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;uniform float l;',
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
      // den: pastelová verze na papíře – broskev, nebeská modř, levandule; záře u myši teplá, text vlevo zůstává na čistém papíře
      'vec3 pa=vec3(.965,.965,.953);vec3 lc=pa;',
      'lc=mix(lc,vec3(.62,.74,1.),smoothstep(.34,.8,f)*.85);',
      'lc=mix(lc,vec3(1.,.66,.5),smoothstep(.48,.9,f+w.x*.3)*.9);',
      'lc=mix(lc,vec3(.8,.7,1.),smoothstep(.5,.95,w.y)*.5);',
      'lc=mix(lc,vec3(1.,.6,.42),.45*exp(-dm*4.));',
      'lc=mix(pa,lc,.25+.75*v);lc=mix(lc,pa,s*.75);lc+=(h(gl_FragCoord.xy+fract(t))-.5)*.02;',
      'gl_FragColor=vec4(mix(col,lc,l),1.);}'
    ].join('\n');
    function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; }
    var a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); if (!a || !b) return;
    var pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm'), uS = gl.getUniformLocation(pr, 's'), uL = gl.getUniformLocation(pr, 'l');
    var box = sheet, scale = FINE ? .5 : .35, vis = true, tm = 0, pmx = .72, pmy = .6, tmx = .72, tmy = .6, auto = !FINE;
    function size() { cv.width = Math.max(1, Math.round(box.clientWidth * scale)); cv.height = Math.max(1, Math.round(box.clientHeight * scale)); gl.viewport(0, 0, cv.width, cv.height); }
    size(); W.addEventListener('resize', size);
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(box);
    box.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return; auto = false;
      var r = box.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = 1 - (e.clientY - r.top) / r.height;
    }, { passive: true });
    var shown = false, acc = 0, uLv = isDark() ? 0 : 1;
    frames.push(function (dt) {
      if (!vis || d.hidden) return;
      var lt = isDark() ? 0 : 1; uLv += (lt - uLv) * .08;
      acc += dt; if (!FINE && acc < 33) return;
      tm += acc / 1000; acc = 0;
      if (auto) { tmx = .7 + Math.sin(tm * .3) * .18; tmy = .62 + Math.cos(tm * .23) * .16; }
      pmx += (tmx - pmx) * .05; pmy += (tmy - pmy) * .05;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, tm + 12.); gl.uniform2f(uM, pmx, pmy);
      gl.uniform1f(uS, clamp(sy / (box.offsetHeight || 1), 0, 1)); gl.uniform1f(uL, uLv);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) { shown = true; cv.classList.add('on'); }
    });
  }

  requestAnimationFrame(loop);
})();
/* Menu: zvýraznit sekci, ve které jsem (služby → Co děláme, obory/vzorové weby → Ukázky) */
(function(){var p=location.pathname.replace(/index\.html$/,""),m=[["/ukazky/","/ukazky/"],["/pro/","#sluzby"],["/vas-web/","#sluzby"],["/cenik/","/cenik/"],["/appky/","/appky/"],["/testovani/","/testovani/"],["/ke-stazeni/","ke-stazeni"],["/podpora/","/appky/"],["/poptavka/","/poptavka/"]],
svc=["/webdesign/","/aplikace/","/animace/","/3d-pudorysy/","/firemni-data/","/automatizace/"],t=null;
if(svc.some(function(s){return p.indexOf(s)===0}))t="#sluzby";else m.some(function(x){if(p.indexOf(x[0])===0){t=x[1];return true}});
if(!t&&(document.querySelector(".app-top")||/\/(apps|appky|support|podpora)\/$/.test(p)))t=/\/(appky|apps)\/$/;
if(!t)return;document.querySelectorAll(".nav a").forEach(function(a){var h=a.getAttribute("href")||"";if((t instanceof RegExp?t.test(h):h.indexOf(t)>-1)&&!a.hasAttribute("aria-current"))a.setAttribute("aria-current","page")});})();
/* Mobil: aktuální položka menu posunout do viditelné části řádku */
(function(){var a=document.querySelector(".nav a[aria-current]:not(.nav-cta)"),n=document.querySelector(".nav");if(!a||!n||n.scrollWidth<=n.clientWidth)return;var c=n.querySelector(".nav-cta"),w=c?c.offsetWidth:0;n.scrollLeft=Math.max(0,a.offsetLeft-n.offsetLeft-(n.clientWidth-w-a.offsetWidth)/2);})();
/* Mobil: posunutý řádek menu dostane vlevo měkký přechod, aby první položka nebyla useknutá ostrou hranou */
(function(){var n=document.querySelector(".nav");if(!n)return;var f=function(){n.classList.toggle("nav-sl",n.scrollLeft>2)};n.addEventListener("scroll",f,{passive:true});f();})();
/* Vodorovně posuvné řádky (filtry ukázek, přehled dat): na kraji měkký přechod místo ostře useknutého tlačítka */
(function(){var S=".x-cats-in,.b-f,.b-cats,.cfg-row,.b-scroll";var up=function(e){var m=e.scrollWidth-e.clientWidth;e.classList.toggle("sc-fr",m>2&&e.scrollLeft<m-2);e.classList.toggle("sc-fl",m>2&&e.scrollLeft>2)};
var all=function(){document.querySelectorAll(S).forEach(up)};var q=0;document.addEventListener("scroll",function(ev){var t=ev.target;if(t&&t.matches&&t.matches(S))up(t);else if(!q)q=requestAnimationFrame(function(){q=0;all()})},{capture:true,passive:true});addEventListener("resize",all);addEventListener("load",all);setTimeout(all,600);all();})();
