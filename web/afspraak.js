/* Bedankpagina van de groeiscan (Jilles, 28 november 2026): de agenda uit het portaal in een iframe (portaal B-088).
   De gegevens uit het formulier komen via sessionStorage mee, zodat de agenda ze alvast invult.
   Met ?test=1 gaat er niets naar Meta (de pixel laadt dan niet, zie build.py). */
(function () {
  'use strict';
  var d = document, w = window;
  var fr = d.getElementById('afAgenda'); if (!fr) return;
  var TEST = /[?&]test=1(&|$)/.test(location.search);
  var PORTAAL = 'https://mijn.social-clips.nl';

  if (TEST) { var tb = d.createElement('div'); tb.className = 'lp-test'; tb.textContent = 'Testmodus: boek geen echte afspraak'; d.body.appendChild(tb); }

  var plan = {};
  try { plan = JSON.parse(sessionStorage.getItem('sc-plan') || '{}') || {}; } catch (e) {}
  var q = [];
  ['naam', 'email', 'telefoon', 'bedrijf'].forEach(function (k) { if (typeof plan[k] === 'string' && plan[k]) q.push(k + '=' + encodeURIComponent(plan[k].slice(0, 190))); });
  // De tekst bovenaan volgt het doel van de groeiscan (linkpagina, 30 november 2026). Standaard blijft de omzettekst.
  var TEKST = {
    personeel: 'Op basis van je antwoorden zien we hoe je je vacatures sneller invult. Kies hieronder een moment, dan nemen we je groeiscan samen door.',
    naamsbekendheid: 'Op basis van je antwoorden zien we hoe jouw bedrijf zichtbaarder wordt in de regio. Kies hieronder een moment, dan nemen we je groeiscan samen door.'
  };
  var lead = d.querySelector('.af-lead');
  if (lead && TEKST[plan.doel]) lead.textContent = TEKST[plan.doel];
  var url = fr.getAttribute('data-src') + (q.length ? '?' + q.join('&') : '');
  fr.src = url;
  var los = d.getElementById('afLos');
  if (los) { los.href = url; los.target = '_blank'; los.rel = 'noopener'; }

  w.addEventListener('message', function (e) {
    if (e.origin !== PORTAAL || !e.data || e.data.sc !== 'planner') return;
    if (e.data.soort === 'hoogte') {
      var h = parseInt(e.data.hoogte, 10);
      if (h > 200 && h < 5000) fr.style.height = h + 'px';
    } else if (e.data.soort === 'pagina') {
      // nieuwe stap in de agenda: terug naar boven van de agenda als die uit beeld is
      var r = fr.getBoundingClientRect();
      if (r.top < 0) fr.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (e.data.soort === 'geboekt') {
      var id = String(e.data.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 20);
      var sleutel = 'sc-geboekt-' + id;
      try { if (sessionStorage.getItem(sleutel)) return; sessionStorage.setItem(sleutel, '1'); sessionStorage.removeItem('sc-plan'); } catch (err) {}
      try { if (w.fbq) w.fbq('track', 'Schedule', { content_name: 'Strategiesessie' }, { eventID: 'afspraak-' + id }); } catch (err) {}
      try { w.dataLayer = w.dataLayer || []; w.dataLayer.push({ event: 'afspraak_geboekt' }); } catch (err) {}
    }
  });
})();
