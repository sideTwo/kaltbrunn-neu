// In der Vorschau (Ordner v2/) liegen die Bilder des Films eine Ebene höher, auf der fertigen Seite daneben
AUTO.offen = "bilder/auto-offen.avif"; // Halt an der Achse: Verkleidung und Rad sind ab, statt Röntgenblick (Werkzeug: _material/konzepte/startseite/pruefbild/film.py)
if (document.currentScript.src.includes("/v2/pfade.js")) {
  for (const o of [AUTO.auto, AUTO.schatten, AUTO.platz, RUNDE]) o.src = "../" + o.src;
  AUTO.boden = "../" + AUTO.boden; AUTO.offen = "../" + AUTO.offen;
}
