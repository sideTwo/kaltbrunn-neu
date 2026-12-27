// Baut die Seite des Ingenieurbüros Kaltbrunn (Kfz-Gutachter, Heppenheim), Konzept „Kamerafahrt“.
//
//   node _quelle/bauen.mjs                 baut ins Repo
//   node _quelle/bauen.mjs --ohne-avif DIR baut nach DIR und verweist nur auf WebP
//   node _quelle/bauen.mjs --live DIR      baut Fassung 2 als fertige Seite für ing-kaltbrunn.de nach DIR (Fassung 2 liegt dort
//                                          an der Wurzel, ohne noindex, mit Sitemap, robots.txt, llms.txt, 404 und .htaccess)
//
// Erzeugte HTML-Dateien nie von Hand ändern: Texte in daten.mjs, Startseite in start.mjs (Fassung 2: v2.mjs, Unterseiten seiten2.mjs), Impressum/Datenschutz in recht.mjs.
// Bricht ab bei fehlendem Bild, nicht genau einer <h1>, totem Anker oder totem internem Link.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { startseite } from "./start.mjs";
import { rechtSeiten } from "./recht.mjs";
import { startseite2, fragenseite2, MENUE2 } from "./v2.mjs";
import { UNTERSEITEN, VERZEICHNIS } from "./seiten2.mjs";
import { DOMAIN, BETRIEB, STAND, LEISTUNGEN, HEPPENHEIM, ORTE, esc, knopf, HOERER, WHATSAPP } from "./daten.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nurWebp = process.argv.includes("--ohne-avif");
// Die Vorschau im Repo bleibt immer noindex. Nur das Paket aus --live darf in die Suchmaschinen.
const LIVE = process.argv.includes("--live");
const nach = (schalter) => { const z = process.argv[process.argv.indexOf(schalter) + 1]; if (!z || z.startsWith("--")) throw new Error(schalter + " braucht einen Zielordner"); return path.resolve(z); };
const ZIEL = LIVE ? nach("--live") : nurWebp ? nach("--ohne-avif") : REPO;
if (LIVE && ZIEL === REPO) throw new Error("--live nicht ins Repo bauen");
const VORSCHAU = "https://sidetwo.github.io/kaltbrunn-neu/v2/", BASIS = LIVE ? DOMAIN : VORSCHAU; // Adressen für geteilte Links
const HEIM2 = LIVE ? "" : "v2/";
// Kurzer Fingerabdruck hinter CSS und JS, weil der Server sie ein Jahr im Speicher der Besucher lässt
const druck = (datei) => "?v=" + crypto.createHash("sha1").update(fs.readFileSync(path.join(REPO, datei))).digest("hex").slice(0, 8);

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
  const heim = fassung === 2 ? HEIM2 : "", basis = wurzel + heim;
  return { pfad, fassung, heim, basis: pfad === heim ? "" : basis, u, bild };
}

/* ---------- Kopf und Fuß ---------- */
const MENUE = [["#leistungen", "Leistungen"], ["#kosten", "Ablauf und Kosten"], ["#referenzen", "Referenzen"], ["#ueber-mich", "Über mich"], ["#kontakt", "Kontakt"]];
const menue = (s) => (s.fassung === 2 ? MENUE2 : MENUE);
const start = (s, anker = "") => (s.pfad !== s.heim ? (s.basis || "./") + anker : anker || "#oben");
// Menüpunkt der Fassung 2: eigene Seite, oder Anker. Kontakt gibt es auf jeder Seite
const punkt = (s, z) => (z.startsWith("#") ? (z === "#kontakt" && !s.recht ? z : start(s, z)) : s.basis + z);

function kopf(s) {
  const { u } = s;
  const punkte = menue(s).map(([z, n]) => `<li><a href="${s.fassung === 2 ? punkt(s, z) : start(s, z)}"${s.pfad === s.heim + z ? ' aria-current="page"' : ""}>${n}</a></li>`).join("");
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
    <span>© <span data-jahr>2026</span> ${BETRIEB.name}</span>
    <a href="${s.basis}impressum/">Impressum</a>
    <a href="${s.basis}datenschutz/">Datenschutz</a>
    <span class="fuss__von">Webseite von <a class="st-vermerk" href="https://sidetwo.de"><img class="st-logo" src="${s.u("bilder/sidetwo-s2.webp")}" alt="" width="72" height="72" loading="lazy"><span class="st-marke">side<b>Two</b></span></a></span>
  </div>`;
const leiste = `<div class="anrufleiste">
  <a href="${BETRIEB.telefonLink}">${HOERER}<span>Anrufen</span></a>
  <a href="${BETRIEB.whatsapp}">${WHATSAPP}<span>WhatsApp</span></a>
</div>`;

// Schluss der Fußzeile: der Name im Streifenmuster eines Dellenspiegels. Das SVG steht, bis lack.js übernimmt
const LACK = `<div class="lack"><div class="lack__feld"><svg viewBox="0 0 1344 336" aria-hidden="true"><defs><pattern id="lack-a" width="20" height="11" patternUnits="userSpaceOnUse"><path d="M0 2.75h20" stroke="#484c50" stroke-width="5.5"/></pattern><pattern id="lack-b" width="20" height="11" patternUnits="userSpaceOnUse"><path d="M0 2.75h20" stroke="#17191b" stroke-width="5.5"/><path d="M0 8.25h20" stroke="#edeff0" stroke-width="5.5"/></pattern></defs><path fill="url(#lack-a)" d="M-3000 0h7344v336h-7344z"/><text x="0" y="269" textLength="1344" lengthAdjust="spacingAndGlyphs" font-size="292" fill="url(#lack-b)">Kaltbrunn</text></svg><canvas aria-hidden="true"></canvas></div>
  <p class="rahmen">Im Streifenmuster fällt jede Delle auf. <span>Drücken Sie eine hinein.</span></p></div>`;

// Fußzeile der Fassung 2: alle Seiten verlinkt, damit Besucher und Suchmaschinen jede in einem Schritt erreichen
const spalte = (s, titel, ziele) => `<nav aria-label="${titel}"><p class="fuss__titel">${titel}</p><ul>${ziele.map(([z, n]) => `<li><a href="${s.basis}${z}"><span>${n}</span></a></li>`).join("")}</ul></nav>`;
const fuss2 = (s, x) => `<footer class="fuss fuss--kurz">
  <div class="rahmen fuss__innen">
    <div><img src="${s.u("bilder/logo-dunkel.svg")}" width="360" height="123" alt="Ingenieurbüro Kaltbrunn" loading="lazy">
      <address>${BETRIEB.inhaber}<br>${BETRIEB.strasse}<br>${BETRIEB.plz} ${BETRIEB.ort}<br><a href="${BETRIEB.telefonLink}">${BETRIEB.telefon}</a><br>${BETRIEB.zeiten}</address></div>
    ${spalte(s, "Gutachten", VERZEICHNIS.gutachten)}
    ${spalte(s, "Nach dem Unfall", VERZEICHNIS.wissen)}
    ${spalte(s, "Büro", VERZEICHNIS.buero)}
  </div>
  ${LACK}
  ${s.pfad === s.heim ? `<p class="rahmen fuss__hinweis">Der schwarze BMW X5 auf dem Fachwerkplatz ist ein Beispiel: Fotomontage, Schäden und Film mit KI erstellt, die Teile unter der Verkleidung sind ein vereinfachtes 3D-Modell. Die Fotos mit eingeblendetem Datum stammen aus echten Gutachten, Kennzeichen sind unkenntlich gemacht.</p>` : /offen-vorn/.test(x.inhalt) ? `<p class="rahmen fuss__hinweis">Der schwarze BMW X5 ist ein Beispiel: Fotomontage, Schäden mit KI erstellt, die Teile unter der Verkleidung sind ein vereinfachtes 3D-Modell.</p>` : ""}
  ${unten(s)}
</footer>
${leiste}`;

function fuss(s, x) {
  if (s.fassung === 2) return fuss2(s, x);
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

// Fassung 2: ausführlicher, damit Suchmaschinen und KI-Antworten Büro, Person und Leistungen sicher zuordnen.
// Nur Angaben, die auch sichtbar auf der Seite stehen. Keine Sterne: Google wertet eigene Bewertungen auf der eigenen Seite nicht.
const BUERO = DOMAIN + "#buero", PERSON = DOMAIN + "#nurettin-sogukcesme";
const nackt = (t) => t.replace(/<[^>]+>/g, "").replace(/&shy;/g, "").replace(/&nbsp;/g, " ");
const GEBIET = [BETRIEB.ort, ...ORTE.map(([o]) => o)].map((name) => ({ "@type": "City", name }));
const LEISTUNG2 = Object.fromEntries(VERZEICHNIS.gutachten.map(([z, n, t]) => [z, { "@type": "Service", "@id": DOMAIN + z + "#leistung", name: n, description: t, url: DOMAIN + z, provider: { "@id": BUERO }, areaServed: GEBIET }]));
const schema2 = (s, x) => {
  const url = DOMAIN + (x.pfad || ""), kennt = { "@id": PERSON }, buero = { "@id": BUERO };
  const blatt = { "@id": url + "#seite", url, name: nackt(x.titel), description: x.beschreibung, inLanguage: "de", dateModified: STAND.iso, isPartOf: { "@id": DOMAIN + "#website" }, publisher: buero };
  if (x.pfad) blatt.breadcrumb = { "@type": "BreadcrumbList", itemListElement: [["Startseite", DOMAIN], [nackt(x.name), url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) };
  if (x.zitate && x.zitate.length) blatt.citation = x.zitate.map((q) => ({ "@type": "CreativeWork", name: q.name, url: q.url }));
  const graph = [
    { ...Object.fromEntries(Object.entries(schema()).filter(([k]) => !["@context", "founder"].includes(k))), "@id": BUERO,
      description: "Unabhängiger Kfz-Gutachter in Heppenheim: Unfallgutachten, Wertgutachten, Gegengutachten, Nutzfahrzeuge und Wohnmobile.",
      logo: DOMAIN + "bilder/logo-hell.svg", image: DOMAIN + "bilder/teilen.jpg",
      geo: { "@type": "GeoCoordinates", latitude: HEPPENHEIM[0], longitude: HEPPENHEIM[1] }, sameAs: [BETRIEB.google], founder: kennt,
      areaServed: GEBIET, makesOffer: Object.values(LEISTUNG2).map((l) => ({ "@type": "Offer", itemOffered: { "@id": l["@id"], "@type": "Service", name: l.name } })) },
    { "@type": "Person", "@id": PERSON, name: BETRIEB.inhaber, alternateName: "Nuri", jobTitle: "Kfz-Gutachter, Kfz-Sachverständiger", worksFor: buero, url: DOMAIN + "ueber-mich/",
      hasCredential: [["degree", "Bachelor of Engineering Maschinenbau"], ["Berufsausbildung", "Nutzfahrzeug-Mechatroniker"], ["certificate", "Prozessauditor VDA 6.3"], ["certificate", "DGQ-Qualitätsmanager"], ["certificate", "Elektrofachkraft für Hochvolt-Komponenten"]].map(([c, name]) => ({ "@type": "EducationalOccupationalCredential", credentialCategory: c, name })),
      knowsAbout: ["Unfallgutachten", "Wertminderung", "Wiederbeschaffungswert", "Gegengutachten", "Karosserievermessung", "Nutzfahrzeuge", "Hochvolttechnik"] },
    { "@type": "WebSite", "@id": DOMAIN + "#website", url: DOMAIN, name: BETRIEB.name, alternateName: "Kfz-Gutachter Heppenheim", inLanguage: "de", publisher: buero },
  ];
  if (x.faq) graph.push({ "@type": "FAQPage", ...blatt, author: kennt, mainEntity: x.faq.map((f) => ({ "@type": "Question", name: f.frage, acceptedAnswer: { "@type": "Answer", text: nackt(f.antwort) } })) });
  else if (x.art === "Person") graph.push({ "@type": "ProfilePage", ...blatt, mainEntity: kennt });
  else if (x.art === "Faelle") graph.push({ "@type": "CollectionPage", ...blatt, author: kennt });
  else if (x.leistung) graph.push({ ...LEISTUNG2[x.pfad], serviceType: x.leistung }, { "@type": "WebPage", ...blatt, author: kennt, mainEntity: { "@id": url + "#leistung" } });
  else if (x.pfad) graph.push({ "@type": "Article", ...blatt, headline: nackt(x.h1 || x.name), author: kennt, image: BASIS_BILD });
  else graph.push({ "@type": "WebPage", ...blatt, about: buero });
  return { "@context": "https://schema.org", "@graph": graph };
};
const BASIS_BILD = DOMAIN + "bilder/teilen.jpg";

function seite(s, x) {
  const { u } = s, v = (d) => (s.fassung === 2 ? druck(d) : "");
  s.recht = !!x.recht;
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="${!LIVE ? "noindex, nofollow" : x.recht ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1"}"><title>${x.titel}</title>
<meta name="description" content="${esc(x.beschreibung)}"><meta name="theme-color" content="${s.fassung === 2 ? "#ffffff" : "#061230"}">${s.fassung === 2 ? `
${LIVE ? `<link rel="canonical" href="${DOMAIN}${s.pfad}">
` : ""}<meta property="og:type" content="website"><meta property="og:locale" content="de_DE"><meta property="og:site_name" content="${BETRIEB.name}"><meta property="og:title" content="${esc(x.titel)}"><meta property="og:description" content="${esc(x.beschreibung)}"><meta property="og:url" content="${BASIS}${s.pfad.slice(s.heim.length)}">
<meta property="og:image" content="${LIVE ? DOMAIN : VORSCHAU.replace("v2/", "")}bilder/teilen.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${u("favicon.svg")}" type="image/svg+xml">` : ""}
<link rel="preload" href="${u("schrift/sofia-sans-semi-condensed.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${u("schrift/host-grotesk.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u("stil.css")}${v("stil.css")}">${x.recht || x.ohneFilm ? "" : `<link rel="stylesheet" href="${u("hero.css")}${v("hero.css")}">`}<link rel="stylesheet" href="${u(s.heim + "seite.css")}${v("v2/seite.css")}">${x.recht ? "" : `
<script type="application/ld+json">${JSON.stringify(s.fassung === 2 ? schema2(s, x) : schema())}</script>`}</head>
<body class="${x.recht ? "recht" : x.ohneFilm ? "innen" : "start"}" id="oben">
<a class="springen" href="#inhalt">Zum Inhalt springen</a>
${kopf(s)}
<main id="inhalt">
${s.fassung === 2 ? x.inhalt.replace(/<h[1-3][\s\S]*?<\/h[1-3]>/g, (h) => h.replace(/(>[^<]*?)(Kfz-[A-ZÄÖÜ][a-zäöüß]+)/g, `$1<span class="fest_">$2</span>`)) : x.inhalt}
</main>
${fuss(s, x)}
${(x.skripte || []).map((d) => `<script src="${u(d)}${v(d === s.heim + "pfade.js" ? "v2/pfade.js" : d)}"></script>`).join("")}<script src="${u(s.heim + "seite.js")}${v("v2/seite.js")}"></script>${s.fassung === 2 ? `<script src="${u(s.heim + "lack.js")}${v("v2/lack.js")}"></script>` : ""}
</body></html>
`;
}

/* ---------- Bauen und prüfen ---------- */
const danke = (s) => ({ recht: true, titel: `Danke – ${BETRIEB.name}`, beschreibung: "Ihre Anfrage ist angekommen.", inhalt: `<div class="recht__band"><div class="rahmen"><h1>Danke, Ihre Anfrage ist da.</h1></div></div><div class="rahmen recht__text"><p>Ich melde mich bei Ihnen. Wenn es eilt, rufen Sie an: <a href="${BETRIEB.telefonLink}">${BETRIEB.telefon}</a>, ${BETRIEB.zeitenLang}.</p><p><a class="link" href="${s.basis || "./"}">Zur Startseite</a></p></div>` });
const FASSUNG2 = [["", startseite2], ...UNTERSEITEN, ["fragen/", fragenseite2], ["danke/", danke], ...rechtSeiten].map(([p, f]) => [HEIM2 + p, f, 2]);
const seiten = LIVE ? FASSUNG2 : [["", startseite, 1], ...rechtSeiten.map((x) => [...x, 1]), ...FASSUNG2];
const fehler = [], gebaut = [];
for (const [pfad, f, fassung] of seiten) {
  const s = kontext(pfad, fassung), x = f(s), html = seite(s, x), name = pfad || "Start";
  if ((html.match(/<h1/g) || []).length !== 1) fehler.push(`${name}: nicht genau eine h1`);
  if (fassung === 2 && !x.recht) {
    if (nackt(x.titel).length > 60) fehler.push(`${name}: Titel ${nackt(x.titel).length} Zeichen, höchstens 60`);
    if (x.beschreibung.length > 160 || x.beschreibung.length < 110) fehler.push(`${name}: Beschreibung ${x.beschreibung.length} Zeichen, 110 bis 160`);
    for (const g of gebaut) if (g.x.titel === x.titel || g.x.beschreibung === x.beschreibung) fehler.push(`${name}: Titel oder Beschreibung doppelt mit ${g.pfad}`);
  }
  const doppelt = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]).filter((id, i, a) => a.indexOf(id) !== i);
  if (doppelt.length) fehler.push(`${name}: id doppelt: ${doppelt.join(", ")}`);
  gebaut.push({ pfad, x, html, fassung });
  fs.mkdirSync(path.join(ZIEL, pfad), { recursive: true });
  fs.writeFileSync(path.join(ZIEL, pfad, "index.html"), html);
}
// Links und Anker auch über Seiten hinweg prüfen
const marken = new Map(gebaut.map((g) => [g.pfad, new Set([...g.html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))]));
for (const { pfad, html } of gebaut) for (const [, z] of html.matchAll(/ href="([^"]*)"/g)) {
  if (/^(https?:|tel:|mailto:)/.test(z)) continue;
  const [weg, anker] = z.split("#"), ziel = weg ? path.posix.join("/", pfad, weg.split("?")[0]).slice(1) : pfad;
  if (path.posix.basename(ziel).includes(".") ? !fs.existsSync(path.join(REPO, LIVE && /^(seite|pfade)\./.test(ziel) ? "v2/" + ziel : ziel)) : !marken.has(ziel)) fehler.push(`${pfad || "Start"}: Link ${z} führt ins Leere`);
  else if (anker && marken.has(ziel) && !marken.get(ziel).has(anker)) fehler.push(`${pfad || "Start"}: Anker ${z} fehlt`);
}
// Jede Inhaltsseite muss von mindestens einer anderen verlinkt sein (ohne Fußzeile)
for (const g of gebaut) if (g.fassung === 2 && !g.x.recht && g.x.pfad && !gebaut.some((h) => h !== g && h.fassung === 2 && h.x.inhalt.includes(g.x.pfad))) fehler.push(`${g.pfad}: von keiner anderen Seite verlinkt`);

/* ---------- Paket für den Server ---------- */
if (LIVE) {
  const oeffentlich = gebaut.filter((g) => !g.x.recht);
  const schreibe = (d, t) => fs.writeFileSync(path.join(ZIEL, d), t);
  const bilderIn = (html) => [...new Set([...html.matchAll(/<img src="(?:\.\.\/)*(bilder\/[^"]+\.webp)"/g)].map((m) => m[1]))].filter((b) => !/sidetwo/.test(b));
  schreibe("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${oeffentlich.map((g) => `  <url><loc>${DOMAIN}${g.pfad}</loc><lastmod>${STAND.iso}</lastmod>${bilderIn(g.html).map((b) => `<image:image><image:loc>${DOMAIN}${b}</image:loc></image:image>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
  schreibe("robots.txt", `# Suchmaschinen und KI-Suchen sind willkommen.\n${["*", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot-Extended"].map((n) => `User-agent: ${n}\nAllow: /\n`).join("\n")}\nSitemap: ${DOMAIN}sitemap.xml\n`);
  schreibe("llms.txt", `# ${BETRIEB.name}\n\n> Unabhängiger Kfz-Gutachter in ${BETRIEB.ort}: ${BETRIEB.inhaber}, Ingenieur für Maschinenbau (B. Eng.) und gelernter Nutzfahrzeug-Mechatroniker. Arbeitet für Fahrzeughalter, Anwälte und Gerichte, nie im Auftrag einer Versicherung.\n\n- Adresse: ${BETRIEB.strasse}, ${BETRIEB.plz} ${BETRIEB.ort}\n- Telefon und WhatsApp: ${BETRIEB.telefonIntl}, ${BETRIEB.zeitenLang}\n- E-Mail: ${BETRIEB.mail}\n- Gebiet: ${BETRIEB.region}\n- Google-Bewertungen: ${BETRIEB.bewertung.schnitt} von 5 bei ${BETRIEB.bewertung.anzahl} Bewertungen, Stand ${BETRIEB.bewertung.stand}\n\n## Seiten\n${oeffentlich.map((g) => `- [${nackt(g.x.name || "Startseite")}](${DOMAIN}${g.pfad}): ${nackt(g.x.text || g.x.beschreibung)}`).join("\n")}\n\nStand: ${STAND.text}\n`);
  // 404 kann unter jeder Adresse erscheinen: Pfade ab der Wurzel
  const s404 = kontext("404/", 2), h404 = seite(s404, { recht: true, titel: `Seite nicht gefunden – ${BETRIEB.name}`, beschreibung: "Diese Seite gibt es nicht.", inhalt: `<div class="recht__band"><div class="rahmen"><h1>Diese Seite gibt es nicht.</h1></div></div><div class="rahmen recht__text"><p>Vielleicht hat sich die Adresse geändert. Hier geht es weiter:</p><ul>${[["", "Startseite"], ...VERZEICHNIS.gutachten.slice(0, 3), ...VERZEICHNIS.wissen.slice(0, 2)].map(([z, n]) => `<li><a class="link" href="${s404.basis}${z}">${n}</a></li>`).join("")}</ul></div>` });
  schreibe("404.html", h404.replace(/(href|src|srcset)="([^"]*)"/g, (m, k, w) => `${k}="${w.replace(/(^|, )\.\.\//g, "$1/")}"`).replace(/<link rel="canonical"[^>]*>\n/, ""));
  // Gemeinsame Dateien, dazu nur die Bilder, die wirklich vorkommen
  const holen = (von, zu = von) => { fs.mkdirSync(path.dirname(path.join(ZIEL, zu)), { recursive: true }); fs.copyFileSync(path.join(REPO, von), path.join(ZIEL, zu)); };
  const teile = ["stil.css", "hero.css", "favicon.svg", "kontakt.php", ...new Set(gebaut.flatMap((g) => g.x.skripte || []).filter((d) => d !== "pfade.js"))];
  teile.forEach((d) => holen(d)); for (const d of ["seite.css", "seite.js", "lack.js", "pfade.js"]) holen("v2/" + d, d);
  holen("_quelle/htaccess", ".htaccess");
  const alles = [...gebaut.map((g) => g.html), ...[...teile, "v2/seite.css", "v2/seite.js", "v2/lack.js", "v2/pfade.js"].filter((d) => /\.(css|js)$/.test(d)).map((d) => fs.readFileSync(path.join(REPO, d), "utf8"))].join("\n");
  const handy = [...alles.matchAll(/bilder\/([\w-]+)\.(avif|webp|mp4|jpg)/g)].map((m) => `bilder/${m[1]}-handy.${m[2]}`).filter((d) => fs.existsSync(path.join(REPO, d)));
  for (const d of new Set([...[...alles.matchAll(/(?:bilder|schrift)\/[\w.-]+\.(?:avif|webp|svg|mp4|jpg|woff2)/g)].map((m) => m[0]), ...handy, "bilder/teilen.jpg"])) { if (!fs.existsSync(path.join(REPO, d))) fehler.push("Datei fehlt: " + d); else holen(d); }
}
if (fehler.length) { console.error(fehler.join("\n")); process.exit(1); }
for (const g of gebaut) console.log((g.pfad || "Start").padEnd(28), `${Math.round(g.html.length / 1024)} KB`.padStart(6), String(nackt(g.x.inhalt.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>/g, " ").replace(/<\/(p|li|h\d|td|th)>/g, " ")).split(/\s+/).filter(Boolean).length).padStart(5) + " Wörter");
