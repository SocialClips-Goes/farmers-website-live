# farmersagency.nl

De live website van Farmers. Plesk haalt deze repository op en zet hem op farmersagency.nl.

- De pagina's worden gebouwd vanuit het brein van Jilles (projecten/farmers-website-2026, `sh bouw.sh --live`). Pas hier niets met de hand aan; bouw opnieuw en zet de uitkomst hier neer.
- `api/lp.php` stuurt elke aanvraag door naar Zapier (mail naar jilles@social-clips.nl) en, als de sleutel er staat, naar het portaal. De adressen en sleutels staan buiten de webroot in `farmers-lp-webhook.php` en `farmers-portaal-intake.php`, nooit in deze repository.
