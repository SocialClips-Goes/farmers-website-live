<?php
// Doorstuurder voor alle formulieren van farmersagency.nl (groeiscan, offerte, contact, chat).
// Elke aanvraag gaat naar de Leads Pijplijn in het portaal (mijn.social-clips.nl) met een eigen Farmers sleutel.
// De sleutel staat NIET hier maar buiten de webroot in farmers-portaal-intake.php (Jilles zet hem daar zelf neer):
//   <?php return 'de sleutel uit Leads Pijplijn, Instellingen (bron Farmers website)';
// Optioneel kan er ook een Zapier adres buiten de webroot staan in farmers-lp-webhook.php:
//   <?php return 'https://hooks.zapier.com/hooks/catch/...';
header('Content-Type: application/json');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"ok":false}'; exit; }
$raw = file_get_contents('php://input', false, null, 0, 65536);
$in = json_decode($raw, true);
if (!is_array($in)) { http_response_code(400); echo '{"ok":false}'; exit; }
if (!empty($in['website_hp'])) { echo '{"ok":true}'; exit; }
// Limiet: hooguit 6 aanvragen per 10 minuten per IP adres (tegen spam)
$rl = sys_get_temp_dir() . '/farmers-lp-' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'farmers');
$nu = time(); $log = is_file($rl) ? array_filter(array_map('intval', explode(',', (string) file_get_contents($rl))), fn($t) => $t > $nu - 600) : [];
if (count($log) >= 6) { http_response_code(429); echo '{"ok":false}'; exit; }
$log[] = $nu; @file_put_contents($rl, implode(',', $log), LOCK_EX);
$uit = [];
foreach ($in as $k => $v) {
  if (!preg_match('/^[a-z0-9_]{1,40}$/', $k)) continue;
  if (is_string($v) || is_numeric($v)) $uit[$k] = mb_substr((string)$v, 0, $k === 'portaal64' ? 20000 : 2000);
}
if (empty($uit['email']) && empty($uit['bedrijfsnaam']) && empty($uit['telefoon'])) { http_response_code(422); echo '{"ok":false}'; exit; }
$gelukt = false;

// 1. Portaal (leidend)
$sleutelbestand = dirname(__DIR__, 2) . '/farmers-portaal-intake.php';
$sleutel = is_file($sleutelbestand) ? include $sleutelbestand : '';
$portaal = !empty($uit['portaal64']) ? json_decode((string) base64_decode($uit['portaal64'], true), true) : null;
if (!is_array($portaal)) {
  $portaal = ['bedrijf' => $uit['bedrijfsnaam'] ?? '', 'naam' => $uit['naam'] ?? '', 'email' => $uit['email'] ?? '',
    'telefoon' => $uit['telefoon'] ?? '', 'website' => $uit['website'] ?? '', 'antwoorden' => ['Formulier' => $uit['formulier'] ?? 'Website', 'Merk' => 'Farmers']];
}
if (is_string($sleutel) && $sleutel !== '') {
  $p = curl_init('https://mijn.social-clips.nl/api/leads/intake');
  curl_setopt_array($p, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($portaal),
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json', 'X-Portaal-Sleutel: ' . trim($sleutel)],
    CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8]);
  curl_exec($p); $pcode = curl_getinfo($p, CURLINFO_HTTP_CODE); curl_close($p);
  if ($pcode >= 200 && $pcode < 300) $gelukt = true; else error_log('farmers lp.php: portaal intake gaf ' . $pcode);
} else {
  error_log('farmers lp.php: geen portaalsleutel gevonden');
}

// 2. Zapier (optioneel)
$cfg = dirname(__DIR__, 2) . '/farmers-lp-webhook.php';
$hook = is_file($cfg) ? include $cfg : '';
if (is_string($hook) && $hook !== '') {
  $uit['merk'] = 'Farmers';
  $ch = curl_init($hook);
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($uit),
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'], CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10]);
  curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  if ($code >= 200 && $code < 300) $gelukt = true;
}

if ($gelukt) { echo '{"ok":true}'; } else { http_response_code(502); echo '{"ok":false}'; }
