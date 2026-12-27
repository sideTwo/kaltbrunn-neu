# Ingenieurbüro Kaltbrunn, neue Seite (Entwurf)

Startseite, Impressum und Datenschutz im Stil des neuen Heros. Die weiteren Unterseiten folgen nach der Freigabe.

**HTML nie von Hand ändern**, es wird erzeugt: `node _quelle/bauen.mjs`

- `_quelle/daten.mjs`: Stammdaten, Texte, Fälle mit Pfeilpunkten, Orte
- `_quelle/hero.html`, `start.mjs`, `recht.mjs`: Hero, Abschnitte der Startseite, Rechtstexte
- `_quelle/bauen.mjs`: Rahmen, Kopf, Fuß; `LIVE = false` hält die Vorschau auf `noindex`
- `stil.css` Grundlage, `hero.css` Film, `seite.css` Abschnitte
- `seite.js`: Pfeile, Kostenrechner, Fälle, Karte, Schaden wegwischen, Formular
- `hero.js`: Film (WebGL) und Zähler, `TEMPO` und `ZEIT` steuern die Fahrt
- `auto.js`: Schadensstellen, Beträge (Beispielrechnung), Texte und Abstand der Kamera (`nah`)
- `achse.js`: Röntgenblick auf die Vorderachse, `runde.js` und `bilder/runde.mp4`: Fahrt ums Heck
- `tiefe.js`: Tiefengitter des Autos (erzeugt)
- `bilder/*-handy*`: kleinere Fassungen, die Handys laden
- `kontakt.php`: Formular, läuft erst auf dem echten Server

## Fassung 2 unter `/v2/` (vom Kunden gewählt, 27.12.2026)

Eigene Startseite, Fragenseite, Impressum und Datenschutz. Die erste Fassung bleibt im Hauptordner.

- `_quelle/v2.mjs`: Texte, Stellen am Auto (`ZONEN`, Lage in % des Bildes), Nachricht (`SCHULD`, `FAHRT`), Startseite und Unterseite `v2/fragen/`
- `_quelle/daten.mjs`: `GRUPPEN` und `GRUPPEN_MEHR` sind die Fragen, `URTEILE` die Quellen. Die drei Fragen der Startseite stehen in `v2.mjs` unter `DREI`
- `v2/seite.css`, `v2/seite.js`: Gestaltung, Prüfstreifen, fertige Nachricht, Bewertungen. `v2/pfade.js` biegt die Bildpfade des Films um und schaltet `AUTO.offen` ein
- `bilder/offen-vorn-*`, `offen-hinten-*`: Originalfoto, in dem Verkleidung und Rad durch gerenderte Teile ersetzt sind, passgenau zu `heil-*` und `heil-hinten-*`
- `bilder/auto-offen*`: dasselbe für den Halt an der Achse im Film, passgenau zu `auto*`
- Schriften, Grundlage und Film teilen sich beide Fassungen

Klassennamen `bereit`, `js` und `quer` gehören dem Hero (`.gh`), in den Abschnitten nicht verwenden.
