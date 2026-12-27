// Zweite Fassung der Startseite (Ordner v2/): „Zeigen Sie Ihren Schaden“. Ein Prüfstreifen über dem Auto ist das Herzstück,
// daraus entsteht die fertige Nachricht. Am Ende fotografiert der Besucher fünf Schäden und das Gutachten füllt sich.
import fs from "node:fs";
import { BETRIEB, LEISTUNGEN, STIMMEN, anlage, frage, knopf, esc, WHATSAPP, HOERER } from "./daten.mjs";

const PFEIL_EBENE = `<svg class="zeig" aria-hidden="true"><path class="zeig__k" pathLength="1"/><path pathLength="1"/></svg>`;
const wa = (text) => `${BETRIEB.whatsapp}?text=${encodeURIComponent(text)}`;
const TEL = BETRIEB.telefon.replace(" ", "&nbsp;");

/* ---------- Hero: derselbe Film, Titel einfarbig, erster Knopf führt zum Auto ---------- */
const hero = (s) => {
  const h = fs.readFileSync(new URL("./hero.html", import.meta.url), "utf8").trim().replaceAll("bilder/", s.u("bilder/"));
  const auf = h.indexOf('<div class="knoepfe">'), zu = h.indexOf("</div>", auf) + 6;
  if (auf < 0) throw new Error("Knöpfe im Hero nicht gefunden");
  return h.slice(0, auf) + `<div class="knoepfe">
  ${knopf({ href: "#schaden", text: "Schaden zeigen" })}
  ${knopf({ href: BETRIEB.whatsapp, ico: WHATSAPP, art: "knopf--rand", text: "WhatsApp" })}
</div>
    <a class="gh__note" href="${BETRIEB.google}" rel="noopener"><b>${BETRIEB.bewertung.schnitt}</b><span> von 5</span> bei Google<span>, ${BETRIEB.bewertung.anzahl} Bewertungen</span></a>` + h.slice(zu);
};

/* ---------- Prüfstreifen: x = Mitte des Streifens, ziel = rotes Teil, beides in Prozent des Bildes ---------- */
export const ZONEN = [
  { id: "front", sicht: "vorn", tab: "Front", x: 41, ziel: [43.2, 76.5], titel: "Querträger verbogen", text: "Der Stoßfänger davor ist aus Kunststoff und federt zurück. Der Träger dahinter bleibt krumm.",
    satz: "an der Front", bild: "mercedes-e-klasse-front-massstab", zeigt: "27.5,56", bogen: -.2, fall: "Der Maßstab hält fest, wie hoch der Schaden sitzt. Ist das Auto erst bewegt, lässt sich das nicht mehr sauber messen." },
  { id: "achse", sicht: "vorn", tab: "Rad und Achse", x: 57, ziel: [53.6, 78.2], titel: "Spurstange krumm", text: "Außen ist oft nur eine Schramme an der Felge. Ob die Spur noch stimmt, zeigt erst die Vermessung.",
    satz: "an Rad und Achse", bild: "toyota-corolla-heck-links", zeigt: "49,60", bogen: .2, fall: "Von außen sieht man Stoßfänger und Radlauf. Dass die Achse gebrochen ist, zeigt sich erst darunter." },
  { id: "seite", sicht: "vorn", tab: "Tür und Seite", x: 77.5, ziel: [77.2, 72.6], titel: "Türträger eingedrückt", text: "Außen sind es Kratzer und eine Delle. Dieser Träger schützt Sie beim Seitenaufprall.",
    satz: "an der Seite", bild: "bmw-x1-streifschaden", zeigt: "51,45", bogen: -.2, fall: "Langer Streifschaden über Tür, Schweller und Seitenwand. Die Höhe zeigt, welches Fahrzeug dazu passt." },
  { id: "heck", sicht: "hinten", tab: "Heck", x: 82, ziel: [77.6, 72.2], titel: "Träger am Heck gestaucht", text: "Nach einem Auffahrunfall sieht der Stoßfänger oft wieder heil aus. Der Träger dahinter ist es nicht.",
    satz: "am Heck", bild: "toyota-corolla-stossfaenger", zeigt: "49,33", bogen: .2, fall: "Eingedrückt und aufgerissen. Ohne Foto in diesem Zustand lässt sich die Tiefe später nicht mehr belegen." },
];
const SCHULD = [
  ["Der andere war schuld", "Die Versicherung des Unfallgegners zahlt das Gutachten, sobald der Schaden über einer Bagatelle liegt. Sie zahlen nichts."],
  ["Wir hatten beide Schuld", "Jede Seite zahlt so viel vom Gutachten, wie sie Schuld am Unfall hat."],
  ["Die Schuldfrage ist offen", "Das klären wir, wenn Sie sich melden. Die Erstanfrage ist kostenlos."],
  ["Ich war schuld", "Mit Vollkasko beauftragt meist Ihre Versicherung den Gutachter. Eine eigene zweite Einschätzung zahlen Sie in der Regel selbst."],
];
const FAHRT = ["Es fährt noch", "Es fährt nicht mehr", "Ich bin nicht sicher, ob ich noch fahren darf"];
const wort = (name, label, liste) => `<span class="wort"><span aria-hidden="true">${liste[0]}</span><select name="${name}" aria-label="${label}">${liste.map((x) => `<option>${x}</option>`).join("")}</select></span>`;

const schaden = (s) => {
  const Z = ZONEN[0], nachricht = `Guten Tag, mein Auto hat einen Schaden ${Z.satz}. ${SCHULD[0][0]}. ${FAHRT[0]}. Wann können Sie es sich ansehen?`;
  const bilder = (art) => ["vorn", "hinten"].map((v) => `<div class="sicht${v === "vorn" ? " da" : ""}" data-sicht="${v}">${s.bild(art === "innen" ? `innen-${v}` : v === "vorn" ? "heil" : "heil-hinten", { alt: art === "innen" ? "" : v === "vorn" ? "Schwarzer BMW X5 von vorn links, ohne Schaden" : "Schwarzer BMW X5 von hinten links, ohne Schaden", sizes: "(max-width: 1100px) 1000px, 100vw" })}</div>`).join("");
  return `<section class="schau" id="schaden" aria-labelledby="schau-titel">
  <div class="schau__kopf"><h2 id="schau-titel">Wo hat es bei Ihnen gekracht?</h2><p class="lead">Schieben Sie den Streifen über das Auto. Rot ist, was man von außen nicht sieht.</p></div>
  <div class="schau__wahl" role="group" aria-label="Stelle am Auto">${ZONEN.map((z, i) => `<button type="button" aria-pressed="${!i}" data-zone="${i}">${z.tab.replace(/^(.+ und )(.+)$/, "<span>$1</span>$2")}</button>`).join("")}</div>
  <div class="schau__buehne">
    <div class="schau__welt">
      ${bilder("aussen")}
      <div class="schau__innen" aria-hidden="true">${bilder("innen")}</div>
      <div class="schau__rand" aria-hidden="true"></div>
    </div>
  </div>
  <div class="schau__schiene"><i aria-hidden="true"><svg viewBox="0 0 40 24"><path d="M11 5 4 12l7 7M29 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></i><input type="range" min="0" max="${ZONEN.length - 1}" step="1" value="0" aria-label="Prüfstreifen verschieben" aria-valuetext="${Z.tab}"></div>
  <div class="schau__sagt" aria-live="polite"><h3>${Z.titel}</h3><p>${Z.text}</p></div>
  ${PFEIL_EBENE}
  <p class="schau__marke"><span>Rot ist, was man von außen nicht sieht. </span>Beispiel, vereinfachtes 3D-Modell</p>
  <script type="application/json" id="zonen">${JSON.stringify(ZONEN.map(({ sicht, x, ziel, titel, text, satz, tab }) => ({ sicht, x, ziel, titel, text, satz, tab })))}</script>
</section>

<section class="satz" id="nachricht" aria-labelledby="satz-titel">
  <div class="satz__faelle">
${ZONEN.map((z, i) => { const a = anlage(z.bild); return `    <figure class="satz__fall${i ? "" : " da"}" data-zeigt="${z.zeigt}" data-bogen="${z.bogen}"${i ? " hidden" : ""}>${s.bild(z.bild, { alt: `${a.wagen}, Aufnahme aus einem Gutachten`, sizes: "(max-width: 1000px) 100vw, 42vw" })}<figcaption class="zettel"><b>So war es bei einem ${a.wagen.replace("E-Klasse", `<span class="fest_">E-Klasse</span>`)}</b><span>${z.fall}</span></figcaption>${PFEIL_EBENE}</figure>`; }).join("\n")}
  </div>
  <div class="satz__text">
    <h2 id="satz-titel">Ihre Nachricht ist schon fertig</h2>
    <p class="satz__gross">Guten Tag, mein Auto hat einen Schaden <span class="fest_">${wort("stelle", "Wo ist der Schaden?", ZONEN.map((z) => z.satz))}.</span> <span class="fest_">${wort("schuld", "Wer war schuld?", SCHULD.map((x) => x[0]))}.</span> <span class="fest_">${wort("fahrt", "Fährt das Auto noch?", FAHRT)}.</span> Wann können Sie es sich ansehen?</p>
    <p class="satz__zahlt" aria-live="polite"><strong>Wer zahlt?</strong> <span>${SCHULD[0][1]}</span></p>
    <div class="satz__knoepfe">
      ${knopf({ href: wa(nachricht), ico: WHATSAPP, art: "knopf--hell satz__wa", text: "Per WhatsApp senden", attr: `data-nummer="${BETRIEB.whatsapp}"` })}
      ${knopf({ href: BETRIEB.telefonLink, ico: HOERER, art: "knopf--linie", text: BETRIEB.telefon })}
    </div>
    <p class="satz__klein">Die unterstrichenen Wörter können Sie ändern. Fotos hängen Sie in WhatsApp einfach an.</p>
    <details class="rueckruf"><summary>Kein WhatsApp? Ich rufe Sie zurück.</summary>
      <form class="st-form" action="${s.u("kontakt.php")}" method="post" novalidate>
        <label>Name<input name="name" autocomplete="name" required></label>
        <label>Telefon<input name="telefon" type="tel" autocomplete="tel" inputmode="tel" required></label>
        <input type="hidden" name="betreff" value="Rückruf, Schaden am Auto"><input type="hidden" name="nachricht" value="${esc(nachricht)}">
        <label class="st-form__check"><input type="checkbox" name="datenschutz" required><span>Ich bin einverstanden, dass meine Angaben und die Nachricht oben zur Bearbeitung der Anfrage verarbeitet werden (<a href="${s.basis}datenschutz/">Datenschutz</a>).</span></label>
        <p class="honig" aria-hidden="true"><label>Webseite<input name="webseite" tabindex="-1" autocomplete="off"></label></p>
        <input type="hidden" name="ts" value="0">
        ${knopf({ text: "Rückruf anfordern", art: "knopf--hell" })}
        <p class="st-form__status" role="status" hidden></p>
      </form>
    </details>
  </div>
</section>
<script type="application/json" id="schuld">${JSON.stringify(SCHULD.map((x) => x[1]))}</script>`;
};

/* ---------- Nuri: der Lebenslauf als vier große Wörter ---------- */
const WEG = [["Geschraubt", "Gelernter Nutzfahrzeug-Mechatroniker, angefangen in der Werkstatt"], ["Studiert", "Maschinenbau, Bachelor of Engineering"], ["Geprüft", "Qualitätsingenieur bei einem Premium-Automobilhersteller, Prozessauditor VDA 6.3, DGQ-Qualitätsmanager"], ["Unabhängig", "Heute freier Kfz-Sachverständiger. Ich arbeite nie im Auftrag einer Versicherung."]];
const nuri = (s) => `<section class="nuri" id="ueber-mich" aria-labelledby="nuri-titel">
  <div class="rahmen nuri__raster">
    <div class="nuri__kopf"><h2 id="nuri-titel">Wer Ihr Auto ansieht</h2>
      <div class="nuri__bild"><img src="${s.u("bilder/nurettin-sogukcesme-256.webp")}" width="256" height="256" alt="${BETRIEB.inhaber}, Kfz-Sachverständiger" loading="lazy">${PFEIL_EBENE}</div>
      <p class="nuri__ruf">${BETRIEB.inhaber}.<br>Viele Kunden sagen einfach Nuri.</p></div>
    <ol class="nuri__weg">${WEG.map(([a, b]) => `<li><strong>${a}.</strong><span>${b}</span></li>`).join("")}</ol>
  </div>
  <div class="rahmen lob" id="stimmen">
    <p class="lob__note"><strong>${BETRIEB.bewertung.schnitt}</strong><span>von 5 bei ${BETRIEB.bewertung.anzahl} Google-Bewertungen, Stand ${BETRIEB.bewertung.stand}<br><a class="link" href="${BETRIEB.google}" rel="noopener">Alle auf Google ansehen</a></span></p>
    <div class="lob__stimmen">
${[0, 1, 2, 5].map((n, i) => `      <blockquote id="lob-${i}"${i ? " hidden" : ""}><p>„${STIMMEN[n].text}“</p></blockquote>`).join("\n")}
      <div class="lob__wahl" role="group" aria-label="Bewertung wählen">${[0, 1, 2, 5].map((n, i) => `<button type="button" aria-pressed="${!i}" aria-controls="lob-${i}">${STIMMEN[n].name}</button>`).join("")}</div>
    </div>
  </div>
</section>`;

/* ---------- Andere Gutachten: links der Rotstift der Versicherung, rechts die Liste ---------- */
// Dritter Wert erscheint beim Antippen: wann der Posten trotz Kürzung ins Gutachten gehört
const GRUND = [["Stundensatz der Fachwerkstatt", "Gekürzt auf eine billigere Werkstatt", "Gehört oft doch dazu, etwa wenn das Auto jünger als drei Jahre ist"], ["Aufschlag auf Ersatzteile", "Ganz gestrichen", "Gehört oft doch dazu, wenn Werkstätten in der Region ihn berechnen"], ["Fahrt zum Lackierer", "Ganz gestrichen", "Gehört oft doch dazu, wenn die Werkstatt nicht selbst lackiert"], ["Angrenzende Teile mitlackieren", "Ganz gestrichen", "Gehört oft doch dazu, damit der Farbton nicht abweicht"]];
const ANDERE = [
  ["wertgutachten", "Wertgutachten", "Ich möchte den Wert meines Autos schätzen lassen."],
  ["technische-analyse", "Karosserievermessung und technische Analyse", "Ich brauche eine technische Prüfung oder Vermessung."],
  ["nutzfahrzeuge-fuhrpark", "Nutzfahrzeuge und Fuhrpark", "Es geht um ein Nutzfahrzeug oder einen Fuhrpark."],
  ["wohnmobil-wohnwagen", "Wohnmobil und Wohnwagen", "Es geht um ein Wohnmobil oder einen Wohnwagen."],
];
const andere = (s) => `<section class="andere" id="gutachten" aria-labelledby="andere-titel">
  <div class="stift">
    <div class="stift__text"><h2 id="stift-titel">Hat die Versicherung den Rotstift angesetzt?</h2><p class="lead">Nicht jede Kürzung ist berechtigt. Ich prüfe Punkt für Punkt und halte dagegen, wo es nötig ist.</p></div>
    <div class="stift__blatt"><b>Prüfbericht der Versicherung</b><em>Muster</em><ul>${GRUND.map(([a, b, c]) => `<li><button type="button" aria-pressed="false" data-doch="${c}"><span>${a}</span><small>${b}</small></button></li>`).join("")}</ul><p class="stift__stand" aria-live="polite">Tippen Sie eine Zeile an.</p></div>
    ${knopf({ href: wa("Guten Tag, die Versicherung hat mein Gutachten gekürzt. Können Sie den Prüfbericht ansehen?"), ico: WHATSAPP, art: "knopf--hell", text: "Prüfbericht schicken" })}
  </div>
  <div class="liste">
    <h2 id="andere-titel">Auch ohne Unfall</h2>
    <ul>${ANDERE.map(([slug, name, text]) => { const l = LEISTUNGEN.find((x) => x.slug === slug); return `<li><a href="${wa("Guten Tag, " + text[0].toLowerCase() + text.slice(1))}">${slug === "technische-analyse" ? `<span class="liste__bild">${s.bild("bmw-dellensegel-lack", { alt: "Streifenmuster auf dunklem Lack, das sich über einer Delle zum Wirbel verzieht", sizes: "240px" })}</span>` : ""}<h3>${name}</h3><p>${l.kurz}</p><span class="liste__fragen">${WHATSAPP}Per WhatsApp fragen</span></a></li>`; }).join("")}</ul>
  </div>
</section>`;

/* ---------- Ablauf und Fragen zusammen ---------- */
const auf = (anfang) => { const f = frage(anfang); return `<details class="frage"><summary>${f.frage}</summary><div class="frage__antwort">${f.antwort}</div></details>`; };
const fragen = () => `<section class="termin" id="fragen" aria-labelledby="termin-titel">
  <div class="rahmen">
    <h2 id="termin-titel">Vor, bei und nach dem Termin</h2>
    <div class="termin__spalten">
      <div><h3>Vorher</h3><p>Sie rufen an oder schreiben. Wir klären, was passiert ist und welches Gutachten Sie brauchen. Das kostet nichts.</p>${auf("Darf ich den Gutachter")}${auf("Ab welcher Schadenhöhe")}${auf("Darf ich das Auto vor")}</div>
      <div><h3>Beim Termin</h3><p>Ich sehe mir das Auto an und fotografiere den Schaden mit Maßstab. Gut, wenn Sie dabeihaben:</p><ul><li>Fahrzeugschein</li><li>Daten des Unfallgegners</li><li>Schadennummer, falls vorhanden</li><li>Ihre Fotos vom Unfallort</li></ul></div>
      <div><h3>Danach</h3><p>Sie bekommen das Gutachten und reichen es bei der Versicherung des Unfallgegners oder über Ihren Anwalt ein.</p>${auf("Was passiert bei einem Totalschaden")}${auf("Arbeiten Sie auch")}</div>
    </div>
    <p class="hinweis">Allgemeine Hinweise, keine Rechtsberatung.</p>
  </div>
</section>`;

/* ---------- Schluss: fünf Schäden fotografieren, das Gutachten füllt sich. Lage und Größe in % des Bildes, handy = Ausschnitt kaputt-handy ---------- */
const FOTOS = [["Stoßfänger", 5870, "stossfaenger", 40.6, 74.6, 11], ["Haube und Licht", 11240, "haube", 51.2, 57.6, 12.4], ["Vorderachse", 6420, "achse", 60.2, 83.5, 12], ["Tür vorn", 5460, "tuer-vorn", 77.6, 65.6, 11.6], ["Tür hinten", 3480, "tuer-hinten", 90, 61.6, 9.4]];
const SUMME = FOTOS.reduce((a, x) => a + x[1], 0), de = (n) => n.toLocaleString("de-DE");
const akte = (s) => `<section class="akte" aria-labelledby="akte-titel">
  <div class="akte__buehne">
    <div class="akte__welt">${s.bild("kaputt", { alt: "Schwarzer BMW X5 mit fünf Schäden an Front und Türen. Beispiel, KI-Bild" })}
${FOTOS.map(([n, , , x, y, b], i) => `      <button class="sucher" type="button" data-n="${i}" style="left:${x}%;top:${y}%;width:${b}%" aria-label="${n} fotografieren"><i></i></button>`).join("\n")}
    </div>
  </div>
  <div class="akte__kopf"><h2 id="akte-titel">Jetzt sind Sie dran</h2><p class="lead">Fotografieren Sie die fünf Schäden. Tippen Sie auf die Rahmen am Auto.</p></div>
  <button class="akte__alle" type="button">Alle auf einmal</button>
  <div class="papier"><div class="papier__blatt">
    <img class="papier__logo" src="${s.u("bilder/logo-hell.svg")}" width="360" height="123" alt="" loading="lazy"><h3>Gutachten</h3><p class="papier__was">BMW X5, Beispielrechnung</p>
    <ol>${FOTOS.map(([n, b, f], i) => `<li data-betrag="${b}"><span class="papier__foto"><img src="${s.u(`bilder/foto-${f}.webp`)}" width="360" height="270" alt="" loading="lazy"></span><span>${n}</span><b>${de(b)} €</b></li>`).join("")}</ol>
    <p class="papier__summe"><span>Schadenhöhe</span><strong>${de(SUMME)} €</strong></p>
    <p class="akte__sagt nur-leser" role="status"></p>
    <p class="papier__name">${BETRIEB.inhaber}, ${BETRIEB.abschluss}</p>
  </div></div>
</section>

<section class="melden" id="kontakt" aria-labelledby="melden-titel">
  <div class="rahmen melden__raster">
    <h2 id="melden-titel">Und Ihr Auto? Das sehe ich mir selbst an.</h2>
    <div class="melden__ruf"><a class="melden__tel" href="${BETRIEB.telefonLink}">${TEL}</a><p>${BETRIEB.zeitenLang}</p></div>
    <div class="melden__wo"><p>${BETRIEB.strasse}<br>${BETRIEB.plz} ${BETRIEB.ort}<br><a class="link" href="${BETRIEB.route}" rel="noopener">Route planen</a></p><p>Ich bin ${BETRIEB.region} tätig.</p><p><a class="link" href="${BETRIEB.whatsapp}">WhatsApp schreiben</a><br><a class="link" href="mailto:${BETRIEB.mail}">${BETRIEB.mail}</a></p></div>
  </div>
</section>`;

export const MENUE2 = [["#schaden", "Schaden zeigen"], ["#ueber-mich", "Über mich"], ["#gutachten", "Andere Gutachten"], ["#fragen", "Fragen"], ["#kontakt", "Kontakt"]];
export const startseite2 = (s) => ({
  titel: "Kfz-Gutachter Heppenheim – Ingenieurbüro Kaltbrunn",
  beschreibung: "Kfz-Gutachter in Heppenheim: Zeigen Sie am Auto, wo es gekracht hat, und schicken Sie die fertige Nachricht. Nach unverschuldetem Unfall zahlt der Gegner.",
  skripte: ["auto.js", "achse.js", "tiefe.js", "runde.js", "v2/pfade.js", "hero.js"],
  inhalt: [hero(s), schaden(s), nuri(s), andere(s), fragen(), akte(s)].join("\n\n"),
});
