/* Landingspagina's voor de Meta ads: groeiscan-omzet en groeiscan-start.
   Zelfde vragen en volgorde als het Meta formulier. Onder €2.000 investering: hele formulier, dan bedankpagina zonder agenda (groeiscan-start). Varianten: showroom en renovatie (data-var). */
(function(){
var d=document,fd=d.getElementById('lpDlg');if(!fd)return;
var soort=fd.dataset.lp,vari=fd.dataset.var||'',doel=fd.dataset.doel||'omzet',data={},geschiedenis=[];
/* Testmodus: met ?test=1 in de link zie je alle schermen, maar gaat er niets naar Meta, Zapier, Monday of het portaal. */
var TEST=/[?&]test=1(&|$)/.test(location.search);
if(TEST){var tb=d.createElement('div');tb.className='lp-test';tb.textContent='Testmodus: er gaat niets naar Meta of Monday';d.body.appendChild(tb)}
var stappen=[].slice.call(fd.querySelectorAll('.stp:not(.klaar)')),klaarStap=fd.querySelector('.stp.klaar');
var balk=fd.querySelector('.balk i'),tel=fd.querySelector('.tel'),terug=fd.querySelector('.terug'),verder=fd.querySelector('.verder'),fout=fd.querySelector('.f-fout'),nav=fd.querySelector('.f-nav');
var huidig=null,ENDPOINT=window.SC_ENDPOINT||'',OPSLAG='sc-lp-antwoorden';
var LAAG='Minder dan €2.000';

function toon(s){huidig=s;stappen.concat([klaarStap]).forEach(function(x){x.classList.toggle('actief',x===s)});
 var eind=s===klaarStap;if(nav)nav.style.display=eind?'none':'';
 var vg=fd.querySelector('.voortgang'),du=fd.querySelector('.lp-duur'),ti=fd.querySelector('.lp-titel');if(ti)ti.style.display=eind?'none':'';if(vg)vg.style.display=eind?'none':'';if(du)du.style.display=eind?'none':'';
 var k=stappen.indexOf(s),n=stappen.length;
 if(tel)tel.textContent='Stap '+(k+1)+' van '+n;if(balk)balk.style.width=((k+1)/n*100)+'%';
 if(terug)terug.hidden=k<=0;
 if(!eind){var an=s.querySelector('.lp-anders');verder.style.visibility=(s.dataset.type==='keuze'&&!(an&&!an.hidden))?'hidden':'visible'}
 fout.classList.remove('aan')}

function domein(v){v=(v||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split('/')[0];return /^[a-z0-9.\-]+\.[a-z]{2,}$/.test(v)?v:''}
function geldig(s){
 if(s.dataset.type==='keuze'){if(!data[s.dataset.k]){fout.textContent='Kies een van de opties.';fout.classList.add('aan');return false}
  var an=s.querySelector('.lp-anders');if(an&&!an.hidden){var w=an.querySelector('input').value.trim();if(w.length<2){fout.textContent='Vul in wat voor bedrijf je hebt.';fout.classList.add('aan');return false}data[s.dataset.k]='Anders: '+w}
  return true}
 var ok=true;s.querySelectorAll('.veld').forEach(function(v){var inp=v.querySelector('input,select'),w=inp.value.trim(),g=true;
  if(inp.name==='naam'||inp.name==='bedrijfsnaam')g=w.length>1;
  if(inp.name==='telefoon')g=w.replace(/[\s\-+()]/g,'').length>=9&&/^[+0-9 ()\-]+$/.test(w);
  if(inp.name==='email')g=/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(w);
  if(inp.name==='website'){w=domein(w);g=!!w}
  v.classList.toggle('fout',!g);if(!g)ok=false;else data[inp.name]=w});
 if(!ok){fout.textContent='Vul de gemarkeerde velden in.';fout.classList.add('aan')}
 return ok}

/* Onder €2.000 (Jilles, 30 november 2026): gewoon het hele formulier afmaken, daarna naar een eigen bedankpagina zonder
   agenda. Het blijft een lead in Monday en het portaal, maar Meta krijgt geen Lead. */
/* Personeel: minder dan 3 vacatures past ook niet (besluit 14 november 2026: vanaf 3 vacatures). */
function laag(){return soort==='start'||(soort==='omzet'&&(data.investering===LAAG||(doel==='personeel'&&data.vacatures==='1 tot 2')))}
function volgende(){if(!geldig(huidig))return;
 var k=stappen.indexOf(huidig);if(k===stappen.length-1){verstuur();return}
 geschiedenis.push(huidig);toon(stappen[k+1])}

fd.querySelectorAll('button.keuze').forEach(function(b){b.addEventListener('click',function(){
 data[b.dataset.k]=b.dataset.v;fd.querySelectorAll('[data-k="'+b.dataset.k+'"].keuze').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
 fout.classList.remove('aan');
 var an=b.closest('.stp').querySelector('.lp-anders');
 if(an){an.hidden=b.dataset.v!=='Anders';if(!an.hidden){verder.style.visibility='visible';var inp=an.querySelector('input');setTimeout(function(){inp.focus()},50);return}}
 setTimeout(volgende,260)})});
verder.addEventListener('click',volgende);
if(terug)terug.addEventListener('click',function(){if(geschiedenis.length)toon(geschiedenis.pop())});
fd.querySelectorAll('input').forEach(function(inp){inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();volgende()}});inp.addEventListener('input',function(){var v=inp.closest('.veld');if(v)v.classList.remove('fout')})});

/* middens van de gekozen ranges, alleen als indicatie voor het salesgesprek */
var MID={opdrachten_nu:{'1 tot 5':3,'5 tot 10':7,'1 tot 10':5,'10 tot 25':17,'25 tot 50':37,'Meer dan 25':30,'Meer dan 50':60},
 orderwaarde:{'Tot €2.500':1500,'€2.500 tot €10.000':6000,'Tot €5.000':3000,'€5.000 tot €10.000':7500,'€10.000 tot €25.000':17500,'Meer dan €25.000':30000},
 extra_omzet:{'Tot €50.000':25000,'€50.000 tot €100.000':75000,'€100.000 tot €250.000':175000,'€250.000 of meer':300000}};

function payload(){var x={};
 if(soort==='start'){try{var eerder=JSON.parse(sessionStorage.getItem(OPSLAG)||'{}');for(var e in eerder)x[e]=eerder[e]}catch(er){}}
 for(var k in data)x[k]=data[k];
 if(!x.variant)x.variant=vari;
 var isLaag=laag();
 x.formulier=isLaag?'LP groeiscan start ('+(x.variant||'onbekend')+')':'LP groeiscan '+(x.variant||'omzet');
 x.doel=doel;
 x.aanvraag='Groeiscan';x.aanbod='Groeiscan';
 x.gekwalificeerd=isLaag?'Nee':'Ja';
 if(isLaag)x.label='past niet';
 var o=MID.opdrachten_nu[x.opdrachten_nu],w=MID.orderwaarde[x.orderwaarde],eo=MID.extra_omzet[x.extra_omzet];
 if(o&&w)x.omzet_nu_indicatie=String(o*w);
 if(eo&&w)x.extra_opdrachten_nodig=String(Math.round(eo/w));
 x.aanvraag_id='aanvr-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 if(typeof herkomst==='function')herkomst(x);
 x.campagne=x.utm_campaign||'';x.advertentieset=x.utm_term||'';x.advertentie=x.utm_content||'';
 x.bron_monday='Landingspagina';
 /* waar de lead vandaan komt, voor het meten (30 november 2026): de linkpagina in de bio of een gewone landingspagina */
 x.bron_lead=(x.utm_campaign==='linkpagina')?'Linkpagina bio'+(x.utm_source&&x.utm_source!=='bio'?' ('+x.utm_source+')':''):'Landingspagina';
 x.bio_knop=x.utm_campaign==='linkpagina'?(x.utm_content||''):'';
 x.doel_monday={naamsbekendheid:'Meer naamsbekendheid',omzet:'Meer omzet',personeel:'Meer personeel'}[doel]||'Meer omzet';
 var velden=[['Bron lead','bron_lead'],['Knop op linkpagina','bio_knop'],['Kanaal','kanaal'],['Formulier','formulier'],['Gekwalificeerd','gekwalificeerd'],['Bedrijf','bedrijfsnaam'],['Contact','naam'],['Email','email'],['Telefoon','telefoon'],['Website','website'],
  ['Variant','variant'],['Type bedrijf','type_bedrijf'],['Doel','doel_monday'],['Vacatures open','vacatures'],['Vacatures open sinds','open_sinds'],['Medewerkers','medewerkers'],['Wil vooral bereiken','doel_bekendheid'],['Social media nu','social_nu'],['Opdrachten nu per maand','opdrachten_nu'],['Orderwaarde','orderwaarde'],['Extra omzet per maand','extra_omzet'],['Investering per maand','investering'],['Start','start'],
  ['Omzet nu (indicatie)','omzet_nu_indicatie'],['Extra opdrachten nodig (indicatie)','extra_opdrachten_nodig'],['Campagne','campagne'],['Advertentieset','advertentieset'],['Advertentie','advertentie'],['Ad ID','ad_id'],['Plaatsing','placement']];
 x.labels={};Object.keys(x).forEach(function(k2){if(typeof x[k2]==='string')x.labels[k2]=x[k2]});
 x.summary=velden.filter(function(v){return x[v[1]]}).map(function(v){return v[0]+': '+x[v[1]]}).join(' | ');
 x.referrer=d.referrer||'';x.submitted_at=new Date().toISOString();x.page_url=location.href;x.user_agent=navigator.userAgent;
 if(typeof portaal==='function'&&typeof b64==='function')x.portaal64=b64(portaal(x,velden));
 return x}

function klaar(x){
 /* Gekwalificeerd: meteen naar de bedankpagina met de agenda erin (Jilles, 28 november 2026). De gegevens voor het
    vooraf invullen van de agenda gaan via sessionStorage mee, niet in de link. */
 var plan={},m={'l-naam':'naam','l-mail':'email','l-tel':'telefoon','l-bedrijf':'bedrijf'};
 for(var k in m){var el=document.getElementById(k);if(el&&el.value.trim())plan[m[k]]=el.value.trim()}
 plan.doel=doel;
 var isLaag=laag();
 try{window.dataLayer=window.dataLayer||[];
  if(isLaag){window.dataLayer.push({event:'lead_laag_budget',aanvraag_id:x.aanvraag_id});if(window.fbq)fbq('trackCustom','AanvraagLaagBudget',{content_name:x.formulier||''},{eventID:x.aanvraag_id});try{sessionStorage.removeItem(OPSLAG)}catch(e){}}
  else{window.dataLayer.push({event:'generate_lead',form_name:'lp_groeiscan_'+(vari||'omzet'),doel:doel,gekwalificeerd:'Ja',aanvraag_id:x.aanvraag_id});
   window.dataLayer.push({event:'gekwalificeerde_lead',aanvraag_id:x.aanvraag_id});
    if(window.fbq)fbq('track','Lead',{content_name:x.formulier||'',content_category:x.type_bedrijf||''},{eventID:x.aanvraag_id})}}catch(e){}
 if(soort==='start'){toon(klaarStap);return}
 if(!isLaag){try{sessionStorage.setItem('sc-plan',JSON.stringify(plan))}catch(e){}}
 var naar=(isLaag?'groeiscan-start.html':'groeiscan-afspraak.html')+(TEST?'?test=1':'');
 /* even wachten zodat de Lead naar Meta weg is voordat de pagina wisselt */
 verder.disabled=true;setTimeout(function(){location.href=naar},400)}

function verstuur(){var hp=fd.querySelector('.hp input');if(hp&&hp.value){toon(klaarStap);return}
 var x=payload();if(!ENDPOINT||TEST){klaar(x);return}
 verder.disabled=true;
 fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)}).then(function(r){if(!r.ok)throw new Error(r.status);klaar(x)})
 .catch(function(){fout.textContent='Er ging iets mis bij het versturen. Probeer het opnieuw of mail naar info@farmersagency.nl.';fout.classList.add('aan')})
 .then(function(){verder.disabled=false})}

toon(stappen[0]);
})();
