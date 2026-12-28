// Startseite: Hero (hero.html) und darunter die Abschnitte im selben Stil.
// Wiederkehrendes Zeichen: heller Zettel, von dem ein geschwungener Pfeil auf die gemeinte Stelle zeigt (seite.js, zeige()).
import fs from "node:fs";
import { BETRIEB, LEISTUNGEN, STIMMEN, ABLAUF, LAGEN, FAELLE, ORTE, HEPPENHEIM, anlage, frage, knopf, esc, PAUSE, WEITER } from "./daten.mjs";

const HERO = fs.readFileSync(new URL("./hero.html", import.meta.url), "utf8").trim();
const RUND = `<span class="rund" aria-hidden="true"><svg class="ico" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
const PFEIL_EBENE = `<svg class="zeig" aria-hidden="true"><path class="zeig__k" pathLength="1"/><path pathLength="1"/></svg>`;

/* ---------- Leistungen: sechs Bilder Kante an Kante. betreff = Eintrag im Formular ---------- */
const ART = {
  unfallgutachten: { betreff: 0, bild: "toyota-corolla-stossfaenger", breit: 7, alt: "Eingedrückter und aufgerissener Heckstoßfänger an einem Toyota Corolla", zettel: `<span class="zettel art__zettel" data-zeigt="46,36" data-bogen="-.22"><b>Das steht drin</b><span>Reparaturkosten</span><span>Wertminderung</span><span>Wiederbeschaffungswert</span><span>Reparaturdauer</span></span>` },
  wertgutachten: { betreff: 2, bild: "wert", breit: 5, alt: "Unbeschädigter schwarzer BMW X5 auf einem Fachwerkplatz", marke: "Symbolbild" },
  gegengutachten: { betreff: 3, breit: 5 },
  "technische-analyse": { betreff: 6, bild: "bmw-dellensegel-lack", breit: 7, alt: "Streifenmuster eines Dellensegels, das sich auf dunklem Lack zu einem Wirbel verzieht", zettel: `<span class="zettel art__zettel" data-zeigt="50,40" data-bogen=".24"><b>Delle im Lack</b><span>Im Streifenmuster wird sie sichtbar</span></span>` },
  "nutzfahrzeuge-fuhrpark": { betreff: 4, bild: "lkw", breit: 7, alt: "Transporter und Lkw auf einem Parkplatz bei Sonnenuntergang", marke: "Symbolbild" },
  "wohnmobil-wohnwagen": { betreff: 5, bild: "wohnmobil", breit: 5, alt: "Wohnmobil vor einem Bergpanorama", marke: "Symbolbild" },
};
const REIHE = ["unfallgutachten", "wertgutachten", "gegengutachten", "technische-analyse", "nutzfahrzeuge-fuhrpark", "wohnmobil-wohnwagen"];

// Prüfbericht als Papier: Positionen, die Versicherer häufig streichen. Muster ohne Beträge.
const PRUEFBERICHT = `<span class="bericht" aria-hidden="true"><span class="bericht__blatt"><b>Prüfbericht der Versicherung</b><em>Muster</em><span>Stundensatz der Fachwerkstatt</span><span>Aufschlag auf Ersatzteile</span><span>Fahrt zum Lackierer</span><span>Angrenzende Teile mitlackieren</span></span></span><span class="zettel art__zettel art__zettel--bericht" data-ziel=".bericht__blatt" data-stelle="104,58" data-bogen="-.24"><b>Gestrichen</b><span>Zu Recht?</span></span>`;

const arten = (s) => `<section class="arten" id="leistungen">
  <div class="rahmen abschnitt__kopf"><h2>Wobei ich Ihnen helfe</h2><p class="lead">Sechs Arten von Gutachten, ein Ansprechpartner.</p></div>
  <ul class="arten__feld">
${REIHE.map((slug) => {
    const l = LEISTUNGEN.find((x) => x.slug === slug), a = ART[slug];
    return `    <li class="art art--${slug} art--${a.breit}"><a href="#kontakt" data-betreff="${a.betreff}">
      ${a.bild ? s.bild(a.bild, { alt: a.alt, sizes: `(max-width: 860px) 100vw, ${a.breit === 7 ? 59 : 42}vw` }) : PRUEFBERICHT}
      ${a.zettel || ""}${a.marke ? `<span class="art__marke">${a.marke}</span>` : ""}
      <span class="art__text"><strong>${l.name}</strong><span>${l.kurz}</span></span>${RUND}
    </a></li>`;
  }).join("\n")}
  </ul>
</section>`;

/* ---------- Wer zahlt: zwei Seiten, zwei Pfeile, ein Gutachten ---------- */
const kosten = (s) => `<section class="kosten" id="kosten">
  <div class="rahmen kosten__raster">
    <div class="kosten__frage">
      <h2 id="kosten-titel">Wer zahlt das Gutachten?</h2>
      <div class="kosten__wahl" role="radiogroup" aria-labelledby="kosten-titel">
${LAGEN.map(([p, name, eigen, text], i) => `        <label><input type="radio" name="lage" value="${i}" data-anteil="${p}" data-eigen="${esc(eigen)}" data-text="${esc(text)}"${i ? "" : " checked"}><span>${name}</span></label>`).join("\n")}
      </div>
    </div>
    <div class="kosten__buehne">
      <div class="zahler zahler--gegner" style="--a:1"><p>Versicherung des Unfallgegners</p><strong><span>100</span> %</strong></div>
      <div class="zahler zahler--eigen" style="--a:0"><p>Ihre Seite</p><strong><span>0</span> %</strong><small>${LAGEN[0][2]}</small></div>
      <svg class="kosten__pfeile" aria-hidden="true"><path/><path/></svg>
      <div class="mappe" aria-hidden="true"><i></i><i></i><div class="mappe__blatt"><img src="${s.u("bilder/logo-hell.svg")}" width="360" height="123" alt="" loading="lazy"><b>Gutachten</b>${s.bild("bmw-x1-streifschaden", { sizes: "260px" })}<u></u><u></u><u></u><em>Muster</em></div></div>
    </div>
    <div class="kosten__antwort">
      <label class="kosten__regler" hidden><span>Schuld des Unfallgegners</span><input type="range" min="0" max="100" step="5" value="50"></label>
      <p class="lead" aria-live="polite">${LAGEN[0][3]}</p>
    </div>
  </div>
  <div class="rahmen rechte">
    <h3 class="rechte__titel">Nach einem unverschuldeten Unfall entscheiden Sie.</h3>
    <div><h4>Freie Gutachterwahl</h4><p>Sie dürfen Ihren Gutachter selbst wählen. Auf einen Gutachter, den die Versicherung des Unfallgegners schickt, müssen Sie sich nicht einlassen.</p></div>
    <div><h4>Schutz vor Kürzungen</h4><p>Versicherungen rechnen Schäden gern klein. Ein unabhängiges Gutachten hält fest, was Ihnen zusteht, mit Fotos als Beweis.</p></div>
  </div>
</section>`;

/* ---------- Ablauf: vier Schritte, der zweite zeigt ins Foto ---------- */
const ablauf = (s) => `<section class="ablauf" id="ablauf">
  <div class="ablauf__text">
    <h2>So läuft ein Unfallgutachten ab</h2>
    <ol>
${ABLAUF.map(([t, x], i) => `      <li><b aria-hidden="true">${i + 1}</b><div><h3${i === 1 ? ' data-schritt' : ""}>${t}</h3><p>${x}</p></div></li>`).join("\n")}
    </ol>
  </div>
  <div class="ablauf__bild">${s.bild("mercedes-e-klasse-front-massstab", { alt: "Mercedes E-Klasse bei der Besichtigung, neben dem Scheinwerfer steht ein Maßstab", sizes: "(max-width: 860px) 100vw, 50vw" })}<span class="zettel ablauf__zettel" data-zeigt="27.5,56" data-bogen=".25"><b>Maßstab</b><span>Hält die Höhe über der Fahrbahn fest</span></span></div>
  ${PFEIL_EBENE}
</section>`;

/* ---------- Referenzen: echte Fälle, Bedienung wie im Hero ---------- */
const faelle = (s) => {
  const liste = FAELLE.map(([b, kurz]) => ({ ...anlage(b), kurz }));
  return `<section class="faelle" id="referenzen" aria-labelledby="faelle-titel">
  <div class="faelle__bilder">
${liste.map((a, i) => `    <div class="faelle__bild${i ? "" : " da"}" data-punkte="${a.punkte.map(([x, y]) => `${x},${y}`).join(" ")}">${s.bild(a.bild, { alt: `${a.wagen}: ${a.titel}, Aufnahme aus einem Gutachten, ${a.monat}`, sizes: "(max-width: 860px) 100vw, 66vw" })}</div>`).join("\n")}
  </div>
  ${PFEIL_EBENE}
  <div class="rahmen faelle__innen">
    <div class="faelle__kopf"><h2 id="faelle-titel">Was nicht fotografiert ist, hat es im Streit nicht gegeben.</h2><p>Fünf Fälle aus abgeschlossenen Aufträgen. Kennzeichen sind unkenntlich gemacht.</p></div>
    <div class="faelle__karten">
${liste.map((a, i) => `      <div class="zettel faelle__karte${i ? "" : " da"}" id="fall-${i}" role="tabpanel" aria-labelledby="reiter-${i}"${i ? " hidden" : ""}>
        <h3>${a.wagen}</h3><p class="faelle__was">${a.titel}, ${a.monat}</p>
        <ul>${a.punkte.map((p, n) => `<li><button type="button" data-n="${n}"${n ? "" : ' class="an"'}>${p[2]}</button></li>`).join("")}</ul>
        <p class="faelle__text">${a.text}</p>
      </div>`).join("\n")}
    </div>
    <div class="faelle__leiste">
      <div class="faelle__reiter" role="tablist" aria-label="Fall wählen">${liste.map((a, i) => `<button type="button" role="tab" id="reiter-${i}" aria-controls="fall-${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ""}><span>${a.kurz}</span></button>`).join("")}</div>
      <button class="gh__steuer faelle__steuer" type="button" aria-label="Durchlauf anhalten">${PAUSE}${WEITER}</button>
    </div>
  </div>
</section>`;
};

/* ---------- Über mich und Stimmen ---------- */
const WEG = [["Werkstatt", "Nutzfahrzeug-Mechatroniker"], ["Studium", "B. Eng. Maschinenbau"], ["Industrie", "Qualitätsingenieur im Automobilbau"], ["Heute", "Freier Kfz-Sachverständiger"]];
const person = (s) => `<section class="person" id="ueber-mich">
  <div class="rahmen person__raster">
    <div class="person__bild">
      <div class="person__foto"><img src="${s.u("bilder/nurettin-sogukcesme-256.webp")}" width="256" height="256" alt="${BETRIEB.inhaber}, Kfz-Sachverständiger" loading="lazy"></div>
      <p class="person__ruf" data-ziel=".person__foto" data-stelle="50,100" data-bogen="-.3">Viele Kunden nennen mich einfach Nuri.</p>
      ${PFEIL_EBENE}
    </div>
    <div class="person__text">
      <h2>Vom Blaumann über das Studium zum Gutachter</h2>
      <p>Ich bin ${BETRIEB.inhaber}. Angefangen habe ich als Nutzfahrzeug-Mechatroniker in der Werkstatt. Dann habe ich Maschinenbau studiert und als Qualitätsingenieur bei einem Premium-Automobilhersteller gearbeitet. Dort ging es jeden Tag um die Frage: Stimmt das, was hier gebaut wurde?</p>
      <p>Diese Frage stelle ich heute bei jedem Schaden. Wenn Sie anrufen, sprechen Sie direkt mit mir. Es gibt kein Callcenter, und ich arbeite nie im Auftrag einer Versicherung.</p>
      <ul class="person__kann"><li>Prozessauditor VDA 6.3</li><li>DGQ-Qualitätsmanager</li><li>Elektrofachkraft für Hochvolt-Komponenten</li><li>Über 15 Jahre in der Branche</li></ul>
    </div>
    <ol class="person__weg">${WEG.map(([a, b]) => `<li><span>${a}</span><strong>${b}</strong></li>`).join("")}</ol>
  </div>
  <div class="rahmen stimmen" id="stimmen">
    <div class="stimmen__kopf"><h2>Was meine Kunden auf Google schreiben</h2><div class="stimmen__zahl"><strong>${BETRIEB.bewertung.schnitt}</strong><span>von 5 bei ${BETRIEB.bewertung.anzahl} Bewertungen, <span class="zusammen">Stand ${BETRIEB.bewertung.stand}</span><br><a class="link" href="${BETRIEB.google}" rel="noopener">Alle auf Google ansehen</a></span></div></div>
    <div class="stimmen__liste">
${STIMMEN.slice(0, 3).map((x) => `      <blockquote class="zettel"><p>„${x.text}“</p><footer>${x.name}</footer></blockquote>`).join("\n")}
    </div>
  </div>
</section>`;

/* ---------- Gebiet: Ort antippen, der Pfeil zeigt hin ---------- */
const [B0, L0] = HEPPENHEIM, KM = 9; // 1 km = 9 Einheiten
const lage = (b, l) => [(l - L0) * 72.2 * KM, -(b - B0) * 111.2 * KM];
const gebiet = () => {
  const orte = ORTE.map(([n, b, l]) => { const [x, y] = lage(b, l); return { n, x: Math.round(x), y: Math.round(y), km: Math.round(Math.hypot(x, y) / KM) }; });
  const text = (o) => (o.n === "Bürstadt" ? [4, -13, "end"] : o.n === "Viernheim" ? [2, 25, "middle"] : o.x < -30 ? [-12, 7, "end"] : [12, 7, "start"]);
  return `<section class="gebiet" id="gebiet">
  <div class="rahmen gebiet__raster">
    <div class="gebiet__text">
      <h2>Von Heppenheim aus für die ganze Region</h2>
      <p class="lead">Mein Büro liegt in Heppenheim an der Bergstraße. Ich bin ${BETRIEB.region} tätig.</p>
      <p>Ihr Ort ist nicht dabei? Rufen Sie trotzdem an. Wir klären am Telefon, wie es am besten geht.</p>
      <p class="zettel gebiet__karte" aria-live="polite"><b>Mannheim</b><span><i>${orte.find((o) => o.n === "Mannheim").km}</i> km Luftlinie von Heppenheim</span></p>
    </div>
    <div class="gebiet__plan">
      <svg viewBox="-330 -290 640 580" role="group" aria-label="Lageskizze: Orte rund um Heppenheim, Kreise im Abstand von 10, 20 und 30 Kilometern">
        <g class="plan__kreise" aria-hidden="true">${[1, 2, 3].map((i) => `<circle r="${i * 10 * KM}"/><text x="${Math.round(i * 90 * .77) + 6}" y="${Math.round(i * 90 * .64) + 12}">${i * 10} km</text>`).join("")}</g>
        <g class="plan__pfeil" aria-hidden="true"><path pathLength="1"/></g>
        ${orte.map((o, i) => { const [tx, ty, an] = text(o); return `<g class="plan__ort${o.n === "Mannheim" ? " an" : ""}${/Lorsch|Lindenfels|Biblis|Lampertheim|Viernheim/.test(o.n) ? " nah" : ""}" role="button" tabindex="0" data-ort="${esc(o.n)}" data-km="${o.km}" data-x="${o.x}" data-y="${o.y}" aria-label="${esc(o.n)}, ${o.km} Kilometer Luftlinie"><circle class="plan__flaeche" cx="${o.x}" cy="${o.y}" r="24"/><circle cx="${o.x}" cy="${o.y}" r="5"/><text x="${o.x + tx}" y="${o.y + ty}" text-anchor="${an}">${o.n.replace(" im Odenwald", "")}</text></g>`; }).join("\n        ")}
        <g class="plan__mitte" aria-hidden="true"><circle r="9"/><text x="12" y="36">Heppenheim</text></g>
      </svg>
    </div>
  </div>
</section>`;
};

/* ---------- Fragen und Kontakt ---------- */
const FRAGEN = ["Darf ich den Gutachter", "Ab welcher Schadenhöhe", "Darf ich das Auto vor", "Was passiert bei einem Totalschaden", "Arbeiten Sie auch"].map(frage);
const fragen = () => `<section class="fragenteil" id="fragen">
  <div class="rahmen fragenteil__raster">
    <div><h2>Das fragen fast alle zuerst</h2><p class="hinweis">Allgemeine Hinweise, keine Rechtsberatung.</p></div>
    <div class="fragen">${FRAGEN.map((f) => `<details class="frage"><summary>${f.frage}</summary><div class="frage__antwort">${f.antwort}</div></details>`).join("")}</div>
  </div>
</section>`;

const BETREFF = ["Unfall, unverschuldet", "Unfall, Schuld unklar oder selbst verursacht", "Wertgutachten", "Gutachten prüfen / Gegengutachten", "Nutzfahrzeug oder Fuhrpark", "Wohnmobil oder Wohnwagen", "Karosserievermessung / technische Frage", "Etwas anderes"];
const kontakt = (s) => `<section class="kontaktteil" id="kontakt">
  <div class="rahmen kontaktteil__raster">
    <div class="kontaktteil__neben">
      <h2>Schreiben Sie mir oder rufen Sie an</h2>
      <p class="lead">Die Erstanfrage ist kostenlos.</p>
      <a class="kontaktteil__tel" href="${BETRIEB.telefonLink}">${BETRIEB.telefon.replace(" ", "&nbsp;")}</a>
      <p>${BETRIEB.zeitenLang}<br><a class="link" href="mailto:${BETRIEB.mail}">${BETRIEB.mail}</a></p>
      <p>${BETRIEB.strasse}<br>${BETRIEB.plz} ${BETRIEB.ort}<br><a class="link" href="${BETRIEB.route}" rel="noopener">Route planen</a></p>
      <h3>Gut, wenn Sie das zur Hand haben</h3>
      <ul class="zurhand"><li>Fahrzeugschein</li><li>Daten des Unfallgegners</li><li>Schadennummer, falls vorhanden</li><li>Ihre Fotos vom Unfallort</li></ul>
      <p>Fehlt etwas, ist das kein Grund zu warten.</p>
    </div>
    <form class="st-form formular" action="${s.u("kontakt.php")}" method="post" novalidate>
      <div class="formular__reihe">
        <label>Name<input name="name" autocomplete="name" required></label>
        <label>Telefon<input name="telefon" type="tel" autocomplete="tel" inputmode="tel"></label>
      </div>
      <div class="formular__reihe">
        <label>E-Mail<input name="email" type="email" autocomplete="email"></label>
        <label>Fahrzeug <small>(optional)</small><input name="fahrzeug" placeholder="z. B. VW Golf, 2019"></label>
      </div>
      <label>Worum geht es?<select name="betreff">${BETREFF.map((b) => `<option>${b}</option>`).join("")}</select></label>
      <label>Ihre Nachricht<textarea name="nachricht" rows="5" required placeholder="Was ist passiert? Wo steht das Fahrzeug?"></textarea></label>
      <label class="st-form__check"><input type="checkbox" name="datenschutz" required><span>Ich bin einverstanden, dass meine Angaben zur Bearbeitung der Anfrage verarbeitet werden (<a href="${s.u("datenschutz/")}">Datenschutz</a>).</span></label>
      <p class="honig" aria-hidden="true"><label>Webseite<input name="webseite" tabindex="-1" autocomplete="off"></label></p>
      <input type="hidden" name="ts" value="0">
      <p class="formular__hinweis">Bitte Telefon oder E-Mail angeben, damit ich Sie erreiche.</p>
      ${knopf({ text: "Anfrage senden" })}
      <p class="st-form__status" role="status" hidden></p>
    </form>
  </div>
</section>`;

/* ---------- Schluss: Schaden wegwischen. Stellen = Lage im Bild in %, Beträge wie im Hero (auto.js) ---------- */
const wischen = (s) => `<section class="wisch" aria-labelledby="wisch-titel">
  <div class="wisch__text rahmen"><h2 id="wisch-titel">Damit Ihr Auto wieder so dasteht wie vorher.</h2><p class="wisch__summe"><span>Schadenhöhe</span><strong>28.990 €</strong><small>Beispiel, KI-Bild</small></p></div>
  <div class="wisch__buehne">
    ${s.bild("kaputt", { alt: "Schwarzer BMW X5 mit Unfallschäden an Front und Türen. Beispiel, KI-Bild", handy: "kaputt-handy" })}
    <div class="wisch__heil">${s.bild("heil", { alt: "Derselbe BMW X5 ohne Schaden", handy: "heil-handy" })}</div>
    <div class="wisch__griff" aria-hidden="true"><i><svg viewBox="0 0 24 24"><path d="M9 6 3.5 12 9 18M15 6l5.5 6L15 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></i><span>Ziehen</span></div>
    <input class="wisch__regler" type="range" min="0" max="100" value="0" aria-label="Schaden wegwischen">
  </div>
</section>`;

export const startseite = (s) => ({
  titel: "Kfz-Gutachter Heppenheim – Ingenieurbüro Kaltbrunn",
  beschreibung: "Kfz-Gutachter und Kfz-Sachverständiger in Heppenheim: Unfallgutachten, Wertgutachten, Gegengutachten. Nach unverschuldetem Unfall zahlt der Gegner.",
  skripte: ["auto.js", "achse.js", "tiefe.js", "runde.js", "hero.js"],
  inhalt: [HERO, arten(s), kosten(s), ablauf(s), faelle(s), person(s), gebiet(), fragen(), kontakt(s), wischen(s)].join("\n\n"),
});
