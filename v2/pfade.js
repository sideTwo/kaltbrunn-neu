// Der Hero liegt eine Ebene höher: Bildpfade anpassen, bevor hero.js startet
AUTO.offen = "bilder/auto-offen.avif"; // Halt an der Achse: Verkleidung und Rad sind ab, statt Röntgenblick (Werkzeug: _material/konzepte/startseite/pruefbild/film.py)
for (const o of [AUTO.auto, AUTO.schatten, AUTO.platz, RUNDE]) o.src = "../" + o.src;
AUTO.boden = "../" + AUTO.boden; AUTO.offen = "../" + AUTO.offen;
