/* Leadbot van Farmers (Jilles, 30 november 2026). Op elke pagina van de site, behalve de funnels en de bedankpagina's.
   Een korte, begeleide flow in plaats van een vrije AI chat: dezelfde vragen als de groeiscan, met hetzelfde budgetfilter.
   Past iemand (vanaf €2.000 per maand, bij personeel vanaf 3 vacatures), dan staat de agenda voor de strategiesessie
   meteen in het venster, met naam, mail, telefoon en bedrijf al ingevuld. Past iemand niet, dan bellen we binnen 3 werkdagen.
   De lead gaat via /api/lp.php naar Zapier (Monday) en het portaal, net als de landingspagina's.
   Met ?test=1 in de link gaat er niets weg. */
(function () {
  'use strict';
  var d = document, w = window;
  if (w.__scBot || d.getElementById('lpDlg') || d.getElementById('afAgenda')) return;
  w.__scBot = 1;

  var TEST = /[?&]test=1(&|$)/.test(location.search);
  var ENDPOINT = w.SC_BOT || '';
  var PLAN = 'https://mijn.social-clips.nl/afspraak/jilles/strategiesessie';
  var PORTAAL = 'https://mijn.social-clips.nl';
  var LAAG = 'Minder dan €2.000';
  var FOTO = 'web/team/jilles.webp';

  var TYPE = ['Showroom of winkel', 'Renovatie en bouw', 'Installatie en techniek', 'Tuin en buiten', 'Horeca en recreatie', 'Zakelijke dienstverlening', 'Anders'];
  var BUDGET = ['Minder dan €2.000', '€2.000 tot €3.500', '€3.500 tot €5.000', 'Meer dan €5.000'];
  var START = ['Zo snel mogelijk', 'Binnen 1 tot 3 maanden', 'Over 3 tot 6 maanden', 'Ik oriënteer me nog'];
  /* Dezelfde vragen als de funnels op de site (groeiscan-klanten, -personeel en -bekendheid), alleen keuzes, contact pas op het eind. */
  var DOELEN = {
    omzet: { label: 'Meer klanten', monday: 'Meer omzet', vragen: [
      ['type_bedrijf', 'Wat voor bedrijf heb je?', TYPE],
      ['opdrachten_nu', 'Hoeveel opdrachten doe je nu per maand?', ['1 tot 10', '10 tot 25', '25 tot 50', 'Meer dan 50']],
      ['orderwaarde', 'Wat is je gemiddelde orderwaarde per opdracht?', ['Tot €5.000', '€5.000 tot €10.000', '€10.000 tot €25.000', 'Meer dan €25.000']],
      ['extra_omzet', 'Hoeveel extra omzet per maand wil je halen?', ['Tot €50.000', '€50.000 tot €100.000', '€100.000 tot €250.000', '€250.000 of meer']],
      ['investering', 'Wat kun je per maand investeren in marketing om dat te halen?', BUDGET],
      ['start', 'Wanneer wil je starten?', START]] },
    personeel: { label: 'Meer sollicitanten', monday: 'Meer personeel', vragen: [
      ['type_bedrijf', 'Wat voor bedrijf heb je?', ['Installatie en techniek', 'Bouw en renovatie', 'Transport en logistiek', 'Productie en metaal', 'Tuin en buiten', 'Auto en mobiliteit', 'Anders']],
      ['vacatures', 'Hoeveel vacatures heb je nu open?', ['1 tot 2', '3 tot 5', '6 tot 10', 'Meer dan 10']],
      ['open_sinds', 'Hoe lang staan ze al open?', ['Minder dan een maand', '1 tot 3 maanden', '3 tot 6 maanden', 'Langer dan 6 maanden']],
      ['medewerkers', 'Hoeveel mensen werken er nu bij je?', ['1 tot 10', '10 tot 25', '25 tot 50', 'Meer dan 50']],
      ['investering', 'Wat kun je per maand investeren om je vacatures in te vullen?', BUDGET],
      ['start', 'Wanneer wil je starten?', START]] },
    naamsbekendheid: { label: 'Meer naamsbekendheid', monday: 'Meer naamsbekendheid', vragen: [
      ['type_bedrijf', 'Wat voor bedrijf heb je?', TYPE],
      ['medewerkers', 'Hoeveel mensen werken er bij je?', ['1 tot 10', '10 tot 25', '25 tot 50', 'Meer dan 50']],
      ['doel_bekendheid', 'Wat wil je vooral bereiken?', ['Bekend worden in de regio', 'Opvallen tussen concurrenten', 'Vertrouwen bij nieuwe klanten', 'Later ook personeel aantrekken']],
      ['social_nu', 'Wat doe je nu met social media?', ['Nog niets', 'Zelf af en toe iets', 'Via een ander bureau', 'Een eigen marketeer']],
      ['investering', 'Wat kun je per maand investeren in je zichtbaarheid?', BUDGET],
      ['start', 'Wanneer wil je starten?', START]] }
  };
  var VELDNAMEN = { type_bedrijf: 'Type bedrijf', opdrachten_nu: 'Opdrachten nu per maand', orderwaarde: 'Orderwaarde', extra_omzet: 'Extra omzet per maand',
    vacatures: 'Vacatures open', open_sinds: 'Vacatures open sinds', medewerkers: 'Medewerkers', doel_bekendheid: 'Wil vooral bereiken',
    social_nu: 'Social media nu', investering: 'Investering per maand', start: 'Start' };

  var data = {}, doel = '', stapNr = 0, open = false, klaar = false, gestart = false;

  /* ---------- opmaak ---------- */
  var css = '.scb-knop{position:fixed;right:20px;bottom:20px;z-index:80;display:flex;align-items:center;gap:10px;padding:6px 18px 6px 6px;border:0;border-radius:999px;background:#0b0b0d;color:#fff;font:600 15px/1 Outfit,system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 40px rgba(0,0,0,.28),0 0 0 1px rgba(255,255,255,.08)}' +
    '.scb-knop img{width:40px;height:40px;border-radius:50%;object-fit:cover;background:#1c1c1f}' +
    '.scb-knop .scb-aan{position:absolute;left:36px;top:34px;width:11px;height:11px;border-radius:50%;background:#39d98a;box-shadow:0 0 0 2px #0b0b0d}' +
    '.scb-knop[hidden],.scb-knop.scb-weg{display:none}' +
    '.scb-tip{position:fixed;right:20px;bottom:84px;z-index:80;width:320px;padding:18px 44px 18px 20px;border-radius:22px;background:#151518;color:rgba(255,255,255,.72);font:400 15px/1.45 Outfit,system-ui,sans-serif;box-shadow:0 0 0 1.5px #b77de5,0 0 0 6px rgba(183,125,229,.16),0 24px 60px rgba(0,0,0,.45);cursor:pointer;animation:scbIn .35s ease}' +
    '.scb-tip b{display:block;color:#fff;font-size:17px;font-weight:600;letter-spacing:-.01em;margin-bottom:4px}' +
    '.scb-tip .scb-tip-k{display:flex;width:max-content;align-items:center;gap:8px;margin-top:14px;height:40px;padding:0 16px;border-radius:999px;background:#b77de5;color:#0b0b0c;font-weight:600;font-size:14px}' +
    '.scb-tip:hover .scb-tip-k{background:#c592ec}' +
    '.scb-tip button{position:absolute;right:10px;top:10px;width:30px;height:30px;border:0;border-radius:50%;background:#232328;color:#fff;font-size:17px;line-height:1;cursor:pointer}' +
    '.scb-paneel{position:fixed;right:20px;bottom:20px;z-index:90;width:380px;height:min(640px,calc(100vh - 40px));display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:#0f0f11;color:#fff;font:400 15px/1.45 Outfit,system-ui,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.4),0 0 0 1px rgba(183,125,229,.45);animation:scbIn .3s ease}' +
    '.scb-paneel[hidden]{display:none}' +
    '.scb-kop{display:flex;align-items:center;gap:12px;padding:16px 16px 14px;border-bottom:1px solid #1f1f23;flex:none}' +
    '.scb-kop img{width:40px;height:40px;border-radius:50%;object-fit:cover;background:#1c1c1f}' +
    '.scb-kop div{flex:1;min-width:0}.scb-kop b{display:block;font-weight:600;font-size:16px}.scb-kop small{display:block;color:#8a8a90;font-size:13px}' +
    '.scb-dicht{width:36px;height:36px;border:0;border-radius:50%;background:#1c1c1f;color:#fff;font-size:20px;line-height:1;cursor:pointer}' +
    '.scb-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#3a3a3a transparent}' +
    '.scb-log>*{flex:none}.scb-b{max-width:86%;padding:11px 14px;border-radius:18px;white-space:pre-line}' +
    '.scb-zij{align-self:flex-start;background:#1c1c1f;border-bottom-left-radius:6px}' +
    '.scb-ik{align-self:flex-end;background:#b77de5;color:#0b0b0c;font-weight:500;border-bottom-right-radius:6px}' +
    '.scb-typt{align-self:flex-start;background:#1c1c1f;border-radius:18px;padding:13px 16px;display:flex;gap:5px}' +
    '.scb-typt i{width:6px;height:6px;border-radius:50%;background:#8a8a90;animation:scbStip 1s infinite}.scb-typt i:nth-child(2){animation-delay:.15s}.scb-typt i:nth-child(3){animation-delay:.3s}' +
    '.scb-keuzes{display:flex;flex-wrap:wrap;gap:8px;padding:2px 0 4px}' +
    '.scb-keuze{border:1px solid #3a3a40;background:transparent;color:#fff;border-radius:999px;padding:10px 14px;font:500 14px/1.2 Outfit,system-ui,sans-serif;cursor:pointer;text-align:left}' +
    '.scb-keuze:hover,.scb-keuze:focus-visible{border-color:#b77de5;outline:none}' +
    '.scb-form{display:grid;gap:8px;padding:4px 0}' +
    '.scb-form input{width:100%;height:46px;border-radius:14px;border:1px solid #2e2e33;background:#151517;color:#fff;padding:0 14px;font:400 15px Outfit,system-ui,sans-serif}' +
    '.scb-form input:focus{outline:none;border-color:#b77de5}.scb-form input.fout{border-color:#f08a8a}' +
    '.scb-form p{margin:0;color:#f08a8a;font-size:13px;min-height:0}' +
    '.scb-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.scb-actie{display:flex;align-items:center;justify-content:center;gap:8px;height:48px;border:0;border-radius:999px;background:#b77de5;color:#0b0b0c;font:600 15px Outfit,system-ui,sans-serif;cursor:pointer;text-decoration:none;padding:0 20px}' +
    '.scb-actie:disabled{opacity:.6;cursor:default}' +
    '.scb-link{display:inline-flex;align-self:flex-start;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:999px;border:1px solid #3a3a40;color:#fff;text-decoration:none;font-weight:500}' +
    '.scb-link:hover{border-color:#b77de5}' +
    '.scb-agenda{align-self:stretch;border-radius:18px;overflow:hidden;background:#141218;box-shadow:inset 0 0 0 1px rgba(183,125,229,.5)}' +
    '.scb-agenda iframe{display:block;width:100%;height:560px;border:0;background:transparent}' +
    '.scb-voet{flex:none;padding:8px 16px 12px;color:#6b6b70;font-size:12px;text-align:center}.scb-voet a{color:#8a8a90}' +
    '.scb-test{position:fixed;left:50%;top:12px;pointer-events:none;transform:translateX(-50%);z-index:999;padding:10px 16px;border-radius:999px;background:#b77de5;color:#0b0b0c;font:600 14px Outfit,system-ui,sans-serif}' +
    '@keyframes scbIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes scbStip{0%,60%,100%{opacity:.3}30%{opacity:1}}' +
    '@media(max-width:760px){.scb-knop{bottom:16px;right:16px;padding:5px}.scb-hoog .scb-knop{bottom:88px}.scb-hoog .scb-tip{bottom:146px}.scb-knop span.scb-tekst{display:none}.scb-tip{right:16px;left:auto;width:min(320px,calc(100vw - 32px));bottom:76px}' +
    '.scb-paneel{right:0;bottom:0;left:0;top:0;width:auto;height:auto;border-radius:0;box-shadow:none}.scb-agenda iframe{height:620px}}' +
'.scb-tip.scb-chat{width:300px;padding:14px;border-radius:24px;background:#111114;cursor:default}' +
    '.scb-ck{display:flex;align-items:center;gap:10px;position:relative;padding-right:30px}' +
    '.scb-ck img{width:40px;height:40px;border-radius:50%;object-fit:cover}' +
    '.scb-ck .scb-aan{position:absolute;left:29px;top:29px;width:11px;height:11px;border-radius:50%;background:#25d366;box-shadow:0 0 0 2px #111114}' +
    '.scb-ck b{display:block;margin:0;color:#fff;font-size:15px;font-weight:600}' +
    '.scb-ck small{display:block;color:#25d366;font-size:12.5px;line-height:1.2}' +
    '.scb-cb{position:relative;margin:12px 0 0 6px;padding:10px 12px 8px;border-radius:4px 16px 16px 16px;background:#202024;color:#fff;font-size:15px;line-height:1.4}' +
    '.scb-cb:before{content:"";position:absolute;left:-6px;top:0;border-top:10px solid #202024;border-left:7px solid transparent}' +
    '.scb-cb small{display:block;text-align:right;margin-top:2px;font-size:11px;color:rgba(255,255,255,.45)}' +
    '.scb-co{display:flex;flex-direction:column;gap:8px;margin-top:12px}' +
    '.scb-co a,.scb-co button{display:flex;align-items:center;justify-content:center;height:42px;border:0;border-radius:999px;background:#b77de5;color:#0b0b0c;font:600 14.5px Outfit,system-ui,sans-serif;text-decoration:none;cursor:pointer}' +
    '.scb-co a:hover,.scb-co button:hover{background:#c592ec}' +
    '.scb-tip .scb-co button{position:static;width:auto;height:42px;border-radius:999px;font-size:14.5px;color:#fff;background:transparent;box-shadow:inset 0 0 0 1.5px rgba(183,125,229,.7)}' +
    '.scb-tip .scb-co button:hover{background:rgba(183,125,229,.14)}' +
    '.scb-tip .scb-cx{position:absolute;right:10px;top:10px}' +
    '@media(prefers-reduced-motion:reduce){.scb-paneel,.scb-tip{animation:none}.scb-typt i{animation:none}}';
  var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);
  /* op mobiel staat er op veel pagina's een vaste knop onderin: dan schuift de chatknop erboven */
  if (d.querySelector('.sticky')) d.documentElement.classList.add('scb-hoog');

  function el(tag, cls, tekst) { var e = d.createElement(tag); if (cls) e.className = cls; if (tekst != null) e.textContent = tekst; return e; }

  /* ---------- knop, tip en paneel ---------- */
  var knop = el('button', 'scb-knop'); knop.type = 'button'; knop.setAttribute('aria-label', 'Chat met Jilles van Farmers');
  var kimg = el('img'); kimg.src = FOTO; kimg.alt = ''; knop.appendChild(kimg); knop.appendChild(el('i', 'scb-aan'));
  knop.appendChild(el('span', 'scb-tekst', 'Vraag het Jilles'));

  var paneel = el('div', 'scb-paneel'); paneel.hidden = true;
  paneel.setAttribute('role', 'dialog'); paneel.setAttribute('aria-label', 'Chat met Jilles van Farmers');
  var kop = el('div', 'scb-kop'); var pimg = el('img'); pimg.src = FOTO; pimg.alt = '';
  var kt = el('div'); kt.appendChild(el('b', null, 'Jilles van Farmers')); kt.appendChild(el('small', null, 'Meestal binnen een paar minuten antwoord'));
  var dicht = el('button', 'scb-dicht', '×'); dicht.type = 'button'; dicht.setAttribute('aria-label', 'Sluiten');
  kop.appendChild(pimg); kop.appendChild(kt); kop.appendChild(dicht);
  var log = el('div', 'scb-log'); log.setAttribute('aria-live', 'polite');
  var voet = el('div', 'scb-voet'); voet.appendChild(d.createTextNode('Je gegevens gebruiken we alleen om contact op te nemen. '));
  var pl = el('a', null, 'Privacy'); pl.href = 'privacy.html'; voet.appendChild(pl);
  paneel.appendChild(kop); paneel.appendChild(log); paneel.appendChild(voet);
  d.body.appendChild(knop); d.body.appendChild(paneel);
  if (TEST) d.body.appendChild(el('div', 'scb-test', 'Testmodus: de chat stuurt niets naar Monday'));

  /* De cookiemelding staat ook rechtsonder: zolang die in beeld is, wacht de chatknop. */
  function cookieInBeeld() { return !!d.querySelector('section.ck'); }
  function plek() { knop.classList.toggle('scb-weg', cookieInBeeld()); if (tip && cookieInBeeld()) tip.remove(), tip = null; }
  if (w.MutationObserver) new MutationObserver(plek).observe(d.body, { childList: true });
  plek();

  function push(o) { try { w.dataLayer = w.dataLayer || []; w.dataLayer.push(o); } catch (e) {} }

  function openen() {
    open = true; paneel.hidden = false; knop.hidden = true; tipWeg(true);
    if (!gestart) { gestart = true; push({ event: 'bot_geopend' }); begin(); }
    setTimeout(function () { var f = paneel.querySelector('.scb-keuze,input'); if (f && w.innerWidth > 760) f.focus(); }, 400);
  }
  function sluiten() { open = false; paneel.hidden = true; knop.hidden = false; knop.focus(); }
  knop.addEventListener('click', openen);
  dicht.addEventListener('click', sluiten);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) sluiten(); });

  /* tip na 20 seconden, één keer per bezoek */
  var tip = null;
  function tipWeg(voorgoed) { if (tip) { tip.remove(); tip = null; } if (voorgoed) try { sessionStorage.setItem('scb-tip', '1'); } catch (e) {} }
  try {
    if (!sessionStorage.getItem('scb-tip')) setTimeout(function () {
      if (open || tip || cookieInBeeld()) return;
      tip = el('div', 'scb-tip scb-chat'); tip.setAttribute('role', 'status');
      var tk = el('div', 'scb-ck'); var ti = el('img'); ti.src = FOTO; ti.alt = ''; tk.appendChild(ti); tk.appendChild(el('i', 'scb-aan'));
      var tn = el('div'); tn.appendChild(el('b', null, 'Jilles van Farmers')); tn.appendChild(el('small', null, 'online'));
      tk.appendChild(tn); tip.appendChild(tk);
      var bal = el('div', 'scb-cb'); bal.appendChild(el('span', null, 'Hoi 👋 Waar wil jij in groeien?'));
      var nu = new Date(); bal.appendChild(el('small', null, ('0' + nu.getHours()).slice(-2) + ':' + ('0' + nu.getMinutes()).slice(-2)));
      tip.appendChild(bal);
      var opt = el('div', 'scb-co');
      [['Meer omzet', 'meer-omzet.html'], ['Meer personeel', 'personeel.html']].forEach(function (o) { var a = el('a', null, o[0]); a.href = o[1]; a.addEventListener('click', function (e) { e.stopPropagation(); tipWeg(true); }); opt.appendChild(a); });
      var vr = el('button', null, 'Ik heb een andere vraag'); vr.type = 'button'; vr.addEventListener('click', function (e) { e.stopPropagation(); openen(); }); opt.appendChild(vr);
      tip.appendChild(opt);
      var x = el('button', 'scb-cx', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Sluiten');
      x.addEventListener('click', function (e) { e.stopPropagation(); tipWeg(true); });
      tip.appendChild(x); d.body.appendChild(tip);
    }, 20000);
  } catch (e) {}

  /* ---------- gesprek ---------- */
  function scroll() { log.scrollTop = log.scrollHeight; }
  function zeg(tekst, klaarFn) {
    var t = el('div', 'scb-typt'); t.appendChild(el('i')); t.appendChild(el('i')); t.appendChild(el('i'));
    log.appendChild(t); scroll();
    setTimeout(function () { t.remove(); log.appendChild(el('div', 'scb-b scb-zij', tekst)); scroll(); if (klaarFn) klaarFn(); }, Math.min(900, 350 + tekst.length * 6));
  }
  function ik(tekst) { log.appendChild(el('div', 'scb-b scb-ik', tekst)); scroll(); }
  function keuzes(opties, fn) {
    var wrap = el('div', 'scb-keuzes');
    opties.forEach(function (o) {
      var b = el('button', 'scb-keuze', o[1]); b.type = 'button';
      b.addEventListener('click', function () { wrap.remove(); ik(o[1]); fn(o[0]); });
      wrap.appendChild(b);
    });
    log.appendChild(wrap); scroll();
  }

  function begin() {
    zeg('Hoi 👋 Ik ben Jilles van Farmers. Met de gratis groeiscan zie je in minder dan 1 minuut waar jouw groei zit. Waar wil je mee geholpen worden?', function () {
      /* alleen leads: geen keuze voor werken bij Farmers in de chat (Jilles, 30 november 2026) */
      keuzes([['omzet', 'Meer klanten'], ['personeel', 'Meer sollicitanten'], ['vraag', 'Ik heb een andere vraag']], kies);
    });
  }
  function kies(k) {
    if (k === 'vraag') {
      zeg('Je kunt ons bellen op 085 060 8443 of mailen naar info@farmersagency.nl. Of stuur een bericht via de contactpagina, dan reageren we binnen een werkdag.', function () { link('Naar de contactpagina', 'contact.html'); });
      return;
    }
    doel = k; data = { doel: k }; stapNr = 0;
    zeg('Top, dan doen we samen je groeiscan. Het zijn ' + DOELEN[k].vragen.length + ' korte vragen met keuzes, in minder dan 1 minuut klaar. Je gegevens vragen we pas op het eind.', vraag);
  }
  function link(tekst, href) { var a = el('a', 'scb-link', tekst); a.href = href; log.appendChild(a); scroll(); }

  function vraag() {
    var v = DOELEN[doel].vragen[stapNr];
    if (!v) { contact(); return; }
    zeg('Vraag ' + (stapNr + 1) + ' van ' + DOELEN[doel].vragen.length + '\n' + v[1], function () {
      keuzes(v[2].map(function (o) { return [o, o]; }), function (antw) { data[v[0]] = antw; stapNr++; vraag(); });
    });
  }

  function past() { return data.investering !== LAAG && !(doel === 'personeel' && data.vacatures === '1 tot 2'); }

  function contact() {
    var tekst = past() ? 'Klaar! Dit ziet eruit als een goede match. Laatste stap: naar wie mogen we je groeiscan sturen? Daarna kies je meteen een moment voor je strategiesessie.'
                       : 'Klaar, dank je! Laatste stap: naar wie mogen we je groeiscan sturen? Dan nemen we contact met je op.';
    zeg(tekst, function () {
      var f = el('form', 'scb-form'); f.noValidate = true;
      var velden = [['naam', 'Naam', 'text', 'name'], ['bedrijfsnaam', 'Bedrijfsnaam', 'text', 'organization'], ['email', 'E-mailadres', 'email', 'email'], ['telefoon', 'Telefoonnummer', 'tel', 'tel']];
      var inputs = {};
      velden.forEach(function (v) {
        var i = el('input'); i.name = v[0]; i.type = v[2]; i.placeholder = v[1]; i.setAttribute('aria-label', v[1]); i.autocomplete = v[3];
        if (v[2] === 'tel') i.inputMode = 'tel';
        i.addEventListener('input', function () { i.classList.remove('fout'); });
        inputs[v[0]] = i; f.appendChild(i);
      });
      var hp = el('div', 'scb-hp'); var hpi = el('input'); hpi.name = 'website_hp'; hpi.tabIndex = -1; hpi.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true'); hp.appendChild(hpi); f.appendChild(hp);
      var fout = el('p'); fout.setAttribute('role', 'alert'); f.appendChild(fout);
      var knp = el('button', 'scb-actie', 'Versturen'); knp.type = 'submit'; f.appendChild(knp);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, g = {};
        Object.keys(inputs).forEach(function (k) {
          var v = inputs[k].value.trim(), goed = true;
          if (k === 'naam' || k === 'bedrijfsnaam') goed = v.length > 1;
          if (k === 'email') goed = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v);
          if (k === 'telefoon') goed = v.replace(/[\s\-+()]/g, '').length >= 9 && /^[+0-9 ()\-]+$/.test(v);
          inputs[k].classList.toggle('fout', !goed); if (!goed) ok = false; else g[k] = v.slice(0, 190);
        });
        if (!ok) { fout.textContent = 'Vul de gemarkeerde velden in.'; return; }
        fout.textContent = '';
        if (hpi.value) { f.remove(); bedankt(g); return; }
        knp.disabled = true; knp.textContent = 'Even geduld';
        verstuur(g).then(function () { f.remove(); ik(g.naam); bedankt(g); })
          .catch(function () { knp.disabled = false; knp.textContent = 'Versturen'; fout.textContent = 'Er ging iets mis. Probeer het opnieuw of bel 085 060 8443.'; });
      });
      log.appendChild(f); scroll();
      if (w.innerWidth > 760) inputs.naam.focus();
    });
  }

  function verstuur(g) {
    var x = {}, k;
    for (k in data) x[k] = data[k];
    for (k in g) x[k] = g[k];
    var goed = past();
    x.formulier = 'Leadbot website (' + DOELEN[doel].label.toLowerCase() + ')';
    x.aanvraag = 'Groeiscan'; x.aanbod = 'Groeiscan'; x.variant = 'leadbot';
    x.gekwalificeerd = goed ? 'Ja' : 'Nee'; if (!goed) x.label = 'past niet';
    x.doel_monday = DOELEN[doel].monday; x.bron_monday = 'Website'; x.bron_lead = 'Chatbot';
    x.aanvraag_id = 'bot-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    if (typeof w.herkomst === 'function') w.herkomst(x);
    /* in Monday staat de bron in de kolom Campagne: chatbot, of bijvoorbeeld linkpagina via chatbot */
    x.campagne = x.utm_campaign ? x.utm_campaign + ' via chatbot' : 'chatbot'; x.advertentie = x.utm_content || '';
    var velden = [['Bron lead', 'bron_lead'], ['Kanaal', 'kanaal'], ['Formulier', 'formulier'], ['Gekwalificeerd', 'gekwalificeerd'], ['Doel', 'doel_monday'], ['Bedrijf', 'bedrijfsnaam'], ['Contact', 'naam'], ['Email', 'email'], ['Telefoon', 'telefoon']];
    DOELEN[doel].vragen.forEach(function (v) { velden.push([VELDNAMEN[v[0]] || v[0], v[0]]); });
    velden.push(['Pagina', 'page_url'], ['Campagne', 'campagne']);
    x.page_url = location.href; x.referrer = d.referrer || ''; x.submitted_at = new Date().toISOString(); x.user_agent = navigator.userAgent;
    x.labels = {}; Object.keys(x).forEach(function (k2) { if (typeof x[k2] === 'string') x.labels[k2] = x[k2]; });
    x.summary = velden.filter(function (v) { return x[v[1]]; }).map(function (v) { return v[0] + ': ' + x[v[1]]; }).join(' | ');
    if (typeof w.portaal === 'function' && typeof w.b64 === 'function') x.portaal64 = w.b64(w.portaal(x, velden));
    push(goed ? { event: 'generate_lead', form_name: 'leadbot', doel: doel, gekwalificeerd: 'Ja', aanvraag_id: x.aanvraag_id } : { event: 'lead_laag_budget', form_name: 'leadbot', aanvraag_id: x.aanvraag_id });
    if (goed) push({ event: 'gekwalificeerde_lead', aanvraag_id: x.aanvraag_id });
    if (!ENDPOINT || TEST) return Promise.resolve();
    return fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); });
  }

  function bedankt(g) {
    klaar = true;
    var voornaam = (g.naam || '').split(' ')[0];
    if (!past()) {
      zeg('Top' + (voornaam ? ' ' + voornaam : '') + ', je aanvraag is binnen. We bellen je binnen 3 werkdagen om je groeiscan door te nemen. Kijk in de tussentijd gerust wat we voor andere bedrijven deden.', function () { link('Bekijk onze cases', 'cases.html'); });
      return;
    }
    zeg('Top' + (voornaam ? ' ' + voornaam : '') + ', we zijn een match. Kies hieronder een moment voor je strategiesessie van 45 minuten. Dan nemen we samen door waar jouw kansen liggen.', function () {
      var q = [], p = { naam: g.naam, email: g.email, telefoon: g.telefoon, bedrijf: g.bedrijfsnaam };
      Object.keys(p).forEach(function (k) { if (p[k]) q.push(k + '=' + encodeURIComponent(p[k])); });
      var url = PLAN + (q.length ? '?' + q.join('&') : '');
      var box = el('div', 'scb-agenda'); var fr = el('iframe'); fr.title = 'Agenda voor je strategiesessie'; fr.src = url;
      box.appendChild(fr); log.appendChild(box);
      var los = el('a', 'scb-link', 'Open de agenda in een nieuw venster'); los.href = url; los.target = '_blank'; los.rel = 'noopener';
      log.appendChild(los); scroll();
    });
  }

  /* de agenda meldt een boeking via postMessage (portaal B-088) */
  w.addEventListener('message', function (e) {
    if (e.origin !== PORTAAL || !e.data || e.data.sc !== 'planner' || e.data.soort !== 'geboekt' || !klaar) return;
    push({ event: 'afspraak_geboekt', bron: 'leadbot' });
    zeg('Gelukt, je strategiesessie staat ingepland. Je krijgt een bevestiging per mail. Tot dan!');
  });
})();
