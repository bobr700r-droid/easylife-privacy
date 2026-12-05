/* Ukázky automatizace (kolo 2): čtyři interaktivní scénáře pro firmy. Vše smyšlené, nic se neodesílá.
   1) faktura e-mailem → zaúčtování → schválení → platba, 2) schvalování dovolené, 3) docházející zásoba → objednávka,
   4) živý tok e-shop → platba → faktura → sklad → doprava → účetnictví + ranní souhrn do mobilu. */
(function () {
  'use strict';
  var root = document.getElementById('auto');
  if (!root || root.dataset.on) return;
  root.dataset.on = '1';
  var d = document, RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nf = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 });
  var kc = function (v) { return nf.format(Math.round(v)) + ' Kč'; };
  var h = function (tag, cls, html, par) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (par) par.appendChild(e); return e; };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, RM ? Math.min(ms, 60) : ms); }); };
  var anim = function (e, kf, o) { if (!RM && e && e.animate) return e.animate(kf, Object.assign({ duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }, o)); };
  var pop = function (e) { anim(e, [{ opacity: 0, transform: 'translateY(10px) scale(.97)' }, { opacity: 1, transform: 'none' }]); return e; };
  var tm = function (add) { var t = new Date(Date.now() + (add || 0) * 6e4); return t.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }); };
  var day = function (n) { var t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' }); };
  var I = {
    mail: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>', scan: '<path d="M7 3H4v3M17 3h3v3M7 21H4v-3M17 21h3v-3M7 12h10"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7M8 11h7"/>',
    ok: '<path d="m5 12 4 4 10-10"/>', bank: '<path d="M3 10 12 4l9 6M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18"/>', cart: '<path d="M3 4h2l2.4 11h11l2-8H6.3"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
    card: '<path d="M3 6h18v12H3z"/><path d="M3 10h18"/>', doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>', box: '<path d="m3 7 9-4 9 4v10l-9 4-9-4z"/><path d="m3 7 9 4 9-4M12 11v10"/>',
    truck: '<path d="M2 6h12v10H2zM14 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>', cal: '<path d="M4 5h16v15H4zM4 9h16M8 3v4M16 3v4"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>'
  };
  var ic = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + '</svg>'; };

  var SC = [
    { id: 'faktura', ic: 'mail', n: 'Faktura se zaplatí sama', s: 'e-mail → účetnictví → banka' },
    { id: 'dovolena', ic: 'cal', n: 'Schválení dovolené', s: 'žádost → kontrola → kalendář' },
    { id: 'zasoby', ic: 'box', n: 'Zboží se objedná samo', s: 'sklad → dodavatel' },
    { id: 'tok', ic: 'cart', n: 'Objednávka bez přepisování', s: 'e-shop → sklad → účetnictví' }
  ];
  root.innerHTML = '<div class="a-tabs" role="tablist" aria-label="Scénáře automatizace">' + SC.map(function (s, i) {
    return '<button type="button" role="tab" id="a-t-' + s.id + '" aria-controls="a-p" aria-selected="' + (i === 0) + '" data-i="' + i + '">' + ic(s.ic) + '<span><b>' + s.n + '</b><small>' + s.s + '</small></span></button>';
  }).join('') + '</div><div class="a-p" id="a-p" role="tabpanel"></div><p class="t-hint">Smyšlená firma a smyšlená data. Nic se neodesílá, vše běží jen ve vašem prohlížeči.</p>';
  var tabs = root.querySelector('.a-tabs'), P = root.querySelector('#a-p'), run = 0, saved = 0;
  var savedEl = function () { return P.querySelector('.a-saved b'); };
  function addSaved(min) { saved += min; var e = savedEl(); if (e) { e.textContent = nf.format(saved) + ' min'; anim(e.parentNode, [{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 400 }); } }
  function frame(lead, ctl, stage) {
    P.innerHTML = '<div class="a-side"><p class="a-lead">' + lead + '</p><div class="a-ctl">' + ctl + '</div><p class="a-saved">Ušetřeno ruční práce v této ukázce: <b>' + nf.format(saved) + ' min</b></p></div><div class="a-stage">' + stage + '</div>';
    pop(P.querySelector('.a-stage'));
  }
  function log(box, t, cls) { var li = h('li', cls || '', '<time>' + tm() + '</time><span>' + t + '</span>'); box.insertBefore(li, box.firstChild); pop(li); while (box.children.length > 6) box.lastChild.remove(); }
  function phone(stage, title, body, acts) {
    var ph = stage.querySelector('.a-phone'); if (!ph) return Promise.resolve(null);
    var n = h('div', 'a-note', '<div class="a-nh">' + ic('bell') + '<b>' + title + '</b><time>teď</time></div><p>' + body + '</p>' + (acts ? '<div class="a-na">' + acts.map(function (a, i) { return '<button type="button" data-i="' + i + '" class="' + (i ? 'line' : '') + '">' + a + '</button>'; }).join('') + '</div>' : ''));
    var list = ph.querySelector('.a-notes'); list.insertBefore(n, list.firstChild); while (list.children.length > 3) list.lastChild.remove();
    anim(n, [{ opacity: 0, transform: 'translateY(-14px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    anim(ph, [{ transform: 'rotate(-1.5deg)' }, { transform: 'rotate(1.5deg)' }, { transform: 'none' }], { duration: 360 });
    if (!acts) return Promise.resolve(null);
    return new Promise(function (res) { n.querySelector('.a-na').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(n.querySelectorAll('button'), function (x) { x.disabled = true; }); b.classList.add('on'); res(+b.dataset.i); }); });
  }
  var phoneHtml = '<div class="a-phone" aria-live="polite"><div class="a-ph-top"><span>' + tm() + '</span><i></i></div><div class="a-notes"></div></div>';

  // ---------- 1) faktura ----------
  var INV = [['Dodavatel kávy', 'Zelená káva Brazílie 60 kg', 48600, '501 Spotřeba materiálu', 14], ['Pronajímatel prodejny', 'Nájem prodejny – prosinec', 32000, '518 Nájemné', 10], ['Dodavatel elektřiny', 'Elektřina – listopad', 6840, '502 Spotřeba energie', 7]];
  function sFaktura(my) {
    var st = { inv: 0, lim: 20000, busy: false };
    frame('Dodavatel pošle fakturu e-mailem. Systém ji přečte, zaúčtuje, a když je vyšší než váš limit, pošle vám ji do mobilu ke schválení. K datu splatnosti ji zaplatí a spáruje s výpisem.',
      '<fieldset><legend>Která faktura přijde</legend><div class="cfg-row" id="a-inv">' + INV.map(function (v, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + (i === 0) + '">' + v[1].split(' – ')[0] + ' · ' + kc(v[2]) + '</button>'; }).join('') + '</div></fieldset>'
      + '<label>Schvalovat platby nad <b id="a-limv">' + kc(st.lim) + '</b><input type="range" id="a-lim" min="5000" max="50000" step="1000" value="' + st.lim + '"></label>'
      + '<button type="button" class="s-btn sm" id="a-go">' + ic('mail') + ' Poslat fakturu e-mailem</button>',
      '<ol class="a-steps" id="a-steps">' + [['mail', 'E-mail'], ['scan', 'Přečtení'], ['book', 'Zaúčtování'], ['bell', 'Schválení'], ['bank', 'Platba']].map(function (s) { return '<li>' + ic(s[0]) + '<span>' + s[1] + '</span></li>'; }).join('') + '</ol>'
      + '<div class="a-two"><div class="a-doc" id="a-doc"><p class="a-empty">Zatím žádná faktura. Klepněte na „Poslat fakturu e-mailem“.</p></div>' + phoneHtml + '</div><ul class="a-log" id="a-log"></ul>');
    var $ = function (s) { return P.querySelector(s); }, steps = $('#a-steps').children, doc = $('#a-doc'), lg = $('#a-log');
    $('#a-inv').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || st.busy) return; st.inv = +b.dataset.v; [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b); }); });
    $('#a-lim').addEventListener('input', function () { st.lim = +this.value; $('#a-limv').textContent = kc(st.lim); });
    var setStep = function (i, cls) { steps[i].className = cls; if (cls === 'on') anim(steps[i], [{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 500 }); };
    $('#a-go').addEventListener('click', async function () {
      if (st.busy) return; st.busy = true; var btn = this; btn.disabled = true;
      var v = INV[st.inv], no = 'FV' + (2026100 + Math.floor(Math.random() * 900)), vs = no.replace('FV', ''), due = day(v[4]);
      [].forEach.call(steps, function (s) { s.className = ''; });
      setStep(0, 'on'); log(lg, 'Přišel e-mail s přílohou ' + no + '.pdf');
      doc.innerHTML = '<div class="a-paper"><div class="a-ph"><b>Faktura ' + no + '</b><small>PDF příloha</small></div><dl>'
        + [['Dodavatel', v[0]], ['Předmět', v[1]], ['Částka', kc(v[2])], ['Splatnost', due], ['Variabilní symbol', vs]].map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl><i class="a-scan"></i></div>';
      pop(doc.firstChild); await wait(700); if (my !== run) return;
      setStep(0, 'done'); setStep(1, 'on'); doc.classList.add('scan');
      var dds = doc.querySelectorAll('dl > div');
      for (var i = 0; i < dds.length; i++) { await wait(260); if (my !== run) return; dds[i].classList.add('hit'); }
      doc.classList.remove('scan'); log(lg, 'Údaje přečteny: ' + v[0] + ', ' + kc(v[2]));
      await wait(350); if (my !== run) return;
      setStep(1, 'done'); setStep(2, 'on');
      var acc = h('div', 'a-acc', '<span>Zaúčtováno</span><b>' + v[3] + ' / 321 Dodavatelé</b><em>' + kc(v[2]) + '</em>', doc); pop(acc);
      log(lg, 'Zaúčtováno na ' + v[3].split(' ')[0] + ', uloženo do archivu dokladů');
      await wait(600); if (my !== run) return;
      setStep(2, 'done'); setStep(3, 'on');
      var ok = true;
      if (v[2] > st.lim) {
        log(lg, 'Částka je nad limitem ' + kc(st.lim) + ' – čeká na vaše schválení', 'warn');
        var a = await phone(P, 'Schválit platbu?', v[0] + ' · <b>' + kc(v[2]) + '</b><br>splatnost ' + due, ['Schválit', 'Zamítnout']); if (my !== run) return;
        ok = a === 0;
      } else { log(lg, 'Pod limitem ' + kc(st.lim) + ' – schváleno automaticky'); await wait(500); if (my !== run) return; }
      if (!ok) { setStep(3, 'bad'); log(lg, 'Zamítnuto. Dodavateli odešel dotaz k faktuře.', 'bad'); acc.insertAdjacentHTML('beforeend', '<strong class="a-stamp bad">Zamítnuto</strong>'); }
      else {
        setStep(3, 'done'); setStep(4, 'on'); log(lg, 'Platební příkaz připraven k ' + due + ' (VS ' + vs + ')');
        await wait(900); if (my !== run) return;
        setStep(4, 'done'); log(lg, 'Zaplaceno a spárováno s bankovním výpisem', 'ok');
        var s = h('strong', 'a-stamp', 'Zaplaceno', acc); anim(s, [{ opacity: 0, transform: 'rotate(-14deg) scale(1.8)' }, { opacity: 1, transform: 'rotate(-8deg) scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)' });
        phone(P, 'Zaplaceno', v[0] + ' · ' + kc(v[2]));
        addSaved(7);
      }
      st.busy = false; btn.disabled = false; btn.lastChild.textContent = ' Poslat další fakturu';
    });
  }

  // ---------- 2) dovolená ----------
  var TEAM = [['Grafička', 'Studio', [[2, 3]]], ['Skladník', 'Sklad', [[6, 7]]], ['Skladnice', 'Sklad', []], ['Účetní', 'Kancelář', [[0, 0]]], ['Prodavač', 'Prodejna', [[8, 9]]]];
  var DAYS = (function () { var o = [], t = new Date(); t.setDate(t.getDate() + ((8 - t.getDay()) % 7 || 7)); while (o.length < 10) { if (t.getDay() % 6) o.push(new Date(t)); t.setDate(t.getDate() + 1); } return o; })();
  var TERMS = [['Po–St', 0, 2], ['Celý týden', 0, 4], ['Čt–Pá', 3, 4], ['Druhý týden', 5, 9]];
  function sDovolena(my) {
    var st = { who: 2, term: 1, busy: false, left: [12, 9, 14, 7, 11] };
    frame('Zaměstnanec klepne na „Chci dovolenou“. Systém sám zkontroluje zbývající dny a kolize v týmu, vedoucímu pošle žádost do mobilu a po schválení zapíše termín do kalendáře a pro mzdy.',
      '<fieldset><legend>Kdo žádá</legend><div class="cfg-row" id="a-who">' + TEAM.map(function (p, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + (i === st.who) + '">' + p[0] + '</button>'; }).join('') + '</div></fieldset>'
      + '<fieldset><legend>Termín</legend><div class="cfg-row" id="a-term">' + TERMS.map(function (t, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + (i === st.term) + '">' + t[0] + '</button>'; }).join('') + '</div></fieldset>'
      + '<button type="button" class="s-btn sm" id="a-go">' + ic('cal') + ' Požádat o dovolenou</button>',
      '<div class="a-cal" id="a-cal"></div><div class="a-two"><ul class="a-log" id="a-log"></ul>' + phoneHtml + '</div>');
    var $ = function (s) { return P.querySelector(s); }, cal = $('#a-cal'), lg = $('#a-log');
    function draw() {
      cal.innerHTML = '<div class="a-cr a-chd"><span></span><div class="a-days">' + DAYS.map(function (dd, i) { return '<small class="' + (i === 5 ? 'wk' : '') + '">' + ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'][dd.getDay()] + '<b>' + dd.getDate() + '.</b></small>'; }).join('') + '</div></div>'
        + TEAM.map(function (p, i) { return '<div class="a-cr' + (i === st.who ? ' me' : '') + '" data-r="' + i + '"><span><b>' + p[0] + '</b><small>' + p[1] + ' · zbývá ' + st.left[i] + ' dní</small></span><div class="a-days">' + DAYS.map(function (_, j) { return '<i class="' + (j === 5 ? 'wk' : '') + '" style="grid-column:' + (j + 1) + '"></i>'; }).join('') + p[2].map(function (r) { return '<em class="a-bar ok" style="grid-column:' + (r[0] + 1) + '/' + (r[1] + 2) + '"></em>'; }).join('') + '</div></div>'; }).join('');
    }
    draw();
    $('#a-who').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || st.busy) return; st.who = +b.dataset.v; [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); });
    $('#a-term').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || st.busy) return; st.term = +b.dataset.v; [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b); }); });
    $('#a-go').addEventListener('click', async function () {
      if (st.busy) return; st.busy = true; var btn = this; btn.disabled = true;
      var p = TEAM[st.who], t = TERMS[st.term], n = t[2] - t[1] + 1, row = cal.querySelector('[data-r="' + st.who + '"]');
      var bar = h('em', 'a-bar wait', '', row.querySelector('.a-days')); bar.style.gridColumn = (t[1] + 1) + '/' + (t[2] + 2);
      anim(bar, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 500 });
      log(lg, p[0] + ' žádá o dovolenou ' + DAYS[t[1]].toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' }) + '–' + DAYS[t[2]].toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' }) + ' (' + n + ' dní)');
      await wait(700); if (my !== run) return;
      if (n > st.left[st.who]) { log(lg, 'Nedostatek dovolené: zbývá jen ' + st.left[st.who] + ' dní. Žádost vrácena.', 'bad'); bar.className = 'a-bar bad'; st.busy = false; btn.disabled = false; return; }
      log(lg, 'Zbývající dovolená v pořádku: ' + st.left[st.who] + ' → ' + (st.left[st.who] - n) + ' dní', 'ok');
      await wait(600); if (my !== run) return;
      var clash = TEAM.some(function (q, i) { return i !== st.who && q[1] === p[1] && q[2].some(function (r) { return r[0] <= t[2] && r[1] >= t[1]; }); });
      if (clash) { log(lg, 'Pozor: v týmu „' + p[1] + '“ je ve stejné dny nepřítomen kolega. Vedoucí to uvidí v žádosti.', 'warn'); row.classList.add('clash'); }
      else log(lg, 'Bez kolize v týmu „' + p[1] + '“', 'ok');
      await wait(500); if (my !== run) return;
      var a = await phone(P, 'Žádost o dovolenou', p[0] + ' · <b>' + n + ' dní</b>' + (clash ? '<br><span class="warn">V týmu bude chybět i kolega</span>' : '<br>Bez kolize v týmu'), ['Schválit', 'Zamítnout']); if (my !== run) return;
      row.classList.remove('clash');
      if (a === 0) {
        bar.className = 'a-bar ok'; p[2].push([t[1], t[2]]); st.left[st.who] -= n;
        row.querySelector('small').textContent = p[1] + ' · zbývá ' + st.left[st.who] + ' dní';
        log(lg, 'Schváleno. Zapsáno do sdíleného kalendáře, podklady pro mzdy aktualizovány.', 'ok');
        phone(P, 'Dovolená schválena', p[0] + ': hezky si odpočiňte.'); addSaved(5);
      } else { bar.className = 'a-bar bad'; anim(bar, [{ opacity: 1 }, { opacity: 0 }], { duration: 800, delay: 900, fill: 'forwards' }); log(lg, 'Zamítnuto. ' + p[0] + ' dostal(a) zprávu s návrhem jiného termínu.', 'bad'); }
      st.busy = false; btn.disabled = false;
    });
  }

  // ---------- 3) zásoby ----------
  var STOCK = [['Espresso Classico 1 kg', 64, 25, 120, 9], ['Kapsle Lungo 50 ks', 48, 20, 100, 7], ['Filtry papírové 100 ks', 90, 30, 200, 6], ['Mléčná konvice 0,6 l', 14, 6, 24, 1.4]];
  function sZasoby(my) {
    var st = { q: STOCK.map(function (s) { return s[1]; }), ord: STOCK.map(function () { return 0; }), day: 0, auto: null, busy: false };
    frame('Každý prodej se odečte ze skladu. Když zásoba klesne pod minimum, systém spočítá, kolik objednat podle průměrného prodeje a dodací lhůty, a objednávku pošle dodavateli. Vy jen převezmete zboží.',
      '<div class="t-btns"><button type="button" class="s-btn sm" id="a-day">' + ic('cart') + ' Prodat zboží za 1 den</button><button type="button" class="s-btn sm line" id="a-auto" aria-pressed="false">Spustit dny za sebou</button></div>'
      + '<p class="a-note2">Den <b id="a-dn">0</b> · objednávek u dodavatelů: <b id="a-on">0</b></p>',
      '<div class="a-stock" id="a-stock">' + STOCK.map(function (s, i) { return '<div class="a-sk" data-i="' + i + '"><div class="a-skh"><b>' + s[0] + '</b><span><b class="q">' + s[1] + '</b> ks</span></div><div class="a-gauge"><i class="fill"></i><i class="min" style="--m:' + (s[2] / s[3] * 100) + '%"><small>min. ' + s[2] + '</small></i></div><p class="a-sks"></p></div>'; }).join('') + '</div>'
      + '<ul class="a-log" id="a-log"></ul>');
    var $ = function (s) { return P.querySelector(s); }, lg = $('#a-log'), on = 0;
    function paint() {
      STOCK.forEach(function (s, i) {
        var c = P.querySelector('.a-sk[data-i="' + i + '"]'), q = st.q[i], k = Math.min(1, q / s[3]);
        c.querySelector('.q').textContent = q; c.querySelector('.fill').style.width = (k * 100) + '%';
        c.classList.toggle('low', q < s[2]);
        c.querySelector('.a-sks').innerHTML = st.ord[i] ? 'Objednáno ' + st.ord[i] + ' ks · dorazí za ' + Math.max(1, 2 - (st.day - (c._od || 0))) + ' dny' : 'Prodej ~' + nf.format(s[4]) + ' ks/den · vydrží ' + Math.max(0, Math.floor(q / s[4])) + ' dní';
      });
      $('#a-dn').textContent = st.day; $('#a-on').textContent = on;
    }
    paint();
    function oneDay() {
      st.day++;
      STOCK.forEach(function (s, i) {
        var c = P.querySelector('.a-sk[data-i="' + i + '"]');
        if (st.ord[i] && st.day - c._od >= 2) { st.q[i] += st.ord[i]; log(lg, 'Dorazilo ' + st.ord[i] + ' ks: ' + s[0] + '. Naskladněno, faktura dodavatele čeká ke schválení.', 'ok'); st.ord[i] = 0; anim(c, [{ boxShadow: '0 0 0 3px rgba(31,143,78,.7)' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 900 }); }
        var sold = Math.max(0, Math.round(s[4] * (.6 + Math.random() * .9)));
        st.q[i] = Math.max(0, st.q[i] - sold);
        if (st.q[i] < s[2] && !st.ord[i]) {
          var need = Math.round((s[3] - st.q[i]) / (s[3] > 50 ? 10 : 2)) * (s[3] > 50 ? 10 : 2);
          st.ord[i] = need; c._od = st.day; on++;
          log(lg, 'Pod minimem (' + st.q[i] + ' ks): ' + s[0] + ' → objednávka ' + need + ' ks odeslána dodavateli', 'warn');
          var tag = h('div', 'a-po', ic('mail') + '<span>Objednávka odeslána<b>' + need + ' ks · ' + tm() + '</b></span>', c); pop(tag); setTimeout(function () { tag.remove(); }, RM ? 1500 : 2600);
          addSaved(4);
        }
      });
      paint();
    }
    $('#a-day').addEventListener('click', function () { oneDay(); });
    $('#a-auto').addEventListener('click', function () {
      var b = this;
      if (st.auto) { clearInterval(st.auto); st.auto = null; b.setAttribute('aria-pressed', 'false'); b.textContent = 'Spustit dny za sebou'; return; }
      b.setAttribute('aria-pressed', 'true'); b.textContent = 'Zastavit'; oneDay();
      st.auto = setInterval(function () { if (my !== run) { clearInterval(st.auto); return; } oneDay(); if (st.day >= 40) b.click(); }, 1300);
    });
  }

  // ---------- 4) živý tok ----------
  var NODES = [['cart', 'E-shop', 'objednávka'], ['card', 'Platba', 'kartou / převodem'], ['doc', 'Faktura', 'vystavena a odeslána'], ['box', 'Sklad', 'odečteno, vychystáno'], ['truck', 'Doprava', 'štítek vytištěn'], ['book', 'Účetnictví', 'zaúčtováno']];
  var GOODS = [['Espresso Classico 1 kg', 459], ['Kapsle Lungo 50 ks', 349], ['Ruční mlýnek Kónus', 1490], ['Dárková sada Ochutnávka', 690], ['Etiopie Sidamo 250 g', 289]];
  function sTok(my) {
    var st = { n: 0, sum: 0, inv: 0, stock: 186, live: 0, no: 10480 + Math.floor(Math.random() * 200) };
    frame('Zákazník objedná v e-shopu. Platba, faktura, odečet ze skladu, štítek pro dopravce i zaúčtování proběhnou samy – nikdo nic nepřepisuje. Ráno vám do mobilu přijde souhrn.',
      '<div class="t-btns"><button type="button" class="s-btn sm" id="a-ord">' + ic('cart') + ' Přišla objednávka</button><button type="button" class="s-btn sm line" id="a-five">5 objednávek najednou</button><button type="button" class="s-btn sm line" id="a-sum">' + ic('bell') + ' Ranní souhrn do mobilu</button></div>'
      + '<div class="a-kp"><div><small>Objednávky dnes</small><b id="a-k1">0</b></div><div><small>Tržby dnes</small><b id="a-k2">0 Kč</b></div><div><small>Faktur vystaveno</small><b id="a-k3">0</b></div><div><small>Espresso skladem</small><b id="a-k4">186 ks</b></div></div>',
      '<div class="a-flow" id="a-flow">' + NODES.map(function (n, i) { return '<div class="a-node" data-i="' + i + '">' + ic(n[0]) + '<b>' + n[1] + '</b><small>' + n[2] + '</small><span class="a-cnt">0</span></div>'; }).join('') + '</div>'
      + '<div class="a-two"><ul class="a-log" id="a-log"></ul>' + phoneHtml + '</div>');
    var $ = function (s) { return P.querySelector(s); }, flow = $('#a-flow'), lg = $('#a-log'), nodes = flow.querySelectorAll('.a-node');
    function tween(e, to, fmt) { var from = +e.dataset.v || 0; e.dataset.v = to; if (RM) { e.textContent = fmt(to); return; } var t0 = performance.now(); (function s(t) { var k = Math.min(1, (t - t0) / 500); e.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(s); })(t0); }
    function hit(i) { var c = nodes[i].querySelector('.a-cnt'); c.textContent = +c.textContent + 1; nodes[i].classList.add('on'); anim(nodes[i], [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 380 }); setTimeout(function () { nodes[i].classList.remove('on'); }, 500); }
    async function order() {
      var g = GOODS[Math.floor(Math.random() * GOODS.length)], q = 1 + Math.floor(Math.random() * 3), tot = g[1] * q + 89, no = ++st.no;
      var tok = h('div', 'a-tok', '#' + no + '<small>' + kc(tot) + '</small>', flow); st.live++;
      var fr = flow.getBoundingClientRect();
      var at = function (i) { var r = nodes[i].getBoundingClientRect(); return [r.left - fr.left + r.width / 2, r.top - fr.top + r.height - 30]; };
      var p0 = at(0); tok.style.transform = 'translate(' + p0[0] + 'px,' + p0[1] + 'px) translate(-50%,0)';
      pop(tok); hit(0); log(lg, 'Objednávka #' + no + ': ' + q + '× ' + g[0] + ' (' + kc(tot) + ')');
      for (var i = 1; i < nodes.length; i++) {
        await wait(520); if (my !== run) return;
        var a = at(i - 1), b = at(i);
        if (!RM && tok.animate) await tok.animate([{ transform: 'translate(' + a[0] + 'px,' + a[1] + 'px) translate(-50%,0)' }, { transform: 'translate(' + b[0] + 'px,' + b[1] + 'px) translate(-50%,0)' }], { duration: 480, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished.catch(function () {});
        tok.style.transform = 'translate(' + b[0] + 'px,' + b[1] + 'px) translate(-50%,0)';
        if (my !== run) return;
        hit(i);
        if (i === 1) { st.sum += tot; tween($('#a-k2'), st.sum, kc); }
        if (i === 2) { st.inv++; $('#a-k3').textContent = st.inv; log(lg, 'Faktura FV-' + no + ' odeslána zákazníkovi e-mailem'); }
        if (i === 3 && g[0].indexOf('Espresso') === 0) { st.stock -= q; tween($('#a-k4'), st.stock, function (v) { return nf.format(v) + ' ks'; }); }
        if (i === 4) log(lg, 'Štítek pro dopravce vytištěn, zákazník dostal číslo zásilky');
      }
      st.n++; $('#a-k1').textContent = st.n; log(lg, 'Hotovo: #' + no + ' zaúčtováno bez jediného ručního kroku', 'ok'); addSaved(6);
      anim(tok, [{ opacity: 1 }, { opacity: 0, transform: tok.style.transform + ' scale(.6)' }], { duration: 400, fill: 'forwards' });
      setTimeout(function () { tok.remove(); st.live--; }, 420);
    }
    $('#a-ord').addEventListener('click', function () { if (st.live < 8) order(); });
    $('#a-five').addEventListener('click', function () { for (var i = 0; i < 5; i++) setTimeout(function () { if (st.live < 8) order(); }, i * 380); });
    $('#a-sum').addEventListener('click', function () {
      phone(P, 'Dobré ráno – souhrn za včerejšek', '<b>' + st.n + '</b> objednávek · tržby <b>' + kc(st.sum) + '</b><br>' + st.inv + ' faktur vystaveno, 0 chyb<br>Espresso: ' + st.stock + ' ks' + (st.stock < 150 ? ' – <span class="warn">brzy objednat</span>' : ' skladem'));
      log(lg, 'Ranní souhrn odeslán do mobilu (7:00)');
    });
  }

  var FN = [sFaktura, sDovolena, sZasoby, sTok];
  function show(i, focus) {
    run++;
    [].forEach.call(tabs.children, function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
    P.setAttribute('aria-labelledby', 'a-t-' + SC[i].id);
    FN[i](run);
    if (focus) tabs.children[i].focus();
  }
  tabs.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) show(+b.dataset.i); });
  tabs.addEventListener('keydown', function (e) { var cur = [].indexOf.call(tabs.children, d.activeElement); if (cur < 0) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show((cur + (e.key === 'ArrowRight' ? 1 : 3)) % 4, true); } });
  show(0);
  window.EFLAuto = { show: show };
})();
