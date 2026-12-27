// Der Hero liegt eine Ebene höher: Bildpfade anpassen, bevor hero.js startet
for (const o of [AUTO.auto, AUTO.schatten, AUTO.platz, RUNDE]) o.src = "../" + o.src;
AUTO.boden = "../" + AUTO.boden;
