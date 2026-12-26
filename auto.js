// Punkte auf dem Auto in Bildeinheiten (Foto 1800 × 1200). Beträge sind eine Beispielrechnung, kein echter Fall.
window.AUTO = {
  auto: { src: "bilder/auto.avif", x: 50, y: 130, w: 1730, h: 870 },
  schatten: { src: "bilder/naeh.avif", x: -240, y: 745, w: 2280, h: 454.86 }, // Originalboden mit echtem Schatten
  boden: "bilder/boden.avif", // nahtlose Kachel aus dem Originalpflaster, Stein 10 × 20 cm
  // Fachwerkplatz: Häuser in 25 m Abstand, Kamera des Platzfotos auf Augenhöhe
  platz: { src: "bilder/platz.avif", weit: 25, auge: 1.55, mitte: .06, brennweite: 1, horizont: .618, kachel: { mitte: [.98, 4.6], netz: [0.30488, 0.10588, 0.07859, -0.28005] } },
  streif: { src: "bilder/streif.avif", x: 1119.3, y: 418.8, w: 285.3, h: 202.2 },
  // Messlatte 1 m hoch, steht vor dem Blech auf dem Boden (Fuß bei x, y) und bleibt für beide Stellen stehen
  latte: "bilder/latte.webp", latten: [{ x: 384, y: 990, b: 27, fuer: [0, 1], handy: [0, 0] }, { x: 1412, y: 875, b: 20, fuer: [2, 3] }],
  licht: { stelle: 2, x0: 1190, x1: 1268, y0: 524, y1: 518, weite: 105 }, // Lichtschein wandert über die Delle
  // Fotokamera, aus Radstand (2,975 m) und Felgengröße zurückgerechnet (Meter, Bildeinheiten)
  kamera: { f: 2620, u0: 900, v0: 541.8, ax: .6715, az: .7410, xf: .0036, zf: 4.73, hoehe: .755, abstand: 3.1735 },
  nase: { x: 86, y: 640 }, heck: { x: 1745, y: 600 }, unter: 462, unterHandy: 430, hoch: 880,
  stellen: [
    { name: "Stoßfänger vorn", befund: "Riss von 25 bis 70 cm Höhe", betrag: 2480, achse: .85, x: 470, y: 700, px: 462, py: 690 },
    { name: "Haube und Scheinwerfer", befund: "Blech gefaltet, Glas gerissen", betrag: 4350, achse: .8, x: 672, y: 500, px: 700, py: 505 },
    { name: "Tür vorn", befund: "Delle und Kratzer, 65 bis 80 cm hoch", betrag: 1390, achse: 0, x: 1355, y: 535, px: 1330, py: 540 },
    { name: "Tür hinten", befund: "Kratzer, 75 bis 90 cm hoch", betrag: 1260, achse: -.25, x: 1500, y: 505, px: 1520, py: 506 },
  ],
};
