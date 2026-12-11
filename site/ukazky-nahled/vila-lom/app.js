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
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- SVG plans: stroke lengths for the drawing animation ---------- */
  $$(".plan *").forEach(el => {
    if (typeof el.getTotalLength === "function") {
      try { el.style.setProperty("--len", Math.ceil(el.getTotalLength()) + 1); } catch (e) { /* noop */ }
    }
  });

  /* ---------- reveals ---------- */
  const targets = $$(".lines, .clip, .plan");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(t => t.classList.add("in"));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
    targets.forEach(t => io.observe(t));
  }

  /* ---------- scroll: parallax, header tone, depth gauge ---------- */
  const bar = $("#bar");
  const darks = $$("[data-tone='dark']");
  const par = $$("[data-parallax]").map(el => ({ el, img: $("img", el), f: parseFloat(el.dataset.parallax) || 0.1, cur: 0 }));
  const depthVal = $("#depthVal"), depthMark = $("#depthMark");
  let ticking = false, running = false;

  function frame() {
    const vh = innerHeight;
    let moving = false;
    if (!reduce) {
      par.forEach(p => {
        const r = p.el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const target = ((r.top + r.height / 2) - vh / 2) * -p.f;
        p.cur += (target - p.cur) * 0.08;               // slow, soft follow
        if (Math.abs(target - p.cur) > 0.3) moving = true;
        p.img.style.transform = `translate3d(0,${p.cur.toFixed(1)}px,0) scale(1.14)`;
      });
    }
    const y = 32;
    const onDark = darks.some(d => { const r = d.getBoundingClientRect(); return r.top <= y + 64 && r.bottom >= y + 64; });
    bar.classList.toggle("is-dark", onDark);
    const max = document.documentElement.scrollHeight - vh;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    depthVal.textContent = "−" + (p * 23).toFixed(1).replace(".", ",");
    depthMark.style.transform = `translateY(${(p * 119).toFixed(1)}px)`;
    if (moving) requestAnimationFrame(frame); else running = false;
  }
  function onScroll() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------- menu overlay ---------- */
  const menu = $("#menu"), btn = $("#menuBtn"), close = $("#menuClose");
  const photos = $$(".menu__photo img");
  const links = $$(".menu__nav a");
  let lastFocus = null;

  function openMenu() {
    lastFocus = document.activeElement;
    menu.hidden = false;
    void menu.offsetWidth;
    menu.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    links[0].focus({ preventScroll: true });
  }
  function closeMenu(instant) {
    menu.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    const done = () => { if (!menu.classList.contains("is-open")) menu.hidden = true; };
    if (instant || reduce) done(); else setTimeout(done, 900);
    if (!instant && lastFocus) lastFocus.focus({ preventScroll: true });
  }
  btn.addEventListener("click", openMenu);
  close.addEventListener("click", () => closeMenu(false));
  links.forEach(a => {
    const show = () => {
      const i = +a.dataset.img;
      photos.forEach((p, k) => p.classList.toggle("is-on", k === i));
      links.forEach(l => l.classList.toggle("is-on", l === a));
    };
    a.addEventListener("mouseenter", show);
    a.addEventListener("focus", show);
    a.addEventListener("click", e => {
      const t = document.querySelector(a.getAttribute("href"));
      if (!t) return;
      e.preventDefault();
      closeMenu(true);
      history.pushState(null, "", a.getAttribute("href"));
      const L = window.M && window.M.lenis;
      if (L) L.scrollTo(t, { offset: -72, immediate: reduce }) /* stejně jako kotvy Lenisu v motion.js */; else t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1");
      t.focus({ preventScroll: true });
    });
  });
  menu.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeMenu(false); return; }
    if (e.key !== "Tab") return;
    const f = $$("a, button", menu);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- booking calculator ---------- */
  const fmt = n => new Intl.NumberFormat("cs-CZ").format(n) + " Kč";
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const nightsWord = n => n === 1 ? "noc" : (n >= 2 && n <= 4 ? "noci" : "nocí");
  const fIn = $("#fIn"), fOut = $("#fOut"), fBreak = $("#fBreak");
  const gOut = $("#gOut"), gMinus = $("#gMinus"), gPlus = $("#gPlus"), gCap = $("#gCap");
  const sErr = $("#sErr"), sMsg = $("#sMsg");
  let guests = 2;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const a = new Date(today); a.setDate(a.getDate() + 14);
  const b = new Date(a); b.setDate(b.getDate() + 2);
  fIn.value = iso(a); fOut.value = iso(b);
  fIn.min = iso(today);

  function calc() {
    const apt = $("input[name=apt]:checked");
    const price = +apt.dataset.price, cap = +apt.dataset.cap;
    guests = Math.max(1, Math.min(cap, guests));
    gOut.textContent = guests;
    gMinus.disabled = guests <= 1;
    gPlus.disabled = guests >= cap;
    gCap.textContent = "max. " + cap;

    if (fIn.value) {
      const min = parse(fIn.value); min.setDate(min.getDate() + 2);
      fOut.min = iso(min);
    }
    let nights = 0;
    if (fIn.value && fOut.value) nights = Math.round((parse(fOut.value) - parse(fIn.value)) / 864e5);
    let err = "";
    if (!fIn.value || !fOut.value) err = "Vyberte příjezd i odjezd.";
    else if (parse(fIn.value) < today) err = "Příjezd nemůže být v minulosti.";
    else if (nights < 2) err = "Minimum jsou dvě noci.";
    sErr.textContent = err;
    const n = err ? 0 : nights;
    const stay = n * price;
    const brk = fBreak.checked ? n * guests * 340 : 0;
    const fee = n * guests * 30;
    $("#sNightsLbl").textContent = `${n} ${nightsWord(n)} × ${fmt(price)}`;
    $("#sStay").textContent = fmt(stay);
    $("#sBreakLbl").textContent = fBreak.checked ? `Snídaně, ${guests} × ${n} ${n === 1 ? "den" : (n >= 2 && n <= 4 ? "dny" : "dní")}` : "Snídaně (bez)";
    $("#sBreak").textContent = fmt(brk);
    $("#sFee").textContent = fmt(fee);
    $("#sTotal").textContent = fmt(stay + brk + fee);
    sMsg.textContent = "";
    return { err, apt, n, total: stay + brk + fee };
  }
  $("#bookForm").addEventListener("input", calc);
  $("#bookForm").addEventListener("change", e => (e.target.name === "apt" && !reduce && document.startViewTransition) ? document.startViewTransition(calc) : calc());
  gMinus.addEventListener("click", () => { guests--; calc(); });
  gPlus.addEventListener("click", () => { guests++; calc(); });
  $("#bookForm").addEventListener("submit", e => {
    e.preventDefault();
    const r = calc();
    if (r.err) { (fIn.value ? fOut : fIn).focus(); return; }
    const name = r.apt.nextElementSibling.textContent;
    const d = s => { const x = parse(s); return `${x.getDate()}. ${x.getMonth() + 1}.`; };
    sMsg.textContent = `Ukázka – nic se neodesílá. Poptávka: ${name}, ${d(fIn.value)}–${d(fOut.value)}, ${r.n} ${nightsWord(r.n)}, ${fmt(r.total)}.`;
  });
  calc();

  /* ---------- contour map (deterministic) ---------- */
  const g = $("#contourLines");
  if (g) {
    const NS = "http://www.w3.org/2000/svg";
    const ring = (cx, cy, r, seed, sx, sy) => {
      let d = "";
      for (let i = 0; i <= 96; i++) {
        const t = (i / 96) * Math.PI * 2;
        const w = 1 + 0.09 * Math.sin(3 * t + seed) + 0.05 * Math.sin(5 * t + seed * 1.7) + 0.03 * Math.cos(9 * t + seed * .4);
        const x = cx + Math.cos(t) * r * w * sx, y = cy + Math.sin(t) * r * w * sy;
        d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      return d + "Z";
    };
    const add = (d, major) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); if (major) p.setAttribute("class", "major"); g.appendChild(p); };
    for (let k = 0; k < 15; k++) add(ring(360, 350, 26 + k * 21, k * .37, 1.1, .82), k % 5 === 0);   // basin of the quarry
    for (let k = 0; k < 9; k++) add(ring(500, 110, 14 + k * 17, 2 + k * .5, .9, 1.2), k % 5 === 4);  // hill to the north-east
  }
})();

/* Redesign 12/2026 – lom ve 2,5D: mapa hloubky (Depth Anything V2) posouvá bližší skály víc než nebe; pomalý dech + scroll */
(function () {
  var wrap = document.querySelector('.hero-depth'); if (!wrap) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var img = wrap.querySelector('img'), cv = wrap.querySelector('.hero-gl');
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return;
  var dimg = new Image(); dimg.src = '/ukazky/vila-lom/img/lom-hloubka.webp';
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision mediump float;varying vec2 v;uniform sampler2D C,D;uniform vec2 K,M;uniform float S;' +
    'void main(){vec2 uv=(v-.5)*K/1.06+.5;float d=texture2D(D,uv).r;' +
    'uv=(uv-vec2(.5,.7))/(1.+S*(.02+.14*d))+vec2(.5,.7);uv+=M*d*.012;' +
    'gl_FragColor=vec4(texture2D(C,uv).rgb,1.);}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['C', 'D', 'K', 'M', 'S'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
  function tex(unit, im) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); });
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
  }
  var ready = false, live = true, raf = 0, IA = 1800 / 1125;
  function size() {
    var r = wrap.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5), a = r.width / r.height;
    cv.width = Math.max(2, Math.round(r.width * k)); cv.height = Math.max(2, Math.round(r.height * k)); gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.K, a > IA ? 1 : a / IA, a > IA ? IA / a : 1); // object-fit: cover
  }
  function draw(t) {
    raf = 0; if (!ready || !live) return;
    var r = wrap.getBoundingClientRect(), s = Math.min(1, Math.max(0, -r.top / (r.height || 1)));
    gl.uniform1f(U.S, s); gl.uniform2f(U.M, Math.sin(t / 5200), Math.cos(t / 7100) * .5);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = requestAnimationFrame(draw);
  }
  function start() {
    if (ready || !img.complete || !dimg.complete || !img.naturalWidth || !dimg.naturalWidth) return;
    try { tex(0, img); tex(1, dimg); } catch (e) { return; }
    gl.uniform1i(U.C, 0); gl.uniform1i(U.D, 1); ready = true; size();
    raf = requestAnimationFrame(draw); setTimeout(function () { cv.classList.add('on'); }, 900);
  }
  img.addEventListener('load', start); dimg.addEventListener('load', start); start();
  addEventListener('resize', function () { if (ready) size(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { live = en[0].isIntersecting; if (live && !raf && ready) raf = requestAnimationFrame(draw); }).observe(wrap);
})();
