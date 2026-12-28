// Runde ums Auto (Clip: Kling 4.0, Werkzeug: _material/werkzeug/bmw/runde/clip/ruhig.py)
window.RUNDE = {
  src: "bilder/runde.mp4", dauer: 6.167, schluss: 6.0, // Sekunden
  // Vor und nach dem Video wird kurz ins Dunkel der Seite geblendet (rein: am Anfang, ab/auf: am Ende), die Kamera fährt dabei weiter
  hin: 1.3, anlauf: 1.1, tempo: .85, rein: [.4, .5], ab: .6, auf: .85, // Von der Tür direkt in die Fahrt ums Auto: Dauer, Anlauf, Meter je Sekunde
  zurueck: 2.2, ankunft: .28, // Ankunft vorn: Dauer, letzte Strecke in Metern
  nah: 1.28, nahHandy: 1.18, hoch: .5, // Video größer als das Fenster: so viel näher, Lage in der Höhe
  mitte: [[640], [640]], mitteHandy: [[673], [668], [663], [657], [651], [645], [639], [635], [631], [628], [627], [627], [629], [632], [638], [645], [654], [664], [676], [689], [703], [717], [731], [745], [757], [768], [777], [785], [790], [794], [797]], // Bildmitte im Lauf der Runde
  farbe: [[0.93, 0.91, 0.91], [0.012, 0.02, 0.014]], // Farbe des Videos an die Szene: Faktor und Zugabe je Rot, Grün, Blau
};
