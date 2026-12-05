(function () {
  'use strict';
  var d = document, nav = d.querySelector('.x-cats'); if (!nav) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var links = [].slice.call(nav.querySelectorAll('a[data-cat]')), secs = [].slice.call(d.querySelectorAll('.x-cat'));
  var ids = secs.map(function (s) { return s.id; });
  function vt(go) { if (d.startViewTransition && !RM) { var v = d.startViewTransition(go); v.ready.catch(function () {}); v.finished.catch(function () {}); } else go(); }
  function apply(cat, scroll, quiet) {
    var go = function () {
      secs.forEach(function (s) { s.hidden = cat !== 'vse' && s.id !== cat; });
      links.forEach(function (a) { if (a.dataset.cat === cat) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      var on = nav.querySelector('[aria-current]'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' });
    };
    if (quiet) go(); else vt(go);
    if (scroll) { var t = cat === 'vse' ? nav : d.getElementById(cat); var y = t.getBoundingClientRect().top + scrollY - (cat === 'vse' ? 0 : nav.offsetHeight); scrollTo({ top: Math.max(0, cat === 'vse' ? nav.offsetTop - 80 : y + 2), behavior: RM ? 'auto' : 'smooth' }); }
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
