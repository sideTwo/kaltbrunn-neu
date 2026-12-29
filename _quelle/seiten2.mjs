// Unterseiten der Fassung 2. Jede Seite beantwortet EINE Suche: h1 = was gesucht wird, der erste Satz ist die Antwort,
// danach Tabelle, Einzelheiten, Quellen. Jede Aussage und jeder Link steht je Seite nur einmal. Lässt sich nur ein Wort tauschen und die Seite liest sich gleich, darf es sie nicht geben.
import { pruefstreifen } from "./pruefstreifen.mjs";
import { BETRIEB, STAND, STIMMEN, ANLAGEN, URTEILE, anlage, knopf, esc, WHATSAPP } from "./daten.mjs";

const TEL = BETRIEB.telefon.replace(" ", "&nbsp;");
const wa = (text) => `${BETRIEB.whatsapp}?text=${encodeURIComponent(text)}`;
const kennung = (t) => t.replace(/&shy;/g, "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------- Quellen: Aktenzeichen → Eintrag ---------- */
const WEITERE_QUELLEN = [
  { name: "BGH, 12. März 2024, VI ZR 280/22", was: "Gutachterkosten: Eine überhöhte Rechnung geht nicht zulasten des Geschädigten, solange er das nicht erkennen konnte.", url: "https://rewis.io/urteile/urteil/equ-12-03-2024-vi-zr-28022/" },
  { name: "BGH, 23. November 2004, VI ZR 357/03", was: "Wertminderung: keine Festlegung auf eine Grenze bei Alter oder Kilometern.", url: "https://lexetius.com/2004,3020" },
  { name: "BGH, 16. Juli 2024, VI ZR 205/23", was: "Wertminderung: wird vom Nettoverkaufspreis aus geschätzt.", url: "https://www.anwaltonline.com/verkehrsrecht/urteile/36918/merkantiler-minderwert-und-der-umsatzsteueranteil" },
  { name: "BGH, 13. November 2007, VI ZR 89/07", was: "130-Prozent-Regel: Das Auto muss in der Regel sechs Monate weiter genutzt werden.", url: "https://dejure.org/2007,647" },
  { name: "BGH, 27. September 2016, VI ZR 673/15", was: "Restwert: Der Verkauf zum Wert aus dem eigenen Gutachten ist erlaubt, wenn er für den regionalen Markt ermittelt wurde.", url: "https://dejure.org/2016,42676" },
  { name: "BGH, 6. Dezember 2018, VII ZR 285/17", was: "Rein gewerblich genutzte Fahrzeuge: keine pauschale Entschädigung für den Nutzungsausfall.", url: "https://www.otto-schmidt.de/news/wirtschaftsrecht/nutzungsausfallentschadigung-bei-dem-vorubergehenden-entzug-der-gebrauchsmoglichkeit-eines-ausschliesslich-gewerblich-genutzten-fahrzeugs-2019-01-11.html" },
  { name: "BGH, 23. Mai 2006, VI ZR 192/05", was: "Abrechnung ohne Reparatur: Reparaturkosten bis zum Wiederbeschaffungswert, wenn das Auto mindestens sechs Monate weiter genutzt wird.", url: "https://lexetius.com/2006,1079" },
  { name: "BGH, 2. Juni 2015, VI ZR 387/14", was: "130-Prozent-Regel: Reparaturkosten und Wertminderung zählen zusammen. Repariert werden muss fachgerecht und im Umfang des Gutachtens.", url: "https://lexetius.com/2015,2312" },
  { name: "BGH, 24. März 2026, VI ZR 405/24", was: "Stundensätze: Der Satz der Markenwerkstatt entfällt nicht allein, weil später in einer freien Werkstatt repariert wurde.", url: "https://www.bundesgerichtshof.de/SharedDocs/Entscheidungen/DE/Zivilsenate/VI_ZS/2024/VI_ZR_405-24.pdf?__blob=publicationFile&v=1" },
  { name: "Musterbedingungen der Autoversicherer (AKB)", was: "Kasko: Obergrenzen, Selbstbeteiligung, Gutachterkosten und Wertminderung (A.2.5). Es gilt Ihr eigener Vertrag.", url: "https://www.gdv.de/gdv/service/musterbedingungen" },
  { name: "§ 34 StVO", was: "Pflichten nach einem Unfall.", url: "https://www.gesetze-im-internet.de/stvo_2013/__34.html" },
  { name: "§§ 195, 199 BGB", was: "Verjährung: in der Regel drei Jahre ab dem Ende des Jahres.", url: "https://www.gesetze-im-internet.de/bgb/__195.html" },
];
const quelle = (az) => { const q = [...URTEILE, ...WEITERE_QUELLEN].find((x) => x.name.includes(az)); if (!q) throw new Error("Quelle fehlt: " + az); return q; };
// Aktenzeichen im Satz verlinken; dann entfällt die Quellenliste am Ende (quellenImText)
const urteil = (z) => `<a class="link" href="${quelle(z).url}" rel="noopener">${z}</a>`;
const HINWEIS = `<p class="stoff__klein">Stand ${STAND.text}. Allgemeine Hinweise, keine Rechtsberatung.</p>`;

/* ---------- Bausteine ---------- */
// Aktenzeichen nicht mitten durchbrechen
const az = (x) => x.replace(/(VII?) ZR (\d+\/\d+)/g, "$1&nbsp;ZR&nbsp;$2");
const tafel = (kopf, zeilen, titel) => az(`<table class="tafel tafel--${kopf.length}"><caption class="nur-leser">${titel}</caption><thead><tr>${kopf.map((k) => `<th scope="col">${k}</th>`).join("")}</tr></thead><tbody>${zeilen.map((z) => `<tr>${z.map((x, i) => (i ? `<td data-l="${esc(kopf[i])}">${x}</td>` : `<th scope="row">${x}</th>`)).join("")}</tr>`).join("")}</tbody></table>`);
const liste = (punkte) => `<ul class="punkte">${punkte.map((p) => `<li>${p}</li>`).join("")}</ul>`;
const schritte = (punkte) => `<ol class="schritte">${punkte.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join("")}</ol>`;
// Bildtext nur, wo das Bild sonst nicht zu verstehen ist oder gekennzeichnet werden muss (Symbolfoto)
const foto = (s, name, marke = "", alt = "") => { const a = alt ? null : anlage(name); return `<figure class="skopf__bild">${s.bild(name, { alt: alt || `${a.wagen}, ${a.titel}, Aufnahme aus einem Gutachten`, sizes: "(max-width: 1100px) 100vw, 46vw" }).replace('loading="lazy"', 'fetchpriority="high"')}${marke ? `<figcaption class="bildmarke">${marke}</figcaption>` : ""}</figure>`; };

// Ziele der Fußzeile, der dritte Eintrag beschreibt die Leistung im JSON-LD
export const VERZEICHNIS = {
  gutachten: [
    ["unfallgutachten/", "Unfallgutachten", "Was drinsteht, wer es zahlt und welche Schäden man von außen übersieht."],
    ["gegengutachten/", "Gegengutachten", "Wenn die Versicherung kürzt oder ein Gutachten nicht stimmt."],
    ["wertgutachten/", "Wertgutachten", "Was Ihr Auto wert ist, für Kauf, Verkauf oder Versicherung."],
    ["karosserievermessung/", "Karosserievermessung", "Ob die Karosserie verzogen ist und ob die Maße auf einen Vorschaden hinweisen."],
    ["elektroauto-hybrid/", "Elektroauto und Hybrid", "Unfallschaden an Fahrzeugen mit Hochvolttechnik."],
    ["nutzfahrzeuge-fuhrpark/", "Nutzfahrzeuge und Fuhrpark", "Lkw, Transporter, Bus und Anhänger."],
    ["wohnmobil-wohnwagen/", "Wohnmobil und Wohnwagen", "Schaden, Dichtigkeit und Wert."],
  ],
  wissen: [
    ["kosten/", "Kosten und wer zahlt"],
    ["nach-dem-unfall/", "Nach dem Unfall"],
    ["versteckte-schaeden/", "Versteckte Schäden"],
    ["wertminderung/", "Wertminderung"],
    ["totalschaden/", "Totalschaden"],
    ["fragen/", "Fragen und Antworten"],
  ],
  buero: [
    ["faelle/", "Aufnahmen aus meinen Gutachten"],
  ],
};

// o.kopf: eigener Anfang statt Titel mit Foto (trägt dann selbst die h1)
// o: pfad, titel, beschreibung, h1, lead, wa (Text der WhatsApp-Nachricht), knopf, bild, teile [[h2, html]], breit, quellen [Aktenzeichen], dazu [Pfade], quellenImText, schluss, art
const seite = (o) => [o.pfad, (s) => {
  const teile = o.teile(s), q = (o.quellen || []).map(quelle);
  const bereich = (h2, html, id = kennung(h2)) => `<section id="${id}" aria-labelledby="t-${id}"><h2 id="t-${id}">${h2}</h2><div>${html}</div></section>`;
  const mitte = teile.map((t) => (typeof t === "string" ? `</div>\n${t}\n<div class="rahmen stoff">` : bereich(...t))).join("\n");
  return {
    ohneFilm: true, pfad: o.pfad, titel: o.titel, beschreibung: o.beschreibung, name: o.name || o.h1, h1: o.h1, wa: wa(o.wa), art: o.art || "Ratgeber", leistung: o.leistung, zitate: q, text: o.lead || o.beschreibung,
    inhalt: `${o.kopf ? o.kopf(s) : `<div class="skopf${o.bild ? "" : " skopf--ohne"}">
  <div class="skopf__text">
    <h1>${o.h1}</h1>
    <p class="lead">${o.lead}</p>
    <div class="skopf__knoepfe">${knopf({ href: wa(o.wa), ico: WHATSAPP, text: o.knopf || "Per WhatsApp anfragen" })}</div>
  </div>
  ${o.bild ? o.bild(s) : ""}
</div>`}
<div class="rahmen stoff">
${mitte}
${q.length && !o.quellenImText ? bereich("Urteile und Quellen", `<details class="auf"><summary><h3>${q.length > 1 ? `Alle ${q.length}` : "Urteil"} ansehen</h3></summary><ul class="quellen">${q.map((x) => `<li><a href="${x.url}" rel="noopener">${x.name}</a><p>${x.was}</p></li>`).join("")}</ul></details>${HINWEIS}`, "quellen") : ""}
</div>
<section class="melden melden--knapp" id="kontakt" aria-labelledby="melden-titel"><div class="rahmen melden__raster"><h2 id="melden-titel">${o.schluss}</h2><div class="melden__ruf"><a class="melden__tel" href="${BETRIEB.telefonLink}">${TEL}</a><p>${BETRIEB.zeitenLang}. Die Erstanfrage ist kostenlos.</p></div><div class="melden__wo"><address>${BETRIEB.name}<br>${BETRIEB.strasse}<br>${BETRIEB.plz} ${BETRIEB.ort}</address><p><a class="link" href="${wa(o.wa)}">WhatsApp schreiben</a><a class="link" href="mailto:${BETRIEB.mail}">${BETRIEB.mail}</a></p></div></div></section>`.replace(/<div class="rahmen stoff">\s*<\/div>/g, ""),
  };
}];

/* =========================== Gutachten =========================== */
const unfallgutachten = seite({
  pfad: "unfallgutachten/", name: "Unfallgutachten", leistung: "Unfallgutachten",
  titel: "Unfallgutachten Heppenheim: Ablauf, Inhalt, wer zahlt",
  beschreibung: "Unfallgutachten vom Ingenieur in Heppenheim. War der andere schuld, wählen Sie den Gutachter selbst und seine Versicherung zahlt. Inhalt, Ablauf, Fristen.",
  h1: "Unfallgutachten in Heppenheim",
  lead: "Ich halte den Schaden vollständig und neutral fest, damit Sie bekommen, was Ihnen zusteht. War der Unfall unverschuldet, zahlt das Gutachten in aller Regel die gegnerische Versicherung, für Sie bleibt es kostenlos.",
  wa: "Guten Tag, ich hatte einen Unfall und brauche ein Gutachten. Wann können Sie es sich ansehen?", knopf: "Gutachten anfragen",
  bild: (s) => foto(s, "toyota-corolla-heck-links"),
  teile: (s) => [
    ["Wann brauche ich ein Unfallgutachten?", `<p>Wenn ein anderer den Schaden verursacht hat und er über einer Bagatelle liegt. Die Gerichte ziehen diese Grenze meist zwischen 750 und 1.000 Euro. Darunter reicht oft ein <a class="link" href="${s.basis}kosten/">Kostenvoranschlag</a> der Werkstatt.</p><p>Schicken Sie mir Fotos, dann sage ich Ihnen, ob sich ein Gutachten lohnt.</p>`],
    ["Was steht im Unfallgutachten?", tafel(["Position", "Was sie für Sie bedeutet"], [
      ["Reparaturkosten", "Ersatzteile, Arbeitszeit und Lackierung, einzeln kalkuliert."],
      ["Wertminderung", `Was Ihr Auto trotz Reparatur weniger wert ist. <a class="link" href="${s.basis}wertminderung/">Wer sie bekommt</a>`],
      ["Wiederbeschaffungswert", "Was ein gleichwertiges Auto beim Händler kostet."],
      ["Restwert", `Was Ihr beschädigtes Auto noch wert ist. Beide Werte entscheiden beim <a class="link" href="${s.basis}totalschaden/">Totalschaden</a>.`],
      ["Reparaturdauer", "Danach richten sich Mietwagen oder Nutzungsausfall."],
      ["Fotos mit Maßstab", "Im Streitfall belegen sie den Schaden."],
    ], "Inhalt eines Unfallgutachtens")],
    ["Welche Schäden übersieht man von außen?", `<p>Vor allem die hinter Stoßfänger, Rad und Tür. Der Stoßfänger ist aus Kunststoff und federt oft zurück, der Träger dahinter bleibt verformt. <a class="link" href="${s.basis}versteckte-schaeden/">Versteckte Schäden, Stelle für Stelle</a></p>`],
    ["Warum nicht der Gutachter der Versicherung?", `<p>Die Versicherung des Unfallgegners bietet oft an, jemanden zu schicken. Dieser Gutachter arbeitet in ihrem Auftrag, und sie muss am Ende zahlen. Bei einem unverschuldeten Unfall haben Sie das Recht, Ihren Gutachter selbst zu wählen.</p><p>Ein Unfall bringt ohnehin schon genug Ärger mit sich. Umso wichtiger ist ein Partner, dem Sie vertrauen können. Ich arbeite vollkommen weisungsfrei und unabhängig von Versicherungsgesellschaften.</p>`],
    ["Wie lange habe ich Zeit?", `<p>Am besten lassen Sie das Gutachten machen, bevor etwas repariert oder zerlegt wird. Danach lässt sich der Schaden oft nicht mehr belegen. Ihr Anspruch auf Schadenersatz verjährt in der Regel nach drei Jahren, gerechnet ab dem Ende des Jahres, in dem der Unfall war.</p><p>Was gleich nach dem Unfall zu tun ist, steht in <a class="link" href="${s.basis}nach-dem-unfall/">zehn Schritten</a>.</p>`],
    ["Muss ich reparieren lassen?", `<p>Nein. Sie können den Schaden nach Gutachten abrechnen und sich die Reparaturkosten auszahlen lassen. Die Mehrwertsteuer gibt es nur, wenn sie wirklich anfällt (§ 249 BGB).</p><p>Liegen die Reparaturkosten über dem Wiederbeschaffungswert abzüglich Restwert, gilt eine Bedingung: Sie müssen das Auto in der Regel mindestens sechs Monate weiter nutzen. Liegen sie sogar über dem Wiederbeschaffungswert, ist es ein Totalschaden.</p><p>Hat die Versicherung gekürzt, lesen Sie <a class="link" href="${s.basis}gegengutachten/">Was tun bei einer Kürzung</a>.</p>`],
  ],
  quellen: ["§ 249 BGB", "VI ZR 365/03", "VI ZR 192/05", "§§ 195"], schluss: "Unfall gehabt? Rufen Sie an.",
});

const gegengutachten = seite({
  pfad: "gegengutachten/", name: "Gegengutachten", leistung: "Gutachtenprüfung und Gegengutachten",
  titel: "Versicherung kürzt das Gutachten? Prüfung in Heppenheim",
  beschreibung: "Die Versicherung hat Ihr Kfz-Gutachten gekürzt? Ich prüfe den Prüfbericht Punkt für Punkt, als Stellungnahme oder Gegengutachten. Mit BGH-Urteilen je Posten.",
  h1: "Versicherung kürzt das Gutachten: Was tun?",
  lead: "Versicherungen versuchen oft, den Schaden herunterzurechnen. Liegt ein Bericht oder ein Gutachten vor, das Ihnen nicht schlüssig erscheint, prüfe ich es und halte dagegen, wo es nötig ist: als Stellungnahme oder als eigenes Gegengutachten.",
  wa: "Guten Tag, die Versicherung hat mein Gutachten gekürzt. Können Sie den Prüfbericht ansehen?", knopf: "Prüfbericht schicken",
  bild: (s) => foto(s, "toyota-corolla-stossfaenger"),
  teile: (s) => [
    ["Was wird oft gestrichen?", tafel(["Gestrichen", "Wann es meist trotzdem ersetzt wird", "Urteil"], [
      ["Stundensatz der Marken&shy;werkstatt", "Wenn Ihr Auto höchstens drei Jahre alt ist. Bei älteren, wenn Sie es immer in der Markenwerkstatt warten und reparieren ließen.", `BGH ${urteil("VI ZR 53/09")}, ${urteil("VI ZR 182/16")}`],
      ["Aufschlag auf Ersatzteile", "Wenn Werkstätten in der Region ihn üblicherweise berechnen.", `BGH ${urteil("VI ZR 65/18")}`],
      ["Transport zum Lackierer", "Wenn die Werkstatt nicht selbst lackiert und Betriebe in der Region die Fahrt berechnen.", "Entscheiden die Gerichte im Einzelfall"],
      ["Angrenzende Teile mitlackieren", "Wenn der Farbton sonst sichtbar abweicht. Das muss technisch begründet sein.", `BGH ${urteil("VI ZR 396/18")}`],
      ["Rechnung des Gutachters", "Auch wenn sie höher ist als erforderlich, solange das für Sie nicht erkennbar war. Die Versicherung kann verlangen, dass Sie ihr mögliche Ansprüche gegen den Gutachter abtreten.", `BGH ${urteil("VI ZR 280/22")}`],
      [`<a class="link" href="${s.basis}wertminderung/">Wertminderung</a>`, "Wenn sie im Gutachten nachvollziehbar hergeleitet ist. Eine feste Grenze bei Alter oder Kilometern gibt es nicht.", `BGH ${urteil("VI ZR 357/03")}`],
    ], "Häufige Kürzungen und die Rechtsprechung dazu") + az(`<p>Seit März 2026 ist auch geklärt: Rechnen Sie nach Gutachten ab und lassen danach günstiger in einer freien Werkstatt reparieren, entfällt der Stundensatz der Markenwerkstatt nicht allein deshalb (BGH ${urteil("VI ZR 405/24")}).</p>${HINWEIS}`)],
    ["Wann lohnt sich eine Prüfung?", liste([
      "Die Versicherung zahlt weniger, als im Gutachten steht, und schickt einen Prüfbericht.",
      "Die Wertminderung fehlt oder ist auffällig niedrig.",
      `Es soll ein <a class="link" href="${s.basis}totalschaden/">Totalschaden</a> sein, und Sie zweifeln an Wiederbeschaffungswert oder Restwert.`,
      "Die Gegenseite hat ein eigenes Gutachten vorgelegt, das nicht zum Schaden passt.",
    ])],
    ["So gehe ich vor", schritte([
      ["Unterlagen ansehen", "Gutachten, Prüfbericht, Fotos und die Rechnung der Werkstatt. Fotos vom Handy genügen für den Anfang."],
      ["Fahrzeug ansehen", "Wenn es noch nicht repariert ist. Sonst arbeite ich mit den vorhandenen Aufnahmen."],
      ["Jeden Posten begründen", "Technisch und nachvollziehbar, auch wenn die Versicherung an einer Stelle recht hat."],
      ["Schriftlich festhalten", "Für Sie, Ihren Anwalt oder das Gericht."],
    ])],
    ["Was kostet die Prüfung?", `<p>Den Preis nenne ich Ihnen vorher. Nach einem unverschuldeten Unfall können die Kosten zum Schaden gehören. Ob das in Ihrem Fall so ist, klärt Ihr Anwalt. Dessen Kosten gehören dann in der Regel ebenfalls zum Schaden.</p>`],
    ["Warum ich?", `<p>Als Prozessauditor prüfe ich Punkt für Punkt gegen eine feste Vorgabe. Genauso lese ich den Prüfbericht einer Versicherung. Und aus der Werkstatt weiß ich, welche Arbeitsschritte eine Reparatur wirklich braucht. <a class="link" href="${s.basis}ueber-mich/">Mein Werdegang</a></p>`],
  ],
  quellen: ["VI ZR 53/09", "VI ZR 182/16", "VI ZR 405/24", "VI ZR 65/18", "VI ZR 396/18", "VI ZR 280/22", "VI ZR 357/03"], quellenImText: true, schluss: "Fragen zur Kürzung? Rufen Sie an.",
});

const wertgutachten = seite({
  pfad: "wertgutachten/", name: "Wertgutachten", leistung: "Wertgutachten für Kraftfahrzeuge",
  titel: "Wertgutachten fürs Auto in Heppenheim: Wert belegen",
  beschreibung: "Was ist Ihr Auto wert? Wertgutachten vom Ingenieur in Heppenheim für Kauf, Verkauf oder Versicherung. Was geprüft wird, wie lange es gilt, wer zahlt.",
  h1: "Wertgutachten für Ihr Auto",
  lead: "Für Kauf, Verkauf oder Versicherung: ein belastbarer Wert, den Sie einem Käufer, einem Verkäufer oder Ihrer Versicherung vorlegen können.",
  wa: "Guten Tag, ich brauche ein Wertgutachten. Es geht um dieses Fahrzeug (Marke, Modell, Baujahr, Kilometer): ", knopf: "Wertgutachten anfragen",
  bild: (s) => foto(s, "audi-a5-front-massstab"),
  teile: (s) => [
    ["Wofür brauche ich ein Wertgutachten?", tafel(["Anlass", "Was es Ihnen bringt"], [
      ["Verkauf", "Sie können Ihren Preis gegenüber dem Käufer belegen."],
      ["Kauf", "Sie wissen vor der Unterschrift, ob der Preis passt und ob es Hinweise auf Vorschäden gibt."],
      ["Versicherung", "Der Wert ist belegt, bevor etwas passiert. Wichtig bei Umbauten, seltenen und sehr gepflegten Autos."],
      ["Erbe, Trennung, Firma", "Alle Beteiligten rechnen mit demselben, unabhängig ermittelten Wert."],
    ], "Anlässe für ein Wertgutachten")],
    ["Was sehe ich mir an?", liste([
      "<strong>Karosserie und Lack:</strong> Dellen, Nachlackierungen und ungleiche Spaltmaße. Sie können auf frühere Reparaturen hinweisen.",
      "<strong>Technik und Verschleiß:</strong> Reifen, Bremsen, sichtbare Undichtigkeiten.",
      "<strong>Ausstattung:</strong> Serie, Extras und Umbauten.",
      "<strong>Unterlagen:</strong> Fahrzeugschein, Serviceheft und Rechnungen früherer Reparaturen.",
    ]) + `<p>Gibt es Hinweise auf einen schweren Vorschaden, hilft eine <a class="link" href="${s.basis}karosserievermessung/">Karosserievermessung</a>. Beim <a class="link" href="${s.basis}wohnmobil-wohnwagen/">Wohnmobil</a> kommt der Aufbau dazu.</p>`],
    ["Reicht nicht eine Online-Bewertung?", `<p>Für einen ersten Eindruck schon. Online-Rechner kennen Modell, Baujahr, Kilometer und Ausstattung. Sie sehen aber nicht, ob das Auto nachlackiert ist, wie es gepflegt wurde und was demnächst fällig wird.</p>`],
    ["Was kostet ein Wertgutachten?", `<p>Das hängt vom Fahrzeug, vom Zweck und vom Umfang ab. Schreiben Sie mir Marke, Modell, Baujahr und Kilometerstand. Den Preis nenne ich Ihnen vorher. Ein Wertgutachten zahlen Sie selbst, weil es keinen Unfallgegner gibt.</p>`],
    ["Wie lange gilt es?", `<p>Es gilt für den Tag der Besichtigung. Preise ändern sich, und jeder Kilometer zählt mit. Liegt das Gutachten länger zurück, lohnt sich vor einem Verkauf eine neue Bewertung.</p>`],
  ],
  schluss: "Wert belegen lassen? Rufen Sie an.",
});

const vermessung = seite({
  pfad: "karosserievermessung/", name: "Karosserievermessung", leistung: "Karosserievermessung und technische Analyse",
  titel: "Karosserievermessung Heppenheim: Vorschäden erkennen",
  beschreibung: "Ist die Karosserie verzogen, gab es einen Vorschaden, stimmt die Reparatur? Karosserievermessung und technische Analyse vom Ingenieur in Heppenheim.",
  h1: "Karosserie&shy;vermessung und technische Analyse",
  lead: "Millimetergenaue Vermessung der Karosserie: Unfallschäden nachweisen, verdeckte Vorschäden finden, Reparaturen kontrollieren.",
  wa: "Guten Tag, ich möchte ein Auto vermessen lassen. Es geht um: ", knopf: "Vermessung anfragen",
  bild: (s) => foto(s, "bmw-dellensegel-lack", "Flache Delle, sichtbar im Streifenmuster"),
  teile: (s) => [
    ["Wann ist eine Vermessung sinnvoll?", tafel(["Situation", "Was die Vermessung zeigt"], [
      ["Nach einem Unfall", "Ob sich etwas verzogen hat, auch wenn außen nur Blech eingedrückt ist."],
      ["Vor dem Kauf", `Ob es Hinweise auf einen früheren Unfall gibt. Was das Auto wert ist, klärt ein <a class="link" href="${s.basis}wertgutachten/">Wertgutachten</a>.`],
      ["Nach der Reparatur", "Ob richtig gerichtet wurde."],
      ["Auto zieht zur Seite", "Ob die Karosserie die Ursache sein kann oder ob man woanders suchen muss."],
    ], "Anlässe für eine Karosserievermessung")],
    ["Woran erkennt man einen Vorschaden?", liste([
      "Spaltmaße sind links und rechts verschieden breit.",
      "Farbton oder Oberfläche weichen an einem Teil leicht ab.",
      "Schrauben an Haube, Kotflügeln oder Türen haben Werkzeugspuren.",
      "Reifen sind einseitig abgefahren.",
    ]) + `<p>Ein Hinweis allein ist noch kein Beweis. Die Messung hilft zu klären, ob mehr dahintersteckt als eine nachlackierte Tür.</p>`],
    ["Technische Analyse: Passt der Schaden zum Unfall?", `<p>Wenn nicht klar ist, was die Ursache war, gehe ich der Sache technisch auf den Grund und leite die Bewertung nachvollziehbar her, so dass auch ein Gericht ihr folgen kann.</p><p>Bei einem <a class="link" href="${s.basis}faelle/#bmw-x1-streifschaden">BMW X1</a> hat der Maßstab im Foto die Höhe des Streifschadens über der Fahrbahn festgehalten. Daran lässt sich prüfen, welche Fahrzeughöhe zum Schadenbild passt und welche nicht.</p>`],
    ["Wer zahlt die Vermessung?", `<p>Ist sie nach einem unverschuldeten Unfall nötig, um den Schaden festzustellen, gehört sie zum <a class="link" href="${s.basis}unfallgutachten/">Unfallgutachten</a>. Vor einem Kauf oder zur Kontrolle einer Reparatur zahlen Sie in der Regel selbst. Den Preis nenne ich Ihnen vorher.</p>`],
  ],
  schluss: "Zweifel an einem Auto? Rufen Sie an.",
});

const elektro = seite({
  pfad: "elektroauto-hybrid/", name: "Elektroauto und Hybrid", leistung: "Gutachten für Elektro- und Hybridfahrzeuge",
  titel: "Elektroauto nach dem Unfall: Gutachten in Heppenheim",
  beschreibung: "Unfall mit Elektroauto oder Hybrid? Gutachten von einer Elektrofachkraft für Hochvolt-Komponenten in Heppenheim. Was bei Batterie und Leitungen wichtig ist.",
  h1: "Gutachten für Elektroauto und Hybrid",
  lead: "Nach einem Unfall mit einem Elektroauto oder Hybrid muss geklärt sein, ob Batterie oder Hochvoltleitungen betroffen sind. Ich bin Kfz-Gutachter und Elektrofachkraft für Hochvolt-Komponenten.",
  wa: "Guten Tag, ich hatte einen Unfall mit einem Elektro- oder Hybridauto und brauche ein Gutachten.", knopf: "Gutachten anfragen",
  bild: (s) => foto(s, "toyota-corolla-stossfaenger"),
  teile: (s) => [
    ["Was ist anders als beim Verbrenner?", tafel(["Bauteil", "Warum es wichtig ist"], [
      ["Batterie", "Sie sitzt bei vielen Elektroautos im Unterboden. Ein Schaden am Gehäuse ist von oben nicht zu sehen."],
      ["Hochvoltleitungen", "Sie sind orange. Daran darf nur arbeiten, wer für Hochvolttechnik qualifiziert ist."],
      ["Reparaturweg", "Die Hersteller legen fest, wann eine Batterie nach einem Unfall geprüft oder getauscht werden muss. Das kann die Reparaturkosten stark verändern."],
      ["Reparaturdauer", "Nicht jede Werkstatt darf an Hochvolttechnik arbeiten. Das kann länger dauern und zählt für Mietwagen oder Nutzungsausfall mit."],
    ], "Besonderheiten beim Unfall mit Elektroauto oder Hybrid")],
    ["Direkt nach dem Unfall", liste([
      "Sagen Sie bei der 112 und beim Abschleppdienst, dass es ein Elektro- oder Hybridauto ist.",
      "Fassen Sie beschädigte orange Leitungen nicht an.",
      "Riecht, raucht oder zischt es, halten Sie Abstand und rufen Sie die Feuerwehr. Eine beschädigte Batterie kann sich auch Stunden später noch entzünden.",
      "Fahren Sie nicht weiter, wenn eine Warnung im Display steht oder das Auto unten aufgesetzt hat.",
    ]) + `<p>Wie es danach weitergeht, steht unter <a class="link" href="${s.basis}nach-dem-unfall/">Nach dem Unfall</a>.</p>`],
    ["Ist ein Schaden an der Batterie gleich ein Totalschaden?", `<p>Nicht unbedingt. Manche Batterien lassen sich prüfen und in Teilen reparieren, andere müssen getauscht werden. Das kommt auf den Hersteller und den Schaden an. Eine neue Batterie ist teuer, deshalb rückt der <a class="link" href="${s.basis}totalschaden/">Totalschaden</a> schneller näher als beim Verbrenner. Umso wichtiger ist, dass im Gutachten steht, was wirklich beschädigt ist.</p>`],
  ],
  schluss: "Unfall mit Elektroauto oder Hybrid?",
});

const nutzfahrzeuge = seite({
  pfad: "nutzfahrzeuge-fuhrpark/", name: "Nutzfahrzeuge und Fuhrpark", leistung: "Gutachten für Nutzfahrzeuge und Fuhrparks",
  titel: "Lkw-Gutachter Bergstraße: Transporter, Bus, Fuhrpark",
  beschreibung: "Gutachter für Lkw, Transporter, Bus und Anhänger in Heppenheim. Gelernter Nutzfahrzeug-Mechatroniker und Ingenieur. Unfallschaden, Wert, Fuhrpark.",
  h1: "Gutachter für Lkw, Transporter und Fuhrpark",
  lead: "Ich begutachte Lkw, Transporter, Busse und Anhänger, nach einem Schaden und wenn es um den Wert geht. Angefangen habe ich als Nutzfahrzeug-Mechatroniker, hier bin ich zu Hause.",
  wa: "Guten Tag, wir haben einen Schaden an einem Nutzfahrzeug. Es geht um (Fahrzeug, Aufbau, Schaden): ", knopf: "Schaden melden",
  bild: (s) => foto(s, "lkw", "Symbolfoto", "Transporter mit Kofferaufbau und Lkw auf einem Parkplatz bei Sonnenaufgang"),
  teile: (s) => [
    ["Was ist bei Nutzfahrzeugen anders?", `<p>Viele bestehen aus zwei Teilen: dem Fahrgestell und dem Aufbau, also Koffer, Plane, Ladebordwand oder Kühlung. Ein Kühlaufbau kann mehr wert sein als ein älteres Fahrgestell darunter. Deshalb betrachte ich beides getrennt, beim Schaden wie beim <a class="link" href="${s.basis}wertgutachten/">Wertgutachten</a>.</p>`],
    ["Wer ersetzt den Ausfall?", `<p>Bei rein gewerblich genutzten Fahrzeugen gibt es in der Regel keine pauschale Entschädigung für den Nutzungsausfall (BGH ${az(urteil("VII ZR 285/17"))}). Ersetzt werden stattdessen die Kosten für ein Mietfahrzeug, die Vorhaltekosten für ein eigenes Reservefahrzeug oder der entgangene Gewinn. Dafür brauchen Sie die Reparaturdauer aus dem <a class="link" href="${s.basis}unfallgutachten/">Unfallgutachten</a> und eigene Belege.</p>${HINWEIS}`],
    ["Fuhrpark betreuen lassen", `<p>Dazu übernehme ich die technische Betreuung ganzer Flotten, planbar und mit einem Auge auf die Kosten. Wie das bei Ihnen aussehen kann, besprechen wir am besten persönlich.</p>`],
  ],
  quellen: ["VII ZR 285/17"], quellenImText: true, schluss: "Schaden am Nutzfahrzeug? Rufen Sie an.",
});

const wohnmobil = seite({
  pfad: "wohnmobil-wohnwagen/", name: "Wohnmobil und Wohnwagen", leistung: "Gutachten für Wohnmobile und Wohnwagen",
  titel: "Wohnmobil-Gutachter Bergstraße: Schaden und Wert",
  beschreibung: "Gutachten für Wohnmobil und Wohnwagen vom Ingenieur in Heppenheim: nach Unfall, Hagel oder Sturm und beim Kauf oder Verkauf. Fahrgestell und Aufbau.",
  h1: "Gutachter für Wohnmobil und Wohnwagen",
  lead: "Wohnmobile und Wohnwagen sind ein eigenes Kapitel. Ich bewerte den Schaden, ermittle den Wert und beurteile die Technik, beim Fahrgestell genauso wie beim Aufbau.",
  wa: "Guten Tag, ich brauche ein Gutachten für ein Wohnmobil oder einen Wohnwagen. Es geht um: ", knopf: "Gutachten anfragen",
  bild: (s) => foto(s, "wohnmobil", "Symbolfoto", "Älteres Wohnmobil vor Bergen"),
  teile: (s) => [
    ["Warum ist ein kleiner Riss am Aufbau ernst?", `<p>Die Wände vieler Wohnmobile und Wohnwagen bestehen aus Schichten: außen Blech oder Kunststoff, innen Dämmung und oft Holz. Dringt durch einen Riss oder eine verzogene Kante Wasser ein, kann das Holz weich werden, lange bevor man es innen sieht. Die Folgen können teurer werden als die Delle selbst.</p><p>Deshalb sehe ich mir nach einem Anstoß auch Kanten, Fenster, Dachluken und Leisten an, nicht nur die Stelle, an der es gekracht hat.</p>`],
    ["Wer zahlt welchen Schaden?", tafel(["Schaden", "Wer zahlt meist"], [
      ["Unfall, der andere war schuld", `Die Haftpflichtversicherung des Unfallgegners, auch das <a class="link" href="${s.basis}kosten/">Gutachten</a>`],
      ["Hagel, Sturm, Diebstahl", "Ihre Teilkasko"],
      ["Selbst verursacht", "Ihre Vollkasko, wenn Sie eine haben"],
      ["Undicht durch Alter", "Niemand. Vor einem Kauf sollten Sie das prüfen lassen."],
    ], "Kostenträger bei Schäden am Wohnmobil")],
    ["Was bestimmt den Wert?", `<p>Beim Wohnmobil zählen nicht nur Baujahr und Kilometer. Genauso wichtig sind ein trockener Aufbau, der Zustand von Möbeln, Heizung und Gasanlage und die Ausstattung. Markise, Solaranlage oder ein Umbau können den Wert heben oder senken.</p>`],
    ["Kauf und Verkauf", `<p>Bei gebrauchten Wohnmobilen ist der Preis oft schwer zu vergleichen, weil Ausstattung und Zustand sehr verschieden sind. Ein <a class="link" href="${s.basis}wertgutachten/">Wertgutachten</a> gibt beiden Seiten eine Zahl, über die man reden kann. Viele Wohnmobile stehen auf einem Transporter-Fahrgestell, also auf der Technik, die ich als Nutzfahrzeug-Mechatroniker gelernt habe.</p>`],
  ],
  schluss: "Schaden am Wohnmobil? Rufen Sie an.",
});

/* =========================== Wissen =========================== */
const kosten = seite({
  pfad: "kosten/", name: "Kosten",
  titel: "Was kostet ein Kfz-Gutachten und wer zahlt es?",
  beschreibung: "Nach einem unverschuldeten Unfall zahlt das Kfz-Gutachten in aller Regel die gegnerische Versicherung. Übersicht für Teilschuld, Kasko und Wertgutachten.",
  h1: "Was kostet ein Kfz-Gutachten?",
  lead: "War der Unfall unverschuldet, zahlt das Gutachten in aller Regel die gegnerische Versicherung, für Sie bleibt es kostenlos. Das gilt, sobald der Schaden über einer Bagatelle liegt, meist ab 750 bis 1.000 Euro.",
  wa: "Guten Tag, ich möchte wissen, was ein Gutachten in meinem Fall kostet. Es geht um: ", knopf: "Kosten anfragen",
  bild: (s) => foto(s, "audi-a6-heck-rechts"),
  teile: (s) => [
    ["Wer zahlt das Gutachten?", tafel(["Ihre Lage", "Wer zahlt", "Gut zu wissen"], [
      ["Der andere war schuld", "Seine Haftpflicht&shy;versicherung", "Sie wählen den Gutachter selbst."],
      ["Beide waren schuld", "Beide, je nach Anteil", "Tragen Sie 30 Prozent der Schuld, zahlen Sie auch 30 Prozent des Gutachtens."],
      ["Sie waren schuld", "Meist Ihre Vollkasko", "Sie beauftragt in der Regel auch den Gutachter. Einen eigenen zahlt sie nur, wenn sie vorher zugestimmt hat."],
      ["Hagel, Sturm, Wildunfall", "Meist Ihre Teilkasko", "Erst melden, dann reparieren. Den Gutachter bestimmt meist die Versicherung."],
      [`<a class="link" href="${s.basis}wertgutachten/">Wertgutachten</a>`, "Sie selbst", "Es gibt keinen Unfallgegner, der es ersetzt."],
      ["Gegengutachten", "Je nach Fall", "Nach einem unverschuldeten Unfall können die Kosten zum Schaden gehören."],
    ], "Wer das Kfz-Gutachten zahlt")],
    ["Wonach richtet sich der Preis?", `<p>Bei einem Unfallgutachten richtet sich das Honorar üblicherweise nach der Schadenhöhe. Dazu kommen Nebenkosten, zum Beispiel für Fotos, Schreibarbeit und Fahrt.</p><p>Bei Wertgutachten, Prüfungen und Vermessungen zählt der Aufwand: Fahrzeugart, Umfang und Zweck. Den Preis nenne ich Ihnen vorher.</p>`],
    ["Was, wenn die Versicherung die Rechnung des Gutachters kürzt?", `<p>In der Regel müssen Sie die Differenz nicht selbst tragen, solange Sie nicht erkennen konnten, dass die Rechnung zu hoch war. So hat der Bundesgerichtshof 2024 entschieden. Welche Posten sonst noch gestrichen werden, steht unter <a class="link" href="${s.basis}gegengutachten/">Gegengutachten</a>.</p>`],
    ["Gutachten oder Kosten&shy;voranschlag?", tafel(["Was drinsteht", "Gutachten", "Kostenvoranschlag"], [
      ["Reparaturkosten", "Ja", "Ja"],
      ["Wieder&shy;beschaffungs&shy;wert, Restwert, Reparaturdauer, Fotos und, wenn sie anfällt, Wertminderung", "Ja", "In der Regel nicht"],
      ["Sinnvoll", "Über der Bagatellgrenze", "Bei sehr kleinen Schäden"],
    ], "Unterschied zwischen Gutachten und Kostenvoranschlag")],
  ],
  quellen: ["§ 249 BGB", "VI ZR 365/03", "VI ZR 133/11", "VI ZR 280/22", "(AKB)"], schluss: "Unsicher, wer zahlt? Fragen Sie mich.",
});

const nachUnfall = seite({
  pfad: "nach-dem-unfall/", name: "Nach dem Unfall",
  titel: "Autounfall: Was tun? Zehn Schritte bis zur Zahlung",
  beschreibung: "Unfall gehabt? Zehn Schritte von der Unfallstelle bis zur Zahlung der Versicherung: absichern, Fotos, Daten, Zentralruf, Gutachter, Werkstatt, Anwalt.",
  h1: "Autounfall: <span>Was jetzt zu tun ist</span>",
  lead: "An der Unfallstelle zählen Sicherheit, Fotos und Daten. Danach geht es darum, dass der Schaden festgehalten und bezahlt wird.",
  wa: "Guten Tag, ich hatte gerade einen Unfall. Was muss ich jetzt tun?", knopf: "Gutachten anfragen",
  bild: (s) => foto(s, "mercedes-e-klasse-front-massstab"),
  teile: (s) => [
    ["An der Unfallstelle", schritte([
      ["Absichern und helfen", `Warnblinker an, Warnweste anziehen, Warndreieck aufstellen. Bei Verletzten die 112 wählen. Ist ein <a class="link" href="${s.basis}elektroauto-hybrid/">Elektroauto oder Hybrid</a> beteiligt, sagen Sie es gleich dazu.`],
      ["Polizei rufen, wenn nötig", "Bei Verletzten, Streit um die Schuld, Fahrerflucht, Verdacht auf Alkohol oder Drogen und bei Mietwagen."],
      ["Fotos machen", "Erst die ganze Unfallstelle, dann die Schäden aus der Nähe, Bremsspuren und Kennzeichen. Möglichst bevor die Autos bewegt werden, wenn das gefahrlos geht. Bei einem kleinen Schaden müssen Sie die Straße danach zügig frei machen."],
      ["Daten austauschen", "Name, Anschrift, Kennzeichen und Versicherung. Zeugen mit Telefonnummer notieren."],
      ["Kein Schuldanerkenntnis unterschreiben", "Sie müssen vor Ort nicht klären, wer schuld ist. Den Unfallbericht mit den Tatsachen können Sie ausfüllen."],
    ])],
    ["In den Tagen danach", schritte([
      ["Schaden melden", `Bei der Versicherung des Unfallgegners. Kennen Sie nur das Kennzeichen, hilft der <a class="link" href="https://www.zentralruf.de/" rel="noopener">Zentralruf der Autoversicherer</a> unter <a class="link" href="tel:08002502600">0800&nbsp;250&nbsp;260&nbsp;0</a>, kostenlos und rund um die Uhr.`],
      ["Gutachter selbst wählen", `Sie müssen den Gutachter der gegnerischen Versicherung nicht nehmen. Was ein <a class="link" href="${s.basis}unfallgutachten/">Unfallgutachten</a> enthält, steht auf einer eigenen Seite.`],
      ["Werkstatt selbst wählen", "Lassen Sie erst reparieren, wenn das Gutachten gemacht ist."],
      ["Mietwagen oder Nutzungsausfall", "Für die Zeit ohne Auto kommt eines von beidem in Frage. Grundlage ist die Reparaturdauer im Gutachten."],
      ["Anwalt einschalten", "Nach einem unverschuldeten Unfall gehören in der Regel auch die Anwaltskosten zum Schaden. Das hilft vor allem, wenn die Versicherung kürzt."],
    ]).replace('class="schritte"', 'class="schritte" start="6" style="--ab-nr:5"')],
    ["Welche Unterlagen brauche ich?", liste([
      "Fahrzeugschein (Zulassungsbescheinigung Teil I)",
      "Daten des Unfallgegners",
      "Schadennummer, falls es schon eine gibt",
      "Ihre Fotos",
      "Serviceheft und Rechnungen früherer Reparaturen, wenn Sie sie haben",
    ]) + "<p>Fehlt etwas, warten Sie nicht mit dem Termin.</p>"],
    ["War ich selbst schuld?", `<p>Melden Sie den Unfall Ihrer Haftpflichtversicherung, in der Regel innerhalb einer Woche. Den Schaden am eigenen Auto zahlt nur eine Vollkasko. Ob sich das lohnt, hängt von Selbstbeteiligung und Rückstufung ab. <a class="link" href="${s.basis}kosten/">Wer dann das Gutachten zahlt</a></p>`],
  ],
  quellen: ["§ 34 StVO", "§ 249 BGB", "(AKB)"], schluss: "Gerade einen Unfall gehabt? Rufen Sie an.",
});

const versteckt = seite({
  pfad: "versteckte-schaeden/", name: "Versteckte Schäden",
  titel: "Versteckte Unfallschäden am Auto: Was man nicht sieht",
  beschreibung: "Querträger, Spurstange, Türaufprallträger: Welche Schäden nach einem Unfall hinter Stoßfänger, Rad und Tür sitzen und wie ein Kfz-Gutachter sie findet.",
  h1: "Versteckte Unfallschäden unter der Verkleidung",
  wa: "Guten Tag, an meinem Auto könnte nach einem Unfall unter der Verkleidung mehr kaputt sein. Können Sie sich das ansehen?",
  kopf: pruefstreifen,
  teile: (s) => [
    ["Was ist hinter der Verkleidung oft beschädigt?", tafel(["Aufprall", "Was dahinter oft beschädigt ist"], [
      ["Front", "Querträger, Kühler, Halter und Sensoren"],
      ["Rad", "Spurstange, Querlenker und Achse"],
      ["Seite", "Türaufprallträger, Schweller und Scharniere"],
      ["Heck", "Querträger, Kofferraumboden und Sensoren der Einparkhilfe"],
    ], "Verdeckte Schäden nach Stelle des Aufpralls")],
    ["Wie findet man solche Schäden?", `<p>Ich sehe mir das Auto auch im zerlegten Zustand an. Erst dort zeigt sich der ganze Schaden. Ob sich etwas verzogen hat, klärt eine <a class="link" href="${s.basis}karosserievermessung/">Karosserievermessung</a>.</p><p>Ein Beispiel aus meinen Gutachten: Bei einem <a class="link" href="${s.basis}faelle/#toyota-corolla-heck-links">Toyota Corolla</a> sieht man von außen Stoßfänger und Radlauf. Dass die Lenkachse gebrochen ist, zeigt sich erst darunter. Genau solche verdeckten Schäden entscheiden über die Reparaturkosten.</p>`],
    ["Und wenn außen nur eine Schramme ist?", `<p>Dann kann trotzdem mehr kaputt sein. Schicken Sie mir Fotos, dann sage ich Ihnen, ob sich ein <a class="link" href="${s.basis}unfallgutachten/">Unfallgutachten</a> lohnt.</p>`],
  ],
  schluss: "Steckt mehr dahinter? Rufen Sie an.",
});

const wertminderung = seite({
  pfad: "wertminderung/", name: "Wertminderung",
  titel: "Wertminderung nach Unfall: Wer bekommt sie, wie viel?",
  beschreibung: "Auch ein gut reparierter Unfallwagen ist weniger wert. Wer die Wertminderung bekommt, wovon die Höhe abhängt und was der Bundesgerichtshof dazu sagt.",
  h1: "Wertminderung nach einem Unfall",
  lead: "Ein Unfallwagen bringt beim Verkauf weniger, auch wenn er fachgerecht repariert ist. War der andere schuld, muss seine Versicherung diesen Verlust ersetzen.",
  wa: "Guten Tag, ich möchte wissen, ob mir nach dem Unfall eine Wertminderung zusteht.", knopf: "Wertminderung klären",
  bild: (s) => foto(s, "bmw-x1-streifschaden"),
  teile: (s) => [
    ["Wer bekommt eine Wertminderung?", tafel(["Ihre Lage", "Wertminderung"], [
      ["Der andere war schuld", "Ja, auch wenn Sie das Auto behalten."],
      ["Beide waren schuld", "Anteilig, je nach Schuld."],
      ["Sie waren schuld, Vollkasko", "In der Regel nein. Die Musterbedingungen der Versicherer schließen sie aus."],
      [`<a class="link" href="${s.basis}totalschaden/">Totalschaden</a> ohne Reparatur`, "Nein. Hier zählen Wiederbeschaffungswert und Restwert."],
      ["Kleiner Kratzer, einfach zu beheben", "Meist nein, weil der Käufer dafür kaum weniger zahlt."],
    ], "Wann die Wertminderung ersetzt wird")],
    ["Wovon hängt die Höhe ab?", liste([
      "<strong>Art des Schadens:</strong> Tragende Teile, Rahmen und Achsen wiegen schwerer als eine Tür, die man abschraubt.",
      "<strong>Alter und Kilometer:</strong> Bei jungen Autos fällt ein Unfall stärker ins Gewicht.",
      "<strong>Verhältnis zum Wert:</strong> Was hat die Reparatur gekostet, gemessen an dem, was das Auto wert war?",
      "<strong>Vorschäden:</strong> War das Auto schon vorher ein Unfallwagen, ist der zusätzliche Verlust kleiner.",
      "<strong>Nachfrage:</strong> Gefragte Modelle verlieren weniger als schwer verkäufliche.",
    ]) + `<p>Es gibt mehrere Rechenmethoden, und sie kommen zu verschiedenen Ergebnissen. Im <a class="link" href="${s.basis}unfallgutachten/">Unfallgutachten</a> muss deshalb stehen, wie der Betrag zustande kommt.</p>`],
    ["Gibt es eine Grenze bei fünf Jahren oder 100.000 Kilometern?", `<p>Nein, keine feste. Versicherungen berufen sich oft auf solche Grenzen. Der Bundesgerichtshof hat sich darauf nicht festgelegt, es kommt auf den Einzelfall an. Je älter das Auto und je mehr Kilometer, desto schwerer ist die Wertminderung aber zu begründen. Bei einem 16 Jahre alten Wagen mit rund 164.000 Kilometern durfte ein Gericht sie ablehnen.</p>`],
    ["Netto oder brutto?", `<p>Netto. Der Bundesgerichtshof hat im Juli 2024 entschieden, dass die Wertminderung vom Nettoverkaufspreis aus geschätzt wird. Das gilt auch für Privatleute. Ältere Gutachten, die mit Bruttopreisen gerechnet haben, können deshalb höher ausfallen.</p>`],
    ["Was, wenn sie im Gutachten fehlt?", `<p>Fragen Sie nach dem Grund. Steht dort nichts, kann eine <a class="link" href="${s.basis}gegengutachten/">Prüfung des Gutachtens</a> helfen. In einem Kostenvoranschlag steht die Wertminderung in der Regel nicht. Wer nur den einreicht, muss sie selbst ansprechen.</p>`],
  ],
  quellen: ["VI ZR 357/03", "VI ZR 205/23", "§ 249 BGB", "(AKB)"], schluss: "Steht Ihnen eine Wertminderung zu?",
});

const totalschaden = seite({
  pfad: "totalschaden/", name: "Totalschaden",
  titel: "Totalschaden: Restwert, 130-Prozent-Regel, Beispiel",
  beschreibung: "Wirtschaftlicher Totalschaden am Auto: Was die Versicherung zahlt, wann Sie trotzdem reparieren dürfen und wer den Restwert bestimmt. Mit Beispiel.",
  h1: "Totalschaden am Auto: Was Ihnen zusteht",
  lead: "Ein wirtschaftlicher Totalschaden liegt vor, wenn die Reparatur mehr kostet, als ein gleichwertiges Auto kosten würde. War der andere schuld, bekommen Sie den Wiederbeschaffungswert abzüglich des Restwerts oder dürfen unter bestimmten Bedingungen trotzdem reparieren lassen.",
  wa: "Guten Tag, mein Auto soll ein Totalschaden sein. Können Sie sich das ansehen?", knopf: "Totalschaden prüfen lassen",
  bild: (s) => foto(s, "toyota-corolla-heck-links"),
  teile: (s) => [
    ["Rechenbeispiel", tafel(["Wert im Gutachten", "Beispiel mit erfundenen Zahlen"], [
      ["Wiederbeschaffungswert", "10.000 €"],
      ["Restwert", "2.500 €"],
      ["Reparaturkosten", "11.900 €"],
      [`<a class="link" href="${s.basis}wertminderung/">Wertminderung</a> nach der Reparatur`, "500 €"],
      ["Auszahlung ohne Reparatur", "10.000 € − 2.500 € = <strong>7.500 €</strong>"],
      ["Grenze für die Reparatur", "130 % von 10.000 € = <strong>13.000 €</strong>"],
      ["Ergebnis", "11.900 € + 500 € = 12.400 € liegen darunter. Sie dürfen reparieren lassen, wenn Sie die Bedingungen erfüllen."],
    ], "Rechenbeispiel zum wirtschaftlichen Totalschaden") + "<p>Kaufen Sie kein anderes Auto, wird eine im Wiederbeschaffungswert enthaltene Mehrwertsteuer nicht ausgezahlt (§ 249 BGB).</p>"],
    ["Wann darf ich bis 130 Prozent reparieren?", liste([
      "Reparaturkosten und Wertminderung zusammen liegen höchstens 30 Prozent über dem Wiederbeschaffungswert.",
      "Sie lassen vollständig und fachgerecht reparieren, so wie es im Gutachten steht.",
      "Sie nutzen das Auto danach weiter, in der Regel mindestens sechs Monate.",
    ]) + "<p>Liegen die Kosten über der Grenze oder wird nur teilweise repariert, bekommen Sie meist nur Wiederbeschaffungswert minus Restwert.</p>"],
    ["Wer bestimmt den Restwert?", `<p>Ihr Gutachter. Er ermittelt, was Käufer in Ihrer Region für das beschädigte Auto zahlen. Zu diesem Preis dürfen Sie es verkaufen. Sie müssen nicht warten, ob die Versicherung einen Käufer mit einem höheren Angebot findet. Liegt Ihnen ein solches Angebot aber schon vor, sprechen Sie vor dem Verkauf mit Ihrem Anwalt.</p><p>Zweifeln Sie an den Werten der Gegenseite, hilft eine <a class="link" href="${s.basis}gegengutachten/">Prüfung</a>.</p>`],
    ["Was ist ein technischer Totalschaden?", `<p>Dann lässt sich das Auto gar nicht mehr sicher instand setzen, egal zu welchem Preis.</p>`],
    ["Gilt das auch bei der Kasko?", `<p>Nein, dort gilt Ihr Vertrag. Die 130-Prozent-Regel kommt aus dem Schadenersatzrecht und gilt gegenüber der Versicherung des Unfallgegners. Ihre eigene Kasko zahlt in der Regel höchstens den Wiederbeschaffungswert, und auch den nur, wenn Sie vollständig reparieren lassen und die Rechnung vorlegen. Sonst zahlt sie höchstens den Wiederbeschaffungswert abzüglich Restwert. Die Selbstbeteiligung geht in jedem Fall ab.</p>`],
  ],
  quellen: ["VI ZR 387/14", "VI ZR 89/07", "VI ZR 673/15", "§ 249 BGB", "(AKB)"], schluss: "Totalschaden? Lassen Sie die Werte prüfen.",
});

/* =========================== Büro =========================== */
const faelle = seite({
  pfad: "faelle/", name: "Aufnahmen aus meinen Gutachten",
  titel: "Kfz-Gutachten Beispiele: sieben Schäden mit Fotos",
  beschreibung: "Sieben echte Fälle aus Kfz-Gutachten: Streifschaden, gebrochene Achse, Delle im Dellensegel. Was man außen sieht und was erst die Prüfung zeigt.",
  h1: "Aufnahmen aus meinen Gutachten",
  lead: "Alle Bilder stammen aus abgeschlossenen Aufträgen. Kennzeichen sind unkenntlich gemacht, Namen und Anschriften der Auftraggeber nenne ich nicht.",
  wa: "Guten Tag, ich habe einen ähnlichen Schaden wie auf Ihrer Seite. Können Sie sich das ansehen?", knopf: "Eigenen Schaden zeigen",
  teile: (s) => [
    `<div class="rahmen faelle">${ANLAGEN.map((a) => `<figure id="${a.bild}">${s.bild(a.bild, { alt: `${a.wagen}: ${a.titel}, Aufnahme aus einem Gutachten`, sizes: "(max-width: 860px) 100vw, 640px" })}<figcaption><h2>${a.wagen}: ${a.titel}</h2><p>${a.text}</p></figcaption></figure>`).join("\n")}</div>`,
    ["Wozu der Maßstab?", `<p>Der Maßstab im Bild ist kein Schmuck. Mit der gemessenen Höhe lässt sich später prüfen, <a class="link" href="${s.basis}karosserievermessung/">welches Fahrzeug zum Schaden passt</a>. Behauptet die Gegenseite, der Schaden sei älter oder stamme von etwas anderem, kann das ein wichtiger Beleg sein.</p>`],
    ["Warum so viele Bilder?", `<p>Eine Versicherung, die kürzen will, sucht die Lücke in der Dokumentation. Was nicht fotografiert ist, hat es im Streitfall nicht gegeben. Deshalb lieber dreißig Aufnahmen zu viel als eine zu wenig.</p>`],
  ],
  schluss: "Ähnlicher Schaden? Zeigen Sie ihn mir.", art: "Faelle",
});

const ueberMich = seite({
  pfad: "ueber-mich/", name: "Über mich",
  titel: "Nurettin Sogukcesme, Kfz-Sachverständiger Heppenheim",
  beschreibung: "Nurettin Sogukcesme ist Kfz-Sachverständiger in Heppenheim: gelernter Nutzfahrzeug-Mechatroniker, Ingenieur für Maschinenbau, Prozessauditor nach VDA 6.3.",
  h1: "Nurettin Sogukcesme, Kfz-Sachverständiger in Heppenheim",
  lead: "Ich bin freier Kfz-Sachverständiger mit mehr als 15 Jahren Branchenerfahrung. Ich arbeite ausschließlich für Sie als Fahrzeughalter, für Anwälte oder Gerichte, niemals im Auftrag von Versicherungen. Wer mich kennt, sagt Nuri.",
  wa: "Guten Tag, ich habe eine Frage zu einem Gutachten: ", knopf: "WhatsApp schreiben",
  bild: (s) => `<figure class="skopf__bild skopf__bild--person"><img src="${s.u("bilder/nurettin-sogukcesme-256.webp")}" width="256" height="256" alt="${BETRIEB.inhaber}, Kfz-Sachverständiger in Heppenheim"></figure>`,
  teile: (s) => [
    ["Vom Blaumann zum Gutachter", "<p>Mein Weg zeichnet sich durch pure Begeisterung für Fahrzeugtechnik aus.</p>" + schritte([
      ["Werkstatt", "Ausbildung zum Nutzfahrzeug-Mechatroniker. Dort habe ich Fahrzeuge selbst repariert. Deshalb weiß ich, welche Arbeitsschritte eine Reparatur braucht."],
      ["Studium", "Bachelor of Engineering in Maschinenbau. Damit kann ich technisch herleiten, was bei einem Aufprall passiert ist."],
      ["Industrie", "Qualitätsingenieur bei einem Premium-Automobilhersteller. Meine Aufgabe war zu prüfen, ob so gebaut wurde, wie es sein sollte."],
      ["Gutachter", `Ingenieurbüro Kaltbrunn. Früher hieß es ${BETRIEB.auchGenannt}. Ich zeige Ihnen am Auto, was ich sehe, und erkläre, warum es so im Gutachten steht.`],
    ])],
    ["Weitere Qualifikationen", tafel(["Qualifikation", "Was sie Ihnen nützt"], [
      ["Prozessauditor nach VDA 6.3", "Ich prüfe Punkt für Punkt gegen eine feste Vorgabe. So lese ich auch den Prüfbericht einer Versicherung."],
      ["DGQ-Qualitätsmanager", "Jeder Schritt im Gutachten ist dokumentiert und nachvollziehbar."],
      ["Elektrofachkraft für Hochvolt-Komponenten", `Bei <a class="link" href="${s.basis}elektroauto-hybrid/">Elektroautos und Hybriden</a> beurteile ich auch, ob die Hochvolttechnik betroffen ist.`],
    ], "Qualifikationen von Nurettin Sogukcesme")],
    ["Was Kunden schreiben", STIMMEN.slice(3, 5).map((x) => `<blockquote class="stimme"><p>„${x.text}“</p><cite>${x.name}</cite></blockquote>`).join("") + `<p><a class="link" href="${BETRIEB.google}" rel="noopener">Alle bei Google lesen</a></p>`],
  ],
  schluss: "Bei mir gibt es kein Callcenter.", art: "Person",
});

export const UNTERSEITEN = [unfallgutachten, gegengutachten, wertgutachten, vermessung, elektro, nutzfahrzeuge, wohnmobil, kosten, nachUnfall, versteckt, wertminderung, totalschaden, faelle, ueberMich];
