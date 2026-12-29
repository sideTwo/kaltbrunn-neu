// Prüfstreifen der Seite v2/versteckte-schaeden/: heiles Auto außen, im Streifen dasselbe Auto ohne Verkleidung. Bedienung in v2/seite.js.
const PFEIL_EBENE = `<svg class="zeig" aria-hidden="true"><path class="zeig__k"/><path/></svg>`;

/* ---------- Prüfstreifen: x = Mitte des Streifens, ziel = rotes Teil, beides in Prozent des Bildes ---------- */
export const ZONEN = [
  { id: "front", sicht: "vorn", tab: "Front", x: 41, ziel: [43.2, 76.5], titel: "Querträger verbogen", text: "Der Stoßfänger davor ist aus Kunststoff und federt oft zurück. Der Träger dahinter bleibt verformt." },
  { id: "achse", sicht: "vorn", tab: "Rad und Achse", x: 57, ziel: [53.4, 77.6], titel: "Spurstange verbogen", text: "Außen ist oft nur eine Schramme an der Felge. Ob die Spur noch stimmt, zeigt erst die Achsvermessung." },
  { id: "seite", sicht: "vorn", tab: "Tür und Seite", x: 77.5, ziel: [77.2, 72.6], titel: "Türaufprallträger eingedrückt", text: "Außen sind es Kratzer und eine Delle. Dieser Träger schützt Sie beim Seitenaufprall." },
  { id: "heck", sicht: "hinten", tab: "Heck", x: 82, ziel: [77.6, 72.2], titel: "Querträger am Heck verbogen", text: "Auch hier federt der Stoßfänger oft zurück und verdeckt den Schaden dahinter." },
];
export const pruefstreifen = (s) => {
  const Z = ZONEN[0];
  const bilder = (art) => ["vorn", "hinten"].map((v) => `<div class="sicht${v === "vorn" ? " da" : ""}" data-sicht="${v}">${s.bild(art === "innen" ? `offen-${v}` : v === "vorn" ? "heil" : "heil-hinten", { alt: art === "innen" ? "" : v === "vorn" ? "Schwarzer BMW X5 von vorn links, ohne Schaden" : "Schwarzer BMW X5 von hinten links, ohne Schaden", sizes: "(max-width: 1100px) 1000px, 100vw" }).replace('loading="lazy"', v === "hinten" ? 'loading="lazy"' : art === "aussen" ? 'fetchpriority="high"' : "")}</div>`).join("");
  return `<section class="schau" aria-labelledby="schau-titel">
  <div class="schau__kopf"><h1 id="schau-titel">Versteckte Unfallschäden unter der Verkleidung</h1></div>
  <div class="schau__wahl" role="group" aria-label="Stelle am Auto">${ZONEN.map((z, i) => `<button type="button" aria-pressed="${!i}" data-zone="${i}">${z.tab.replace(/^(.+ und )(.+)$/, "<span>$1</span>$2")}</button>`).join("")}</div>
  <div class="schau__buehne">
    <div class="schau__welt">
      ${bilder("aussen")}
      <div class="schau__innen" aria-hidden="true">${bilder("innen")}</div>
      <div class="schau__rand" aria-hidden="true"></div>
    </div>
  </div>
  <div class="schau__schiene"><i aria-hidden="true"><svg viewBox="0 0 40 24"><path d="M11 5 4 12l7 7M29 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg></i><input type="range" min="0" max="${ZONEN.length - 1}" step="1" value="0" aria-label="Prüfstreifen verschieben" aria-valuetext="${Z.tab}"></div>
  <div class="schau__sagt" aria-live="polite"><h2>${Z.titel}</h2><p>${Z.text}</p></div>
  ${PFEIL_EBENE}
  <p class="schau__marke">Beispiel, KI-Bild</p>
  <script type="application/json" id="zonen">${JSON.stringify(ZONEN.map(({ sicht, x, ziel, titel, text, tab }) => ({ sicht, x, ziel, titel, text, tab })))}</script>
</section>`;
};
