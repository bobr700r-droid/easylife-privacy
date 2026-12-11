(function () {
  'use strict';
  var I = window.BUJ_ILL;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var kc = function (n) { return n.toLocaleString('cs-CZ') + ' Kč'; };
  var MES = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
  var MES6 = ['lednu', 'únoru', 'březnu', 'dubnu', 'květnu', 'červnu', 'červenci', 'srpnu', 'září', 'říjnu', 'listopadu', 'prosinci'];
  var MESK = ['led', 'úno', 'bře', 'dub', 'kvě', 'čvn', 'čvc', 'srp', 'zář', 'říj', 'lis', 'pro'];

  /* ---------- data ---------- */
  var P = [
    { id: 'kulicka', ill: 'tomato', druh: 'Rajče keříčkové', name: 'Hanácká kulička', cat: 'zelenina', balkon: true, price: 59, col: 'red', semen: 25,
      txt: 'Cherry rajčátka velká jako kulička na hraní. Keřík do 60 cm, nepotřebuje vyštipovat. Na balkoně ti dá kýbl rajčat do září.', lat: 'Solanum lycopersicum', pre: [3, 4], sow: [5, 5], har: [7, 9], tip: 'Kolíček stačí. Hlavně nezalévej na listy.' },
    { id: 'srdce', ill: 'heart', druh: 'Rajče tyčkové', name: 'Prababiččino srdce', cat: 'zelenina', balkon: false, price: 69, col: 'purple', semen: 15,
      txt: 'Masité rajče ve tvaru srdce, jeden plod klidně 400 g. Na chleba s máslem a solí. Babička Ludmila ho pěstovala v Kostelci od roku 1958.', lat: 'Solanum lycopersicum', pre: [2, 3], sow: [5, 5], har: [8, 9], tip: 'Tyč aspoň 1,8 m. A trpělivost.' },
    { id: 'olga', ill: 'kohlrabi', druh: 'Kedluben', name: 'Fialová Olga', cat: 'zelenina', balkon: true, price: 49, col: 'red', semen: 120,
      txt: 'Fialová, sladká a ani v srpnu nezdřevnatí. Olga se dá sít třikrát za sezónu, takže máš kedlubny od června do října.', lat: 'Brassica oleracea var. gongylodes', pre: [3, 3], sow: [4, 7], har: [5, 10], tip: 'Sklízej, když je velká jako tenisák.' },
    { id: 'mrkev', ill: 'carrot', druh: 'Mrkev', name: 'Kroměřížská tlustá', cat: 'zelenina', balkon: false, price: 49, col: 'purple', semen: 400,
      txt: 'Krátká, tlustá a sladká. Zvládne i těžší hanáckou hlínu, kde dlouhé mrkve končí jako vývrtka.', lat: 'Daucus carota', pre: null, sow: [3, 6], har: [7, 10], tip: 'Sej s ředkvičkou – ta ti ukáže řádek.' },
    { id: 'kuba', ill: 'pea', druh: 'Hrách cukrový', name: 'Cukrový Kuba', cat: 'zelenina', balkon: true, price: 55, col: 'cream', semen: 40,
      txt: 'Lusky se jedí celé, rovnou ze záhonu. Děti je sní dřív, než dojdeš do kuchyně. Pnoucí, do 1,2 m.', lat: 'Pisum sativum var. saccharatum', pre: null, sow: [3, 5], har: [6, 7], tip: 'Mřížka nebo plot. Na balkoně stačí provázek.' },
    { id: 'bara', ill: 'pepper', druh: 'Paprika chilli', name: 'Ostrá Bára', cat: 'zelenina', balkon: true, price: 65, col: 'purple', semen: 20,
      txt: 'Malé rudé lusky, pálivost tak akorát na guláš – ne na hasiče. Krásná i v květináči na okně.', lat: 'Capsicum annuum', pre: [2, 3], sow: [5, 5], har: [8, 10], tip: 'Klíčí pomalu. Teplo a 14 dní klidu.' },
    { id: 'honza', ill: 'pumpkin', druh: 'Dýně hokaido', name: 'Hloupý Honza', cat: 'zelenina', balkon: false, price: 89, col: 'red', semen: 8,
      txt: 'Oranžová hokaido, sladká jako kaštan. Roste, kam ji necháš – a pak ještě o kus dál. Vydrží ve sklepě do března.', lat: 'Cucurbita maxima', pre: [4, 4], sow: [5, 5], har: [9, 10], tip: 'Dej jí kompost a metr prostoru. Nebo dva.' },
    { id: 'citronka', ill: 'basil', druh: 'Bazalka citronová', name: 'Prostějovská citronka', cat: 'bylinky', balkon: true, price: 52, col: 'cream', semen: 150,
      txt: 'Bazalka, co voní po citronu. Do limonády, k rybě a na rajčata. Na parapetu vydrží do prvních mrazíků.', lat: 'Ocimum × citriodorum', pre: [3, 4], sow: [5, 6], har: [6, 9], tip: 'Štípej vršky, ať se větví.' },
    { id: 'mata', ill: 'mint', druh: 'Máta peprná', name: 'Dědova čajová', cat: 'bylinky', balkon: true, price: 59, col: 'red', semen: 200,
      txt: 'Děda Alois ji měl za stodolou čtyřicet let. Silná, svěží, na čaj i do mojita. Vytrvalá – zasadíš jednou.', lat: 'Mentha × piperita', pre: [3, 3], sow: [4, 5], har: [6, 9], tip: 'Do květináče. Jinak ti sežere záhon.' },
    { id: 'vasek', ill: 'dill', druh: 'Kopr', name: 'Okurkový Vašek', cat: 'bylinky', balkon: true, price: 49, col: 'purple', semen: 300,
      txt: 'Vysoký kopr s velkými okolíky – přesně ten, co patří do sklenice k okurkám. A do koprovky, samozřejmě.', lat: 'Anethum graveolens', pre: null, sow: [4, 7], har: [6, 9], tip: 'Sej každé tři týdny, ať ho máš pořád.' },
    { id: 'slunko', ill: 'calendula', druh: 'Měsíček lékařský', name: 'Hanácké slunko', cat: 'kvetiny', balkon: true, price: 49, col: 'cream', semen: 60,
      txt: 'Oranžovožluté květy od června do mrazů. Na mast, do čaje i jen tak do vázy. Vysemení se samo a příští rok je tu zas.', lat: 'Calendula officinalis', pre: null, sow: [3, 5], har: [6, 10], tip: 'Otrhávej odkvetlé – pokvete víc.' },
    { id: 'dlouhan', ill: 'sunflower', druh: 'Slunečnice', name: 'Dlouhán z Dub', cat: 'kvetiny', balkon: false, price: 79, col: 'red', semen: 12,
      txt: 'Obří slunečnice, rekord 3,4 m. Semínka na jaře pro tebe, na podzim pro sýkorky. Děti ji milujou.', lat: 'Helianthus annuus', pre: null, sow: [4, 5], har: [7, 9], tip: 'Ke zdi nebo plotu, ať ji vítr neshodí.' }
  ];
  var byId = {}; P.forEach(function (p, i) { p.order = i; byId[p.id] = p; });

  var SETS = [
    { id: 'set-balkon', name: 'Balkonová', price: 249, ill: ['tomato', 'pepper', 'basil'], items: ['kulicka', 'bara', 'citronka', 'slunko', 'vasek'], note: '5 sáčků, které zvládnou 2 m² betonu na sídlišti. + rozpis, kam co dát.', save: 25 },
    { id: 'set-deti', name: 'Pro děti', price: 229, ill: ['pea', 'pumpkin', 'sunflower'], items: ['kuba', 'honza', 'dlouhan', 'mrkev'], note: '4 odrůdy, co rostou rychle nebo hodně. Navíc papírový metr na slunečnici a samolepky na cedulky.', save: 43 },
    { id: 'set-caj', name: 'Čajová zahrádka', price: 189, ill: ['mint', 'calendula', 'chamomile'], items: ['mata', 'slunko', 'citronka'], note: 'Máta, měsíček, citronová bazalka – a heřmánek Babka Anča, který jinde nekoupíš.', save: 0, bonus: 'heřmánek Babka Anča' }
  ];
  var setById = {}; SETS.forEach(function (s) { setById[s.id] = s; });

  /* ---------- ilustrace do slotů ---------- */
  $$('.ill-slot').forEach(function (el) { el.innerHTML = I.svg(el.getAttribute('data-ill')); });

  /* ---------- úvod: oči sledují kurzor, listy se vlní, zelenina mluví ---------- */
  var bed = $('#bed'), bubble = $('#bubble');
  var eyes = [];
  function collectEyes(root) {
    $$('.eye', root).forEach(function (g) { eyes.push({ g: g, p: g.querySelector('.pupil'), svg: g.ownerSVGElement }); });
  }
  collectEyes(bed);
  var mx = -1, my = -1, ticking = false;
  function track() {
    ticking = false;
    eyes.forEach(function (e) {
      if (!e.svg.isConnected) return;
      var r = e.svg.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var sc = r.width / 200;
      var ex = r.left + (+e.g.getAttribute('data-x')) * sc, ey = r.top + (+e.g.getAttribute('data-y')) * sc;
      var dx = mx - ex, dy = my - ey, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var k = Math.min(1, d / 160) * 4.2;
      e.p.setAttribute('transform', 'translate(' + (dx / d * k).toFixed(2) + ' ' + (dy / d * k).toFixed(2) + ')');
    });
  }
  if (!RM) {
    window.addEventListener('pointermove', function (ev) {
      mx = ev.clientX; my = ev.clientY;
      if (!ticking) { ticking = true; requestAnimationFrame(track); }
    }, { passive: true });
    /* mrkání */
    setInterval(function () {
      var e = eyes[Math.floor(Math.random() * eyes.length)];
      if (!e) return;
      var veg = e.g.closest('.veg, .panel'); if (!veg) return;
      veg.classList.add('blink'); setTimeout(function () { veg.classList.remove('blink'); }, 180);
    }, 1700);
  }
  var bubbleT;
  $$('.veg', bed).forEach(function (v) {
    v.addEventListener('click', function () {
      v.classList.remove('poke'); void v.offsetWidth; v.classList.add('poke');
      bubble.textContent = v.getAttribute('data-say');
      var br = bed.getBoundingClientRect(), vr = v.getBoundingClientRect();
      var x = Math.max(8, Math.min(br.width - 230, vr.left - br.left + vr.width / 2 - 110));
      bubble.style.left = x + 'px';
      bubble.style.top = Math.max(0, vr.top - br.top - 70) + 'px';
      bubble.classList.add('on');
      clearTimeout(bubbleT); bubbleT = setTimeout(function () { bubble.classList.remove('on'); }, 3800);
    });
    v.addEventListener('animationend', function () { v.classList.remove('poke'); });
  });

  /* ---------- katalog ---------- */
  var state = { cat: 'all', balkon: false, sort: 'doporucene' };
  var listEl = $('#packets');
  var ROT = [-3, 2, -1.5, 3, -2.5, 1, 2.5, -1, 1.5, -3.5, 3.5, -2];

  // změna filtru/řazení/kalendáře jako View Transition – sáčky se přeskládají na nová místa
  var vt = function (fn) {
    if (!document.startViewTransition || RM || document.hidden) { fn(); return; }
    listEl.classList.add('vt');
    var done = function () { listEl.classList.toggle('vt', false); };
    document.startViewTransition(fn).finished.then(done, done);
  };
  function firstMonth(p) { return Math.min(p.pre ? p.pre[0] : 13, p.sow[0]); }
  function renderPackets() {
    var items = P.filter(function (p) {
      return (state.cat === 'all' || p.cat === state.cat) && (!state.balkon || p.balkon);
    });
    var s = state.sort;
    items.sort(function (a, b) {
      if (s === 'cena-up') return a.price - b.price || a.order - b.order;
      if (s === 'cena-down') return b.price - a.price || a.order - b.order;
      if (s === 'abc') return a.name.localeCompare(b.name, 'cs');
      if (s === 'vysev') return firstMonth(a) - firstMonth(b) || a.order - b.order;
      return a.order - b.order;
    });
    $('#count').textContent = items.length
      ? 'Ukazuju ' + items.length + ' z 12 odrůd'
      : 'Tohle kombo nemáme. Zkus jiný filtr – nebo si pořiď zahradu.';
    listEl.innerHTML = items.map(function (p, i) {
      return '<li class="pkt pkt-' + p.col + '" style="--r:' + ROT[(p.order) % ROT.length] + 'deg;--i:' + i + ';view-transition-name:pkt-' + p.id + '">' +
        '<button type="button" class="pkt-open" data-open="' + p.id + '">' +
        '<span class="pkt-crimp" aria-hidden="true"></span>' +
        '<span class="pkt-brand" aria-hidden="true">Bujarka · ' + String(p.order + 1).padStart(2, '0') + '</span>' +
        I.svg(p.ill, null, 'pkt-ill') +
        '<span class="pkt-druh">' + p.druh + '</span>' +
        '<span class="pkt-name">' + p.name + '<span class="sr-only"> – otevřít detail</span></span>' +
        (p.balkon ? '<span class="pkt-stamp" aria-hidden="true">na<br>balkon</span>' : '') +
        '</button>' +
        '<div class="pkt-foot"><span class="price">' + kc(p.price) + '</span>' +
        '<button type="button" class="add" data-add="' + p.id + '">Do košíku<span class="sr-only">: ' + p.name + '</span></button></div>' +
        '</li>';
    }).join('');
  }
  $$('.chip').forEach(function (b) {
    b.addEventListener('click', function () {
      state.cat = b.getAttribute('data-cat');
      vt(function () { $$('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); }); renderPackets(); });
    });
  });
  $('#f-balkon').addEventListener('change', function (e) { state.balkon = e.target.checked; vt(renderPackets); });
  $('#f-sort').addEventListener('change', function (e) { state.sort = e.target.value; vt(renderPackets); });

  /* ---------- detail ---------- */
  var detail = $('#detail'), detailIn = $('#detail-in');
  function rangeTxt(r) { if (!r) return '—'; return r[0] === r[1] ? MES[r[0] - 1] : MES[r[0] - 1] + ' – ' + MES[r[1] - 1]; }
  function openDetail(id) {
    var p = byId[id]; if (!p) return;
    detailIn.innerHTML =
      '<div class="panel-head"><p class="d-druh">' + p.druh + ' · <i>' + p.lat + '</i></p><button type="button" class="x" data-close aria-label="Zavřít detail">×</button></div>' +
      '<div class="d-art d-' + p.col + '">' + I.svg(p.ill, p.druh + ' ' + p.name + ' – ilustrace') + '</div>' +
      '<h2 id="d-title" class="h3">' + p.name + '</h2>' +
      '<p class="d-txt">' + p.txt + '</p>' +
      '<dl class="d-facts">' +
      '<div><dt>Předpěstovat</dt><dd>' + rangeTxt(p.pre) + '</dd></div>' +
      '<div><dt>Ven</dt><dd>' + rangeTxt(p.sow) + '</dd></div>' +
      '<div><dt>' + (p.cat === 'kvetiny' ? 'Kvete' : 'Sklizeň') + '</dt><dd>' + rangeTxt(p.har) + '</dd></div>' +
      '<div><dt>V sáčku</dt><dd>cca ' + p.semen + ' semen</dd></div>' +
      '</dl>' +
      '<p class="d-tip"><b>Jarmila radí:</b> ' + p.tip + '</p>' +
      '<div class="d-buy"><span class="price big">' + kc(p.price) + '</span><button type="button" class="add big" data-add="' + p.id + '">Do košíku<span class="sr-only">: ' + p.name + '</span></button></div>';
    eyes = eyes.filter(function (e) { return e.svg.isConnected; });
    collectEyes(detailIn);
    openPanel(detail);
  }

  /* panely (dialog) */
  var lastFocus;
  function openPanel(d) {
    if (d.open) return;
    lastFocus = document.activeElement;
    d.showModal();
    document.documentElement.classList.add('locked');
  }
  function closePanel(d) {
    if (!d.open) return;
    if (RM) { d.close(); return; }
    d.classList.add('closing');
    setTimeout(function () { d.classList.remove('closing'); d.close(); }, 220);
  }
  $$('dialog.panel').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-close]')) closePanel(d);
    });
    d.addEventListener('cancel', function (e) { e.preventDefault(); closePanel(d); });
    d.addEventListener('close', function () {
      if (!$('dialog[open]')) document.documentElement.classList.remove('locked');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
  });

  /* ---------- košík ---------- */
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem('bujarka-kosik') || '{}') || {}; } catch (e) { cart = {}; }
  function save() { try { localStorage.setItem('bujarka-kosik', JSON.stringify(cart)); } catch (e) { /* nic */ } }
  function itemOf(id) { return byId[id] || setById[id]; }
  function subtotal() { var s = 0; Object.keys(cart).forEach(function (id) { var it = itemOf(id); if (it) s += it.price * cart[id]; }); return s; }
  function countAll() { var n = 0; Object.keys(cart).forEach(function (id) { if (itemOf(id)) n += cart[id]; }); return n; }
  var FREE = 500, SHIP = 39;
  var checkout = false, ship = 'dopis';

  function updateBadge() { $('#cart-count').textContent = countAll(); }
  function renderCart() {
    var body = $('#cart-body'), ids = Object.keys(cart).filter(itemOf);
    var sub = subtotal(), left = Math.max(0, FREE - sub);
    if (!ids.length) {
      body.innerHTML = '<div class="empty">' + I.svg('carrot', null, 'empty-ill') + '<p>Prázdno jak na záhoně v lednu.</p><button type="button" class="btn-stamp" data-close data-goto="#seminka">Jdu vybírat</button></div>';
      return;
    }
    var shipCost = ship === 'osobne' ? 0 : (sub >= FREE ? 0 : SHIP);
    var bar = '<div class="free"><p>' + (left ? 'Přihoď ještě <b>' + kc(left) + '</b> a dopis pošleme zdarma.' : '<b>Dopis máš zdarma.</b> Pošťák už si mne ruce.') + '</p>' +
      '<div class="free-bar" role="progressbar" aria-label="Do dopravy zdarma" aria-valuemin="0" aria-valuemax="' + FREE + '" aria-valuenow="' + Math.min(sub, FREE) + '"><span style="width:' + Math.min(100, sub / FREE * 100) + '%"></span></div></div>';
    var lines = '<ul class="lines">' + ids.map(function (id) {
      var it = itemOf(id), isSet = !!setById[id];
      return '<li class="line"><span class="line-ill">' + I.svg(isSet ? it.ill[0] : it.ill) + '</span>' +
        '<span class="line-name"><b>' + (isSet ? 'Sada ' + it.name : it.name) + '</b><small>' + (isSet ? it.items.length + (it.bonus ? ' + 1' : '') + ' sáčky' : it.druh) + ' · ' + kc(it.price) + '</small></span>' +
        '<span class="qty"><button type="button" data-dec="' + id + '" aria-label="Ubrat kus: ' + it.name + '">−</button><output aria-label="Počet kusů">' + cart[id] + '</output><button type="button" data-inc="' + id + '" aria-label="Přidat kus: ' + it.name + '">+</button></span>' +
        '<span class="line-sum">' + kc(it.price * cart[id]) + '</span>' +
        '<button type="button" class="rm" data-rm="' + id + '" aria-label="Odebrat z košíku: ' + it.name + '">odebrat</button></li>';
    }).join('') + '</ul>';
    var sums = '<dl class="sums"><div><dt>Semínka</dt><dd>' + kc(sub) + '</dd></div><div><dt>Doprava ' + (ship === 'osobne' ? '(osobně)' : 'dopisem') + '</dt><dd>' + (shipCost ? kc(shipCost) : 'zdarma') + '</dd></div><div class="tot"><dt>Celkem</dt><dd>' + kc(sub + shipCost) + '</dd></div></dl>';
    if (!checkout) {
      body.innerHTML = bar + lines + sums + '<button type="button" class="btn-stamp wide" id="to-checkout">K pokladně</button>';
      return;
    }
    body.innerHTML = '<button type="button" class="back" id="to-cart">← zpátky do košíku</button>' + bar +
      '<form class="co" id="co-form" novalidate>' +
      '<fieldset><legend>Doprava</legend>' +
      '<label class="radio"><input type="radio" name="ship" value="dopis"' + (ship === 'dopis' ? ' checked' : '') + '> Dopisem do schránky – ' + (sub >= FREE ? 'zdarma' : '39 Kč') + ' <small>2–4 dny, sáčky jsou ploché</small></label>' +
      '<label class="radio"><input type="radio" name="ship" value="osobne"' + (ship === 'osobne' ? ' checked' : '') + '> Osobně ve Slatinicích – 0 Kč <small>středa 15–18 h</small></label>' +
      '</fieldset>' +
      '<div class="fld"><label for="co-name">Jméno a příjmení</label><input id="co-name" name="name" autocomplete="name" required></div>' +
      '<div class="fld"><label for="co-mail">E-mail</label><input id="co-mail" name="email" type="email" autocomplete="email" required></div>' +
      (ship === 'dopis' ? '<div class="fld"><label for="co-addr">Ulice a číslo</label><input id="co-addr" name="addr" autocomplete="street-address" required></div>' +
        '<div class="fld two"><div><label for="co-psc">PSČ</label><input id="co-psc" name="psc" autocomplete="postal-code" inputmode="numeric" required></div><div><label for="co-city">Obec</label><input id="co-city" name="city" autocomplete="address-level2" required></div></div>' : '') +
      '<fieldset><legend>Platba</legend><label class="radio"><input type="radio" name="pay" value="qr" checked> QR platba po objednání</label><label class="radio"><input type="radio" name="pay" value="karta"> Kartou online</label></fieldset>' +
      sums +
      '<p class="co-err" id="co-err" role="alert"></p>' +
      '<button type="submit" class="btn-stamp wide">Objednat za ' + kc(sub + shipCost) + '</button>' +
      '<p class="co-note">Jde o ukázku – nic se neodešle ani nezaplatí.</p>' +
      '</form>';
  }
  function setQty(id, n) {
    if (n <= 0) delete cart[id]; else cart[id] = Math.min(99, n);
    save(); updateBadge(); renderCart();
  }
  $('#cart-body').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-inc') || t.hasAttribute('data-dec')) {
      var at = t.hasAttribute('data-inc') ? 'data-inc' : 'data-dec', id = t.getAttribute(at);
      setQty(id, cart[id] + (at === 'data-inc' ? 1 : -1));
      var nb = $('#cart-body [' + at + '="' + id + '"]') || $('#cart-body button'); if (nb) nb.focus();
    }
    else if (t.hasAttribute('data-rm')) { var nm = itemOf(t.getAttribute('data-rm')).name; setQty(t.getAttribute('data-rm'), 0); say('Odebráno: ' + nm); var fb = $('#cart-body button'); if (fb) fb.focus(); }
    else if (t.id === 'to-checkout') { checkout = true; renderCart(); var f = $('#co-name'); if (f) f.focus(); }
    else if (t.id === 'to-cart') { checkout = false; renderCart(); }
    else if (t.hasAttribute('data-goto')) { setTimeout(function () { var g = $(t.getAttribute('data-goto')); if (g) g.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }, 240); }
  });
  $('#cart-body').addEventListener('change', function (e) {
    if (e.target.name === 'ship') {
      var vals = {}; $$('#co-form input:not([type=radio])').forEach(function (i) { vals[i.name] = i.value; });
      ship = e.target.value; renderCart();
      $$('#co-form input:not([type=radio])').forEach(function (i) { if (vals[i.name]) i.value = vals[i.name]; });
      var r = $('#co-form input[name=ship][value=' + ship + ']'); if (r) r.focus();
    }
  });
  $('#cart-body').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, bad = $$('input[required]', f).filter(function (i) { return !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)); });
    $$('input', f).forEach(function (i) { i.removeAttribute('aria-invalid'); });
    if (bad.length) {
      bad.forEach(function (i) { i.setAttribute('aria-invalid', 'true'); });
      $('#co-err').textContent = 'Doplň prosím: ' + bad.map(function (i) { var t = $('label[for=' + i.id + ']').textContent; return t === 'PSČ' ? t : t.toLowerCase(); }).join(', ') + '.';
      bad[0].focus(); return;
    }
    $('#cart-body').innerHTML = '<div class="done">' + I.svg('kohlrabi', null, 'empty-ill') +
      '<h3 class="h3">Díky! Teda… skoro.</h3><p>Tohle je jen ukázkový e-shop. Objednávka se nikam neodeslala a nic jsi neplatil(a). Košík ti necháváme, kdyby sis chtěl(a) hrát dál.</p>' +
      '<button type="button" class="btn-stamp" id="to-cart">Zpátky do košíku</button></div>';
    checkout = false;
    var b = $('#to-cart'); if (b) b.focus();
  });
  $('#cart-btn').addEventListener('click', function () { checkout = false; renderCart(); openPanel($('#cart')); });

  /* přidání: semínko letí do košíku a vyklíčí */
  var sprout = $('#cart-sprout');
  function say(t) { var a = $('#announce'); a.textContent = ''; setTimeout(function () { a.textContent = t; }, 30); }
  function add(id, from) {
    var it = itemOf(id); if (!it) return;
    cart[id] = (cart[id] || 0) + 1; save();
    say('Přidáno do košíku: ' + (setById[id] ? 'sada ' : '') + it.name + '. V košíku ' + (countAll()) + ' ks.');
    var btn = $('#cart-btn');
    if (from) { from.classList.add('added'); setTimeout(function () { from.classList.remove('added'); }, 1300); }
    if (RM || !from || !btn.animate) { updateBadge(); return; }
    var a = from.getBoundingClientRect(), b = btn.getBoundingClientRect();
    var s = document.createElement('span'); s.className = 'flyseed'; s.innerHTML = I.seed;
    s.style.left = (a.left + a.width / 2 - 14) + 'px'; s.style.top = (a.top + a.height / 2 - 14) + 'px';
    document.body.appendChild(s);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + 4 - (a.top + a.height / 2);
    s.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)' },
      { transform: 'translate(' + dx * .5 + 'px,' + (Math.min(dy, 0) * .5 - 120) + 'px) rotate(200deg) scale(1.3)', offset: .45 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(380deg) scale(.6)' }
    ], { duration: 720, easing: 'cubic-bezier(.3,.1,.4,1)' }).onfinish = function () {
      s.remove(); updateBadge();
      btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
      sprout.classList.remove('grow'); void sprout.offsetWidth; sprout.classList.add('grow');
    };
  }
  sprout.innerHTML = '<svg viewBox="0 0 40 50"><path class="sp-stem" d="M20 48 C20 38 20 30 21 20" fill="none" stroke="#24122B" stroke-width="3.5" stroke-linecap="round"/><path class="sp-l" d="M21 24 C12 26 5 20 4 11 C13 11 19 16 21 24Z" fill="#4E9A3C" stroke="#24122B" stroke-width="2.5" stroke-linejoin="round"/><path class="sp-r" d="M21 20 C24 11 31 6 38 7 C37 16 30 21 21 20Z" fill="#9CCB55" stroke="#24122B" stroke-width="2.5" stroke-linejoin="round"/></svg>';

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]');
    if (a) { add(a.getAttribute('data-add'), a); return; }
    var o = e.target.closest('[data-open]');
    if (o) openDetail(o.getAttribute('data-open'));
  });

  /* ---------- sady ---------- */
  $('#set-list').innerHTML = SETS.map(function (s, i) {
    var full = s.items.reduce(function (a, id) { return a + byId[id].price; }, 0);
    return '<li class="set set-' + (i + 1) + '">' +
      '<div class="set-art" aria-hidden="true">' + s.ill.map(function (n, k) { return '<span class="set-ill s' + k + '">' + I.svg(n) + '</span>'; }).join('') + '</div>' +
      '<div class="set-txt"><p class="set-no">Sada č. ' + (i + 1) + '</p><h3 class="set-name">' + s.name + '</h3>' +
      '<p class="set-note">' + s.note + '</p>' +
      '<ul class="set-items">' + s.items.map(function (id) { return '<li><button type="button" class="linkish" data-open="' + id + '">' + byId[id].name + '</button></li>'; }).join('') + (s.bonus ? '<li>' + s.bonus + ' <small>(jen v sadě)</small></li>' : '') + '</ul>' +
      '<div class="set-buy"><span class="price big">' + kc(s.price) + '</span>' + (s.save ? '<span class="set-save">o ' + kc(full - s.price) + ' levněji než zvlášť</span>' : '<span class="set-save">heřmánek navíc</span>') +
      '<button type="button" class="add big" data-add="' + s.id + '">Chci sadu<span class="sr-only">: ' + s.name + '</span></button></div></div></li>';
  }).join('');

  /* ---------- kalendář ---------- */
  var layers = { pre: true, sow: true, har: true };
  var now = new Date().getMonth() + 1, selMonth = now;
  function inR(r, m) { return r && m >= r[0] && m <= r[1]; }
  function renderCal() {
    var t = $('#cal-table');
    var h = '<caption class="sr-only">Kalendář výsevu: odrůdy v řádcích, měsíce ve sloupcích</caption><thead><tr><th scope="col" class="c-name">Odrůda</th>';
    for (var m = 1; m <= 12; m++) {
      h += '<th scope="col" class="c-m' + (m === selMonth ? ' sel' : '') + (m === now ? ' now' : '') + '"><button type="button" data-month="' + m + '" aria-pressed="' + (m === selMonth) + '"><span aria-hidden="true">' + MESK[m - 1] + '</span><span class="sr-only">' + MES[m - 1] + '</span></button></th>';
    }
    h += '</tr></thead><tbody>';
    P.forEach(function (p) {
      h += '<tr><th scope="row" class="c-name"><button type="button" class="linkish" data-open="' + p.id + '">' + p.name + '</button><small>' + p.druh + '</small></th>';
      for (var m = 1; m <= 12; m++) {
        var f = [];
        if (layers.pre && inR(p.pre, m)) f.push('pre');
        if (layers.sow && inR(p.sow, m)) f.push('sow');
        if (layers.har && inR(p.har, m)) f.push('har');
        var lab = { pre: 'předpěstovat', sow: 'ven', har: p.cat === 'kvetiny' ? 'kvete' : 'sklízet' };
        h += '<td class="' + (m === selMonth ? 'sel' : '') + '">' + ['pre', 'sow', 'har'].map(function (k) {
          if (f.indexOf(k) < 0) return '<i class="mk off"></i>';
          return '<i class="mk mk-' + k + (inR(p[k], m - 1) ? ' cont' : '') + (inR(p[k], m + 1) ? ' more' : '') + '"></i>';
        }).join('') +
          (f.length ? '<span class="sr-only">' + MES[m - 1] + ': ' + f.map(function (k) { return lab[k]; }).join(', ') + '</span>' : '') + '</td>';
      }
      h += '</tr>';
    });
    t.innerHTML = h + '</tbody>';
    renderNow();
  }
  function renderNow() {
    var m = selMonth, g = { pre: [], sow: [], har: [] };
    P.forEach(function (p) { ['pre', 'sow', 'har'].forEach(function (k) { if (inR(p[k], m)) g[k].push(p); }); });
    var li = function (arr) { return arr.map(function (p) { return '<li><button type="button" class="linkish" data-open="' + p.id + '">' + p.name + '</button></li>'; }).join(''); };
    var out = '<p class="now-m">' + MES[m - 1] + (m === now ? ' <span class="now-tag">teď</span>' : '') + '</p>';
    var any = false;
    if (g.pre.length && layers.pre) { any = true; out += '<h3 class="now-h"><i class="mk mk-pre"></i>Na okno předpěstuj</h3><ul>' + li(g.pre) + '</ul>'; }
    if (g.sow.length && layers.sow) { any = true; out += '<h3 class="now-h"><i class="mk mk-sow"></i>Ven sej a sázej</h3><ul>' + li(g.sow) + '</ul>'; }
    if (g.har.length && layers.har) { any = true; out += '<h3 class="now-h"><i class="mk mk-har"></i>Sklízej a kochej se</h3><ul>' + li(g.har) + '</ul>'; }
    if (!any) out += '<p class="now-empty">V ' + MES6[m - 1] + ' se na zahradě nic nedělá. Uvař si čaj z Dědovy čajové a naplánuj jaro. Semínka můžeš objednat klidně už teď – vydrží tři roky.</p>';
    $('#cal-now').innerHTML = out;
  }
  $('#cal-table').addEventListener('click', function (e) {
    var b = e.target.closest('[data-month]'); if (!b) return;
    selMonth = +b.getAttribute('data-month'); vt(renderCal);
    var nb = $('#cal-table [data-month="' + selMonth + '"]'); if (nb) nb.focus();
  });
  $$('.lg').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-layer'); layers[k] = !layers[k];
      vt(function () { b.setAttribute('aria-pressed', String(layers[k])); renderCal(); });
    });
  });

  /* kotvy plynule bez CSS scroll-behavior – programové scrollTo zůstane okamžité */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
    var id = a.getAttribute('href').slice(1), t = id && document.getElementById(id); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  });

  /* start */
  renderPackets(); updateBadge(); renderCal();
  /* na mobilu posunout tabulku k vybranému měsíci */
  var sc = $('.cal-scroll'), selTh = $('#cal-table th.sel');
  if (sc && selTh && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = Math.max(0, selTh.offsetLeft - $('#cal-table thead .c-name').offsetWidth - 90);
})();

/* Redesign 12/2026 – kořeny rostou při scrollu, sáčky se zhoupnou */
(function () {
  var M = window.M; if (!M) return;
  var g = M.gsap, rts = document.querySelectorAll('.rt');
  rts.forEach(function (p) { var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  g.to(rts, { strokeDashoffset: 0, ease: 'none', stagger: 0.06,
    scrollTrigger: { trigger: '.under', start: 'top 95%', end: 'bottom 35%', scrub: 0.6 } });
  g.from('.stamps li', { y: 24, rotate: 0, autoAlpha: 0, duration: 0.6, ease: 'back.out(2)', stagger: 0.08, delay: 0.5 });
})();
