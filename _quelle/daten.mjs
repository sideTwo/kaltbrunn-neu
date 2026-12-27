// Stammdaten, Texte und Zeichen an EINER Stelle (übernommen aus dem Repo ing-kaltbrunn, Stand Dezember 2026).
// Adresse, Telefon, Zeiten nur hier ändern.

export const DOMAIN = "https://ing-kaltbrunn.de/";

export const BETRIEB = {
  name: "Ingenieurbüro Kaltbrunn",
  auchGenannt: "Ingenieurbüro Nuri",
  inhaber: "Nurettin Sogukcesme",
  abschluss: "B. Eng. Maschinenbau",
  beruf: "Kfz-Sachverständiger",
  strasse: "Mannheimer Straße 1",
  plz: "64646",
  ort: "Heppenheim",
  region: "in der Bergstraße, im Rhein-Neckar- und im Rhein-Main-Gebiet",
  telefon: "0176 37998836",
  telefonIntl: "+49 176 37998836",
  telefonLink: "tel:+4917637998836",
  whatsapp: "https://wa.me/4917637998836",
  mail: "info@ing-kaltbrunn.de",
  zeiten: "Mo–Fr 8–18 Uhr",
  zeitenLang: "Montag bis Freitag, 8 bis 18 Uhr",
  google: "https://share.google/R1Ykk0Uk0Oa66Wgu0",
  bewertung: { schnitt: "5,0", anzahl: 25, stand: "November 2026" },
  route: "https://www.google.com/maps/dir/?api=1&destination=Mannheimer+Stra%C3%9Fe+1%2C+64646+Heppenheim",
};

// Stand der Texte: steht sichtbar auf jeder Inhaltsseite und im JSON-LD (dateModified)
export const STAND = { text: "Dezember 2026", iso: "2026-12-27" };

export const esc = (t = "") =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- Zeichen ---------- */
export const HOERER = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1z" fill="currentColor"/></svg>`;
export const WHATSAPP = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>`;
export const PFEIL = `<svg class="ico ico--pfeil" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>`;

// Knopf: Punkt (mit oder ohne Zeichen) füllt bei Maus/Tastatur/Druck den Knopf,
// der Text gleitet hinaus, derselbe Text kommt mit Pfeil herein. Der zweite Text steht nur im CSS (data-text),
// damit Suchmaschinen und Vorleser ihn nicht doppelt lesen.
export const knopf = ({ text, href, ico = "", art = "", attr = "" }) => {
  const k = `class="knopf${art ? " " + art : ""}"${attr ? " " + attr : ""}`;
  const innen = `<i class="knopf__punkt${ico ? " knopf__punkt--ico" : ""}">${ico}</i><span class="knopf__text">${text}</span><span class="knopf__neu" aria-hidden="true" data-text="${esc(text)}">${PFEIL}</span>`;
  return href ? `<a ${k} href="${href}">${innen}</a>` : `<button ${k} type="submit">${innen}</button>`;
};

// Dünne Linien-Zeichen für Werkzeuge und Karten
const strich = (d, k = "") => `<svg class="ico ico--strich ${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const PAUSE = strich("M9 6v12M15 6v12", "ico--pause");
export const WEITER = strich("M8 5.5v13l10.5-6.5Z", "ico--weiter");

/* ---------- Leistungen: Reihenfolge = Menü, Startseite, Hub ---------- */
export const LEISTUNGEN = [
  { slug: "unfallgutachten", name: "Unfallgutachten", kurz: "Nach einem unverschuldeten Unfall: Schaden, Wertminderung und Nutzungsausfall festhalten. Die Kosten trägt die Versicherung des Unfallgegners." },
  { slug: "wertgutachten", name: "Wertgutachten", kurz: "Für Kauf, Verkauf oder Versicherung: ein belegter Wert, den Sie einem Käufer, Verkäufer oder Ihrer Versicherung vorlegen können." },
  { slug: "gegengutachten", name: "Gutachten prüfen und Gegengutachten", kurz: "Die Versicherung kürzt oder ein Gutachten ist nicht schlüssig: Ich prüfe es Punkt für Punkt und halte dagegen, wo es nötig ist." },
  { slug: "nutzfahrzeuge-fuhrpark", name: "Nutzfahrzeuge und Fuhrpark", kurz: "Lkw, Transporter, Busse und Anhänger, dazu die technische Betreuung ganzer Flotten. Hier habe ich als Mechatroniker angefangen." },
  { slug: "wohnmobil-wohnwagen", name: "Wohnmobil und Wohnwagen", kurz: "Fahrzeug und Wohnung zugleich: Schaden bewerten, Wert ermitteln, Technik von Fahrgestell bis Aufbau beurteilen." },
  { slug: "technische-analyse", name: "Karosserievermessung und technische Analyse", kurz: "Verdeckte Vorschäden finden, Reparaturen kontrollieren, unklare Fehlerbilder technisch herleiten." },
];

/* ---------- Kundenstimmen: wörtlich aus dem Google-Profil, Namen gekürzt (Stand November 2026) ---------- */
// Wörtlich von Google. Einzige Änderung: der frühere Büroname, in eckigen Klammern kenntlich gemacht (Umbenennung laut Bilal, 27.12.2026).
// „Nuri“ als Person bleibt stehen, so nennen ihn die Kunden
export const STIMMEN = [
  { name: "Andre E.", text: "Kann das Ingenieurbüro [Kaltbrunn] nur jedem empfehlen. Bei mir wurde ein Unfallgutachten erstellt. Super professionelle Arbeit, schnelle Termine, sehr faires Gutachten. Genau so, wie es sein soll. Es hat einfach alles gepasst!" },
  { name: "Albi R.", text: "Ich bin mit dem Kfz-Gutachten wirklich sehr zufrieden. Nuri war von Anfang an freundlich, kompetent und zuverlässig. Er hat sich Zeit genommen, alles verständlich zu erklären, und das Gutachten wurde zügig sowie sehr sorgfältig erstellt." },
  { name: "Baris K.", text: "Herr Nuri war nicht nur sehr kompetent, sondern auch überaus freundlich und geduldig. Er hat alle meine Fragen verständlich beantwortet und den gesamten Prozess transparent erklärt. Besonders beeindruckt hat mich, wie schnell ich einen Termin erhalten habe." },
  { name: "Aysun B.", text: "Ich kann Nuri als Gutachter nur wärmstens empfehlen. Er war äußerst professionell, pünktlich und nahm sich viel Zeit, um alle Details meines Autos gründlich zu prüfen. Seine Expertise und klare Erklärung der Ergebnisse haben mir sehr geholfen, alles genau zu verstehen. Ich fühlte mich bestens betreut und geschätzt – ein Service, wie man ihn sich wünscht!" },
  { name: "Daniel M.", text: "Ein Freund hat mir diesen Gutachter empfohlen und es hat sich definitiv gelohnt! Die Kontaktaufnahme war schnell und unkompliziert, und wir konnten schnell einen Termin vereinbaren. Der Gutachter erwies sich als äußerst kompetent und bot mir eine ausgezeichnete Unterstützung. Ich wurde über alle Schritte gründlich aufgeklärt und stets auf dem neuesten Stand gehalten." },
  { name: "Baryalei A.", text: "Nuri arbeitet schnell und professionell. Ich bin sehr zufrieden. Gutachten bei Nuri kann ich nur weiter empfehlen." },
];

/* ---------- Anlagen: echte Aufnahmen aus abgeschlossenen Gutachten (Texte von der alten Seite, vom Kunden freigegeben) ---------- */
export const ANLAGEN = [
  { bild: "mercedes-e-klasse-front-massstab", wagen: "Mercedes-Benz E-Klasse", titel: "Front rechts, mit Maßstab", monat: "Juli 2025",
    text: "Der Maßstab hält die Höhe über der Fahrbahn fest, bevor das Fahrzeug bewegt wird. Danach lässt sie sich nicht mehr sauber ermitteln." },
  { bild: "bmw-x1-streifschaden", wagen: "BMW X1", titel: "Streifschaden über beide Türen", monat: "Februar 2026",
    text: "Langgezogener Streifschaden über hintere Tür, Schweller und Seitenwand. Die Höhe über der Fahrbahn zeigt, welche Fahrzeughöhe zum Schadenbild passt." },
  { bild: "toyota-corolla-heck-links", wagen: "Toyota Corolla Hybrid", titel: "Lenkachse gebrochen", monat: "Januar 2025",
    text: "Von außen sieht man Stoßfänger und Radlauf. Dass die Achse gebrochen ist, zeigt sich erst darunter. Solche verdeckten Schäden entscheiden über die Reparaturkosten." },
  { bild: "bmw-dellensegel-lack", wagen: "BMW", titel: "Delle im Dellensegel", monat: "Mai 2025",
    text: "Eine flache Delle sieht man auf dunklem Lack kaum. Im gespiegelten Streifenmuster verzieht sie sich zum Wirbel und ist damit belegt. Mit derselben Technik prüft man in der Fertigung Oberflächen." },
  { bild: "toyota-corolla-stossfaenger", wagen: "Toyota Corolla Hybrid", titel: "Heckstoßfänger im Detail", monat: "August 2024",
    text: "Stoßfänger großflächig eingedrückt und aufgerissen. Kunststoff federt zurück: Ohne Aufnahme im verformten Zustand lässt sich die Tiefe später nicht mehr belegen." },
  { bild: "audi-a5-front-massstab", wagen: "Audi A5", titel: "Front, Aufnahme mit Maßstab", monat: "Juli 2024",
    text: "Auch ohne sichtbare Verformung gehört die Aufnahme dazu. Sie belegt den Zustand zum Zeitpunkt der Besichtigung." },
  { bild: "audi-a6-heck-rechts", wagen: "Audi A6", titel: "Heckschaden mit starker Verformung", monat: "Juni 2024",
    text: "Streifspuren und Dellen im Heck sind nur das, was von außen zu sehen ist. Erst am zerlegten Fahrzeug zeigt sich der ganze Schaden." },
];
export const anlage = (bild) => {
  const i = ANLAGEN.findIndex((a) => a.bild === bild);
  if (i < 0) throw new Error("Anlage fehlt: " + bild);
  return { ...ANLAGEN[i], nr: i + 1, punkte: BEFUNDE[bild] || [] };
};

// Befund-Markierungen je Foto: [x %, y %, Text]. Nur was der Fall-Text belegt.
export const BEFUNDE = {
  "mercedes-e-klasse-front-massstab": [[23, 44, "Maßstab: Höhe über der Fahrbahn"], [40, 30, "Front rechts"]],
  "bmw-x1-streifschaden": [[21, 31, "Seitenwand"], [51, 45, "Hintere Tür"], [43, 53, "Schweller"], [64, 30, "Maßstab: Höhe über der Fahrbahn"]],
  "toyota-corolla-heck-links": [[69, 38, "Stoßfänger und Radlauf"], [49, 62, "Lenkachse gebrochen, von außen verdeckt"]],
  "bmw-dellensegel-lack": [[48.5, 38, "Delle: Streifenmuster verzieht sich"]],
  "toyota-corolla-stossfaenger": [[49, 33, "Stoßfänger eingedrückt"], [55, 63, "Kunststoff aufgerissen"]],
  "audi-a5-front-massstab": [[77, 55, "Maßstab: Höhe über der Fahrbahn"]],
  "audi-a6-heck-rechts": [[47, 46, "Dellen im Heck"], [47, 61, "Streifspuren"]],
};

/* ---------- Häufige Fragen: erster Satz beantwortet die Frage. Allgemeine Hinweise, keine Rechtsberatung ---------- */
export const GRUPPEN = [
  {
    titel: "Kosten und Ihr Recht",
    fragen: [
      { frage: "Wer zahlt das Gutachten nach einem Unfall?", mehr: ["kosten/", "Alle Fälle in der Übersicht"],
        antwort: "War der Unfall nicht Ihre Schuld, zahlt die Haftpflichtversicherung des Unfallverursachers das Gutachten. Die Kosten gehören zum Schaden, der Ihnen ersetzt wird. Ist die Schuld geteilt, zahlt die Gegenseite nur ihren Anteil (Haftungsquote, BGH VI ZR 133/11)." },
      { frage: "Darf ich den Gutachter selbst aussuchen?",
        antwort: "Ja. Nach einem unverschuldeten Unfall wählen Sie den Gutachter selbst. Sie müssen sich nicht auf einen Gutachter einlassen, den die Versicherung des Unfallgegners vorschlägt oder schickt." },
      { frage: "Ab welcher Schadenhöhe lohnt sich ein Gutachten?",
        antwort: "Bei sehr kleinen Schäden reicht oft ein Kostenvoranschlag. Die Gerichte ziehen diese Bagatellgrenze meist irgendwo zwischen 750 und 1.000 Euro. Der Bundesgerichtshof hat 2004 nicht beanstandet, dass schon bei rund 716 Euro kein Bagatellschaden mehr vorlag (VI ZR 365/03). Ob Ihr Schaden darüber liegt, sieht man von außen nicht immer, denn hinter Stoßfängern sitzen Träger, Halter und Sensoren. Das klären wir bei der kostenlosen Erstanfrage.",
        kurz: "Meist ab 750 bis 1.000 Euro Schaden. Darunter reicht oft ein Kostenvoranschlag. Ob Ihr Schaden darüber liegt, sieht man von außen nicht immer. Das klären wir bei der kostenlosen Erstanfrage." },
      { frage: "Was ist der Unterschied zwischen Gutachten und Kostenvoranschlag?", mehr: ["kosten/", "Beide im Vergleich"],
        antwort: "Ein Kostenvoranschlag nennt nur den Reparaturpreis einer Werkstatt. Ein Gutachten hält zusätzlich Wertminderung, Wiederbeschaffungswert, Restwert und Reparaturdauer fest und sichert den Schaden mit Fotos als Beweis." },
      { frage: "Was passiert bei einem Totalschaden?", mehr: ["totalschaden/", "Totalschaden mit Rechenbeispiel"],
        antwort: "Liegen die Reparaturkosten über dem Wiederbeschaffungswert, spricht man von einem wirtschaftlichen Totalschaden. Ersetzt wird dann in der Regel der Wiederbeschaffungswert abzüglich des Restwerts. Unter bestimmten Bedingungen dürfen Sie trotzdem reparieren lassen, bis zu 130 Prozent des Wiederbeschaffungswerts. Beide Werte stehen im Gutachten." },
      { frage: "Brauche ich bei einem Kaskoschaden einen eigenen Gutachter?",
        antwort: "Meist nicht. Bei Kaskoschäden beauftragt in der Regel Ihre eigene Versicherung den Gutachter. Eine zweite, unabhängige Einschätzung ist möglich, die Kosten tragen Sie dann normalerweise selbst." },
      { frage: "Was kostet ein Wertgutachten?", mehr: ["wertgutachten/", "Mehr zum Wertgutachten"],
        antwort: "Das hängt vom Fahrzeug und vom Zweck ab. Ein Wertgutachten zahlen Sie selbst, weil es keinen Unfallgegner gibt. Fragen Sie vorher nach dem Preis, bevor Sie einen Termin ausmachen." },
    ],
  },
  {
    titel: "Ablauf",
    fragen: [
      { frage: "Darf ich das Auto vor dem Gutachten reparieren lassen?",
        antwort: "Besser nicht. Erst muss der Schaden dokumentiert sein, sonst fehlt Ihnen später der Beweis. Ist das Fahrzeug nicht mehr fahrbereit, rufen Sie an, bevor Sie etwas veranlassen." },
      { frage: "Wie läuft eine Besichtigung ab?",
        antwort: "Ich sehe mir das Fahrzeug an und fotografiere den Schaden aus allen nötigen Blickwinkeln, mit Maßstab für die Höhe über der Fahrbahn. Danach kalkuliere ich die Reparatur und ermittle die Werte. Halten Sie den Fahrzeugschein und die Daten des Unfallgegners bereit." },
      { frage: "Wie erreiche ich Sie am schnellsten?",
        antwort: `Per Telefon oder WhatsApp unter ${BETRIEB.telefon}, ${BETRIEB.zeitenLang}. Sie sprechen direkt mit mir, es gibt kein Callcenter. Die Erstanfrage ist kostenlos.` },
      { frage: "In welchem Gebiet sind Sie tätig?",
        antwort: `Mein Büro ist in der ${BETRIEB.strasse} in ${BETRIEB.ort}. Ich bin ${BETRIEB.region} tätig.` },
    ],
  },
  {
    titel: "Zur Person",
    fragen: [
      { frage: "Arbeiten Sie auch für Versicherungen?",
        antwort: "Nein. Ich arbeite für Fahrzeughalter, Anwälte und Gerichte, niemals im Auftrag einer Versicherung. Deshalb steht in meinem Gutachten, was der Schaden ist, nicht was eine Versicherung zahlen möchte." },
      { frage: "Welche Qualifikation haben Sie?", mehr: ["ueber-mich/", "Mein Werdegang"],
        antwort: "Ich bin gelernter Nutzfahrzeug-Mechatroniker und Ingenieur für Maschinenbau (B. Eng.). Danach war ich Qualitätsingenieur bei einem Premium-Automobilhersteller. Ich bin Prozessauditor nach VDA 6.3, DGQ-Qualitätsmanager und Elektrofachkraft für Hochvolt-Komponenten." },
    ],
  },
];

// Nur Fassung 2 (Unterseite v2/fragen/): weitere Fragen, die Leute bei der Suche stellen
export const GRUPPEN_MEHR = [
  {
    titel: "Wertminderung und Ausfall",
    fragen: [
      { frage: "Was ist die Wertminderung nach einem Unfall?", mehr: ["wertminderung/", "Wer die Wertminderung bekommt"],
        antwort: "Ein Unfallwagen bringt beim Verkauf weniger, auch wenn er fachgerecht repariert ist. Diesen Verlust nennt man merkantile Wertminderung. Bei einem unverschuldeten Unfall gehört er zum Schaden. Im Gutachten steht der Betrag, im Kostenvoranschlag nicht." },
      { frage: "Bekomme ich Geld, solange mein Auto in der Werkstatt steht?",
        antwort: "Nach einem unverschuldeten Unfall kommt entweder ein Mietwagen oder eine Entschädigung für den Nutzungsausfall in Frage. Beides richtet sich danach, wie lange das Auto ausfällt. Deshalb steht die Reparaturdauer im Gutachten." },
    ],
  },
  {
    titel: "Streit mit der Versicherung",
    fragen: [
      { frage: "Was tun, wenn die Versicherung das Gutachten kürzt?", mehr: ["gegengutachten/", "Kürzungen Posten für Posten"],
        antwort: "Lassen Sie den Prüfbericht der Versicherung prüfen, bevor Sie zustimmen. Oft gestrichen werden Stundensätze der Markenwerkstatt, Aufschläge auf Ersatzteile, der Transport zum Lackierer und das Mitlackieren angrenzender Teile. Der Bundesgerichtshof hat mehrere dieser Posten unter bestimmten Bedingungen anerkannt, die Urteile stehen weiter unten. Ich begründe technisch, was zur Reparatur gehört. Rechtliche Fragen klärt Ihr Anwalt." },
      { frage: "Muss ich den Gutachter der gegnerischen Versicherung nehmen?",
        antwort: "Nein. Sie dürfen nach einem unverschuldeten Unfall einen eigenen Gutachter beauftragen. Der Gutachter der Gegenseite arbeitet im Auftrag der Versicherung, die am Ende zahlen soll. Verlangt sie später eine eigene Besichtigung, sprechen Sie vorher mit Ihrem Anwalt." },
      { frage: "Was ist ein Gegengutachten?",
        antwort: "Ein Gegengutachten prüft ein vorhandenes Gutachten oder den Prüfbericht einer Versicherung. Wo etwas fehlt oder falsch angesetzt ist, begründe ich das schriftlich, als Stellungnahme oder als eigenes Gutachten." },
    ],
  },
  {
    titel: "Fahrzeuge",
    fragen: [
      { frage: "Begutachten Sie auch Elektro- und Hybridfahrzeuge?", mehr: ["elektroauto-hybrid/", "Elektroauto nach dem Unfall"],
        antwort: "Ja. Ich bin Elektrofachkraft für Hochvolt-Komponenten. Bei Hybrid- und Elektrofahrzeugen gehört die Hochvolttechnik zur Beurteilung dazu, etwa wenn nach einem Unfall unklar ist, ob Batterie oder Leitungen betroffen sind." },
      { frage: "Begutachten Sie auch Lkw, Wohnmobile und Anhänger?", mehr: ["nutzfahrzeuge-fuhrpark/", "Gutachten für Nutzfahrzeuge"],
        antwort: "Ja, Lkw, Transporter, Busse, Anhänger, Wohnmobile und Wohnwagen. Bei Nutzfahrzeugen zählt neben dem Schaden auch der Ausfall im Betrieb. Bei Wohnmobilen prüfe ich den Aufbau genauso wie das Fahrgestell, denn dort kann nach einem Schaden Wasser eindringen." },
    ],
  },
];

// Urteile, am Wortlaut oder in Fachquellen geprüft
export const URTEILE = [
  { name: "§ 249 BGB", was: "Wer den Schaden verursacht, muss den Zustand vor dem Unfall herstellen oder das Geld dafür zahlen. Darauf stützt sich auch der Anspruch auf die Gutachterkosten.", url: "https://www.gesetze-im-internet.de/bgb/__249.html" },
  { name: "BGH, 30. November 2004, VI ZR 365/03", was: "Bagatellgrenze: Bei rund 716 Euro Schaden durfte ein Gericht den Bagatellschaden verneinen.", url: "https://lexetius.com/2004,3154" },
  { name: "BGH, 7. Februar 2012, VI ZR 133/11", was: "Geteilte Schuld: Die Gutachterkosten werden wie der übrige Schaden nur nach der Haftungsquote ersetzt.", url: "https://www.otto-schmidt.de/news//schadensersatz-nach-verkehrsunfallen-bgh-entscheidet-sich-fur-quotelung-von-sachverstandigenkosten-2012-02-08.html" },
  { name: "BGH, 20. Oktober 2009, VI ZR 53/09", was: "Stundensätze: Wer nach Gutachten abrechnet, darf grundsätzlich die Sätze einer Markenwerkstatt ansetzen. Auf eine günstigere, gleichwertige Werkstatt darf die Versicherung nur verweisen, wenn das zumutbar ist.", url: "https://dejure.org/2009,17" },
  { name: "BGH, 7. Februar 2017, VI ZR 182/16", was: "Günstigere Werkstatt: Bei Autos bis drei Jahre ist der Verweis darauf in der Regel unzumutbar. Bei älteren kommt es darauf an, ob sie durchgehend in der Markenwerkstatt gewartet wurden.", url: "https://www.otto-schmidt.de/news//zur-zumutbarkeit-des-verweises-eines-geschadigten-auf-eine-gunstigere-reparaturmoglichkeit-in-einer-freien-fachwerkstatt-2017-03-14.html" },
  { name: "BGH, 25. September 2018, VI ZR 65/18", was: "Aufschläge auf Ersatzteile: Sie zählen auch ohne Reparatur zum Schaden, wenn sie in der Region üblich sind. Anders kann es sein, wenn die Versicherung eine gleichwertige Werkstatt ohne Aufschlag nennt.", url: "https://rewis.io/urteile/urteil/nvr-25-09-2018-vi-zr-6518/" },
  { name: "BGH, 17. September 2019, VI ZR 396/18", was: "Mitlackieren angrenzender Teile: Auch wer nach Gutachten abrechnet, kann diese Kosten verlangen, wenn sie nötig sind. Das Gericht muss es im Einzelfall prüfen.", url: "https://www.autohaus.de/nachrichten/autohandel/bgh-urteil-ersatz-von-beilackierungskosten-bei-fiktiver-abrechnung-2704409" },
];

export const ALLE_FRAGEN = GRUPPEN.flatMap((g) => g.fragen);
export const frage = (anfang) => {
  const f = ALLE_FRAGEN.find((x) => x.frage.startsWith(anfang));
  if (!f) throw new Error("Frage fehlt: " + anfang);
  return f;
};

/* ---------- Ablauf ---------- */
export const ABLAUF = [
  ["Anfrage", "Sie rufen an oder schreiben per WhatsApp. Wir klären, was passiert ist und welches Gutachten Sie brauchen. Die Erstanfrage ist kostenlos."],
  ["Besichtigung", "Ich sehe mir das Fahrzeug an und fotografiere den Schaden mit Maßstab, bevor repariert wird."],
  ["Gutachten", "Ich kalkuliere die Reparatur und ermittle Wertminderung, Wiederbeschaffungswert und Reparaturdauer. Alles nachvollziehbar begründet."],
  ["Regulierung", "Sie bekommen das Gutachten und reichen es bei der Versicherung des Unfallgegners oder über Ihren Anwalt ein."],
];

/* ---------- Wer zahlt? [Anteil Gegenseite in %, Knopf, eigene Seite, Erklärung]. Rechtslage: § 249 BGB, BGH VI ZR 133/11 ---------- */
export const LAGEN = [
  [100, "Der andere war schuld", "zahlt nichts", "Das Gutachten gehört zu Ihrem Schaden. Deshalb zahlt es die Haftpflichtversicherung des Unfallgegners, sobald der Schaden über einer Bagatelle liegt."],
  [50, "Beide haben Schuld", "Ihr Anteil an der Schuld", "Jede Seite zahlt so viel vom Gutachten, wie sie Schuld am Unfall hat. Schieben Sie den Regler auf den Anteil des Unfallgegners."],
  [0, "Ich war schuld", "Meist Ihre Kasko", "Mit Vollkasko beauftragt meist Ihre Versicherung den Gutachter. Eine eigene zweite Einschätzung zahlen Sie in der Regel selbst."],
  [0, "Kein Unfall, nur der Wert", "Sie als Auftraggeber", "Beim Wertgutachten gibt es keinen Unfallgegner. Den Preis erfahren Sie vorher."],
];

/* ---------- Fälle der Startseite: Foto, kurzer Name für die Leiste ---------- */
export const FAELLE = [
  ["toyota-corolla-heck-links", "Corolla, Achse"],
  ["bmw-x1-streifschaden", "BMW X1"],
  ["toyota-corolla-stossfaenger", "Corolla, Heck"],
  ["bmw-dellensegel-lack", "Delle im Lack"],
  ["audi-a6-heck-rechts", "Audi A6"],
];

/* ---------- Gebiet: Lage aus Koordinaten, Luftlinie wird beim Bauen gerechnet ---------- */
export const HEPPENHEIM = [49.641, 8.638];
export const ORTE = [
  ["Bensheim", 49.681, 8.618], ["Zwingenberg", 49.723, 8.611], ["Lorsch", 49.653, 8.568], ["Bürstadt", 49.643, 8.454],
  ["Lampertheim", 49.597, 8.471], ["Viernheim", 49.540, 8.578], ["Weinheim", 49.549, 8.665], ["Mannheim", 49.487, 8.466],
  ["Worms", 49.632, 8.359], ["Darmstadt", 49.873, 8.651], ["Heidelberg", 49.398, 8.672], ["Lindenfels", 49.684, 8.781],
  ["Fürth im Odenwald", 49.650, 8.783], ["Biblis", 49.691, 8.457],
];
