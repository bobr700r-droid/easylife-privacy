window.REG = { x: 3, y: 2 };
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
/* RASTR – ukázka EasyForLife. Vlastní kód; pohyb při scrollu přes sdílené _lib (GSAP). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /* změna stavu přes View Transitions, bez podpory / při omezeném pohybu rovnou */
  const vt = fn => (!reduce && document.startViewTransition) ? document.startViewTransition(fn) : (fn(), null);

  /* ---------- MENU / rejstřík ---------- */
  const btn = $('#menuBtn'), idx = $('#rejstrik'), close = $('#menuClose');
  const openMenu = () => {
    idx.hidden = false; idx.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    $('a', idx).focus();
  };
  const closeMenu = (focus = true) => {
    idx.hidden = true; idx.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (focus) btn.focus();
  };
  btn.addEventListener('click', () => (idx.hidden ? openMenu() : closeMenu()));
  close.addEventListener('click', () => closeMenu());
  $$('a', idx).forEach(a => a.addEventListener('click', () => closeMenu(false)));
  idx.addEventListener('keydown', e => {
    if (e.key === 'Escape') return closeMenu();
    if (e.key !== 'Tab') return;
    const f = $$('a,button', idx), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* okraj začíná pod lištou (studio lišta odjede) */
  const rail = $('.rail'), bar = $('.bar');
  const railTop = () => rail.style.setProperty('--rt', bar.getBoundingClientRect().bottom + 'px');
  addEventListener('scroll', railTop, { passive: true }); addEventListener('resize', railTop); railTop();

  /* ---------- aktivní sekce v okraji + soutisk nadpisů ---------- */
  const railLinks = $$('.rail a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    railLinks.forEach(a => {
      const on = a.dataset.sec === e.target.id;
      a.classList.toggle('on', on);
      on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main .sec').forEach(s => io.observe(s));

  const regIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('hit'); regIO.unobserve(e.target); }
  }), { threshold: .4 });
  $$('.reg').forEach(h => regIO.observe(h));

  /* ---------- počítadlo výtisků ---------- */
  const cnt = $('#count');
  let n = 1284551;
  const fmt = v => v.toLocaleString('cs-CZ').replace(/\s/g, ' ');
  cnt.textContent = fmt(n);
  if (!reduce) setInterval(() => {
    if (document.hidden) return;
    n += 1 + Math.floor(Math.random() * 3);
    cnt.textContent = fmt(n);
  }, 460);

  /* ---------- rastr v úvodu (reaguje na kurzor, trhaně) ---------- */
  const cv = $('#dots');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, mx = -999, my = -999, tick = 0, pending = false;
    const S = 12;
    const cs = getComputedStyle(document.documentElement);
    let pal = {};
    const readPal = () => {
      const dark = matchMedia('(prefers-color-scheme: dark)').matches;
      pal = { a: cs.getPropertyValue('--pink').trim() || '#ff48b0', b: cs.getPropertyValue('--blue').trim() || '#0078bf',
        k: cs.getPropertyValue('--ink').trim() || '#0a0a0a', op: dark ? 'screen' : 'multiply' };
    };
    readPal();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readPal(); draw(); });
    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const cx = W * .74, cy = H * .38, R = Math.max(W, H) * .55;
      for (let y = S / 2; y < H; y += S) {
        for (let x = S / 2 + ((y / S) % 2 ? S / 2 : 0); x < W; x += S) {
          const d = Math.hypot(x - cx, y - cy) / R;
          let r = Math.max(0, 1 - d) * S * .52;
          const dm = Math.hypot(x - mx, y - my);
          if (dm < 130) r = Math.max(r, (1 - dm / 130) * S * .55 + (tick % 2) * .4);
          if (r < .5) continue;
          // dvě barvy, dva průchody strojem: modrá posunutá o soutisk (--reg) – při scrollu se rozjede
          ctx.globalCompositeOperation = pal.op;
          ctx.fillStyle = pal.b;
          ctx.beginPath(); ctx.arc(x + REG.x, y + REG.y, r * .82, 0, 6.2832); ctx.fill();
          ctx.fillStyle = dm < 130 && r > S * .3 ? pal.k : pal.a;
          ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    };
    new ResizeObserver(size).observe(cv);
    window.RASTR_DRAW = draw;
    if (!reduce && matchMedia('(pointer:fine)').matches) {
      const stage = cv.parentElement;
      let last = 0;
      stage.addEventListener('pointermove', e => {
        const r = cv.getBoundingClientRect();
        mx = Math.round((e.clientX - r.left) / S) * S; // skok po buňkách
        my = Math.round((e.clientY - r.top) / S) * S;
        if (pending) return; pending = true;
        requestAnimationFrame(t => {
          pending = false;
          if (t - last < 83) return; // ~12 snímků/s – tvrdý pohyb
          last = t; tick++; draw();
        });
      });
      stage.addEventListener('pointerleave', () => { mx = my = -999; draw(); });
    }
  }

  /* ---------- generativní plakáty ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const rng = seed => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent && parent.appendChild(e);
    return e;
  };
  const W = 297, H = 420;
  const layer = (svg, color, dx, dy) => el('g', { fill: color, style: 'mix-blend-mode:multiply', transform: `translate(${dx} ${dy})` }, svg);

  const kinds = {
    circles(g, r) {
      const k = 3 + Math.floor(r() * 4);
      for (let i = 0; i < k; i++) el('circle', { cx: (r() * W).toFixed(1), cy: (r() * H * .7).toFixed(1), r: (30 + r() * 90).toFixed(1) }, g);
    },
    stripes(g, r) {
      const a = Math.floor(r() * 4) * 15 - 30, w = 8 + r() * 18;
      const gg = el('g', { transform: `rotate(${a} ${W / 2} ${H / 2})` }, g);
      for (let y = -H; y < H * 2; y += w * 2) el('rect', { x: -W, y: y.toFixed(1), width: W * 3, height: (w * (.4 + r() * .6)).toFixed(1) }, gg);
    },
    halftone(g, r) {
      const cx = r() * W, cy = r() * H * .6, R = 260 + r() * 120, s = 11;
      for (let y = s / 2; y < H; y += s) for (let x = s / 2; x < W; x += s) {
        const v = Math.max(0, 1 - Math.hypot(x - cx, y - cy) / R) * s * .62;
        if (v > .6) el('circle', { cx: x, cy: y, r: v.toFixed(2) }, g);
      }
    },
    blocks(g, r) {
      const c = 4, cw = W / c;
      for (let i = 0; i < c * 5; i++) if (r() > .5) el('rect', { x: (i % c) * cw, y: Math.floor(i / c) * cw * 1.1, width: cw, height: cw * (r() > .6 ? 2.2 : 1.1) }, g);
    },
    waves(g, r) {
      const amp = 10 + r() * 24, f = .02 + r() * .03;
      for (let y = 20; y < H; y += 26) {
        let d = `M0 ${y}`;
        for (let x = 0; x <= W; x += 9) d += `L${x} ${(y + Math.sin(x * f + y * .05) * amp).toFixed(1)}`;
        d += `L${W} ${y + 12}L0 ${y + 12}Z`;
        el('path', { d }, g);
      }
    }
  };
  const altKind = { circles: 'halftone', stripes: 'circles', halftone: 'stripes', blocks: 'halftone', waves: 'circles' };

  const paint = (fig, round, now) => {
    const box = $('.poster__art', fig);
    const r = rng(+fig.dataset.seed * 97 + round * 7919);
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false' });
    el('rect', { width: W, height: H, fill: '#f4f1ea' }, svg);
    const kind = fig.dataset.kind;
    const A = layer(svg, fig.dataset.a, 0, 0);
    kinds[kind](A, r);
    const off = () => ((r() * 2 - 1) * 5).toFixed(1);
    const B = layer(svg, fig.dataset.b, off(), off());
    kinds[altKind[kind]](B, r);
    // typografie plakátu (druhá barva, posunutá)
    const T = layer(svg, fig.dataset.b, off(), off());
    const t = el('text', { x: 14, y: H - 40, 'font-family': 'Archivo, sans-serif', 'font-weight': 800, 'font-size': 64, style: 'font-stretch:62%;text-transform:uppercase', textLength: W - 28, lengthAdjust: 'spacingAndGlyphs' }, T);
    t.textContent = fig.dataset.title;
    const s = el('text', { x: 14, y: H - 16, 'font-family': 'JetBrains Mono, monospace', 'font-size': 11, fill: '#0a0a0a' }, svg);
    s.textContent = fig.dataset.sub.toUpperCase();
    el('text', { x: W - 14, y: 22, 'text-anchor': 'end', 'font-family': 'JetBrains Mono, monospace', 'font-size': 9, fill: '#0a0a0a' }, svg).textContent = `RASTR / ${String(round + 1).padStart(3, '0')}`;
    if (reduce || now) { box.replaceChildren(svg); return; }
    // tvrdé „průchody strojem“: nejdřív 1. barva, pak 2., pak text
    B.style.visibility = T.style.visibility = 'hidden';
    box.replaceChildren(svg);
    setTimeout(() => (B.style.visibility = ''), 140);
    setTimeout(() => (T.style.visibility = ''), 280);
  };
  const figs = $$('.poster');
  let round = Math.floor(Math.random() * 50);
  const paintAll = () => figs.forEach((f, i) => setTimeout(() => paint(f, round), reduce ? 0 : i * 90));
  // plakáty kreslíme až u sekce (šetří úvodní načtení)
  const pIO = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting)) { paintAll(); pIO.disconnect(); }
  }, { rootMargin: '400px 0px' });
  pIO.observe($('#posters'));
  $('#reprint').addEventListener('click', () => {
    round++;
    if (reduce || !document.startViewTransition) return paintAll();
    // přetisk jako výměna archu: každý plakát vlastní přechod, nový arch se vykreslí naráz
    figs.forEach((f, i) => (f.style.viewTransitionName = 'rastr-p' + i));
    const t = document.startViewTransition(() => figs.forEach(f => paint(f, round, true)));
    t.finished.finally(() => figs.forEach(f => (f.style.viewTransitionName = '')));
  });

  /* ---------- kalkulačka ---------- */
  const P = { A5: [90, .9, .6], A4: [90, 1.4, 1.2], A3: [140, 2.6, 2.4] };
  const form = $('#calc'), sum = $('#calcSum'), per = $('#calcPer'), qty = $('#qty');
  const kc = v => Math.round(v).toLocaleString('cs-CZ').replace(/\s/g, ' ') + ' Kč';
  const calc = () => {
    const f = form.f.value, c = +form.c.value;
    let q = Math.round(+qty.value || 0);
    const bad = q < 20 || q > 2000;
    q = Math.min(2000, Math.max(20, q));
    const [m, ink, pap] = P[f];
    const total = c * (m + q * ink) + q * pap;
    sum.textContent = kc(total);
    const days = q > 800 || c > 2 ? 5 : 3;
    per.textContent = (bad ? `počítáme s ${q} ks · ` : '') +
      `${(total / q).toLocaleString('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Kč / kus · hotovo do ${days} pracovních dnů`;
  };
  form.addEventListener('input', e => (e.target.type === 'radio' ? vt(calc) : calc()));
  form.addEventListener('submit', e => e.preventDefault());
  calc();
})();

/* Redesign 12/2026 – soutisk se při scrollu rozjede (modrá vs. růžová), nadpis dostane registrační posun */
(function () {
  var M = window.M; if (!M || !window.RASTR_DRAW) return;
  var o = { k: 0 }, last = -1;
  M.gsap.to(o, { k: 1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    onUpdate: function () {
      var k = Math.round(o.k * 8) / 8; if (k === last) return; last = k; // po krocích jako stroj
      window.REG.x = 3 + k * 26; window.REG.y = 2 + k * 14; window.RASTR_DRAW();
      document.querySelector('.mega').style.setProperty('--rx', (0.045 + k * .09) + 'em');
    } });
})();
