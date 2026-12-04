/* Ukázky automatizace: 4 animované scénáře s demo daty (nic se neodesílá). */
(function () {
  'use strict';
  var d = document, RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nf = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 });
  var kc = function (v) { return nf.format(Math.round(v)) + ' Kč'; };
  var h = function (tag, cls, html, parent) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var SC = [
    { id: 'robot', name: 'Robot vyplní formulář', lead: 'Starý program bez napojení? Robot se jednou naučí, kam kliknout a co napsat, a pak přepisuje objednávky z e-mailu sám. Na vzdálené ploše, ve dne i v noci.',
      steps: ['Přijde objednávka e-mailem', 'Robot otevře program na vzdálené ploše', 'Vyplní pole podle naučeného postupu', 'Zkontroluje součet a uloží', 'Zapíše výsledek do deníku'], stat: ['Ručně 6 min', 'Robot 40 s'] },
    { id: 'feed', name: 'Feed dodavatele → katalog', lead: 'Dodavatel pošle ceník a sklad jako XML. Každou noc se načte, přepočítá na vaše ceny s marží a zaktualizuje e-shop. Nové zboží přibude, vyprodané se schová.',
      steps: ['Stažení feedu dodavatele', 'Párování s katalogem podle kódu', 'Přepočet ceny: nákup + marže, zaokrouhlení', 'Aktualizace skladu a dostupnosti', 'Souhrn změn e-mailem'], stat: ['Ručně 2 h denně', 'Automaticky 3 min'] },
    { id: 'ceny', name: 'Hlídání cen konkurence', lead: 'Robot projde ceny u konkurence, porovná je s vašimi a když se něco změní, pošle upozornění s návrhem nové ceny. Rozhodnutí zůstává na vás.',
      steps: ['Projití cen u konkurence', 'Porovnání s vaším ceníkem', 'Konkurence zlevnila: výpočet návrhu', 'Upozornění do telefonu', 'Po schválení se cena upraví'], stat: ['Ručně 1 h týdně', 'Automaticky každé ráno'] },
    { id: 'tok', name: 'Objednávka → faktura → e-mail', lead: 'Objednávka z e-shopu projde celým tokem sama: vystaví se faktura, odečte sklad, zákazník dostane potvrzení a vy oznámení do telefonu.',
      steps: ['Nová objednávka z e-shopu', 'Faktura v PDF', 'Odečtení skladu', 'Potvrzení zákazníkovi', 'Oznámení do telefonu'], stat: ['Ručně 8 min', 'Automaticky 5 s'] }
  ];

  function init(root) {
    if (!root || root.dataset.on) return;
    root.dataset.on = '1';
    var cur = 0, run = 0, paused = false, vis = false, waiters = [];
    root.innerHTML = '';
    var tabs = h('div', 'au-tabs', null, root); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Ukázky automatizace');
    var body = h('div', 'au-body', null, root);
    var stage = h('div', 'au-stage', null, body); stage.id = 'au-panel'; stage.setAttribute('role', 'tabpanel');
    var side = h('div', 'au-side', null, body);
    var lead = h('p', 'au-lead', '', side), ol = h('ol', 'au-steps', null, side), stat = h('p', 'au-stat', '', side);
    var ctl = h('div', 'au-ctl', null, side);
    var bPlay = h('button', 's-btn sm line', 'Pozastavit', ctl); bPlay.type = 'button';
    var bAgain = h('button', 's-btn sm line', 'Přehrát znovu', ctl); bAgain.type = 'button';
    var live = h('p', 'au-live t-msg', '', side); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
    var tb = SC.map(function (s, i) {
      var b = h('button', '', '<span>' + String(i + 1).padStart(2, '0') + '</span>' + esc(s.name), tabs);
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'au-panel'); b.id = 'au-t-' + s.id;
      b.addEventListener('click', function () { show(i); });
      b.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); show((i + k + SC.length) % SC.length); tb[cur].focus(); } });
      return b;
    });

    // časování, které jde zrušit i pozastavit
    function wait(ms, my) {
      return new Promise(function (res, rej) {
        var left = RM ? 0 : ms, last = performance.now();
        (function tick() {
          if (my !== run) return rej('stop');
          var now = performance.now(); if (!paused && vis) left -= now - last; last = now;
          if (left <= 0) return res();
          requestAnimationFrame(tick);
        })();
      });
    }
    function step(i) { [].forEach.call(ol.children, function (li, k) { li.className = k < i ? 'done' : k === i ? 'on' : ''; }); if (SC[cur].steps[i]) live.textContent = SC[cur].steps[i]; }
    function flash(e) { e.classList.remove('au-flash'); void e.offsetWidth; e.classList.add('au-flash'); }
    function pos(e) { var a = e.getBoundingClientRect(), b = stage.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; }
    function type(input, text, my, speed) {
      var k = 0; input.classList.add('au-focus');
      return (function next() {
        if (k > text.length) { input.classList.remove('au-focus'); return Promise.resolve(); }
        input.textContent = text.slice(0, k++);
        return wait(speed || 45, my).then(next);
      })();
    }
    function tween(e, a, b, ms, fmt) {
      var t0 = performance.now();
      if (RM) { e.textContent = fmt(b); return; }
      (function f(t) { var k = Math.min(1, (t - t0) / ms), q = 1 - Math.pow(1 - k, 3); e.textContent = fmt(a + (b - a) * q); if (k < 1) requestAnimationFrame(f); })(t0);
    }
    function toast(host, title, text, cls) {
      var t = h('div', 'au-toast ' + (cls || ''), '<i aria-hidden="true"></i><b>' + esc(title) + '</b><span>' + esc(text) + '</span>', host);
      requestAnimationFrame(function () { t.classList.add('in'); });
      return t;
    }

    // ---------- 1) robot na vzdálené ploše ----------
    function robot(my) {
      stage.innerHTML = '<div class="au-rdp"><div class="au-mail"><p class="au-cap">Doručená pošta</p><div class="au-msg"><b>Objednávka č. 2381</b><small>od: nakup@odberatel.example</small>' +
        '<dl><dt>Odběratel</dt><dd>Odběratel 1042</dd><dt>IČO</dt><dd>12345678</dd><dt>Položka</dt><dd>Paleta A4 papíru</dd><dt>Množství</dt><dd>12</dd><dt>Dodat</dt><dd>15. 1.</dd></dl></div></div>' +
        '<div class="au-win"><div class="au-bar"><i></i><i></i><i></i><span>Vzdálená plocha · Objednávkový program</span></div><div class="au-form">' +
        ['Odběratel', 'IČO', 'Položka', 'Množství', 'Cena/ks', 'Dodat'].map(function (l, i) { return '<label><span>' + l + '</span><output data-f="' + i + '"></output></label>'; }).join('') +
        '<p class="au-sum">Celkem: <b data-sum>0 Kč</b></p><button type="button" tabindex="-1" class="au-save">Uložit</button></div></div>' +
        '<svg class="au-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 9-6.5 1.6L16 20l-3 1.4-3.4-7.3L4 18z"/></svg><div class="au-log"></div></div>';
      var cur = stage.querySelector('.au-cur'), F = stage.querySelectorAll('output'), msg = stage.querySelector('.au-msg'), log = stage.querySelector('.au-log');
      var move = function (e) { var p = pos(e); cur.style.transform = 'translate(' + (p.x - 4) + 'px,' + (p.y - 2) + 'px)'; return wait(650, my); };
      var V = ['Odběratel 1042', '12345678', 'Paleta A4 papíru', '12', '1 190', '15. 1. 2027'];
      cur.style.transform = 'translate(40px,40px)';
      step(0);
      return wait(500, my).then(function () { msg.classList.add('in'); return wait(1100, my); })
        .then(function () { step(1); stage.querySelector('.au-win').classList.add('in'); return wait(900, my); })
        .then(function () { step(2); var p = Promise.resolve(); V.forEach(function (v, i) { p = p.then(function () { return move(F[i]); }).then(function () { return type(F[i], v, my, i === 2 ? 35 : 55); }); }); return p; })
        .then(function () { step(3); var s = stage.querySelector('[data-sum]'); tween(s, 0, 12 * 1190, 700, kc); flash(s); return wait(900, my); })
        .then(function () { return move(stage.querySelector('.au-save')); })
        .then(function () { var b = stage.querySelector('.au-save'); b.classList.add('press'); return wait(250, my).then(function () { b.classList.remove('press'); b.textContent = 'Uloženo ✓'; b.classList.add('ok'); return wait(700, my); }); })
        .then(function () { step(4); h('p', '', '<time>' + new Date().toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }) + '</time> Objednávka 2381 zapsána · 38 s · bez chyby', log); log.classList.add('in'); return wait(2600, my); });
    }

    // ---------- 2) feed dodavatele ----------
    var ITEMS = [['Baterie 12 V 9 Ah', 'B-1209', 612, 14], ['Řetězová sada 520', 'R-520', 1390, 6], ['Brzdové destičky', 'BD-31', 289, 40], ['Olejový filtr', 'OF-204', 96, 120], ['Zapalovací svíčka', 'ZS-8', 74, 0], ['Rukavice letní', 'RK-L', 520, 9]];
    function feed(my) {
      stage.innerHTML = '<div class="au-feed"><div class="au-code"><p class="au-cap">feed-dodavatele.xml</p><pre></pre></div><div class="au-cat"><p class="au-cap">Katalog e-shopu <span class="au-cnt"><b data-n="new">0</b> nové · <b data-n="chg">0</b> změněné ceny · <b data-n="out">0</b> vyprodané</span></p><div class="au-grid"></div></div></div>';
      var pre = stage.querySelector('pre'), grid = stage.querySelector('.au-grid'), n = { new: 0, chg: 0, out: 0 };
      var bump = function (k) { n[k]++; var e = stage.querySelector('[data-n=' + k + ']'); e.textContent = n[k]; flash(e); };
      step(0);
      var p = wait(400, my).then(function () { step(1); });
      ITEMS.forEach(function (it, i) {
        p = p.then(function () {
          var line = h('code', '', '&lt;item code="' + it[1] + '"&gt;&lt;name&gt;' + esc(it[0]) + '&lt;/name&gt;&lt;price&gt;' + it[2] + '&lt;/price&gt;&lt;stock&gt;' + it[3] + '&lt;/stock&gt;&lt;/item&gt;', pre);
          line.classList.add('in'); pre.scrollTop = pre.scrollHeight;
          return wait(420, my).then(function () {
            if (i === 1) step(2); if (i === 3) step(3);
            var sell = Math.ceil(it[2] * 1.28 / 10) * 10 - 1, old = i % 3 === 1 ? sell + 40 : 0;
            var c = h('div', 'au-card' + (it[3] ? '' : ' out'), '<i style="--h:' + (i * 57 % 360) + '"></i><b>' + esc(it[0]) + '</b><small>' + it[1] + '</small><span class="au-pr"></span><em>' + (it[3] ? 'Skladem ' + it[3] + ' ks' : 'Vyprodáno') + '</em>', grid);
            requestAnimationFrame(function () { c.classList.add('in'); });
            var pr = c.querySelector('.au-pr');
            if (old) { pr.innerHTML = '<s>' + kc(old) + '</s> <b></b>'; tween(pr.querySelector('b'), old, sell, 600, kc); bump('chg'); }
            else { pr.innerHTML = '<b>' + kc(sell) + '</b>'; bump(it[3] ? 'new' : 'out'); }
            return wait(380, my);
          });
        });
      });
      return p.then(function () { step(4); toast(stage, 'Souhrn odeslán', '2 nové, 2 změněné ceny, 1 vyprodané · 03:12'); return wait(3000, my); });
    }

    // ---------- 3) hlídání cen konkurence ----------
    var PR = [['Baterie 12 V 9 Ah', 789, [799, 829, 779]], ['Řetězová sada 520', 1899, [1949, 1999, 1979]], ['Brzdové destičky', 369, [379, 359, 389]], ['Olejový filtr', 129, [139, 135, 129]], ['Helma integrální', 3490, [3590, 3550, 3690]]];
    function ceny(my) {
      stage.innerHTML = '<div class="au-price"><div class="au-tblw"><p class="au-cap">Ceny dnes v 6:00</p><table class="au-tbl"><thead><tr><th>Produkt</th><th>Vy</th><th>Konk. A</th><th>Konk. B</th><th>Konk. C</th></tr></thead><tbody>' +
        PR.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td class="me">' + kc(r[1]) + '</td>' + r[2].map(function (v) { return '<td>' + kc(v) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table><div class="au-scan" aria-hidden="true"></div></div><div class="au-phone" aria-hidden="true"><div class="au-notch"></div><p class="au-clock">6:02</p></div></div>';
      var rows = stage.querySelectorAll('tbody tr'), scan = stage.querySelector('.au-scan'), phone = stage.querySelector('.au-phone');
      step(0);
      var p = wait(300, my);
      [].forEach.call(rows, function (r, i) {
        p = p.then(function () {
          scan.style.transform = 'translateY(' + (r.offsetTop) + 'px)'; scan.style.height = r.offsetHeight + 'px'; scan.classList.add('in');
          r.classList.add('scan');
          return wait(520, my).then(function () { r.classList.remove('scan'); r.classList.add('seen'); if (i === 1) step(1); });
        });
      });
      return p.then(function () {
        scan.classList.remove('in'); step(2);
        var td = rows[1].children[3]; td.classList.add('drop'); tween(td, 1999, 1849, 800, kc); return wait(1200, my);
      }).then(function () {
        step(3); phone.classList.add('in');
        var t = toast(phone, 'Konkurence zlevnila', 'Řetězová sada 520: Konk. B 1 849 Kč (−8 %). Návrh: 1 869 Kč.', 'warn');
        h('span', 'au-acts', '<u>Nechat</u><u class="yes">Upravit cenu</u>', t);
        return wait(1800, my).then(function () { var y = t.querySelector('.yes'); y.classList.add('press'); return wait(400, my); });
      }).then(function () {
        step(4); var me = rows[1].querySelector('.me'); me.classList.add('upd'); tween(me, 1899, 1869, 700, kc);
        phone.querySelector('.au-toast').classList.add('done'); return wait(3000, my);
      });
    }

    // ---------- 4) objednávka → faktura → e-mail ----------
    var NODES = [['cart', 'Objednávka', '#10 482 · 2 položky · 1 548 Kč'], ['doc', 'Faktura', 'FV-2027-0012.pdf'], ['box', 'Sklad', 'Baterie 12 V 9 Ah: 14 → 13'], ['mail', 'E-mail zákazníkovi', 'Potvrzení + faktura v příloze'], ['bell', 'Oznámení', 'Do telefonu i na hodinky']];
    var ICO = { cart: '<path d="M3 4h2l2.4 10.2a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 8H6"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>', doc: '<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5M9 13h7M9 17h7"/>', box: '<path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>' };
    function tok(my) {
      stage.innerHTML = '<div class="au-flow"><div class="au-rail" aria-hidden="true"><i></i><b class="au-dot"></b></div>' + NODES.map(function (n) {
        return '<div class="au-node"><span class="au-ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[n[0]] + '</svg></span><b>' + n[1] + '</b><small>' + esc(n[2]) + '</small></div>'; }).join('') + '</div>';
      var nodes = stage.querySelectorAll('.au-node'), dot = stage.querySelector('.au-dot'), fill = stage.querySelector('.au-rail i'), flow = stage.querySelector('.au-flow');
      var p = wait(300, my);
      [].forEach.call(nodes, function (nd, i) {
        p = p.then(function () {
          step(i);
          var k = i / (nodes.length - 1), vert = flow.clientWidth < 560;
          dot.style[vert ? 'top' : 'left'] = (k * 100) + '%'; dot.style[vert ? 'left' : 'top'] = '';
          fill.style.setProperty('--k', k);
          return wait(450, my).then(function () { nd.classList.add('on'); return wait(650, my); });
        });
      });
      return p.then(function () { toast(stage, 'Objednávka #10 482 vyřízena', 'Za 5 s, bez jediného kliknutí', 'ok'); return wait(3200, my); });
    }

    var RUN = [robot, feed, ceny, tok];
    function play() {
      var my = ++run, s = SC[cur];
      lead.textContent = s.lead;
      ol.innerHTML = s.steps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      stat.innerHTML = '<span>' + s.stat[0] + '</span><b>' + s.stat[1] + '</b>';
      stage.dataset.s = s.id;
      RUN[cur](my).then(function () { if (my === run) { step(99); if (RM) { live.textContent = 'Hotovo.'; return; } return wait(600, my).then(play); } }).catch(function () {});
    }
    function show(i) {
      cur = i; paused = false; bPlay.textContent = 'Pozastavit';
      tb.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      stage.setAttribute('aria-labelledby', tb[i].id);
      if (d.startViewTransition && !RM && vis) { var v = d.startViewTransition(play); v.ready.catch(function () {}); v.finished.catch(function () {}); } else play();
    }
    bPlay.addEventListener('click', function () { paused = !paused; bPlay.textContent = paused ? 'Pokračovat' : 'Pozastavit'; root.classList.toggle('paused', paused); });
    bAgain.addEventListener('click', function () { show(cur); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: .15 }).observe(root); else vis = true;
    show(0);
    root.EFL = { show: show, state: function () { return { cur: cur, run: run, paused: paused, vis: vis }; } };
  }
  window.EFLAuto = { init: init };
  [].forEach.call(d.querySelectorAll('.t-auto'), function (r) { if (r.offsetParent !== null || !('IntersectionObserver' in window)) init(r); else { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); init(r); } }); io.observe(r); } });
})();
