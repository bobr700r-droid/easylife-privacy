/* EasyForLife – redesign 2026-12, kolo 2: vzhled (systém/světlý/tmavý), výběr jazyka, plynulý scroll,
   stavba úvodu „Od prázdné stránky“ řízená scrollem, přilepená scéna ukázek, čísla. Vlastní kód bez knihoven.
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

  // ---------- úvod „Od prázdné stránky“: --p podle scrollu, kroky a rozsvícení ----------
  var B = d.querySelector('[data-build]');
  if (B && !RM && innerHeight >= 520) {
    B.classList.add('on');
    var steps = qa('.rd-steps li', B), TH = [0, .14, .34, .54, .78], lastP = -1;
    var stick = B.querySelector('.rd-b-stick');
    frames.push(function () {
      var r = B.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var span = B.offsetHeight - stick.offsetHeight;
      var p = span > 0 ? clamp(((hdrBox ? hdrBox.offsetHeight : 0) - r.top) / span, 0, 1) : 1;
      if (Math.abs(p - lastP) < .0005) return; lastP = p;
      B.style.setProperty('--p', p.toFixed(4));
      B.classList.toggle('lit', p >= .8);
      var cur = 0; for (var i = 0; i < TH.length; i++) if (p >= TH[i] + (i ? .02 : 0)) cur = i;
      steps.forEach(function (li, i) { li.classList.toggle('cur', i === cur && p > .01); li.classList.toggle('done', i < cur); });
    });
  }

  // ---------- ukázky: přilepená scéna (desktop) ----------
  var S = d.querySelector('.rd-show');
  if (S && !RM && 'IntersectionObserver' in W) {
    var g = S.querySelector('.rd-show-g'), items = qa('.rd-si', S), stage = null, frs = [], num = null, cur = 0;
    var act = function (i) {
      cur = i;
      items.forEach(function (li, k) { li.classList.toggle('act', k === i); });
      frs.forEach(function (f, k) { f.classList.toggle('act', k === i); });
      if (num) num.innerHTML = '<b>' + (i < 9 ? '0' : '') + (i + 1) + '</b> / ' + (items.length < 10 ? '0' : '') + items.length;
    };
    var build = function () {
      var want = innerWidth >= 1000 && innerHeight >= 600;
      if (want === !!stage) return;
      if (want) {
        stage = d.createElement('div'); stage.className = 'rd-stage'; stage.setAttribute('aria-hidden', 'true');
        frs = items.map(function (li) { var f = li.querySelector('.rd-fr').cloneNode(true); stage.appendChild(f); return f; });
        num = d.createElement('p'); num.className = 'rd-stage-n'; stage.appendChild(num);
        g.appendChild(stage); S.classList.add('on'); act(cur);
      } else { stage.remove(); stage = null; frs = []; num = null; S.classList.remove('on'); }
    };
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) act(items.indexOf(e.target)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    items.forEach(function (li) { sio.observe(li); });
    build(); W.addEventListener('resize', build);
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
  requestAnimationFrame(loop);
})();
