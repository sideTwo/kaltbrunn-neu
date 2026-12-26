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

Klassennamen `bereit`, `js` und `quer` gehören dem Hero (`.gh`), in den Abschnitten nicht verwenden.
