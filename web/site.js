/* Farmers website 2026 */
function b64(t){try{return btoa(unescape(encodeURIComponent(t)))}catch(e){return ''}}
/* de gegevens zoals het portaal (Leads Pijplijn) ze verwacht, als één base64 tekst, zodat Zapier en de site ze ongewijzigd doorgeven */
function portaal(x,velden){var a={},geen={bedrijfsnaam:1,naam:1,email:1,telefoon:1,website:1};
 a.Formulier=x.formulier||x.aanvraag||'';a.Merk='Farmers';
 (velden||[]).forEach(function(v){var w=x.labels&&x.labels[v[1]]||x[v[1]];if(w&&!geen[v[1]]&&Object.keys(a).length<26)a[v[0]]=String(w).slice(0,1000)});
 if(x.kanaal)a.Kanaal=x.kanaal;if(x.utm_source)a['UTM bron']=x.utm_source;if(x.utm_medium)a['UTM medium']=x.utm_medium;
 if(x.landing_page)a.Landingspagina=x.landing_page;a.Formulierpagina=(x.page_url||'').slice(0,300);
 var meta=x.kanaal==='Meta ads';
 return JSON.stringify({bedrijf:x.bedrijfsnaam||'',naam:x.naam||'',email:x.email||'',telefoon:x.telefoon||'',website:x.website||'',
  campagne:x.utm_campaign||'',advertentieset:meta?(x.utm_term||''):'',advertentie:x.utm_content||'',zoekwoord:meta?'':(x.utm_term||''),
  gclid:x.gclid||'',fbc:x.fbc||'',fbp:x.fbp||'',campaign_id:x.campaign_id||'',adset_id:x.adset_id||'',ad_id:x.ad_id||'',placement:x.placement||'',antwoorden:a})}
/* herkomst: campagnegegevens van de eerste pagina van dit bezoek bewaren tot iemand een formulier verstuurt */
var HK=['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid','campaign_id','adset_id','ad_id','placement'];
(function(){try{var q=new URLSearchParams(location.search),h={},iets=false;HK.forEach(function(p){var v=q.get(p);if(v){h[p]=v.slice(0,200);iets=true}});
 var oud=JSON.parse(sessionStorage.getItem('sc-herkomst')||'null');
 if(!oud){h.landing=location.pathname;h.referrer_eerst=(document.referrer||'').slice(0,300);h.t=Date.now();sessionStorage.setItem('sc-herkomst',JSON.stringify(h))}
 else if(iets){h.landing=location.pathname;h.referrer_eerst=(document.referrer||'').slice(0,300);h.t=Date.now();sessionStorage.setItem('sc-herkomst',JSON.stringify(h))}}catch(e){}})();
function herkomst(x){var h={};try{h=JSON.parse(sessionStorage.getItem('sc-herkomst')||'{}')||{}}catch(e){}
 var q=new URLSearchParams(location.search);HK.forEach(function(p){var v=q.get(p)||h[p];if(v)x[p]=v});
 if(h.landing)x.landing_page=h.landing;if(h.referrer_eerst)x.referrer_eerst=h.referrer_eerst;
 if(x.fbclid)x.fbc='fb.1.'+(h.t||Date.now())+'.'+x.fbclid;
 try{var fbc=(document.cookie.match(/(?:^|; )_fbc=([^;]+)/)||[])[1];if(fbc)x.fbc=fbc}catch(e){}
 try{var fbp=(document.cookie.match(/(?:^|; )_fbp=([^;]+)/)||[])[1];if(fbp)x.fbp=fbp}catch(e){}
 var src=(x.utm_source||'').toLowerCase(),ref=(x.referrer_eerst||x.referrer||'').toLowerCase();
 /* organisch uit de bio (linkpagina, 30 november 2026): nooit als advertentie tellen, ook niet met utm_source instagram */
 var org=/organisch|organic|bio|social/.test((x.utm_medium||'').toLowerCase())||(x.utm_campaign||'')==='linkpagina';
 x.kanaal=org?'Bio '+(src&&src!=='bio'?src:'social'):x.gclid||src.indexOf('google')>-1&&(x.utm_medium||'').match(/cpc|paid|ads/)?'Google ads':x.fbclid||src.match(/facebook|instagram|meta|fb|ig/)?'Meta ads':src?src:ref.match(/google\./)?'Google zoeken':ref.match(/facebook|instagram/)?'Social':ref.match(/linkedin/)?'LinkedIn':ref&&ref.indexOf(location.hostname)<0?'Verwijzing':'Direct';
 return x}
(function(){
var d=document,h=d.documentElement;h.classList.add('js');
/* telefoon: van een rijtje schuine video's speelt alleen de middelste, de rest toont de stilstaande afbeelding (minder werk voor de telefoon) */
if(matchMedia('(pointer:coarse)').matches){d.querySelectorAll('.trio .sh:not(:nth-child(2)) video[data-auto], .v3-fan .v3-reel:not(.v3-fan-1) video[data-auto]').forEach(function(v){v.removeAttribute('data-auto');v.removeAttribute('autoplay')})}
var stil=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* zachte scroll */
var lenis=null;
if(window.Lenis&&!stil&&!matchMedia("(pointer:coarse)").matches){lenis=new Lenis({duration:1.15,smoothWheel:true});(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(0)}
try{history.scrollRestoration='manual'}catch(e){}
function naarBoven(){if(location.hash)return;d.documentElement.scrollTop=0;d.body.scrollTop=0;window.scrollTo(0,0);if(lenis)lenis.scrollTo(0,{immediate:true,force:true})}
d.querySelectorAll('dialog').forEach(function(dl){dl.addEventListener('close',function(){if(lenis)lenis.start();d.documentElement.classList.remove('slot')});new MutationObserver(function(){if(dl.open){if(lenis)lenis.stop();d.documentElement.classList.add('slot')}}).observe(dl,{attributes:true,attributeFilter:['open']})});
var bewogen=false;['wheel','touchstart','keydown','mousedown'].forEach(function(t){addEventListener(t,function(){bewogen=true},{passive:true,once:true})});function eersteKeer(){if(!bewogen)naarBoven()}
naarBoven();window.addEventListener('load',function(){eersteKeer();setTimeout(eersteKeer,80);setTimeout(eersteKeer,300)});window.addEventListener('pageshow',function(e){if(e.persisted)naarBoven()});
d.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href');if(id.length<2)return;var t=d.querySelector(id);if(!t)return;e.preventDefault();if(lenis)lenis.scrollTo(t,{offset:-100});else t.scrollIntoView({behavior:stil?'auto':'smooth'})})});

/* header wordt wit bij scrollen */
var navEl=d.querySelector('.nav');
var bgCache=new WeakMap();function bgKleur(e){var c=bgCache.get(e);if(c===undefined){c=getComputedStyle(e).backgroundColor;bgCache.set(e,c)}return c}
function bgOnder(y){var els=d.elementsFromPoint(innerWidth/2,y);for(var i=0;i<els.length;i++){var e=els[i];if(navEl&&navEl.contains(e))continue;while(e&&e!==d.documentElement){var c=bgKleur(e);var m=c.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>0.5)){return (0.299*m[0]+0.587*m[1]+0.114*m[2])}if(e.tagName==='IMG'||e.tagName==='VIDEO')return 40;e=e.parentElement}}return 255}
function navCheck(){if(!navEl)return;navEl.classList.toggle('vast',window.scrollY>40);var r=navEl.getBoundingClientRect();var l=bgOnder(r.top+r.height/2);navEl.classList.toggle('op-donker',l<140);navEl.classList.toggle('op-licht',l>=140)}
var navWacht=false,navLaatst=0;function navPlan(){if(navWacht)return;navWacht=true;requestAnimationFrame(function(){navWacht=false;var nu=performance.now();if(nu-navLaatst<90){setTimeout(navPlan,90-(nu-navLaatst));return}navLaatst=nu;navCheck()})}
navCheck();addEventListener('scroll',navPlan,{passive:true});addEventListener('load',navCheck);

/* reveals */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('zien');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
d.querySelectorAll('.rv-in').forEach(function(el){io.observe(el)});

/* video's alleen spelen als ze in beeld zijn */
/* Cloudflare Stream: Safari speelt HLS zelf, andere browsers krijgen hls.js pas als er een video in beeld komt */
var hlsLaden=null;function hlsJs(){if(!hlsLaden){hlsLaden=new Promise(function(ok,nee){var sc=d.createElement('script');sc.src='web/js/hls.light.min.js';sc.onload=function(){ok(window.Hls)};sc.onerror=nee;d.head.appendChild(sc)})}return hlsLaden}
function koppel(v){if(!v.dataset.hls||v.dataset.k)return Promise.resolve();v.dataset.k=1;var u=v.dataset.hls;
 if(!window.MediaSource&&v.canPlayType('application/vnd.apple.mpegurl')){v.src=u;return Promise.resolve()}
 return hlsJs().then(function(H){if(H&&H.isSupported()){var h=new H({capLevelToPlayerSize:true,maxDevicePixelRatio:1.5,maxBufferLength:6,maxMaxBufferLength:10,startLevel:0});h.loadSource(u);h.attachMedia(v)}else{v.src=u}}).catch(function(){})}
var vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){koppel(v).then(function(){if(!v._uit){var p=v.play();if(p&&p.catch)p.catch(function(){})}});return}else{v.pause()}})},{rootMargin:'200px'});
var vioOud=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){if(v.preload==='none'){v.preload='auto'}var p=v.play();if(p&&p.catch)p.catch(function(){})}else{v.pause()}})},{rootMargin:'120px'});
d.querySelectorAll('video[data-auto]').forEach(function(v){v.muted=true;if(stil&&!v.dataset.hls){v.removeAttribute('autoplay');return}if(stil)v._uit=1;(v.dataset.hls?vio:vioOud).observe(v)});
/* geluid aan of uit per reel, de rest gaat op stil */
d.addEventListener('click',function(e){var b=e.target.closest('.v2-geluid');if(!b)return;var v=b.parentNode.querySelector('video');var aan=v.muted;
 d.querySelectorAll('.v2-geluid').forEach(function(x){var w=x.parentNode.querySelector('video');w.muted=true;x.classList.remove('aan');x.setAttribute('aria-label','Geluid aan')});
 if(aan){v.muted=false;v._uit=0;koppel(v).then(function(){var p=v.play();if(p&&p.catch)p.catch(function(){})});b.classList.add('aan');b.setAttribute('aria-label','Geluid uit')}});

/* videomuur pijlen */
d.querySelectorAll('[data-muur]').forEach(function(w){var m=d.getElementById(w.getAttribute('data-muur'));w.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){m.scrollBy({left:(b.dataset.r==='1'?1:-1)*Math.min(600,m.clientWidth*.8),behavior:'smooth'})})})});

/* videoreviews */
var rd=d.getElementById('reviewDlg');
if(rd){var rvid=rd.querySelector('video');
 d.addEventListener('click',function(e){var b=e.target.closest('[data-review]');if(!b||!b.dataset.review)return;var cd=d.getElementById('caseDlg');if(cd&&cd.open)cd.close();rvid.src=b.dataset.review;rvid.poster=b.dataset.poster||'';rd.showModal();if(lenis)lenis.stop();var p=rvid.play();if(p&&p.catch)p.catch(function(){})});
 function dicht(){rvid.pause();rvid.removeAttribute('src');rvid.load();if(rd.open)rd.close();if(lenis)lenis.start()}
 rd.querySelector('.sluit').addEventListener('click',dicht);rd.addEventListener('click',function(e){if(e.target===rd)dicht()});rd.addEventListener('cancel',function(){dicht()});
}


/* case popup */
var cdl=d.getElementById('caseDlg');
if(cdl&&window.SC_CASES){
 d.addEventListener('click',function(e){var a=e.target.closest('[data-case]');if(!a)return;var c=SC_CASES[a.dataset.case];if(!c)return;e.preventDefault();
  var q=function(s){return cdl.querySelector(s)};
  q('.cd-foto img').src='web/f/'+c.foto+'-m.webp';q('.cd-foto img').alt=c.naam;q('.cd-naam').textContent=c.naam;q('.cd-res b').textContent=c.res;q('.cd-res small').textContent=c.sub||'';
  q('.cd-doel').textContent=c.doel;q('.cd-vraag').textContent=c.vraag;q('.cd-wat').textContent=c.wat;q('.cd-uit').textContent=c.uitkomst;q('.cd-quote').textContent=c.quote;q('.cd-wie').textContent=c.wie;
  var r=q('.cd-rev');if(c.rev){r.hidden=false;r.dataset.review='web/v/'+c.rev+'.mp4';r.dataset.poster='web/v/'+c.rev+'.webp'}else{r.hidden=true;r.dataset.review=''}
  cdl.showModal();q('.cd-in').scrollTop=0});
 cdl.querySelector('.sluit').addEventListener('click',function(){cdl.close()});
 cdl.addEventListener('click',function(e){if(e.target===cdl)cdl.close()});
 cdl.querySelectorAll('[data-scan]').forEach(function(b){b.addEventListener('click',function(){cdl.close()},true)});
}

/* menu */
var mm=d.getElementById('menu');
if(mm){d.querySelector('.menu-knop').addEventListener('click',function(){mm.classList.add('open');if(lenis)lenis.stop()});
 mm.querySelectorAll('a,.sluit,[data-scan]').forEach(function(a){a.addEventListener('click',function(){mm.classList.remove('open');if(lenis)lenis.start()})})}

/* sticky knop mobiel */
var st=d.querySelector('.sticky'),hero=d.querySelector('[data-hero]'),scan=d.getElementById('scan');
if(st&&hero){var zicht={hero:true,scan:false};
 var so=new IntersectionObserver(function(es){es.forEach(function(e){zicht[e.target===hero?'hero':'scan']=e.isIntersecting});st.classList.toggle('aan',!zicht.hero&&!zicht.scan)});
 so.observe(hero);if(scan)so.observe(scan)}

/* contactformulier */
var cf=d.getElementById('contactForm');
if(cf){cf.addEventListener('submit',function(e){e.preventDefault();var ok=true,x={};
 cf.querySelectorAll('.veld').forEach(function(v){var el=v.querySelector('input,select,textarea'),w=el.value.trim(),g=true;
  if(el.name==='naam'||el.name==='bedrijfsnaam')g=w.length>1;if(el.name==='email')g=/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(w);if(el.name==='telefoon')g=w===''||w.replace(/[\s\-+()]/g,'').length>=9;
  v.classList.toggle('fout',!g);if(!g)ok=false;x[el.name]=w});
 if(!ok)return;if(cf.querySelector('.hp input').value){cf.querySelector('.c-klaar').hidden=false;return}
 x.aanvraag=x.onderwerp==='Offerte aanvragen'?'Offerteaanvraag':'Contactformulier';x.formulier='Contact';x.bron_monday='Website';x.aanvraag_id='aanvr-'+Date.now().toString(36);
 x.summary='Aanvraag: '+x.aanvraag+' | Bedrijf: '+x.bedrijfsnaam+' | Contact: '+x.naam+' | Email: '+x.email+' | Telefoon: '+x.telefoon+' | Bericht: '+x.bericht;
 x.page_url=location.href;x.submitted_at=new Date().toISOString();x.referrer=document.referrer||'';herkomst(x);x.portaal64=b64(portaal(x,[['Onderwerp','onderwerp'],['Bericht','bericht']]));
 var E=window.SC_ENDPOINT||'',fe=cf.querySelector('.f-fout'),bt=cf.querySelector('button[type=submit]');
 function ok2(){cf.querySelector('.c-klaar').hidden=false;bt.hidden=true;try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'generate_lead',form_name:'contact'})}catch(er){}}
 if(!E){ok2();return}bt.disabled=true;
 fetch(E,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)}).then(function(r){if(!r.ok)throw 0;ok2()}).catch(function(){fe.textContent='Er ging iets mis. Probeer het opnieuw of mail naar info@farmersagency.nl.';fe.classList.add('aan')}).then(function(){bt.disabled=false})})}

/* vacatures */
var vd=d.getElementById('vacDlg');
if(vd&&window.SC_VAC){var V=window.SC_VAC,vf=d.getElementById('vacForm'),info=vd.querySelector('.vac-info'),vk=vd.querySelector('.vac-klaar'),huidig='';
 function li(a){return (a||[]).map(function(t){return '<li>'+t+'</li>'}).join('')}
 d.querySelectorAll('[data-vac]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.vac,v=V[k];huidig=k;
  vd.querySelector('#vacTitel').textContent=v.role;vd.querySelector('.vac-feiten').innerHTML=(v.facts||[]).map(function(t){return '<span>'+t+'</span>'}).join('');
  vd.querySelector('.vac-intro').textContent=v.intro;vd.querySelector('.vac-doen').innerHTML=li(v.doen);vd.querySelector('.vac-profiel').innerHTML=li(v.profiel);vd.querySelector('.vac-samen').textContent=v.samenwerken||'';
  vf.querySelector('.vac-rol').textContent=v.role;vf.querySelector('[name=functie]').value=k;vf.querySelector('.vac-stage').hidden=k!=='stage';
  info.hidden=false;vf.hidden=true;vk.hidden=true;vd.showModal();if(lenis)lenis.stop()})});
 vd.querySelector('.vac-door').addEventListener('click',function(){info.hidden=true;vf.hidden=false;vd.querySelector('.fk').scrollTop=0});
 function vdicht(){vd.close();if(lenis)lenis.start()}
 vd.querySelector('.sluit').addEventListener('click',vdicht);vd.addEventListener('click',function(e){if(e.target===vd)vdicht()});vd.addEventListener('cancel',function(){if(lenis)lenis.start()});
 vf.addEventListener('submit',function(e){e.preventDefault();var ok=true,x={};
  vf.querySelectorAll('.veld').forEach(function(v){var el=v.querySelector('input,select,textarea');if(!el)return;var w=el.value.trim(),g=true;
   if(el.required)g=w.length>0;if(el.name==='email')g=/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(w);if(el.name==='telefoon')g=w.replace(/[\s\-+()]/g,'').length>=9;
   v.classList.toggle('fout',!g);if(!g)ok=false;x[el.name]=w});
  if(!ok)return;if(vf.querySelector('[name=website_hp]').value){vf.hidden=true;vk.hidden=false;return}
  x.functie=huidig;x.functie_label=V[huidig].role;x.type='sollicitatie';x.aanvraag='Sollicitatie '+x.functie_label;x.aanvraag_id='soll-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
  /* herkomst meesturen (30 november 2026): zo zie je of een sollicitant via de bio, Google of een vacature ad kwam */
  if(typeof herkomst==='function')herkomst(x);x.bron_lead=x.utm_campaign==='linkpagina'?'Linkpagina bio'+(x.utm_source&&x.utm_source!=='bio'?' ('+x.utm_source+')':''):'Website vacatures';
  x.labels={};for(var k in x)if(typeof x[k]==='string')x.labels[k]=x[k];x.labels.functie=x.functie_label;
  x.summary=['Bron: '+x.bron_lead,'Kanaal: '+(x.kanaal||''),'Functie: '+x.functie_label,'Naam: '+x.naam,'Leeftijd: '+x.leeftijd,'Woonplaats: '+x.woonplaats,'Email: '+x.email,'Telefoon: '+x.telefoon,'Rijbewijs: '+x.rijbewijs,'Dienstverband: '+x.dienstverband,x.stage_van?'Stage van: '+x.stage_van:'',x.stage_tot?'Stage tot: '+x.stage_tot:'','Motivatie: '+x.motivatie].filter(Boolean).join(' | ');
  x.referrer=document.referrer||'';x.submitted_at=new Date().toISOString();x.page_url=location.href;
  var E=window.SC_SOLL||'',fe=vf.querySelector('.f-fout'),bt=vf.querySelector('button[type=submit]');
  function klaar2(){vf.hidden=true;vk.hidden=false;try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'sollicitatie',functie:x.functie_label})}catch(er){}}
  if(!E){klaar2();return}bt.disabled=true;
  fetch(E,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)}).then(function(r){if(!r.ok)throw 0;klaar2()}).catch(function(){fe.textContent='Er ging iets mis. Probeer het opnieuw of mail naar info@farmersagency.nl.';fe.classList.add('aan')}).then(function(){bt.disabled=false})})}

/* formulier in stappen: gratis social scan of offerte */
var ENDPOINT=window.SC_ENDPOINT||'';
var fd=d.getElementById('scanDlg');if(!fd)return;
var alle=[].slice.call(fd.querySelectorAll('.stp:not(.klaar)')),klaarJa=fd.querySelector('[data-klaar=ja]'),klaarNee=fd.querySelector('[data-klaar=nee]'),stappen=[],huidig=null,data={},modus='scan',balk=fd.querySelector('.balk i'),tel=fd.querySelector('.tel'),terug=fd.querySelector('.terug'),verder=fd.querySelector('.verder'),fout=fd.querySelector('.f-fout'),nav=fd.querySelector('.f-nav'),voort=fd.querySelector('.voortgang'),geschiedenis=[];
function heeft(k,v){var x=data[k];return Array.isArray(x)?x.indexOf(v)>-1:x===v}
function zichtbaar(s){if(s.dataset.modus&&(' '+s.dataset.modus+' ').indexOf(' '+modus+' ')<0)return false;if(s.dataset.als){return s.dataset.als.split('|').some(function(c){var p=c.split(':');return heeft(p[0],p.slice(1).join(':'))})}return true}
function lijst(){return alle.filter(zichtbaar)}
function toon(s){huidig=s;stappen=lijst();var k=stappen.indexOf(s),n=stappen.length;
 alle.concat([klaarJa,klaarNee]).forEach(function(x){x.classList.toggle('actief',x===s)});
 var eind=s.classList.contains('klaar');nav.style.display=eind?'none':'';voort.style.display=eind?'none':'';
 if(!eind){tel.textContent='Stap '+(k+1);balk.style.width=((k+1)/n*100)+'%';terug.hidden=k===0;
  var multi=s.querySelector('[data-multi]');verder.style.visibility=(s.dataset.type==='keuze'&&!multi)?'hidden':'visible';
  verder.querySelector('span').textContent=k===n-1?(modus==='scan'?'Vraag de groeiscan aan':'Vraag de offerte aan'):'Volgende'}
 fout.classList.remove('aan');var f=s.querySelector('input,button.keuze');if(f&&matchMedia('(min-width:721px)').matches)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},60)}
function zet(k,v){data[k]=v;fd.querySelectorAll('[data-k="'+k+'"]').forEach(function(b){b.setAttribute('aria-pressed',Array.isArray(v)?v.indexOf(b.dataset.v)>-1:b.dataset.v===v)})}
function open(m,waarde){modus=m;fd.setAttribute('data-modus',m==='scan'?'scan':'offerte');data={route:m};fd.querySelectorAll('.keuze').forEach(function(b){b.setAttribute('aria-pressed','false')});fd.querySelectorAll('.f-tekst').forEach(function(t){t.value=''});
 if(m==='scan'&&waarde)zet('doel',waarde==='naamsbekendheid'?'bekendheid':waarde);
 var HULP={werkenbij:['werkenbij'],website:['website'],meta:['meta'],foto:['foto']};if(HULP[m])zet('hulp',HULP[m].slice());
 if(m==='offerte'&&waarde)zet('pakket',waarde);
 geschiedenis=[];if(!INL){fd.showModal();if(lenis)lenis.stop()}toon(lijst()[0])}
function sluit(){if(fd.classList.contains('inline'))return;fd.close();if(lenis)lenis.start()}
var INL=fd.classList.contains('inline');
d.querySelectorAll('[data-scan]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();
 if(INL){open('scan',b.dataset.scan);var t=d.getElementById('scan');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});return}
 location.href=({omzet:'groeiscan-omzet.html',personeel:'groeiscan-personeel.html'})[b.dataset.scan]||'groeiscan.html'})});
var ROUTES={werkenbij:'offerte-werken-bij.html',website:'offerte-website.html',meta:'offerte-meta-advertenties.html',foto:'offerte-fotografie.html'};
d.querySelectorAll('[data-route]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();var r=b.dataset.route;if(INL&&fd.dataset.start===r){var t=d.getElementById('scan');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});return}location.href=ROUTES[r]||'groeiscan.html'})});
if(INL){var pd=(location.search.match(/doel=([a-z]+)/)||[])[1];open(fd.dataset.start||'scan',pd||'')}
d.querySelectorAll('[data-offerte]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();open('offerte',b.dataset.offerte)})});
fd.querySelector('.sluit').addEventListener('click',sluit);fd.addEventListener('cancel',function(){if(lenis)lenis.start()});
fd.addEventListener('click',function(e){if(e.target===fd)sluit()});
fd.querySelectorAll('button.keuze').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.k,box=b.closest('.keuzes');
 if(box.hasAttribute('data-multi')){var mx=+box.getAttribute('data-multi')||2;var cur=Array.isArray(data[k])?data[k].slice():[];var i2=cur.indexOf(b.dataset.v);if(i2>-1)cur.splice(i2,1);else{if(b.dataset.v==='advies')cur=[];else{var ia=cur.indexOf('advies');if(ia>-1)cur.splice(ia,1)}if(cur.length>=mx)cur.shift();cur.push(b.dataset.v)}zet(k,cur);fout.classList.remove('aan');return}
 zet(k,b.dataset.v);fout.classList.remove('aan');setTimeout(volgende,260)})});
var site=fd.querySelector('#f-site'),fav=fd.querySelector('.fav'),ok=fd.querySelector('.site-ok');
function domein(v){v=(v||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split('/')[0];return /^[a-z0-9.\-]+\.[a-z]{2,}$/.test(v)?v:''}
function naamUit(dm){var n=dm.split('.')[0].replace(/[-_]/g,' ');return n.charAt(0).toUpperCase()+n.slice(1)}
site.addEventListener('input',function(){fout.classList.remove('aan');var dm=domein(site.value);fav.innerHTML='';if(!dm){fav.textContent='?';ok.hidden=true;return}var im=new Image();im.alt='';im.onload=function(){fav.innerHTML='';fav.appendChild(im)};im.onerror=function(){fav.textContent=dm.charAt(0).toUpperCase()};im.src='https://www.google.com/s2/favicons?sz=64&domain='+dm;fav.textContent=dm.charAt(0).toUpperCase();ok.hidden=false;ok.textContent='Gevonden: '+naamUit(dm)+'. We nemen je socials mee in de scan.'});
function geldig(s){
 if(s.dataset.type==='site'){var dm=domein(site.value);if(!dm){fout.textContent='Vul je website in, bijvoorbeeld jouwbedrijf.nl.';fout.classList.add('aan');return false}data.website=dm;var bn=fd.querySelector('#f-bedrijf');if(bn&&!bn.value)bn.value=naamUit(dm);return true}
 if(s.dataset.type==='keuze'){var k2=s.querySelector('.keuze').dataset.k,v=data[k2];if(!v||(Array.isArray(v)&&!v.length)){fout.textContent=s.querySelector('[data-multi]')?'Kies minimaal één optie.':'Kies een van de opties.';fout.classList.add('aan');return false}return true}
 if(s.dataset.type==='tekst'){var ta=s.querySelector('textarea'),w2=ta.value.trim();if(w2.length<3){fout.textContent='Vul hier kort iets in.';fout.classList.add('aan');return false}data[ta.dataset.k]=w2;return true}
 if(s.dataset.type==='contact'){var ok2=true;s.querySelectorAll('.veld').forEach(function(v){var inp=v.querySelector('input,select'),w=inp.value.trim(),g=true;
   if(inp.name==='naam'||inp.name==='bedrijfsnaam')g=w.length>1;if(inp.name==='telefoon')g=w.replace(/[\s\-+()]/g,'').length>=9&&/^[+0-9 ()\-]+$/.test(w);if(inp.name==='email')g=/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(w);
   v.classList.toggle('fout',!g);if(!g)ok2=false;else data[inp.name]=w});return ok2}
 return true}
function volgende(){if(!geldig(huidig))return;stappen=lijst();var k=stappen.indexOf(huidig);if(k===stappen.length-1){verstuur();return}geschiedenis.push(huidig);toon(stappen[k+1])}
verder.addEventListener('click',volgende);terug.addEventListener('click',function(){if(geschiedenis.length)toon(geschiedenis.pop())});
fd.querySelectorAll('input').forEach(function(inp){inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();volgende()}});inp.addEventListener('input',function(){var v=inp.closest('.veld');if(v)v.classList.remove('fout')})});
var VIDEOS={Start:'4',Groei:'8',Schaal:'12'};
function gekwalificeerd(){if(modus!=='scan')return true;var b=data.budget;if(b==='Minder dan 1500')return false;if(b==='Weet ik nog niet')return data.ruimte==='Ja';return true}
function payload(){var x={};for(var k in data)x[k]=Array.isArray(data[k])?data[k].join(', '):data[k];
 var dl=data.doel||({werkenbij:'personeel',website:'omzet'})[modus]||(data.meta_doel==='sollicitaties'?'personeel':(modus==='meta'?'omzet':''));x.doel=dl==='bekendheid'?'naamsbekendheid':dl;x.doelen={omzet:'Meer omzet',personeel:'Meer personeel',bekendheid:'Meer naamsbekendheid'}[dl]||'';
 var HL={video:"Korte video's",website:'Website of landingspagina',werkenbij:'Werken bij pagina',vacaturecampagne:'Vacaturecampagne',meta:'Meta advertenties',foto:'Fotografie',advies:'Adviseer mij'};if(Array.isArray(data.hulp))x.hulp=data.hulp.map(function(h){return HL[h]||h}).join(', ');
 x.gekwalificeerd=gekwalificeerd()?'Ja':'Nee';
 var FN={scan:'Gratis groeiscan',offerte:'Offerte',werkenbij:'Offerte werken bij',website:'Offerte website',meta:'Offerte Meta advertenties',foto:'Offerte fotografie'};x.formulier=FN[modus]||'Offerte';
 x.aanvraag=modus==='offerte'?(VIDEOS[x.pakket]?'Pakket '+x.pakket:'Offerteaanvraag'):(modus==='scan'?'Groeiscan':FN[modus]);
 if(VIDEOS[x.pakket])x.pakket_videos=VIDEOS[x.pakket];
 x.aanbod=x.pakket_videos?(x.pakket_videos+" video's"):(modus==='scan'?'Groeiscan':'Nog niet bepaald');
 x.aanvraag_id='aanvr-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 var q=new URLSearchParams(location.search),hk=herkomst({});
 x.bron_monday=hk.kanaal==='Google ads'||hk.kanaal==='Meta ads'?hk.kanaal:'Website';
 x.doel_monday={naamsbekendheid:'Meer naamsbekendheid',omzet:'Meer omzet',personeel:'Meer personeel'}[x.doel]||'';
 var lab={doel:{naamsbekendheid:'Meer naamsbekendheid',omzet:'Meer omzet',personeel:'Meer personeel'},bedrijfsgrootte:{'1-9':'1 tot 9 medewerkers','10-24':'10 tot 24 medewerkers','25-49':'25 tot 49 medewerkers','50-plus':'50 of meer medewerkers'}};
 x.labels={};Object.keys(x).forEach(function(k){if(typeof x[k]==='string')x.labels[k]=(lab[k]&&lab[k][x[k]])||x[k]});
 var velden=[['Aanvraag','aanvraag'],['Gekwalificeerd','gekwalificeerd'],['Bedrijf','bedrijfsnaam'],['Contact','naam'],['Rol','rol'],['Email','email'],['Telefoon','telefoon'],['Website','website'],['Doelen','doelen'],['Soort website','website_type'],['Adverteert nu','meta_nu'],['Advertenties voor','meta_doel'],['Foto van','foto_wat'],['Foto voor','foto_gebruik'],['Orderwaarde','orderwaarde'],['Aanvragen nu per maand','aanvragen_nu'],['Opdrachten nu per maand','opdrachten_nu'],['Extra opdrachten per maand','extra'],['Extra omzet per maand','extra_omzet'],['Klanten komen via','bron'],['Vacatures open','vacatures'],['Functies','functies'],['Werken bij pagina','werkenbij_nu'],['Solliciteren nu','sollicitatie_nu'],['Sollicitaties per maand','sollicitaties_nu'],['Nu met social','nu'],['Bekend worden in','regio'],['Eigen beeld','beelden'],['Advertentiebudget','advertentiebudget'],['Hulp bij','hulp'],['Budget','budget'],['Ruimte vanaf 1750','ruimte'],['Start','start'],['Pakket','pakket'],['Looptijd','looptijd']];
 x.summary=velden.filter(function(v){return x[v[1]]}).map(function(v){return v[0]+': '+(x.labels[v[1]]||x[v[1]])}).join(' | ');
 herkomst(x);
 x.referrer=document.referrer||'';x.submitted_at=new Date().toISOString();x.page_url=location.href;x.portaal64=b64(portaal(x,velden));x.user_agent=navigator.userAgent;return x}
function verstuur(){if(fd.querySelector('.hp input').value){toon(klaarJa);return}
 var x=payload();fd.querySelectorAll('.klaar-naam').forEach(function(e){e.textContent=(data.naam||'').split(' ')[0]});
 fd.querySelector('.klaar-beslisser').hidden=!(data.rol&&data.rol!=='Eigenaar of directie');
 if(!ENDPOINT){klaar(x);return}
 verder.disabled=true;
 fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)}).then(function(r){if(!r.ok)throw new Error(r.status);klaar(x)}).catch(function(){fout.textContent='Er ging iets mis bij het versturen. Probeer het opnieuw of mail naar info@farmersagency.nl.';fout.classList.add('aan')}).then(function(){verder.disabled=false})}
function klaar(x){var ja=x.gekwalificeerd==='Ja';toon(ja?klaarJa:klaarNee);try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'generate_lead',form_name:modus==='scan'?'groeiscan':(modus==='offerte'?'offerte':'offerte_'+modus),gekwalificeerd:x.gekwalificeerd,branche:x.branche||'',budget:x.budget||'',pakket:x.pakket||'',aanbod:x.aanbod||'',bron_monday:x.bron_monday||'',aanvraag_id:x.aanvraag_id||''});if(ja&&modus==='scan')window.dataLayer.push({event:'gekwalificeerde_lead',aanvraag_id:x.aanvraag_id})}catch(e){}}
})();
/* cookiemelding: niets meten of adverteren zonder toestemming, weigeren even makkelijk als accepteren */
(function(){var d=document,w=window,el=null;
function bewaar(v){var oud=w.scCookieKeuze&&w.scCookieKeuze();try{localStorage.setItem('sc-cookies',JSON.stringify({v:v,t:Date.now()}))}catch(e){}
 sluit();if(v==='ja'){w.scLaadTracking&&w.scLaadTracking()}else if(oud==='ja'){location.reload()}}
function sluit(){if(el){el.remove();el=null}}
function toon(focus){if(el)return;el=d.createElement('section');el.className='ck';el.setAttribute('role','region');el.setAttribute('aria-label','Cookies');
 el.innerHTML='<p class="ck-kop">Koekje erbij? <span aria-hidden="true">🍪</span></p><p class="ck-tekst">We gebruiken cookies van Google, Meta en Leadinfo om te zien wat werkt en onze advertenties beter te maken. Alleen als jij dat goed vindt. Meer lezen? Check onze <a href="privacy.html#cookies">privacyverklaring</a>.</p><div class="ck-knoppen"><button type="button" class="ck-knop" data-k="nee">Liever niet</button><button type="button" class="ck-knop" data-k="ja">Prima</button></div>';
 el.querySelectorAll('[data-k]').forEach(function(b){b.addEventListener('click',function(){bewaar(b.dataset.k)})});
 d.body.appendChild(el);if(focus)el.querySelector('.ck-knop').focus()}
d.querySelectorAll('[data-cookies]').forEach(function(b){b.addEventListener('click',function(){toon(true)})});
w.scToonCookies=function(){if(!(w.scCookieKeuze&&w.scCookieKeuze()))toon(false)};
if(!(w.scCookieKeuze&&w.scCookieKeuze())&&!d.body.hasAttribute('data-ck-later'))toon(false);
})();

/* sneller doorklikken: interne pagina alvast ophalen zodra iemand de link aanraakt, de groeiscan alvast als de browser rust heeft */
(function(){var d=document,gehad={};function haal(u){if(!u||gehad[u])return;gehad[u]=1;var l=d.createElement('link');l.rel='prefetch';l.href=u;d.head.appendChild(l)}
 function intern(a){if(!a||!a.href||a.target||a.hasAttribute('download'))return null;var u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname)return null;return u.pathname}
 ['touchstart','pointerdown','mouseover'].forEach(function(t){d.addEventListener(t,function(e){var a=e.target.closest&&e.target.closest('a[href]');var u=intern(a);if(u)haal(u)},{passive:true,capture:true})});
 var c=navigator.connection;if(!(c&&(c.saveData||/2g/.test(c.effectiveType||'')))){setTimeout(function(){(window.requestIdleCallback||setTimeout)(function(){if(location.pathname.indexOf('groeiscan')<0)haal('groeiscan.html')})},3000)}
})();

/* funnel op de homepagina: schakelaar meer omzet en meer personeel */
(function(){var d=document,t=d.querySelectorAll('[data-fn-tab]');if(!t.length)return;
t.forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-fn-tab');
t.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
d.querySelectorAll('[data-fn-kop]').forEach(function(h){h.hidden=h.getAttribute('data-fn-kop')!==k});
d.querySelectorAll('[data-fn-paneel]').forEach(function(p){p.hidden=p.getAttribute('data-fn-paneel')!==k;
if(!p.hidden)p.querySelectorAll('video[data-auto]').forEach(function(v){try{v.play()}catch(e){}})})})})})();

/* ontwerp A/B: secties onthullen zoals Designated */
(function(){var d=document;
d.querySelectorAll('.ab-h').forEach(function(h){h.querySelectorAll(':scope>span').forEach(function(s){var w=d.createElement('span');w.className='ab-r';s.parentNode.insertBefore(w,s);w.appendChild(s)})});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
d.querySelectorAll('.ab-h,.rise').forEach(function(x){io.observe(x)})})();

/* Farmers: cases op de homepagina met een schakelaar tussen omzet en personeel */
(function(){var d=document,t=d.querySelectorAll('[data-kc-tab]');if(!t.length)return;
t.forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-kc-tab');
t.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
d.querySelectorAll('[data-kc-doel]').forEach(function(c){c.hidden=c.getAttribute('data-kc-doel')!==k;if(!c.hidden)c.classList.add('in','zien')})})})})();

/* farmers-lead: Lead naar Meta na een gelukte aanvraag, alleen als de bezoeker cookies accepteerde (dan bestaat fbq) */
(function(){var f=window.fetch;if(!f||document.querySelector('script[src*="lp.js"]'))return;window.fetch=function(u,o){var p=f.apply(this,arguments);
try{if(/\/api\/lp\.php/.test(String(u))&&o&&o.method==='POST'){var b={};try{b=JSON.parse(o.body)}catch(e){}
p.then(function(r){if(r.ok&&window.fbq)fbq('track','Lead',{content_name:b.formulier||'Website'},b.aanvraag_id?{eventID:b.aanvraag_id}:undefined)},function(){})}}catch(e){}return p}})();
