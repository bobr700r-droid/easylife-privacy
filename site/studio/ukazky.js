(function () {
  'use strict';
  var d = document, nav = d.querySelector('.x-cats'); if (!nav) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var links = [].slice.call(nav.querySelectorAll('a[data-cat]')), secs = [].slice.call(d.querySelectorAll('.x-cat'));
  var ids = secs.map(function (s) { return s.id; });
  function vt(go) { if (d.startViewTransition && !RM) { var v = d.startViewTransition(go); v.ready.catch(function () {}); v.finished.catch(function () {}); } else go(); }
  // posun až po přepnutí sekcí (dřív se cíl počítal ještě se všemi sekcemi → po skrytí ostatních stránka skončila dole)
  function toCat(cat, smooth) {
    var t = cat === 'vse' ? nav : d.getElementById(cat); if (!t) return;
    var y = cat === 'vse' ? nav.offsetTop - 80 : t.getBoundingClientRect().top + scrollY - nav.offsetHeight + 2;
    scrollTo({ top: Math.max(0, Math.round(y)), behavior: smooth && !RM ? 'smooth' : 'auto' });
  }
  function apply(cat, scroll, quiet) {
    var go = function () {
      secs.forEach(function (s) { s.hidden = cat !== 'vse' && s.id !== cat; });
      links.forEach(function (a) { if (a.dataset.cat === cat) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      // jen vodorovně v liště (scrollIntoView posouval i stránku, když lišta ještě nebyla vidět – na mobilu skok pod úvod)
      var on = nav.querySelector('[aria-current]'), box = nav.querySelector('.x-cats-in');
      if (on && box && box.scrollTo) box.scrollTo({ left: on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2, behavior: RM || quiet ? 'auto' : 'smooth' });
    };
    if (quiet || !d.startViewTransition || RM) { go(); if (scroll) toCat(cat, !quiet); return; }
    var v = d.startViewTransition(go); v.ready.catch(function () {});
    var done = false, after = function () { if (done) return; done = true; if (scroll) toCat(cat, true); };
    v.finished.then(after, after);
  }
  function fromHash() { var h = decodeURIComponent(location.hash.slice(1)); if (h === 'reference') return 'weby'; return ids.indexOf(h) >= 0 ? h : 'vse'; }
  links.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var c = a.dataset.cat; history.replaceState(null, '', c === 'vse' ? location.pathname : '#' + c); apply(c, true); }); });
  addEventListener('hashchange', function () { apply(fromHash(), true); });
  var first = fromHash(); apply(first, false, true);
  if (location.hash === '#reference') setTimeout(function () { var r = d.getElementById('reference'); r && r.scrollIntoView(); }, 50);
  else if (first !== 'vse') setTimeout(function () { apply(first, true, true); }, 60);
  // stav sticky lišty
  if ('IntersectionObserver' in window) { var s = d.createElement('div'); nav.parentNode.insertBefore(s, nav); new IntersectionObserver(function (es) { nav.classList.toggle('stuck', !es[0].isIntersecting); }).observe(s); }
  // filtr aplikací
  var chips = d.querySelector('.x-chips');
  if (chips) chips.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    [].forEach.call(chips.children, function (x) { x.setAttribute('aria-pressed', x === b); });
    var go = function () { [].forEach.call(d.querySelectorAll('.x-app'), function (f) { f.hidden = b.dataset.f !== 'all' && f.dataset.biz !== b.dataset.f; }); };
    vt(go);
  });
  // aplikace: klepnutím na zařízení snímek ve velkém
  var trio = d.querySelectorAll('.x-trio .x-dev');
  if (trio.length && window.HTMLDialogElement) {
    var dlg = d.createElement('dialog'); dlg.className = 'x-lb'; dlg.innerHTML = '<button type="button" class="x-lb-x" aria-label="Zavřít">×</button><img alt="">';
    d.body.appendChild(dlg);
    var big = dlg.querySelector('img');
    dlg.addEventListener('click', function (e) { if (e.target !== big) dlg.close(); });
    [].forEach.call(trio, function (el) {
      el.setAttribute('role', 'button'); el.tabIndex = 0;
      var open = function () { var im = el.querySelector('img'); big.src = im.currentSrc || im.src; big.alt = im.alt; dlg.showModal(); };
      el.addEventListener('click', open);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }
})();
