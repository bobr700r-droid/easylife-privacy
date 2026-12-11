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
/* Nakladatelství Pomalu — katalog, obálky, taška, listování. Smyšlená značka. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const kc = n => n.toLocaleString('cs-CZ') + ' Kč';
const vt = fn => (!matchMedia('(prefers-reduced-motion: reduce)').matches && document.startViewTransition) ? document.startViewTransition(fn) : (fn(), null);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const ED = { eseje: ['Eseje', '#a3381c'], proza: ['Próza', '#2c4a3b'], poezie: ['Poezie', '#383d76'] };

const BOOKS = [
 { id:'pekar-z-tolosy', vol:30, date:'2025-09', ed:'proza', title:'Pekař z Tolosy', au:'Andrés Ilundain', tr:'ze španělštiny přeložil Jan Mráček', kind:'novela', pages:184, bind:'brožovaná se záložkami', price:358,
   desc:'Baskické městečko, jedna pec a čtyřicet let nočních směn. Novela o řemesle, které se nedá urychlit, a o synovi, který to chce zkusit.',
   first:'Těsto potřebuje čtyři hodiny. Můj otec to říkal tak, jako jiní otcové říkají modlitbu: bez důrazu, protože o tom se nediskutuje. Ve dvě ráno zapaloval pec, ve tři hnětl, v sedm otevíral okenice a ulice už stála ve frontě. Za čtyřicet let nezaspal ani jednou. Když jsem mu poprvé řekl, že existují kvasnice, se kterými to jde za hodinu, podíval se na mě, jako bych mu nabídl, že mu za hodinu vychovám dítě.' },
 { id:'vodarna', vol:31, date:'2025-12', ed:'proza', title:'Vodárna', au:'Tomasz Wierzbicki', tr:'z polštiny přeložil Vojtěch Malina', kind:'román', pages:268, bind:'brožovaná, šitá', price:418,
   desc:'Stará vodárna na okraji Vratislavi, tři generace strojníků a jedno tajemství pod hladinou. Tichý román o městě, které pije vodu a nepamatuje si odkud.',
   first:'Dědeček tvrdil, že voda má paměť. Ne tu, o které píšou v novinách, ale obyčejnou, lidskou: pamatuje si, kudy tekla. Proto se v roce 1997 vrátila do sklepů na Nadodrzí, přesně do těch, odkud ji kdysi vyhnali. Já jsem v té vodárně začal pracovat o dvacet let později. První den mi mistr dal klíč od strojovny a řekl: Nic tu neopravuj, dokud neuslyšíš, jak to zní, když je to v pořádku.' },
 { id:'herbar-pro-slepe', vol:32, date:'2026-01', ed:'poezie', title:'Herbář pro slepé', au:'Viktor Dočkal', kind:'básně', pages:88, bind:'vázaná, slepotisk na obálce', price:268,
   desc:'Básně jako lisované rostliny: každá má jméno, datum a místo nálezu. Kniha, kterou se vyplatí číst prsty i nahlas.',
   verse:true, first:'Řebříček, 14. srpna,\nnásep u Bystrovan.\n\nNeviděl jsem ho.\nPoznal jsem ho podle vůně\na podle toho, jak se otec\nv tu chvíli odmlčel.\n\nTak se lisují věci:\nmezi dvěma stránkami\nticha.' },
 { id:'kniha-cekani', vol:33, date:'2026-03', ed:'eseje', title:'Kniha čekání', au:'Ondřej Lasák', kind:'eseje', pages:212, bind:'vázaná, plátěný hřbet', price:398,
   desc:'Čekárny, nádraží, fronta na poště, devět měsíců. Lasák píše o čase, který nám prý někdo bere, a zjišťuje, že ho většinou dostáváme.',
   first:'Na nádraží v Prostějově visí hodiny, které jdou o dvě minuty napřed. Vím to, protože jsem pod nimi čekal sedmnáct let, každý pátek, na osobní vlak v 16.42. Nikdo je neseřídil. Myslím, že je nikdo seřídit nechce. Ty dvě minuty jsou jediný čas na světě, který patří nám, a ne jízdnímu řádu: když hodiny ukážou odjezd a vlak ještě nejede, celé nástupiště na okamžik ztichne.' },
 { id:'nocni-vlaky', vol:34, date:'2026-05', ed:'proza', title:'Noční vlaky', au:'Ilse Brauer', tr:'z němčiny přeložila Klára Štěpánková', kind:'povídky', pages:236, bind:'vázaná', price:378,
   desc:'Jedenáct povídek z lůžkových vozů mezi Vídní, Krakovem a Benátkami. Cizí lidé, jedna noc, jedno kupé a rozhovory, které by ve dne nikdo nevedl.',
   first:'Průvodčí měl hlas jako někdo, kdo v životě vzbudil hodně lidí a žádného z nich nerad. Řekl, že lůžko číslo 43 je moje, a ukázal na horní polici, na které už ležel kufr. Kufr nebyl můj. Žena, které patřil, seděla dole u okna a loupala pomeranč tak pomalu, jako by na tom něco záviselo. Vlak se pohnul. Podívala se na mě a řekla: Do Vídně je to devět hodin. Stihneme si říct všechno.' },
 { id:'kratke-dny', vol:35, date:'2026-09', ed:'poezie', title:'Krátké dny', au:'Sora Minase', tr:'z japonštiny přeložila Tereza Holubová', kind:'haiku a tanky', pages:64, bind:'japonská vazba', price:228,
   desc:'Šedesát čtyři krátkých básní, jedna na každou stranu. Zimní cyklus současné básnířky z Akity poprvé česky.',
   verse:true, first:'první mráz —\nna okně kuchyně\nkresba, kterou\nnikdo nekreslil\n\n\nčaj vychladl,\nzatímco jsem psala\ndopis matce,\nkterá už nečte' },
 { id:'chuze-do-kopce', vol:36, date:'2026-10', ed:'eseje', title:'Chůze do kopce', au:'Marta Hradilová', kind:'eseje', pages:168, bind:'brožovaná, šitá, se záložkami', price:348,
   desc:'Dvanáct esejů o tom, proč nejlepší myšlenky přicházejí ve stoupání. Od Svatého Kopečku po Kralický Sněžník, s mapkami kreslenými rukou.',
   first:'Do kopce se nedá spěchat. Můžete to zkusit, ale tělo vás po třech stech metrech vrátí do tempa, které si vybralo samo. Tomu tempu jsem dlouho nedůvěřovala. Připadalo mi jako prohra, jako by mi někdo vzal hodinky a řekl: teď půjdeš tak rychle, jak dovolí tvoje plíce. Až u třetího odpočívadla jsem pochopila, že plíce mají pravdu. Myšlenka, kterou unesete do kopce, za něco stojí. Ostatní zůstanou dole u auta.' },
 { id:'snezi-do-svetla', vol:37, date:'2026-11', ed:'poezie', title:'Sněží do světla', au:'Lucie Pospíšková', kind:'básně', pages:72, bind:'brožovaná, šitá, ruční papír', price:248,
   desc:'Druhá sbírka olomoucké básnířky. Krátké básně o ranních tramvajích, o dceři a o sněhu, který padá jen v kuželu lampy.',
   verse:true, first:'Ráno v šest\nje město ještě nepopsané.\nTramvaj číslo 2\nvyjíždí z vozovny\njako první věta,\nkterou nikdo nečte.\n\nStojím na zastávce\na sněží\njen tam,\nkam svítí lampa.' },
 { id:'mala-teorie-zimy', vol:38, date:'2026-11', ed:'eseje', title:'Malá teorie zimy', au:'Irena Bednaříková', kind:'krátké eseje', pages:96, bind:'brožovaná, šitá', price:268,
   desc:'Krátké texty o tmě v půl páté, o sněhu, který nepadá, a o tom, proč se v zimě čte jinak než v létě. Novinka do adventu.',
   first:'Zima nezačíná prvním sněhem, ale prvním odpolednem, kdy rozsvítíte ve tři. V tu chvíli se byt zmenší na kruh pod lampou a všechno ostatní, chodba, okno, ulice, přestane být důležité. Ve světle lampy se čte jinak. Pomaleji, ale hlouběji, jako by slova potřebovala víc tepla, aby se otevřela. Tahle kniha vznikla v jedné takové zimě. Je krátká, protože i dny byly krátké.' },
 { id:'sul-a-jalovec', vol:39, date:'2026-11', ed:'proza', title:'Sůl a jalovec', au:'Elin Saarvik', tr:'z norštiny přeložila Hana Kubíčková', kind:'román', pages:304, bind:'vázaná s přebalem', price:448,
   desc:'Ostrov u Lofot, poslední zima jedné rybářské rodiny. Saarvik píše věty krátké jako mrazivé dny a nechává mezi nimi místo pro všechno, co se neřekne.',
   first:'Matka sušila ryby na půdě a celý dům jimi voněl až do jara. Říkala, že sůl je jediná věc, která nikdy neodejde. Moře odejde, lidé odejdou, i led odejde, ale sůl zůstane v trámech, v kabátech, v kůži na rukou. Tu zimu, kdy otec přestal vyjíždět, jsem jí začala věřit. Seděla jsem u okna a dívala se, jak se fjord pomalu zavírá, a v ústech jsem měla slanou chuť, i když jsem nic nejedla.' }
];
const SUB = { id:'predplatne', title:'Předplatné čtvrtletníku', au:'čísla 15–18, rok 2027', price:420 };
const byId = id => id === SUB.id ? SUB : BOOKS.find(b => b.id === id);

/* ---------- generativní obálky ---------- */
function rng(str){ let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function wrap(t, max){ const out = []; let line = ''; for (const w of t.split(' ')) { if ((line + ' ' + w).trim().length > max && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } out.push(line); return out; }
function motif(b, r, c){
  let g = '';
  if (b.ed === 'eseje') { // vrstevnice kopce
    const n = 7 + Math.floor(r() * 6), peak = 50 + r() * 100, sun = r();
    for (let i = 0; i < n; i++) {
      const y0 = 196 - i * (5 + r() * 2.4), h = 8 + i * (4 + r() * 3);
      const w = 70 + i * 5 + r() * 20; let d = `M14 ${y0.toFixed(1)}`;
      for (let x = 14; x <= 186; x += 6) { const k = Math.exp(-Math.pow((x - peak) / w, 2)); d += ` L${x} ${(y0 - h * k + (r() - .5) * 1.2).toFixed(1)}`; }
      g += `<path d="${d}" fill="none" stroke="${i === n - 1 ? c : '#1b1915'}" stroke-width="${i === n - 1 ? 1.6 : .7}"/>`;
    }
    g += `<circle cx="${(30 + sun * 140).toFixed(0)}" cy="${(108 + r() * 20).toFixed(0)}" r="${(7 + r() * 9).toFixed(1)}" fill="${c}"/>`;
  } else if (b.ed === 'proza') { // okna domu / kupé
    const cols = 4 + Math.floor(r() * 3), rows = 4 + Math.floor(r() * 3), gw = 172 / cols, gh = 96 / rows, lit = 1 + Math.floor(r() * 3);
    let litCount = 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const on = r() < .16 && litCount < lit; if (on) litCount++;
      const px = 14 + x * gw + 3, py = 104 + y * gh + 3;
      g += `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${(gw - 6).toFixed(1)}" height="${(gh - 6).toFixed(1)}" fill="${on ? c : 'none'}" stroke="#1b1915" stroke-width=".7"/>`;
    }
    if (!litCount) g += `<rect x="${(14 + 3).toFixed(1)}" y="${(104 + 3).toFixed(1)}" width="${(gw - 6).toFixed(1)}" height="${(gh - 6).toFixed(1)}" fill="${c}"/>`;
  } else { // poezie: sníh / tečky a jedna linka
    const n = 26 + Math.floor(r() * 30), hy = 140 + r() * 50;
    for (let i = 0; i < n; i++) { const x = 16 + r() * 168, y = 102 + r() * 94; g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r() * 1.8 + .5).toFixed(2)}" fill="${y > hy ? c : '#1b1915'}"/>`; }
    g += `<line x1="14" x2="186" y1="${hy.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="${c}" stroke-width="1.4"/>`;
  }
  return g;
}
function cover(b){
  if (b.id === SUB.id) return '';
  const r = rng(b.id), c = ED[b.ed][1];
  const lines = wrap(b.title, 11), fs = lines.length > 2 ? 19 : 23;
  const t = lines.map((l, i) => `<tspan x="14" dy="${i ? fs * 1.02 : 0}">${esc(l)}</tspan>`).join('');
  return `<svg viewBox="0 0 200 300" role="img" aria-label="Obálka knihy ${esc(b.title)}" preserveAspectRatio="xMidYMid slice">
<rect width="200" height="300" fill="#f3ecdd"/>
<rect x="0" y="0" width="200" height="6" fill="${c}"/>
<text x="14" y="26" font-family="Instrument Sans,sans-serif" font-size="7" letter-spacing="1.6" fill="#1b1915">POMALU · ${b.vol}</text>
<text x="186" y="26" text-anchor="end" font-family="Instrument Sans,sans-serif" font-size="7" letter-spacing="1.6" fill="${c}">${ED[b.ed][0].toUpperCase()}</text>
<text y="${58}" font-family="Fraunces,serif" font-size="${fs}" font-weight="350" letter-spacing="-.4" fill="#1b1915" style="font-variation-settings:'SOFT' 100,'WONK' 1">${t}</text>
<g>${motif(b, r, c)}</g>
<line x1="14" x2="186" y1="252" y2="252" stroke="#1b1915" stroke-width=".5"/>
<text x="14" y="270" font-family="Fraunces,serif" font-size="11" fill="#1b1915">${esc(b.au)}</text>
<text x="14" y="284" font-family="Instrument Sans,sans-serif" font-size="6" letter-spacing="1.2" fill="#4f483e">${esc((b.kind || '').toUpperCase())}</text>
</svg>`;
}
$$('[data-cover]').forEach(el => { el.innerHTML = cover(byId(el.dataset.cover)); });

/* ---------- čárový kód na titulu ---------- */
(() => { const g = $('#barcode'); if (!g) return; const r = rng('pomalu-14'); let x = 2, s = '';
  while (x < 116) { const w = r() < .5 ? 1 : (r() < .6 ? 2 : 3); if (r() > .35) s += `<rect x="${x}" y="0" width="${w}" height="${x < 8 || x > 108 ? 40 : 34}"/>`; x += w + (r() < .5 ? 1 : 2); }
  g.innerHTML = s; })();
$$('.titul__name .lt').forEach((l, i) => l.style.setProperty('--i', i));
$$('.toc li').forEach((l, i) => l.style.setProperty('--i', i));

/* ---------- katalog ---------- */
const shelf = $('#shelf');
let curEd = 'vse', curSort = 'svazek';
function renderShelf(){
  shelf.innerHTML = BOOKS.map(b => `<li class="item" data-id="${b.id}" data-ed="${b.ed}">
  <p class="item__no">${b.vol}<span class="item__ed ed-${b.ed}">${ED[b.ed][0]}</span></p>
  <a class="book" href="#kniha/${b.id}" tabindex="-1" aria-hidden="true">${cover(b)}</a>
  <div class="item__body">
    <h3><a href="#kniha/${b.id}">${b.title}</a></h3>
    <p class="item__au">${b.au}${b.tr ? ' · ' + b.tr : ''}</p>
    <p class="item__d">${b.desc}</p>
    <p class="item__m">${b.kind} · ${b.pages} stran · ${b.bind}</p>
  </div>
  <div class="item__buy">
    <span class="item__price">${b.price}<small>Kč</small></span>
    <button class="btn btn--line" type="button" data-add="${b.id}" aria-label="Do tašky: ${b.title}">Do tašky</button>
    <a class="item__peek" href="#kniha/${b.id}">Přečíst první stranu</a>
  </div></li>`).join('');
  $$('.book svg', shelf).forEach(s => { s.setAttribute('aria-hidden', 'true'); s.removeAttribute('role'); });
  const counts = { vse: BOOKS.length }; BOOKS.forEach(b => counts[b.ed] = (counts[b.ed] || 0) + 1);
  $$('#filters button').forEach(btn => btn.querySelector('span').textContent = counts[btn.dataset.ed]);
  apply(false);
}
const sorters = {
  svazek:(a,b)=>a.vol-b.vol, nove:(a,b)=>b.date.localeCompare(a.date)||b.vol-a.vol,
  'cena-asc':(a,b)=>a.price-b.price, 'cena-desc':(a,b)=>b.price-a.price, strany:(a,b)=>a.pages-b.pages };
function apply(anim = true){
  const list = BOOKS.filter(b => curEd === 'vse' || b.ed === curEd).sort(sorters[curSort]);
  const items = $$('.item', shelf);
  const go = () => {
    items.forEach(li => li.hidden = true);
    list.forEach(b => { const li = shelf.querySelector(`[data-id="${b.id}"]`); li.hidden = false; shelf.appendChild(li); });
    if (anim && !reduce) { items.forEach(li => li.classList.add('is-hidden')); requestAnimationFrame(() => requestAnimationFrame(() => list.forEach((b, i) => { const li = shelf.querySelector(`[data-id="${b.id}"]`); li.style.transitionDelay = i * 60 + 'ms'; li.classList.remove('is-hidden'); }))); }
  };
  if (anim && !reduce && document.startViewTransition) {
    // View Transitions: každá kniha má vlastní jméno, prohlížeč ji přesune na nové místo (FLIP); jinak původní prolnutí
    items.forEach(li => { li.style.viewTransitionName = 'kn-' + li.dataset.id; li.style.transitionDelay = '0ms'; });
    const t = document.startViewTransition(() => { anim = false; go(); });
    t.finished.finally(() => items.forEach(li => (li.style.viewTransitionName = '')));
  } else if (anim && !reduce) { items.forEach(li => { li.style.transitionDelay = '0ms'; li.classList.add('is-hidden'); }); setTimeout(go, 450); } else go();
  const n = list.length; $('#count').textContent = `${n} ${n === 1 ? 'svazek' : n < 5 ? 'svazky' : 'svazků'}`;
}
function setEd(ed){ curEd = ed; $$('#filters button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ed === ed))); apply(); }
$('#filters').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setEd(b.dataset.ed); });
$('#sort').addEventListener('change', e => { curSort = e.target.value; apply(); });
renderShelf();

/* ---------- taška ---------- */
let bag = {};
try { bag = JSON.parse(localStorage.getItem('pomalu-taska') || '{}') || {}; } catch (e) { bag = {}; }
Object.keys(bag).forEach(k => { if (!byId(k) || !(bag[k] > 0)) delete bag[k]; });
const save = () => { try { localStorage.setItem('pomalu-taska', JSON.stringify(bag)); } catch (e) {} };
const count = () => Object.values(bag).reduce((a, b) => a + b, 0);
const subtotal = () => Object.entries(bag).reduce((s, [id, q]) => s + byId(id).price * q, 0);
let toastT;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
function renderBag(){
  const n = count();
  $('#taskaCount').textContent = `(${n})`;
  $('#taskaBtn').setAttribute('aria-label', `Taška, ${n} ${n === 1 ? 'položka' : n > 1 && n < 5 ? 'položky' : 'položek'}`);
  const ids = Object.keys(bag);
  $('#bagList').innerHTML = ids.map(id => { const b = byId(id), q = bag[id];
    const th = id === SUB.id ? '<span class="thumb thumb--sub" aria-hidden="true">14</span>' : `<span class="thumb" aria-hidden="true">${cover(b)}</span>`;
    return `<li data-id="${id}">${th}<div><p class="bag__t">${b.title}</p><p class="bag__a">${b.au}</p>
    <span class="qty"><button type="button" data-q="-1" aria-label="Ubrat kus: ${b.title}">−</button><output aria-live="polite">${q}</output><button type="button" data-q="1" aria-label="Přidat kus: ${b.title}">+</button></span><button type="button" class="rm" data-rm aria-label="Odebrat z tašky: ${b.title}">Odebrat</button></div>
    <span class="bag__p">${kc(b.price * q)}</span></li>`; }).join('');
  $$('#bagList svg').forEach(s => { s.setAttribute('aria-hidden', 'true'); s.removeAttribute('role'); });
  $('#bagEmpty').hidden = !!ids.length; $('#bagSum').hidden = !ids.length;
  $('#bagTotal').textContent = kc(subtotal());
  renderRcpt();
}
function add(id){
  bag[id] = (bag[id] || 0) + 1; save(); vt(renderBag);
  const btn = $('#taskaBtn'); btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  toast(`${byId(id).title} je v tašce.`);
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]');
  if (a) { add(a.dataset.add); const old = a.textContent; a.classList.add('is-added'); a.textContent = 'V tašce ✓'; setTimeout(() => { a.classList.remove('is-added'); a.textContent = old; }, 1600); }
});
$('#bagList').addEventListener('click', e => {
  const li = e.target.closest('li'); if (!li) return; const id = li.dataset.id;
  const q = e.target.closest('[data-q]');
  if (q) { bag[id] += +q.dataset.q; if (bag[id] < 1) delete bag[id]; }
  else if (e.target.closest('[data-rm]')) { delete bag[id]; toast('Odebráno z tašky.'); }
  else return;
  save(); renderBag();
  const again = $(`#bagList li[data-id="${id}"] [data-q="${q ? q.dataset.q : 1}"]`);
  (again || $('#taska .x')).focus();
});

/* ---------- dialogy ---------- */
const main = $('main'), foot = $('footer'), barEl = $('#bar'), studio = $('.studio');
let lastFocus = null; const openSet = new Set();
function lock(on){ [main, foot, barEl, studio].forEach(el => el.inert = on); document.body.classList.toggle('locked', on); }
function openDlg(el, focusEl){
  if (openSet.has(el)) return;
  [...openSet].forEach(d => closeDlg(d, true));
  lastFocus = document.activeElement; el.hidden = false; openSet.add(el); lock(true);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('open')));
  (focusEl || el.querySelector('.x')).focus({ preventScroll: true });
  if (el.id === 'obsah') $('#obsahBtn').setAttribute('aria-expanded', 'true');
  if (el.id === 'taska') $('#taskaBtn').setAttribute('aria-expanded', 'true');
}
function closeDlg(el, quiet){
  if (!openSet.has(el)) return;
  openSet.delete(el); el.classList.remove('open');
  if (el.id === 'obsah') $('#obsahBtn').setAttribute('aria-expanded', 'false');
  if (el.id === 'taska') $('#taskaBtn').setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (!openSet.has(el)) el.hidden = true; }, reduce || quiet ? 0 : 700);
  if (!openSet.size) { lock(false); if (!quiet && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); }
  if ((el.id === 'detail' || el.id === 'pokladna') && /^#(kniha\/|pokladna)/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
}
$('#obsahBtn').addEventListener('click', () => openDlg($('#obsah')));
$('#taskaBtn').addEventListener('click', () => openDlg($('#taska')));
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) { const d = e.target.closest('[role="dialog"]'); if (d) closeDlg(d); } });
$('#taska').addEventListener('click', e => { if (e.target.id === 'taska') closeDlg($('#taska')); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && openSet.size) { closeDlg([...openSet].pop()); return; }
  if (e.key === 'Tab' && openSet.size) { // držet fokus v dialogu
    const d = [...openSet].pop(); const f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]', d).filter(x => !x.closest('[hidden]') && x.offsetParent !== null);
    if (!f.length) return; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
// odkazy v obsahu: zavřít a doskrolovat; rubriky katalogu nastaví filtr
$('#obsah').addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault();
  const target = $(a.getAttribute('href'));
  if (a.dataset.edLink) { curEd = a.dataset.edLink; $$('#filters button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ed === curEd))); apply(false); }
  // jako v časopise: pod obsahem se nalistuje stránka a obsah se pak pomalu zatáhne
  lock(false); const html = document.documentElement; html.style.scrollBehavior = 'auto'; target.scrollIntoView(); html.style.scrollBehavior = '';
  history.replaceState(null, '', a.getAttribute('href'));
  lastFocus = target.querySelector('h1,h2'); if (lastFocus) lastFocus.tabIndex = -1;
  closeDlg($('#obsah'));
});

/* ---------- detail knihy (#kniha/id) a pokladna (#pokladna) ---------- */
function detailHTML(b){
  const i = BOOKS.indexOf(b), prev = BOOKS[(i + BOOKS.length - 1) % BOOKS.length], next = BOOKS[(i + 1) % BOOKS.length];
  const txt = b.verse ? `<p class="pg__verse">${b.first}</p>` : `<p class="pg__txt">${b.first}</p>`;
  return `<div class="detail__top"><p class="kicker">${ED[b.ed][0]} · svazek ${b.vol}</p><button class="x" type="button" data-close>Zavřít</button></div>
  <div class="d__grid">
    <div>
      <div class="spread-frame"><div class="spread" id="spread">
        <div class="pg pg--left" aria-hidden="true"><div class="pg__ghost">Pomalu · svazek ${b.vol}</div></div>
        <div class="pg pg--under" aria-label="Ukázka: první strana knihy ${b.title}" role="region">
          <div class="pg__rh"><span>${b.au}</span><span>${b.title}</span></div>${txt}<span class="pg__f">7</span></div>
        <div class="leaf" id="leaf">
          <div class="pg leaf__front"><p class="tp-au">${b.au}</p><p class="tp-t">${b.title}</p><p class="tp-tr">${b.tr ? b.tr[0].toUpperCase() + b.tr.slice(1) : b.kind}</p><p class="tp-pub">Pomalu · Olomouc 2026</p></div>
          <div class="pg leaf__back" aria-hidden="true"><p>© ${b.au}, 2026${b.tr ? '<br>Translation © ' + b.tr.split(' ').slice(-2).join(' ') : ''}</p><p>Vydalo Nakladatelství Pomalu jako svazek ${b.vol}. Vytiskla tiskárna v Litovli na krémový papír 90&nbsp;g.</p><p>První vydání. ${b.pages} stran.</p></div>
        </div>
      </div></div>
      <div class="leaf-ctl"><button class="btn btn--line" type="button" id="turn" aria-controls="leaf">Otočit list</button><span id="turnHint">Titulní list → první strana</span></div>
    </div>
    <div>
      <h2 class="d__title" id="detail-h">${b.title}</h2>
      <p class="d__au">${b.au}${b.tr ? '<br>' + b.tr : ''}</p>
      <p class="d__desc">${b.desc}</p>
      <dl class="d__spec"><dt>Edice</dt><dd>${ED[b.ed][0]}, svazek ${b.vol}</dd><dt>Žánr</dt><dd>${b.kind}</dd><dt>Rozsah</dt><dd>${b.pages} stran</dd><dt>Vazba</dt><dd>${b.bind}</dd><dt>Vyšlo</dt><dd>${['leden','únor','březen','duben','květen','červen','červenec','srpen','září','říjen','listopad','prosinec'][+b.date.slice(5) - 1]} ${b.date.slice(0, 4)}</dd></dl>
      <p class="d__price">${kc(b.price)}</p>
      <div class="actions"><button class="btn" type="button" data-add="${b.id}">Do tašky</button><button class="btn btn--line" type="button" data-close>Zpět do katalogu</button></div>
      <nav class="d__nav" aria-label="Další knihy"><a href="#kniha/${prev.id}">← ${prev.title}</a><a href="#kniha/${next.id}">${next.title} →</a></nav>
    </div>
  </div>`;
}
function route(){
  const h = decodeURIComponent(location.hash);
  const m = h.match(/^#kniha\/(.+)$/);
  if (m) { const b = BOOKS.find(x => x.id === m[1]); if (!b) return;
    const d = $('#detail'); $('#detailIn').innerHTML = detailHTML(b); d.scrollTop = 0;
    if (openSet.has(d)) { $('#detail .x').focus(); } else openDlg(d);
    $('#turn').addEventListener('click', () => { const leaf = $('#leaf'), on = !leaf.classList.contains('turned'); leaf.classList.toggle('turned', on);
      $('#turn').textContent = on ? 'Zavřít list' : 'Otočit list'; $('#turnHint').textContent = on ? `První strana · ${b.pages} stran celkem` : 'Titulní list → první strana'; });
    if (!reduce) setTimeout(() => { const leaf = $('#leaf'); if (leaf && !leaf.dataset.peek) { leaf.dataset.peek = 1; leaf.style.transform = 'rotateY(-14deg)'; setTimeout(() => { leaf.style.transform = ''; }, 900); } }, 900);
    return; }
  if (h === '#pokladna') { if (!count()) { toast('Taška je prázdná. Nejdřív si vyberte knihu.'); history.replaceState(null, '', '#katalog'); return; }
    $('#checkout').hidden = false; $('.rcpt').hidden = false; $('#done').hidden = true; renderRcpt(); openDlg($('#pokladna'), $('#pokladna .x')); return; }
  [...openSet].filter(d => d.id === 'detail' || d.id === 'pokladna').forEach(d => closeDlg(d, true));
}
addEventListener('hashchange', route);
// odkazy na detail uvnitř tašky
$('#taska').addEventListener('click', e => { if (e.target.closest('[data-close-nav], #toCheckout')) closeDlg($('#taska'), true); });

/* ---------- pokladna ---------- */
function ship(){ const r = $('input[name="doprava"]:checked'); return r ? +r.value : 79; }
function renderRcpt(){
  const ids = Object.keys(bag); if (!$('#rcptList')) return;
  $('#rcptList').innerHTML = ids.map(id => `<li><span>${bag[id]}× ${byId(id).title}</span><span>${kc(byId(id).price * bag[id])}</span></li>`).join('');
  const s = subtotal(), sh = ship();
  $('#rcptSub').textContent = kc(s); $('#rcptShip').textContent = sh ? kc(sh) : 'zdarma'; $('#rcptTot').textContent = kc(s + sh);
}
$('#checkout').addEventListener('change', renderRcpt);
$('#checkout').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, bad = [];
  const chk = (el, ok) => { el.setAttribute('aria-invalid', String(!ok)); if (!ok) bad.push(el); };
  chk(f.jmeno, f.jmeno.value.trim().length > 2);
  chk(f.email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()));
  chk(f.tel, f.tel.value.replace(/\D/g, '').length >= 9);
  if (bad.length) { $('#formErr').textContent = 'Zkontrolujte prosím: ' + bad.map(el => $(`label[for="${el.id}"]`).textContent.toLowerCase()).join(', ') + '.'; bad[0].focus(); return; }
  $('#formErr').textContent = '';
  f.hidden = true; $('.rcpt').hidden = true; const d = $('#done'); d.hidden = false; d.focus();
  bag = {}; save(); renderBag(); f.reset();
});
renderBag();

/* ---------- odhalování a číslo strany ---------- */
if ('IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.reveal, .lines').forEach(el => io.observe(el));
} else $$('.reveal, .lines').forEach(el => el.classList.add('in'));
const folio = $('#folio'); const sheets = $$('[data-page]');
const fio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) folio.textContent = en.target.dataset.page; }), { rootMargin: '-45% 0px -50% 0px' });
sheets.forEach(s => fio.observe(s));

route();
})();
