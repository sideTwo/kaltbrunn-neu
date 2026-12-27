// Baut die Seite des Ingenieurbüros Kaltbrunn (Kfz-Gutachter, Heppenheim), Konzept „Kamerafahrt“.
//
//   node _quelle/bauen.mjs                 baut ins Repo
//   node _quelle/bauen.mjs --ohne-avif DIR baut nach DIR und verweist nur auf WebP
//
// Erzeugte HTML-Dateien nie von Hand ändern: Texte in daten.mjs, Startseite in start.mjs, Impressum/Datenschutz in recht.mjs.
// Bricht ab bei fehlendem Bild, nicht genau einer <h1>, totem Anker oder totem internem Link.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { startseite } from "./start.mjs";
import { rechtSeiten } from "./recht.mjs";
import { startseite2, fragenseite2, MENUE2 } from "./v2.mjs";
import { DOMAIN, BETRIEB, STAND, LEISTUNGEN, HEPPENHEIM, ORTE, esc, knopf, HOERER, WHATSAPP } from "./daten.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nurWebp = process.argv.includes("--ohne-avif");
const ZIEL = nurWebp ? path.resolve(process.argv[process.argv.indexOf("--ohne-avif") + 1]) : REPO;

// LIVE = false: Vorschau auf GitHub Pages bleibt aus Suchmaschinen draußen. Beim Livegang auf true und neu bauen.
const LIVE = false;

/* ---------- Bilder: Breiten und Maße aus bilder/ ---------- */
const BILDER = {};
for (const datei of fs.readdirSync(path.join(REPO, "bilder"))) {
  const m = datei.match(/^(.+)-(\d+)\.webp$/);
  if (m) (BILDER[m[1]] ||= []).push(+m[2]);
}
for (const k in BILDER) BILDER[k].sort((a, b) => a - b);
function masse(datei) {
  const b = fs.readFileSync(datei), typ = b.toString("ascii", 12, 16);
  if (typ === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (typ === "VP8L") { const x = b.readUInt32LE(21); return [(x & 0x3fff) + 1, ((x >> 14) & 0x3fff) + 1]; }
  if (typ === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  throw new Error("Unbekanntes WebP: " + datei);
}

// fassung 2 liegt im Ordner v2/ und nutzt Bilder, Schriften, Grundlage und Hero der ersten mit
function kontext(pfad, fassung = 1) {
  const wurzel = "../".repeat(pfad.split("/").filter(Boolean).length);
  const u = (ziel = "") => wurzel + ziel || "./";
  const satz = (name, ext) => BILDER[name].map((w) => `${u(`bilder/${name}-${w}.${ext}`)} ${w}w`).join(", ");
  // handy: eigener Ausschnitt für schmale Bildschirme
  const bild = (name, { alt = "", sizes = "100vw", handy = "", attr = "" } = {}) => {
    for (const n of [name, handy].filter(Boolean)) if (!BILDER[n]) throw new Error("Bild fehlt: " + n);
    const max = BILDER[name].at(-1), [w, h] = masse(path.join(REPO, "bilder", `${name}-${max}.webp`));
    const quelle = (n, ext, media = "") => `<source${media ? ` media="${media}"` : ""} type="image/${ext}" srcset="${satz(n, ext)}" sizes="${sizes}">`;
    const quellen = [];
    if (handy) { if (!nurWebp) quellen.push(quelle(handy, "avif", "(max-width: 860px)")); quellen.push(quelle(handy, "webp", "(max-width: 860px)")); }
    if (!nurWebp) quellen.push(quelle(name, "avif"));
    return `<picture>${quellen.join("")}<img src="${u(`bilder/${name}-${max}.webp`)}" srcset="${satz(name, "webp")}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"${attr ? " " + attr : ""}></picture>`;
  };
  const heim = fassung === 2 ? "v2/" : "", basis = wurzel + heim;
  return { pfad, fassung, heim, basis: pfad === heim ? "" : basis, u, bild };
}

/* ---------- Kopf und Fuß ---------- */
const MENUE = [["#leistungen", "Leistungen"], ["#kosten", "Ablauf und Kosten"], ["#referenzen", "Referenzen"], ["#ueber-mich", "Über mich"], ["#kontakt", "Kontakt"]];
const menue = (s) => (s.fassung === 2 ? MENUE2 : MENUE);
const start = (s, anker = "") => (s.pfad !== s.heim ? (s.basis || "./") + anker : anker || "#oben");

function kopf(s) {
  const { u } = s;
  const punkte = menue(s).map(([z, n]) => `<li><a href="${start(s, z)}">${n}</a></li>`).join("");
  return `<header class="kopf">
  <div class="rahmen kopf__innen">
    <a class="kopf__logo" href="${start(s)}"><img class="kopf__dunkel" src="${u("bilder/logo-dunkel.svg")}" width="360" height="123" alt="Ingenieurbüro Kaltbrunn – zur Startseite"><img class="kopf__hell" src="${u("bilder/logo-hell.svg")}" width="360" height="123" alt="" aria-hidden="true"></a>
    <nav class="nav" aria-label="Hauptmenü"><ul>${punkte}</ul></nav>
    ${knopf({ href: BETRIEB.telefonLink, ico: HOERER, art: "knopf--klein kopf__tel", text: BETRIEB.telefon })}
    <button class="kopf__menue" type="button" aria-expanded="false" aria-controls="menue-mobil">Menü<i></i></button>
  </div>
  <nav class="menue-mobil" id="menue-mobil" aria-label="Menü" hidden>
    <ul>${punkte}${s.fassung === 2 ? "" : `<li><a href="${start(s, "#fragen")}">Häufige Fragen</a></li>`}</ul>
  </nav>
</header>`;
}

const unten = (s) => `<div class="rahmen fuss__unten">
    <span>© <span data-jahr>2026</span> ${BETRIEB.name}</span>${s.fassung === 2 ? `
    <a href="${s.basis}fragen/">Fragen und Antworten</a>` : ""}
    <a href="${s.basis}impressum/">Impressum</a>
    <a href="${s.basis}datenschutz/">Datenschutz</a>
    <span class="fuss__von">Webseite von <a class="st-vermerk" href="https://sidetwo.de"><img class="st-logo" src="${s.u("bilder/sidetwo-s2.webp")}" alt="" width="72" height="72" loading="lazy"><span class="st-marke">side<b>Two</b></span></a></span>
  </div>`;
const leiste = `<div class="anrufleiste">
  <a href="${BETRIEB.telefonLink}">${HOERER}<span>Anrufen</span></a>
  <a href="${BETRIEB.whatsapp}">${WHATSAPP}<span>WhatsApp</span></a>
</div>`;

// Kontakt steht direkt darüber, deshalb nur Logo, Bildhinweis, Fragenseite und Pflichtlinks
const fuss2 = (s) => `<footer class="fuss fuss--kurz">
  <div class="rahmen fuss__innen">
    <img src="${s.u("bilder/logo-dunkel.svg")}" width="360" height="123" alt="Ingenieurbüro Kaltbrunn" loading="lazy">
    ${s.pfad !== s.heim ? `<address>${BETRIEB.strasse}, ${BETRIEB.plz} ${BETRIEB.ort}</address>` : `<p>Der schwarze BMW X5 auf dem Fachwerkplatz ist ein Beispiel: Fotomontage, Schäden und Film mit KI erstellt, die Teile unter der Verkleidung sind ein vereinfachtes 3D-Modell. Die Fotos mit eingeblendetem Datum stammen aus echten Gutachten, Kennzeichen sind unkenntlich gemacht.</p>`}
  </div>
  ${unten(s)}
</footer>
${leiste}`;

function fuss(s) {
  if (s.fassung === 2) return fuss2(s);
  const { u } = s;
  return `<footer class="fuss">
  <div class="rahmen fuss__innen">
    <div class="fuss__block fuss__marke">
      <img src="${u("bilder/logo-dunkel.svg")}" width="360" height="123" alt="Ingenieurbüro Kaltbrunn" loading="lazy">
      <address>${BETRIEB.inhaber}, ${BETRIEB.abschluss}<br>${BETRIEB.strasse}<br>${BETRIEB.plz} ${BETRIEB.ort}</address>
    </div>
    <div class="fuss__block">
      <p class="fuss__titel">Erreichbar ${BETRIEB.zeiten}</p>
      <ul><li><a href="${BETRIEB.telefonLink}">Telefon ${BETRIEB.telefon}</a></li><li><a href="${BETRIEB.whatsapp}">WhatsApp schreiben</a></li><li><a href="mailto:${BETRIEB.mail}">${BETRIEB.mail}</a></li></ul>
    </div>
    <nav class="fuss__block" aria-label="Seite">
      <p class="fuss__titel">Auf dieser Seite</p>
      <ul>${MENUE.slice(0, 4).map(([z, n]) => `<li><a href="${start(s, z)}">${n}</a></li>`).join("")}</ul>
    </nav>
    <div class="fuss__block fuss__bilder">
      <p class="fuss__titel">Zu den Bildern</p>
      <p>Der schwarze BMW X5 auf dem Fachwerkplatz ist ein Beispiel: Fotomontage, Schäden und Film mit KI erstellt. Die Fotos unter „Referenzen“ stammen aus echten Gutachten.</p>
    </div>
  </div>
  ${unten(s)}
</footer>
${leiste}`;
}

const schema = () => ({
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: BETRIEB.name, alternateName: BETRIEB.auchGenannt, url: DOMAIN, telephone: BETRIEB.telefonIntl, email: BETRIEB.mail,
  address: { "@type": "PostalAddress", streetAddress: BETRIEB.strasse, postalCode: BETRIEB.plz, addressLocality: BETRIEB.ort, addressRegion: "Hessen", addressCountry: "DE" },
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" }],
  founder: { "@type": "Person", name: BETRIEB.inhaber, jobTitle: BETRIEB.beruf },
  makesOffer: LEISTUNGEN.map((l) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: l.name } })),
});

// Fassung 2: ausführlicher, damit Suchmaschinen und KI-Antworten Büro, Person und Leistungen sicher zuordnen
const BUERO = DOMAIN + "#buero", PERSON = DOMAIN + "#nurettin-sogukcesme";
const nackt = (t) => t.replace(/<[^>]+>/g, "").replace(/&shy;/g, "").replace(/&nbsp;/g, " ");
const schema2 = (s, x) => ({ "@context": "https://schema.org", "@graph": [
  { ...Object.fromEntries(Object.entries(schema()).filter(([k]) => !["@context", "founder"].includes(k))), "@id": BUERO,
    description: "Unabhängiger Kfz-Gutachter in Heppenheim an der Bergstraße: Unfallgutachten, Wertgutachten, Gegengutachten, Nutzfahrzeuge und Wohnmobile.",
    geo: { "@type": "GeoCoordinates", latitude: HEPPENHEIM[0], longitude: HEPPENHEIM[1] }, sameAs: [BETRIEB.google], founder: { "@id": PERSON },
    areaServed: [BETRIEB.ort, ...ORTE.map(([o]) => o)].map((name) => ({ "@type": "City", name })),
    makesOffer: LEISTUNGEN.map((l) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: l.name, description: l.kurz } })) },
  { "@type": "Person", "@id": PERSON, name: BETRIEB.inhaber, alternateName: "Nuri", jobTitle: "Kfz-Gutachter, Kfz-Sachverständiger", worksFor: { "@id": BUERO },
    hasCredential: [["degree", "Bachelor of Engineering Maschinenbau"], ["Berufsausbildung", "Nutzfahrzeug-Mechatroniker"], ["certificate", "Prozessauditor VDA 6.3"], ["certificate", "DGQ-Qualitätsmanager"], ["certificate", "Elektrofachkraft für Hochvolt-Komponenten"]].map(([c, name]) => ({ "@type": "EducationalOccupationalCredential", credentialCategory: c, name })),
    knowsAbout: ["Unfallgutachten", "Wertminderung", "Wiederbeschaffungswert", "Gegengutachten", "Karosserievermessung", "Nutzfahrzeuge", "Hochvolttechnik"] },
  x.faq ? { "@type": "FAQPage", "@id": DOMAIN + "fragen/#seite", url: DOMAIN + "fragen/", name: nackt(x.titel), inLanguage: "de", dateModified: STAND.iso, author: { "@id": PERSON }, publisher: { "@id": BUERO },
    mainEntity: x.faq.map((f) => ({ "@type": "Question", name: f.frage, acceptedAnswer: { "@type": "Answer", text: nackt(f.antwort) } })) }
    : { "@type": "WebPage", "@id": DOMAIN + "#seite", url: DOMAIN, name: nackt(x.titel), inLanguage: "de", dateModified: STAND.iso, about: { "@id": BUERO } },
] });

function seite(s, x) {
  const { u } = s;
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="${LIVE && !x.recht ? "index, follow, max-image-preview:large" : "noindex, nofollow"}"><title>${x.titel}</title>
<meta name="description" content="${esc(x.beschreibung)}"><meta name="theme-color" content="${s.fassung === 2 ? "#fbfbfa" : "#061230"}">
<link rel="preload" href="${u("schrift/sofia-sans-semi-condensed.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${u("schrift/host-grotesk.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u("stil.css")}">${x.recht || x.ohneFilm ? "" : `<link rel="stylesheet" href="${u("hero.css")}">`}<link rel="stylesheet" href="${u(s.heim + "seite.css")}">${x.recht ? "" : `
<script type="application/ld+json">${JSON.stringify(s.fassung === 2 ? schema2(s, x) : schema())}</script>`}</head>
<body class="${x.recht ? "recht" : x.ohneFilm ? "innen" : "start"}" id="oben">
<a class="springen" href="#inhalt">Zum Inhalt springen</a>
${kopf(s)}
<main id="inhalt">
${s.fassung === 2 ? x.inhalt.replace(/<h[1-3][\s\S]*?<\/h[1-3]>/g, (h) => h.replace(/(>[^<]*?)(Kfz-[A-ZÄÖÜ][a-zäöüß]+)/g, `$1<span class="fest_">$2</span>`)) : x.inhalt}
</main>
${fuss(s)}
${(x.skripte || []).map((d) => `<script src="${u(d)}"></script>`).join("")}<script src="${u(s.heim + "seite.js")}"></script>
</body></html>
`;
}

/* ---------- Bauen und prüfen ---------- */
const seiten = [["", startseite, 1], ...rechtSeiten.map((x) => [...x, 1]), ["v2/", startseite2, 2], ["v2/fragen/", fragenseite2, 2], ...rechtSeiten.map(([p, f]) => ["v2/" + p, f, 2])];
const fehler = [];
for (const [pfad, f, fassung] of seiten) {
  const s = kontext(pfad, fassung), html = seite(s, f(s));
  if ((html.match(/<h1/g) || []).length !== 1) fehler.push(`${pfad || "Start"}: nicht genau eine h1`);
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [, z] of html.matchAll(/ href="([^"]*)"/g)) {
    if (z.startsWith("#")) { if (!ids.has(z.slice(1))) fehler.push(`${pfad || "Start"}: Anker ${z} fehlt`); }
    else if (!/^(https?:|tel:|mailto:)/.test(z)) {
      const ziel = path.posix.join("/", pfad, z.split("#")[0]).slice(1);
      if (!ziel.includes(".") ? !seiten.some(([p]) => p === ziel) : !fs.existsSync(path.join(REPO, ziel))) fehler.push(`${pfad || "Start"}: Link ${z} führt ins Leere`);
    }
  }
  fs.mkdirSync(path.join(ZIEL, pfad), { recursive: true });
  fs.writeFileSync(path.join(ZIEL, pfad, "index.html"), html);
  console.log(`${pfad || "Start"}: ${Math.round(html.length / 1024)} KB`);
}
if (fehler.length) { console.error(fehler.join("\n")); process.exit(1); }
