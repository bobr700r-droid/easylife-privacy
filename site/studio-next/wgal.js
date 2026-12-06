/* Galerie vzorových webů: živé smyčky (lazy, jen viditelné, ne při úspoře dat / omezeném pohybu), filtr s FLIP, parallax koláže. */
(function () {
  'use strict';
  if (window.__wgal) return; window.__wgal = 1;
  var d = document, mm = function (q) { return window.matchMedia && matchMedia(q).matches; };
  var RM = mm('(prefers-reduced-motion: reduce)'), HOVER = mm('(hover: hover) and (pointer: fine)');
  var c = navigator.connection || {}, SAVE = !!c.saveData || /(^|-)2g/.test(c.effectiveType || '');
  var vids = [].slice.call(d.querySelectorAll('video[data-src]'));
  var MAX = HOVER ? 3 : 1; // kolik smyček najednou běží samo (na mobilu jen ta nejvíc vidět)

  // ---------- videa ----------
  function tileOf(v) { return v.closest('.x-wt, .x-uc') || v.parentNode; }
  function load(v) { if (!v.src) { v.src = v.dataset.src; v.load(); } }
  function play(v) {
    if (RM || d.hidden) return;
    load(v); var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  function stop(v) { if (!v.paused) v.pause(); }
  vids.forEach(function (v) {
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', '');
    v.addEventListener('playing', function () { tileOf(v).classList.add('playing'); });
    v.addEventListener('pause', function () { tileOf(v).classList.remove('playing'); });
  });
  if (!RM && vids.length) {
    var seen = new Map();
    var pick = function () {
      // nejvíc viditelné dlaždice hrají, ostatní stojí (hover má přednost a řeší se zvlášť)
      var list = vids.filter(function (v) { return (seen.get(v) || 0) >= .55; })
        .sort(function (a, b) { return (seen.get(b) || 0) - (seen.get(a) || 0); });
      var on = SAVE ? [] : list.slice(0, MAX);
      vids.forEach(function (v) { if (on.indexOf(v) >= 0 || v.__hover) play(v); else stop(v); });
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { seen.set(e.target, e.isIntersecting ? e.intersectionRatio : 0); });
        pick();
      }, { threshold: [0, .25, .55, .8, 1] });
      vids.forEach(function (v) { io.observe(v); });
    }
    if (HOVER) vids.forEach(function (v) {
      var t = tileOf(v);
      t.addEventListener('pointerenter', function () { v.__hover = true; play(v); });
      t.addEventListener('pointerleave', function () { v.__hover = false; pick(); });
      t.addEventListener('focusin', function () { v.__hover = true; play(v); });
      t.addEventListener('focusout', function () { v.__hover = false; pick(); });
    });
    d.addEventListener('visibilitychange', function () { if (d.hidden) vids.forEach(stop); else pick(); });
  }

  // ---------- filtr Vše / Weby / E-shopy (FLIP) ----------
  [].forEach.call(d.querySelectorAll('.x-wg-f'), function (bar) {
    var grid = bar.nextElementSibling; if (!grid || !grid.classList.contains('x-wg')) return;
    var tiles = [].slice.call(grid.children);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
      var f = b.dataset.f;
      [].forEach.call(bar.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var first = new Map(); tiles.forEach(function (t) { if (!t.hidden) first.set(t, t.getBoundingClientRect()); });
      var apply = function () {
        tiles.forEach(function (t) { t.hidden = f !== 'all' && t.dataset.kind !== f; if (!t.hidden) t.classList.add('in'); });
        grid.classList.toggle('flt', f !== 'all');
      };
      if (RM || !grid.animate) { apply(); return; }
      var gone = tiles.filter(function (t) { return !t.hidden && f !== 'all' && t.dataset.kind !== f; });
      var out = gone.map(function (t) { return t.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' }); });
      var go = function () {
        gone.forEach(function (t) { t.getAnimations().forEach(function (a) { a.cancel(); }); });
        apply();
        tiles.forEach(function (t, i) {
          if (t.hidden) return;
          var r = t.getBoundingClientRect(), o = first.get(t);
          if (o && gone.indexOf(t) < 0) {
            var dx = o.left - r.left, dy = o.top - r.top, sx = o.width / r.width, sy = o.height / r.height;
            if (Math.abs(dx) + Math.abs(dy) + Math.abs(1 - sx) * 100 + Math.abs(1 - sy) * 100 < 1) return;
            t.animate([{ transformOrigin: '0 0', transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')' }, { transformOrigin: '0 0', transform: 'none' }],
              { duration: 560, easing: 'cubic-bezier(.2,.9,.25,1)' });
          } else {
            t.animate([{ opacity: 0, transform: 'translateY(18px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + i * 40, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' });
          }
        });
      };
      if (out.length) out[0].finished.then(go, go); else go();
    });
  });

  // ---------- koláž v úvodu: jemný parallax za myší ----------
  var col = d.querySelector('.x-uh-c');
  if (col && HOVER && !RM) {
    var host = col.closest('.x-uh'), raf = 0, px = 0, py = 0;
    host.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * 2 - 1; py = (e.clientY - r.top) / r.height * 2 - 1;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; col.style.setProperty('--px', px.toFixed(3)); col.style.setProperty('--py', py.toFixed(3)); });
    }, { passive: true });
    host.addEventListener('pointerleave', function () { col.style.setProperty('--px', 0); col.style.setProperty('--py', 0); });
  }
})();
