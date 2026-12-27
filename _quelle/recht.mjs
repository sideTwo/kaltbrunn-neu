// Impressum und Datenschutz (Texte aus dem Repo ing-kaltbrunn übernommen, an diese Seite angepasst).
import { BETRIEB, STAND } from "./daten.mjs";

const blatt = (h1, titel, beschreibung, inhalt) => ({ recht: true, titel: `${titel} – ${BETRIEB.name}`, beschreibung, inhalt: `<div class="recht__band"><div class="rahmen"><h1>${h1}</h1></div></div>
<div class="rahmen recht__text">
${inhalt}
</div>` });

const BILDER1 = `  <p>Die Fotos unter „Referenzen“ und beim Ablauf stammen aus eigenen Gutachten des Ingenieurbüros Kaltbrunn. Kennzeichen sind unkenntlich gemacht.</p>
  <p>Der schwarze BMW X5 auf dem Fachwerkplatz ist ein Beispiel (Fotomontage aus Bildern von Pexels). Seine Schäden und die Fahrt um das Heck sind mit KI erstellt. Lkw: Foto von Malte Luk, Wohnmobil: Foto von Othmane Ettalbi, beide über Pexels.</p>`;
const BILDER2 = `  <p>Die Fotos mit eingeblendetem Datum stammen aus eigenen Gutachten des Ingenieurbüros Kaltbrunn. Kennzeichen sind unkenntlich gemacht.</p>
  <p>Der schwarze BMW X5 auf dem Fachwerkplatz ist ein Beispiel (Fotomontage aus Bildern von Pexels). Seine Schäden und die Fahrt um das Heck sind mit KI erstellt, die Teile unter der Verkleidung sind ein vereinfachtes 3D-Modell und zeigen nicht die genaue Bauweise.</p>
  <p>Lkw und Wohnmobil auf den Leistungsseiten sind Symbolfotos von Pexels: Malte Luk (Lkw), Othmane Ettalbi (Wohnmobil).</p>`;

const impressum = (s) => blatt("Impressum", "Impressum", "Impressum des Ingenieurbüros Kaltbrunn, Heppenheim.", `  <h2>Angaben gemäß § 5 DDG</h2>
  <p>${BETRIEB.name}<br>Inhaber: ${BETRIEB.inhaber}<br>${BETRIEB.strasse}<br>${BETRIEB.plz} ${BETRIEB.ort}</p>
  <h2>Kontakt</h2>
  <p>Telefon: <a href="${BETRIEB.telefonLink}">${BETRIEB.telefonIntl}</a><br>E-Mail: <a href="mailto:${BETRIEB.mail}">${BETRIEB.mail}</a></p>
  <h2>Berufsbezeichnung</h2>
  <p>Ingenieur (B. Eng. Maschinenbau), verliehen in der Bundesrepublik Deutschland. Tätigkeit als freier Kfz-Sachverständiger.</p>
  <h2>Verantwortlich für den Inhalt</h2>
  <p>${BETRIEB.inhaber}, Anschrift wie oben.</p>
  <h2>Verbraucherstreitbeilegung</h2>
  <p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
  <h2>Haftung für Inhalte und Links</h2>
  <p>Die Inhalte dieser Seiten wurden mit Sorgfalt erstellt. Die Hinweise zu Recht und Kosten sind allgemein und ersetzen keine Rechtsberatung. Für Inhalte verlinkter fremder Seiten sind deren Betreiber verantwortlich.</p>
  <h2>Bilder</h2>
${s.fassung === 2 ? BILDER2 : BILDER1}
  <h2>Gestaltung und Umsetzung</h2>
  <p><a href="https://sidetwo.de">sideTwo</a></p>`);

const datenschutz = (s) => blatt("Datenschutzerklärung", "Datenschutz", "Datenschutzerklärung des Ingenieurbüros Kaltbrunn.", `  <h2>1. Verantwortlicher</h2>
  <p>${BETRIEB.name}, ${BETRIEB.inhaber}, ${BETRIEB.strasse}, ${BETRIEB.plz} ${BETRIEB.ort}<br>Telefon: ${BETRIEB.telefonIntl} · E-Mail: <a href="mailto:${BETRIEB.mail}">${BETRIEB.mail}</a></p>
  <h2>2. Das Wichtigste in Kürze</h2>
  <p>Diese Website verwendet kein Tracking, setzt keine Cookies und lädt beim Aufruf nichts von fremden Servern, auch keine Schriften und keine Karten. Deshalb gibt es kein Cookie-Banner.</p>
  <h2>3. Hosting und Server-Logfiles</h2>
  <p>Die Website wird bei der ALL-INKL.COM – Neue Medien Münnich, Inhaber René Münnich, Hauptstraße 68, 02742 Friedersdorf, gehostet. Beim Aufruf verarbeitet der Server technisch notwendige Daten (IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browser), um die Seite auszuliefern und die Sicherheit zu gewährleisten (Art. 6 Abs. 1 lit. f DSGVO). Mit dem Hoster besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.</p>
  <h2>4. Kontaktaufnahme</h2>
  <p>Wenn Sie das ${s.fassung === 2 ? "Rückruf-Formular nutzen, werden Ihr Name und Ihre Telefonnummer" : "Anfrageformular nutzen, werden Ihre Angaben (Name, Telefon, E-Mail, Fahrzeug, Anliegen, Nachricht)"} an unseren Server übertragen und von dort per E-Mail an uns geschickt. Wir verwenden sie nur zur Bearbeitung Ihrer Anfrage (Art. 6 Abs. 1 lit. b DSGVO). Es wird kein externer Dienst eingesetzt.</p>
  <p>Zum Schutz vor Missbrauch speichern wir kurzzeitig einen nicht umkehrbaren Hashwert Ihrer IP-Adresse, um zu viele Anfragen in kurzer Zeit zu begrenzen. Er wird nach spätestens einer Stunde gelöscht (Art. 6 Abs. 1 lit. f DSGVO).</p>
  <p>Rufen Sie uns an oder schreiben Sie eine E-Mail, verarbeiten wir Ihre Angaben ebenfalls nur zur Bearbeitung Ihres Anliegens. Wir löschen sie, sobald sie nicht mehr erforderlich sind und keine gesetzlichen Aufbewahrungspflichten bestehen.</p>
  <h2>5. WhatsApp und Links zu Google</h2>
  <p>Die Knöpfe „WhatsApp schreiben“, „Alle auf Google ansehen“ und „Route planen“ sind einfache Links. Erst wenn Sie darauf tippen, öffnet sich der jeweilige Dienst. Dann gelten die Datenschutzbestimmungen der WhatsApp Ireland Ltd. bzw. der Google Ireland Ltd.</p>
  <h2>6. Ihre Rechte</h2>
  <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch (Art. 15–21 DSGVO). Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel beim Hessischen Beauftragten für Datenschutz und Informationsfreiheit in Wiesbaden.</p>
  <p><small>Stand: ${STAND.text}</small></p>`);

export const rechtSeiten = [["impressum/", impressum], ["datenschutz/", datenschutz]];
