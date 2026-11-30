(function(){'use strict';
var d=document,q=function(s,r){return(r||d).querySelector(s)},qa=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
// světlo pod kurzorem na kartách
if(!still)d.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.spot');if(!c||e.pointerType!=='mouse')return;var r=c.getBoundingClientRect();c.style.setProperty('--px',(e.clientX-r.left)+'px');c.style.setProperty('--py',(e.clientY-r.top)+'px')},{passive:true});
// stav hlavičky po odscrolování
var top=q('.top');if(top){var st=function(){d.documentElement.classList.toggle('scrolled',scrollY>40)};addEventListener('scroll',st,{passive:true});st()}
// interaktivní ukázky: skript až při přiblížení
var load=function(el){if(el.dataset.done)return;el.dataset.done=1;var s=d.createElement('script');s.src=el.dataset.lazy;s.async=true;d.body.appendChild(s)};
var lz=qa('[data-lazy]');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){load(e.target);io.unobserve(e.target)}})},{rootMargin:'600px 0px'});lz.forEach(function(el){io.observe(el)})}else lz.forEach(load);
// webdesign: přepínač stylu
var cfg=q('.s-cfg');
if(cfg){var v=q('.cfg-view',cfg),a=q('[data-cfg-link]',cfg),st2={style:'elegant',color:'#2563eb',mode:'light'};
var apply=function(){var go=function(){v.dataset.style=st2.style;v.dataset.mode=st2.mode;v.style.setProperty('--k',st2.color)};
if(d.startViewTransition&&!still)d.startViewTransition(go);else go();
if(a)a.href='/poptavka/?sluzba=webdesign&styl='+encodeURIComponent(st2.style+' '+st2.color+' '+st2.mode)};
qa('button',cfg).forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.style?'style':b.dataset.color?'color':'mode';
qa('button',b.parentNode).forEach(function(x){x.setAttribute('aria-pressed',x===b)});st2[k]=b.dataset[k];apply()})})}
// poptávka
var f=q('#poptavka');
if(f){var t0=Date.now(),p=new URLSearchParams(location.search),sl=p.get('sluzba'),sy=p.get('styl');
f.ts.value=t0;if(sy)f.styl.value=sy.slice(0,80);
if(sl){var ch=q('input[data-id="'+sl.replace(/[^a-z0-9-]/g,'')+'"]',f);if(ch)ch.checked=true}
var msg=q('.s-fmsg',f),btn=q('button[type=submit]',f);
var say=function(t,ok){msg.textContent=t;msg.className='s-fmsg '+(ok?'ok':'err')};
f.addEventListener('submit',function(e){e.preventDefault();
var bad=qa('[required]',f).filter(function(x){return x.type==='checkbox'?!x.checked:!x.value.trim()||(x.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.value))});
qa('[aria-invalid]',f).forEach(function(x){x.removeAttribute('aria-invalid')});
if(bad.length){bad.forEach(function(x){x.setAttribute('aria-invalid','true')});bad[0].focus();return say('Doplňte prosím zvýrazněná pole.',false)}
var data={typ:qa('input[name=typ]:checked',f).map(function(x){return x.value}),ts:t0};
['rozpocet','termin','jmeno','email','telefon','firma','zprava','website','styl'].forEach(function(n){data[n]=f[n].value.trim()});
btn.disabled=true;btn.classList.add('busy');say('Odesílám…',true);
fetch(f.dataset.action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),credentials:'omit'})
.then(function(r){return r.json().then(function(j){if(!r.ok||!j.ok)throw j;return j})})
.then(function(){f.classList.add('sent');say('Děkujeme, poptávka je odeslaná. Ozveme se do dvou pracovních dnů na '+data.email+'.',true);qa('input,select,textarea,button',f).forEach(function(x){x.disabled=true})})
.catch(function(j){btn.disabled=false;btn.classList.remove('busy');
var body='Typ: '+data.typ.join(', ')+'\nRozpočet: '+data.rozpocet+'\nTermín: '+data.termin+'\nJméno: '+data.jmeno+'\nTelefon: '+data.telefon+'\nFirma: '+data.firma+'\n\n'+data.zprava;
msg.className='s-fmsg err';msg.textContent=(j&&j.error)||'Odeslání se nepovedlo. ';
var l=d.createElement('a');l.href='mailto:'+f.dataset.mail+'?subject='+encodeURIComponent('Poptávka z webu')+'&body='+encodeURIComponent(body);l.textContent='Poslat e-mailem';msg.appendChild(l)})})}
})();
