// Punkte auf dem Auto in Bildeinheiten (Foto 1800 × 1200). Beträge sind eine Beispielrechnung (Vertragswerkstatt, Neuteile, Lack), kein echter Fall.
window.AUTO = {
  auto: { src: "bilder/auto.avif", x: 50, y: 130, w: 1730, h: 870 },
  schatten: { src: "bilder/naeh.avif", x: -240, y: 745, w: 2280, h: 454.86 }, // Originalboden mit echtem Schatten
  boden: "bilder/boden.avif", // nahtlose Kachel aus dem Originalpflaster, Stein 10 × 20 cm
  // Fachwerkplatz: Häuser in 25 m Abstand, Kamera des Platzfotos auf Augenhöhe
  platz: { src: "bilder/platz.avif", weit: 25, auge: 1.55, mitte: .06, brennweite: 1, horizont: .618, kachel: { mitte: [.98, 4.6], netz: [0.30488, 0.10588, 0.07859, -0.28005] } },
  // Fotokamera, aus Radstand (2,975 m) und Felgengröße zurückgerechnet (Meter, Bildeinheiten)
  kamera: { f: 2620, u0: 900, v0: 541.8, ax: .6715, az: .7410, xf: .0036, zf: 4.73, hoehe: .755, abstand: 3.1735 },
  nase: { x: 86, y: 640 }, heck: { x: 1745, y: 600 }, unter: 350, unterHandy: 350, hoch: 880, // Höhe der Kamera über dem unteren Rand, Bildeinheiten für „ganzes Auto“
  nah: 1.35, nahHandy: 1.25, // so viel näher als „ganzes Auto“
 
  stellen: [
    { name: "Stoßfänger vorn", befund: "Riss von 25 bis 70 cm Höhe", betrag: 5870, achse: .85, x: 470, y: 700, px: 462, py: 690 },
    { name: "Haube und Scheinwerfer", befund: "Blech gefaltet, Glas gerissen", betrag: 11240, achse: .8, x: 672, y: 500, px: 700, py: 505 },
    { name: "Vorderachse verzogen", befund: "Spurstange verbogen, außen unsichtbar", betrag: 6420, innen: true, achse: .6, x: 835, y: 690 }, // Röntgenblick, siehe achse.js
    { name: "Tür vorn", befund: "Delle und Kratzer, 65 bis 80 cm hoch", betrag: 5460, achse: 0, x: 1355, y: 535, px: 1330, py: 540 },
    { name: "Tür hinten", befund: "Kratzer, 75 bis 90 cm hoch", betrag: 3480, achse: -.25, x: 1500, y: 505, px: 1520, py: 506 },
  ],
};
