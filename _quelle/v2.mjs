// Zweite Fassung der Startseite (Ordner v2/), vom Kunden gewählt: Der Prüfstreifen zeigt, was unter der Verkleidung kaputt ist,
// daraus entsteht die fertige Nachricht. Texte für Suche und KI-Antworten: Leistung und Ort in den Überschriften, die Antwort im ersten Satz.
import fs from "node:fs";
import { BETRIEB, STAND, STIMMEN, ABLAUF, ORTE, GRUPPEN, GRUPPEN_MEHR, URTEILE, anlage, frage, knopf, esc, WHATSAPP, HOERER, PFEIL } from "./daten.mjs";

const PFEIL_EBENE = `<svg class="zeig" aria-hidden="true"><path class="zeig__k" pathLength="1"/><path pathLength="1"/></svg>`;
const wa = (text) => `${BETRIEB.whatsapp}?text=${encodeURIComponent(text)}`;
const TEL = BETRIEB.telefon.replace(" ", "&nbsp;");

/* ---------- Hero: derselbe Film, Titel einfarbig, erster Knopf führt zum Auto ---------- */
const hero = (s) => {
  const h = fs.readFileSync(new URL("./hero.html", import.meta.url), "utf8").trim().replaceAll("bilder/", s.u("bilder/"));
  const auf = h.indexOf('<div class="knoepfe">'), zu = h.indexOf("</div>", auf) + 6;
  if (auf < 0) throw new Error("Knöpfe im Hero nicht gefunden");
  return h.slice(0, auf).replace(/<p class="lead">.*?<\/p>/s, `<p class="lead">Unabhängige Unfallgutachten vom Ingenieur. War der Unfall nicht Ihre Schuld, zahlt die Versicherung des Gegners.</p>`) + `<div class="knoepfe">
  ${knopf({ href: "#schaden", text: "Schaden zeigen" })}
  ${knopf({ href: BETRIEB.whatsapp, ico: WHATSAPP, art: "knopf--rand", text: "WhatsApp" })}
</div>
    <a class="gh__note" href="${BETRIEB.google}" rel="noopener"><b>${BETRIEB.bewertung.schnitt}</b><span> von 5</span> bei Google<span>, ${BETRIEB.bewertung.anzahl} Bewertungen</span></a>` + h.slice(zu);
};

/* ---------- Prüfstreifen: x = Mitte des Streifens, ziel = rotes Teil, beides in Prozent des Bildes ---------- */
export const ZONEN = [
  { id: "front", sicht: "vorn", tab: "Front", x: 41, ziel: [43.2, 76.5], titel: "Querträger verbogen", text: "Der Stoßfänger davor ist aus Kunststoff und federt zurück. Der Träger dahinter bleibt krumm.",
    satz: "an der Front", bild: "mercedes-e-klasse-front-massstab", zeigt: "27.5,56", bogen: -.2, fall: "Der Maßstab hält fest, wie hoch der Schaden sitzt. Ist das Auto erst bewegt, lässt sich das nicht mehr sauber messen." },
  { id: "achse", sicht: "vorn", tab: "Rad und Achse", x: 57, ziel: [53.4, 77.6], titel: "Spurstange krumm", text: "Außen ist oft nur eine Schramme an der Felge. Ob die Spur noch stimmt, zeigt erst die Vermessung.",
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
  const bilder = (art) => ["vorn", "hinten"].map((v) => `<div class="sicht${v === "vorn" ? " da" : ""}" data-sicht="${v}">${s.bild(art === "innen" ? `offen-${v}` : v === "vorn" ? "heil" : "heil-hinten", { alt: art === "innen" ? "" : v === "vorn" ? "Schwarzer BMW X5 von vorn links, ohne Schaden" : "Schwarzer BMW X5 von hinten links, ohne Schaden", sizes: "(max-width: 1100px) 1000px, 100vw" })}</div>`).join("");
  return `<section class="schau" id="schaden" aria-labelledby="schau-titel">
  <div class="schau__kopf"><h2 id="schau-titel">Versteckte Unfallschäden unter der Verkleidung</h2><p class="lead">Schieben Sie den Streifen über das Auto. Rot ist, was man von außen nicht sieht und was trotzdem ins Gutachten gehört.</p></div>
  <div class="schau__wahl" role="group" aria-label="Stelle am Auto">${ZONEN.map((z, i) => `<button type="button" aria-pressed="${!i}" data-zone="${i}">${z.tab.replace(/^(.+ und )(.+)$/, "<span>$1</span>$2")}</button>`).join("")}</div>
  <div class="schau__buehne">
    <div class="schau__welt">
      ${bilder("aussen")}
      <div class="schau__innen" aria-hidden="true">${bilder("innen")}</div>
      <div class="schau__rand" aria-hidden="true"></div>
    </div>
  </div>
  <div class="schau__schiene"><i aria-hidden="true"><svg viewBox="0 0 40 24"><path d="M11 5 4 12l7 7M29 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg></i><input type="range" min="0" max="${ZONEN.length - 1}" step="1" value="0" aria-label="Prüfstreifen verschieben" aria-valuetext="${Z.tab}"></div>
  <div class="schau__sagt" aria-live="polite"><h3>${Z.titel}</h3><p>${Z.text}</p></div>
  ${PFEIL_EBENE}
  <p class="schau__marke">Beispiel: Fotomontage mit vereinfachtem 3D-Modell, kein echter Fall.</p>
  <script type="application/json" id="zonen">${JSON.stringify(ZONEN.map(({ sicht, x, ziel, titel, text, satz, tab }) => ({ sicht, x, ziel, titel, text, satz, tab })))}</script>
</section>

<section class="satz" id="nachricht" aria-labelledby="satz-titel">
  <div class="satz__faelle">
${ZONEN.map((z, i) => { const a = anlage(z.bild); return `    <figure class="satz__fall${i ? "" : " da"}" data-zeigt="${z.zeigt}" data-bogen="${z.bogen}"${i ? " hidden" : ""}>${s.bild(z.bild, { alt: `${a.wagen}, Aufnahme aus einem Gutachten`, sizes: "(max-width: 1000px) 100vw, 42vw" })}<figcaption class="zettel"><b>So war es bei einem ${a.wagen.replace("E-Klasse", `<span class="fest_">E-Klasse</span>`)}</b><span>${z.fall}</span></figcaption>${PFEIL_EBENE}</figure>`; }).join("\n")}
  </div>
  <div class="satz__text">
    <h2 id="satz-titel">Schaden per WhatsApp melden</h2>
    <p class="satz__gross">Guten Tag, mein Auto hat einen Schaden <span class="fest_">${wort("stelle", "Wo ist der Schaden?", ZONEN.map((z) => z.satz))}.</span> <span class="fest_">${wort("schuld", "Wer war schuld?", SCHULD.map((x) => x[0]))}.</span> <span class="fest_">${wort("fahrt", "Fährt das Auto noch?", FAHRT)}.</span> Wann können Sie es sich ansehen?</p>
    <p class="satz__zahlt" aria-live="polite"><strong>Wer zahlt?</strong> <span>${SCHULD[0][1]}</span></p>
    <div class="satz__knoepfe">
      ${knopf({ href: wa(nachricht), ico: WHATSAPP, art: "knopf--hell satz__wa", text: "Per WhatsApp senden", attr: `data-nummer="${BETRIEB.whatsapp}"` })}
      ${knopf({ href: BETRIEB.telefonLink, ico: HOERER, art: "knopf--linie", text: BETRIEB.telefon })}
    </div>
    <p class="satz__klein">Die unterstrichenen Wörter können Sie ändern. Fotos hängen Sie in WhatsApp an.</p>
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

/* ---------- Unfallgutachten: was drinsteht, wer es zahlt ---------- */
const INHALT = [
  ["Reparaturkosten", "Ersatzteile, Arbeitszeit und Lackierung, einzeln kalkuliert."],
  ["Wertminderung", "Ein reparierter Unfallwagen bringt beim Verkauf weniger. Auch dieser Verlust gehört zu Ihrem Schaden.", ["wertminderung/", "Wer sie bekommt"]],
  ["Wiederbeschaffungswert und Restwert", "Wichtig beim Totalschaden: was ein gleichwertiges Auto kostet und was Ihres noch wert ist.", ["totalschaden/", "Rechenbeispiel"]],
  ["Reparaturdauer", "So lange fällt Ihr Auto aus. Danach richten sich Mietwagen oder Nutzungsausfall."],
  ["Fotos mit Maßstab", "Aufgenommen, bevor repariert wird. Im Streitfall ist das Ihr Beweis."],
];
const ZAHLT = [
  ["Der andere war schuld", "Seine Haftpflicht&shy;versicherung", "Die Gutachterkosten gehören zu Ihrem Schaden. Das gilt, sobald er über einer Bagatelle liegt."],
  ["Beide waren schuld", "Beide, je nach Anteil", "Die Kosten werden so aufgeteilt wie die Schuld am Unfall."],
  ["Sie waren schuld", "Meist Ihre Vollkasko", "Sie beauftragt dann in der Regel auch den Gutachter. Eine zweite Einschätzung zahlen Sie selbst."],
];
const unfall = (s) => { const a = anlage("audi-a6-heck-rechts"); return `<section class="unfall" id="unfallgutachten" aria-labelledby="unfall-titel">
  <div class="rahmen unfall__raster">
    <div class="unfall__kopf"><h2 id="unfall-titel">Was im Unfallgutachten steht</h2><p class="lead">Ein Unfallgutachten hält fest, was der Unfall an Ihrem Auto angerichtet hat. Danach richtet sich, was die Versicherung zahlen muss.</p><p class="weiter"><a class="link" href="${s.basis}unfallgutachten/">Mehr zum Unfallgutachten</a></p></div>
    <table class="posten"><caption class="nur-leser">Inhalt eines Unfallgutachtens</caption><thead class="nur-leser"><tr><th scope="col">Position</th><th scope="col">Was das für Sie bedeutet</th></tr></thead><tbody>${INHALT.map(([n, t, ziel]) => `<tr><th scope="row">${n}</th><td>${t}${ziel ? ` <a class="link" href="${s.basis}${ziel[0]}">${ziel[1]}</a>` : ""}</td></tr>`).join("")}</tbody></table>
  </div>
  <figure class="breit">${s.bild("audi-a6-heck-rechts", { alt: "Audi A6 mit starken Dellen und Streifspuren am Heck rechts, Aufnahme aus einem Gutachten" })}<figcaption><b>${a.wagen}, ${a.monat}.</b> Streifspuren und Dellen sind nur das, was man von außen sieht. Der ganze Schaden zeigt sich erst am zerlegten Fahrzeug. <a class="link" href="${s.basis}faelle/">Weitere echte Fälle</a></figcaption></figure>
  <div class="rahmen zahlt">
    <h2 id="kosten">Wer zahlt das Unfallgutachten?</h2>
    <table class="zahlt__tafel"><thead class="nur-leser"><tr><th scope="col">Schuld am Unfall</th><th scope="col">Wer das Gutachten zahlt</th><th scope="col">Warum</th></tr></thead><tbody>${ZAHLT.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td><strong>${b}</strong></td><td>${c}</td></tr>`).join("")}</tbody></table>
    <p class="weiter"><a class="link" href="${s.basis}kosten/">Was ein Kfz-Gutachten kostet</a></p>
  </div>
</section>`; };

/* ---------- Kürzung: gestrichene Positionen und wann sie trotzdem dazugehören. Urteile stehen auf der Fragenseite ---------- */
const GRUND = [
  ["Stundensatz der Markenwerkstatt", "Wenn Ihr Auto höchstens drei Jahre alt ist. Bei älteren, wenn Sie es immer in der Markenwerkstatt warten ließen."],
  ["Aufschlag auf Ersatzteile", "Wenn Werkstätten in der Region ihn üblicherweise berechnen."],
  ["Transport zum Lackierer", "Wenn die Werkstatt nicht selbst lackiert und Betriebe in der Region die Fahrt berechnen."],
  ["Angrenzende Teile mitlackieren", "Wenn der Farbton sonst sichtbar abweicht."],
];
const kuerzung = (s) => `<section class="kurz_" id="gekuerzt" aria-labelledby="kurz-titel">
  <div class="rahmen kurz_raster">
    <div class="kurz_text"><h2 id="kurz-titel">Die Versicherung hat Ihr Gutachten gekürzt?</h2><p class="lead">Nicht jede Kürzung ist berechtigt. Ich prüfe den Prüfbericht der Versicherung Punkt für Punkt und begründe schriftlich, was trotzdem dazugehört. Bei Bedarf als Gegengutachten.</p>
    ${knopf({ href: wa("Guten Tag, die Versicherung hat mein Gutachten gekürzt. Können Sie den Prüfbericht ansehen?"), ico: WHATSAPP, text: "Prüfbericht schicken" })}</div>
    <table class="kurz_tafel"><thead><tr><th scope="col">Oft gestrichen</th><th scope="col">Wann es meist trotzdem ersetzt wird</th></tr></thead><tbody>${GRUND.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join("")}</tbody></table>
    <p class="kurz_quelle">Grundlage sind Urteile des Bundesgerichtshofs. <a class="link" href="${s.basis}gegengutachten/">Alle Posten mit Urteil</a></p>
  </div>
</section>`;

/* ---------- Weitere Gutachten ---------- */
const DELLE = "Eine flache Delle sieht man auf dunklem Lack kaum. Im gespiegelten Streifenmuster wird sie zum Wirbel.";
// Ziel, Name, Text, Foto zur Zeile, Bildtext, Symbolfoto?
const WEITERE = [
  ["wertgutachten", "Wertgutachten", "Für Kauf, Verkauf oder Versicherung. Es hält Zustand und Wert Ihres Fahrzeugs am Tag der Besichtigung fest, mit Vorschäden, Ausstattung und Pflege.", "audi-a5-front-massstab", "Auch ein Auto ohne sichtbaren Schaden wird fotografiert. Das Bild belegt den Zustand am Tag der Besichtigung."],
  ["karosserievermessung", "Karosserie&shy;vermessung", "Zeigt, ob die Karosserie verzogen ist, ob ein Auto schon einen Unfall hatte und ob nach der Reparatur alle Maße stimmen.", "bmw-dellensegel-lack", DELLE],
  ["nutzfahrzeuge-fuhrpark", "Nutzfahrzeuge und Fuhrpark", "Unfallschaden, Wert und Technik bei Lkw, Transporter, Bus und Anhänger. Betriebe betreue ich auch mit dem ganzen Fuhrpark.", "lkw", "Bei Nutzfahrzeugen zählt neben dem Schaden, wie lange das Fahrzeug im Betrieb fehlt.", true],
  ["wohnmobil-wohnwagen", "Wohnmobil und Wohnwagen", "Nach Unfall, Hagel oder Sturm und beim Verkauf. Am Aufbau zählt, ob Wasser eindringen kann. Deshalb prüfe ich ihn genauso wie das Fahrgestell.", "wohnmobil", "Am Aufbau entscheidet, ob Wasser eindringen kann.", true],
  ["elektroauto-hybrid", "Elektro und Hybrid", "Ich bin Elektrofachkraft für Hochvolt-Komponenten. So gehört auch die Frage dazu, ob nach dem Unfall Batterie oder Leitungen betroffen sind.", "toyota-corolla-stossfaenger", "Bei einem Hybrid gehört zum Blechschaden immer die Frage, ob die Hochvolttechnik etwas abbekommen hat."],
];
const vorrat = (s, name, text, sym) => { const a = sym ? null : anlage(name); return `<template>${s.bild(name, { alt: "", sizes: "42vw" })}<span><b>${sym ? "Symbolfoto." : `${a.wagen}, ${a.monat}.`}</b> ${text}</span></template>`; };
const weitere = (s) => { const a = anlage("bmw-dellensegel-lack"); return `<section class="weitere" id="gutachten" aria-labelledby="weitere-titel">
  <figure class="weitere__bild">${s.bild("bmw-dellensegel-lack", { alt: "Streifenmuster auf dunklem Lack, das sich über einer Delle zum Wirbel verzieht", sizes: "(max-width: 1100px) 100vw, 42vw" })}<figcaption><b>${a.wagen}, ${a.monat}.</b> ${DELLE}</figcaption></figure>
  <div class="weitere__liste"><h2 id="weitere-titel">Weitere Kfz-Gutachten</h2>
    <ul>${WEITERE.map(([z, n, t, ...foto]) => `<li><h3><a href="${s.basis}${z}/">${n}</a></h3><p>${t}</p><span class="weitere__pfeil">${PFEIL}</span>${vorrat(s, ...foto)}</li>`).join("")}</ul>
    ${knopf({ href: wa("Guten Tag, ich brauche ein Gutachten für mein Fahrzeug. Es geht um: "), ico: WHATSAPP, text: "Gutachten anfragen" })}</div>
</section>`; };

/* ---------- Person und Bewertungen ---------- */
const KANN = ["Nutzfahrzeug-Mechatroniker", "Ingenieur für Maschinenbau (B. Eng.)", "Prozessauditor nach VDA 6.3", "DGQ-Qualitätsmanager", "Elektrofachkraft für Hochvolt-Komponenten"];
const person = (s) => `<section class="person" id="ueber-mich" aria-labelledby="person-titel">
  <div class="rahmen person__raster">
    <img class="person__bild" src="${s.u("bilder/nurettin-sogukcesme-256.webp")}" width="256" height="256" alt="${BETRIEB.inhaber}, Kfz-Gutachter in Heppenheim" loading="lazy">
    <div class="person__text"><h2 id="person-titel">${BETRIEB.inhaber}, Kfz-Gutachter und Ingenieur</h2>
      <p>Angefangen habe ich in der Werkstatt, als Nutzfahrzeug-Mechatroniker. Danach habe ich Maschinenbau studiert und als Qualitätsingenieur bei einem Premium-Automobilhersteller gearbeitet. Ich weiß, wo ein Schaden unter dem Blech weitergeht.</p>
      <p>Ich arbeite für Fahrzeughalter, Anwälte und Gerichte, nie im Auftrag einer Versicherung. Wer mich kennt, sagt Nuri. <a class="link" href="${s.basis}ueber-mich/">Mein Werdegang</a></p></div>
    <ul class="person__kann">${KANN.map((x) => `<li>${x}</li>`).join("")}</ul>
  </div>
  <div class="rahmen lob" id="stimmen">
    <h3 class="lob__note"><strong>${BETRIEB.bewertung.schnitt}</strong><span>von 5 bei ${BETRIEB.bewertung.anzahl} Google-Bewertungen</span></h3>
    <div class="lob__stimmen">
${[0, 1, 2, 5].map((n, i) => `      <blockquote id="lob-${i}"${i ? " hidden" : ""}><p>„${STIMMEN[n].text}“</p></blockquote>`).join("\n")}
      <div class="lob__wahl" role="group" aria-label="Bewertung wählen"><i class="lob__gleiter" aria-hidden="true"></i>${[0, 1, 2, 5].map((n, i) => `<button type="button" aria-pressed="${!i}" aria-controls="lob-${i}">${STIMMEN[n].name}</button>`).join("")}</div>
      <p class="lob__quelle">Stand ${BETRIEB.bewertung.stand}. Das Büro hieß früher ${BETRIEB.auchGenannt}. <a class="link" href="${BETRIEB.google}" rel="noopener">Alle Bewertungen bei Google</a></p>
    </div>
  </div>
</section>`;

/* ---------- Ablauf und die drei wichtigsten Fragen ---------- */
const DREI = ["Darf ich den Gutachter", "Ab welcher Schadenhöhe", "Darf ich das Auto vor"];
const ablauf = (s) => { const a = anlage("audi-a5-front-massstab"), anzahl = [...GRUPPEN, ...GRUPPEN_MEHR].reduce((n, g) => n + g.fragen.length, 0); return `<section class="ablauf" id="ablauf" aria-labelledby="ablauf-titel">
  <div class="ablauf__text"><h2 id="ablauf-titel">So läuft das Kfz-Gutachten ab</h2>
    <ol>${ABLAUF.map(([n, t]) => `<li><h3>${n}</h3><p>${t}</p></li>`).join("")}</ol>
    <p class="ablauf__mit"><strong>Zum Termin mitbringen:</strong> Fahrzeugschein, Daten des Unfallgegners, Schadennummer und Ihre Fotos vom Unfallort, soweit vorhanden.</p></div>
  <figure class="ablauf__bild">${s.bild("audi-a5-front-massstab", { alt: "Front eines Audi A5 mit Maßstab daneben, Aufnahme aus einem Gutachten", sizes: "(max-width: 1100px) 100vw, 42vw" })}<figcaption><b>${a.wagen}, ${a.monat}.</b> Der Maßstab belegt die Höhe über der Fahrbahn.</figcaption></figure>
</section>

<section class="drei" id="fragen" aria-labelledby="drei-titel">
  <div class="rahmen">
    <h2 id="drei-titel">Häufige Fragen</h2>
    <div class="drei__spalten">${DREI.map((x) => { const f = frage(x); return `<div><h3>${f.frage}</h3><p>${f.kurz || f.antwort}</p></div>`; }).join("")}</div>
    <a class="drei__alle" href="${s.basis}fragen/"><span>Alle ${anzahl} Fragen und Antworten</span>${PFEIL}</a>
  </div>
</section>`; };

const kontakt = () => `<section class="melden" id="kontakt" aria-labelledby="melden-titel">
  <div class="rahmen melden__raster">
    <h2 id="melden-titel">Ihr Kfz-Gutachter in der Bergstraße</h2>
    <div class="melden__ruf"><a class="melden__tel" href="${BETRIEB.telefonLink}">${TEL}</a><p>${BETRIEB.zeitenLang}. Die Erstanfrage ist kostenlos.</p></div>
    <div class="melden__wo"><address>${BETRIEB.name}<br>${BETRIEB.strasse}<br>${BETRIEB.plz} ${BETRIEB.ort}</address><p><a class="link" href="${BETRIEB.route}" rel="noopener">Route planen</a><br><a class="link" href="${BETRIEB.whatsapp}">WhatsApp schreiben</a><br><a class="link" href="mailto:${BETRIEB.mail}">${BETRIEB.mail}</a></p></div>
    <p class="melden__orte">Ich bin ${BETRIEB.region} tätig: ${BETRIEB.ort}, ${ORTE.map(([o]) => o).join(", ")}.</p>
  </div>
</section>`;

// Ziele ohne # sind eigene Seiten
export const MENUE2 = [["unfallgutachten/", "Unfallgutachten"], ["#gutachten", "Weitere Gutachten"], ["kosten/", "Kosten"], ["ueber-mich/", "Über mich"], ["fragen/", "Fragen"], ["#kontakt", "Kontakt"]];
export const startseite2 = (s) => ({
  titel: "Kfz-Gutachter Heppenheim: Unfallgutachten vom Ingenieur",
  beschreibung: "Unabhängiger Kfz-Gutachter in Heppenheim: Unfallgutachten, Wertgutachten, Gegengutachten. War der andere schuld, zahlt seine Versicherung. Tel. 0176 37998836",
  skripte: ["auto.js", "achse.js", "tiefe.js", "runde.js", s.heim + "pfade.js", "hero.js"],
  inhalt: [hero(s), schaden(s), unfall(s), kuerzung(s), weitere(s), person(s), ablauf(s), kontakt()].join("\n\n"),
});

/* ---------- Unterseite: alle Fragen offen lesbar, dazu Urteile mit Quelle ---------- */
const kennung = (t) => t.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const fragenseite2 = (s) => {
  const alle = [...GRUPPEN, ...GRUPPEN_MEHR], gruppen = [alle[0], alle[3], alle[4], alle[1], alle[5], alle[2]];
  return {
    ohneFilm: true, pfad: "fragen/", name: "Fragen und Antworten", text: "Kurze Antworten zu Kosten, Ablauf und Rechten nach einem Unfall, mit Urteilen und Quellen.",
    titel: "Fragen zum Kfz-Gutachten: Kosten, Ablauf, Rechte",
    beschreibung: "Wer zahlt das Kfz-Gutachten, ab welcher Schadenhöhe, was tun bei Kürzung? Kfz-Gutachter Nurettin Sogukcesme aus Heppenheim antwortet, mit Urteilen und Quellen.",
    faq: gruppen.flatMap((g) => g.fragen),
    inhalt: `<div class="fragenkopf"><div class="rahmen"><nav class="pfad" aria-label="Pfad"><a href="${s.basis}">Startseite</a><span aria-hidden="true">/</span><span aria-current="page">Fragen und Antworten</span></nav><h1>Fragen zum Kfz-Gutachten</h1><p class="lead">Kosten, Ablauf und Ihre Rechte nach einem Unfall. Beantwortet von ${BETRIEB.inhaber}, Kfz-Gutachter in Heppenheim.</p>
  <ul>${gruppen.map((g) => `<li><a href="#${kennung(g.titel)}">${g.titel}</a></li>`).join("")}<li><a href="#urteile">Urteile und Quellen</a></li></ul></div></div>
<div class="rahmen fragenliste">
${gruppen.map((g) => `<section id="${kennung(g.titel)}" aria-labelledby="t-${kennung(g.titel)}"><h2 id="t-${kennung(g.titel)}">${g.titel}</h2><div>${g.fragen.map((f) => `<article><h3>${f.frage}</h3><p>${f.antwort}</p>${f.mehr ? `<p class="fragenliste__mehr"><a class="link" href="${s.basis}${f.mehr[0]}">${f.mehr[1]}</a></p>` : ""}</article>`).join("")}</div></section>`).join("\n")}
<section id="urteile" aria-labelledby="t-urteile"><h2 id="t-urteile">Urteile und Quellen</h2><div>${URTEILE.map((q) => `<article><h3><a href="${q.url}" rel="noopener">${q.name}</a></h3><p>${q.was}</p></article>`).join("")}<p class="fragenliste__stand">Stand ${STAND.text}. Allgemeine Hinweise, keine Rechtsberatung.</p></div></section>
</div>
<section class="melden melden--knapp" id="kontakt" aria-labelledby="melden-titel"><div class="rahmen melden__raster"><h2 id="melden-titel">Ihre Frage ist nicht dabei?</h2><div class="melden__ruf"><a class="melden__tel" href="${BETRIEB.telefonLink}">${TEL}</a><p>${BETRIEB.zeitenLang}. Die Erstanfrage ist kostenlos.</p></div><div class="melden__wo"><p><a class="link" href="${BETRIEB.whatsapp}">WhatsApp schreiben</a><br><a class="link" href="mailto:${BETRIEB.mail}">${BETRIEB.mail}</a></p></div></div></section>`,
  };
};
