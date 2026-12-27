# Ingenieurbüro Kaltbrunn, neue Seite (Entwurf)

Startseite, Impressum und Datenschutz im Stil des neuen Heros. Die weiteren Unterseiten folgen nach der Freigabe.

**HTML nie von Hand ändern**, es wird erzeugt: `node _quelle/bauen.mjs`

- `_quelle/daten.mjs`: Stammdaten, Texte, Fälle mit Pfeilpunkten, Orte
- `_quelle/hero.html`, `start.mjs`, `recht.mjs`: Hero, Abschnitte der Startseite, Rechtstexte
- `_quelle/bauen.mjs`: Rahmen, Kopf, Fuß, Prüfungen. Die Vorschau im Repo bleibt immer `noindex`
- `stil.css` Grundlage, `hero.css` Film, `seite.css` Abschnitte
- `seite.js`: Pfeile, Kostenrechner, Fälle, Karte, Schaden wegwischen, Formular
- `hero.js`: Film (WebGL) und Zähler, `TEMPO` und `ZEIT` steuern die Fahrt
- `auto.js`: Schadensstellen, Beträge (Beispielrechnung), Texte und Abstand der Kamera (`nah`)
- `achse.js`: Röntgenblick auf die Vorderachse, `runde.js` und `bilder/runde.mp4`: Fahrt ums Heck
- `tiefe.js`: Tiefengitter des Autos (erzeugt)
- `bilder/*-handy*`: kleinere Fassungen, die Handys laden
- `kontakt.php`: Formular, läuft erst auf dem echten Server

## Fassung 2 unter `/v2/` (vom Kunden gewählt, 27.12.2026)

Startseite, 13 Leistungs- und Ratgeberseiten, Fragenseite, Impressum und Datenschutz. Die erste Fassung bleibt im Hauptordner.

- `_quelle/v2.mjs`: Texte, Stellen am Auto (`ZONEN`, Lage in % des Bildes), Nachricht (`SCHULD`, `FAHRT`), Startseite und Unterseite `v2/fragen/`
- `_quelle/daten.mjs`: `GRUPPEN` und `GRUPPEN_MEHR` sind die Fragen, `URTEILE` die Quellen. Die drei Fragen der Startseite stehen in `v2.mjs` unter `DREI`
- `_quelle/seiten2.mjs`: die 13 Unterseiten, `WEITERE_QUELLEN` (Urteile), `VERZEICHNIS` (Fußzeile, „Passt dazu“, Leistungen im JSON-LD). Eine Seite je Suche, der erste Satz ist die Antwort
- `v2/seite.css`, `v2/seite.js`: Gestaltung, Prüfstreifen, fertige Nachricht, Bewertungen. `v2/lack.js`: Name im Streifenmuster im Fuß, Dellen mit Maus und Finger. `v2/pfade.js` biegt die Bildpfade des Films um und schaltet `AUTO.offen` ein
- `v2/seite.css`, `v2/seite.js`: Gestaltung, Prüfstreifen, fertige Nachricht, Bewertungen. `v2/seite.css` (Ende): kleine Antworten auf Maus, Tippen und Tastatur (Knöpfe, Links, Rückruf, Weitere Gutachten, Bewertungen, Nummer), Skript dazu in `v2/seite.js`
- `bilder/offen-vorn-*`, `offen-hinten-*`: Originalfoto, in dem Verkleidung und Rad durch gerenderte Teile ersetzt sind, passgenau zu `heil-*` und `heil-hinten-*`
- `bilder/auto-offen*`: dasselbe für den Halt an der Achse im Film, passgenau zu `auto*`
- Schriften, Grundlage und Film teilen sich beide Fassungen

Klassennamen `bereit`, `js` und `quer` gehören dem Hero (`.gh`), in den Abschnitten nicht verwenden.

## Livegang

`node _quelle/bauen.mjs --live <leerer Ordner>` baut Fassung 2 als fertige Seite für ing-kaltbrunn.de: Startseite an der Wurzel, indexierbar, mit Canonical, `sitemap.xml`, `robots.txt`, `llms.txt`, `404.html`, `.htaccess` (aus `_quelle/htaccess`) und nur den benutzten Bildern. Inhalt des Ordners als ZIP hochladen.

Der Bau bricht ab bei totem Link oder Anker, fehlendem Bild, Titel über 60 oder Beschreibung außerhalb 110 bis 160 Zeichen, doppelten Titeln und Seiten, auf die keine andere verlinkt.

Bilder liegen beim Besucher ein Jahr im Speicher: geändertes Bild immer unter neuem Namen ablegen. CSS und JS bekommen automatisch einen neuen Anhang.

Vorher klären:
- Postfächer im KAS, dazu `website@ing-kaltbrunn.de` als Absender des Formulars anlegen
- SSL für Domain und www aktiv
- Nuri liest alle Texte fachlich gegen, vor allem Kürzung, Wertminderung, Totalschaden, Elektroauto und die Beispielbeträge im Film
- BMW-Emblem im Film

Danach: Google Search Console anmelden, `sitemap.xml` einreichen, Formular einmal echt testen.
