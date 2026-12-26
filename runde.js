// Runde ums Auto (Clip: Kling 4.0, Werkzeug: _material/werkzeug/bmw/runde/clip/ruhig.py)
window.RUNDE = {
  src: "bilder/runde.mp4", dauer: 6.583, schluss: 6.167, // Sekunden
  // Zwei versteckte Schnitte im schwarzen Lack. Szene: Fotopunkt x/y, Abstand in Metern, Lupe. Video: Punkt im 1280er Bild, Lupe
  lack: { x: 1440, y: 590, meter: 2, lupe: 2 }, nah: { x: 540, y: 390, lupe: 3.2 }, // hintere Tür links → Heck
  front: { x: 1174, y: 640, meter: 2.2, lupe: 1.8 }, fern: { x: 858, y: 388, lupe: 3 }, // rechte Seite → vordere Tür links, von dort zurück zur Front
  hin: 2.3, weg: 3.4, rein: 2.7, schnitt: .5, zurueck: 4,
  mitte: [[640], [640]], mitteHandy: [[683], [679], [674], [668], [662], [655], [648], [642], [637], [633], [629], [627], [627], [628], [632], [637], [643], [652], [663], [675], [688], [702], [716], [731], [745], [757], [768], [778], [785], [790], [794]], // Bildmitte im Lauf der Runde
  farbe: [[0.93, 0.91, 0.91], [0.012, 0.02, 0.014]], // Farbe des Videos an die Szene: Faktor und Zugabe je Rot, Grün, Blau
};
