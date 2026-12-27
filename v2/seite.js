// Zweite Fassung der Startseite: Prüfstreifen, fertige Nachricht, Bewertungen, Rotstift, Fotografieren, Formular.
// Keine Scroll-Effekte: Bewegung nur über Ziehen, Tippen und einmal beim ersten Blick auf das Auto. Der Film steht in ../hero.js.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const de = (n) => Math.round(n).toLocaleString("de-DE"), daten = (id) => JSON.parse($(id).textContent);
  // Bewegung von a nach b in fester Zeit, sanft anlaufend und auslaufend. Gibt eine Funktion zum Abbrechen zurück
  function fahre(a, b, ms, bild, ende) {
    let raf = 0, t0 = 0; if (ruhig || a === b) { bild(b); ende && ende(); return () => {}; }
    const s = (t) => { t0 ||= t; const u = kl((t - t0) / ms), k = u < .5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2; bild(a + (b - a) * k); if (u < 1) raf = requestAnimationFrame(s); else ende && ende(); };
    raf = requestAnimationFrame(s); return () => cancelAnimationFrame(raf);
  }

  /* ---------- Kopf ---------- */
  const kopf = $(".kopf"), menueKnopf = $(".kopf__menue"), menue = $("#menue-mobil"), film = $(".gh");
  const menueZu = () => { menue.hidden = true; menueKnopf.setAttribute("aria-expanded", "false"); };
  menueKnopf.addEventListener("click", () => { menue.hidden = !menue.hidden; menueKnopf.setAttribute("aria-expanded", String(!menue.hidden)); });
  menue.addEventListener("click", (e) => { if (e.target.closest("a")) menueZu(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menue.hidden) { menueZu(); menueKnopf.focus(); } });
  document.addEventListener("click", (e) => { if (!menue.hidden && !e.target.closest(".kopf")) menueZu(); });
  if (film) new IntersectionObserver(([e]) => kopf.classList.toggle("fest", !e.isIntersecting), { rootMargin: "-80px 0px 0px" }).observe(film);
  $$("[data-jahr]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Pfeil: feine Kurve mit offener Spitze, dieselbe Form wie im Film ---------- */
  function weg([ax, ay], [zx, zy], bogen, k = 26) {
    const dx = zx - ax, dy = zy - ay, L = Math.hypot(dx, dy) || 1, qx = (ax + zx) / 2 - dy * bogen, qy = (ay + zy) / 2 + dx * bogen;
    let ux = zx - qx, uy = zy - qy; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; k = Math.min(k, L * .4);
    const q = k * .46, h = k * .62, P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    return `M${P(ax, ay)}Q${P(qx, qy)} ${P(zx, zy)}M${P(zx - ux * h - uy * q, zy - uy * h + ux * q)}L${P(zx, zy)}L${P(zx - ux * h + uy * q, zy - uy * h - ux * q)}`;
  }
  // Punkt im Foto (Prozent) → Punkt auf der Fläche, auch wenn object-fit: cover das Bild beschneidet
  function imFoto(img, x, y, zu) {
    const r = img.getBoundingClientRect(), b = +img.getAttribute("width"), h = +img.getAttribute("height"), s = Math.max(r.width / b, r.height / h);
    return [r.left - zu.left + (r.width - b * s) / 2 + b * s * x / 100, r.top - zu.top + (r.height - h * s) / 2 + h * s * y / 100];
  }
  const setze = (svg, d, neu) => { $$("path", svg).forEach((p) => p.setAttribute("d", d)); if (neu) { svg.classList.remove("neu"); void svg.getBoundingClientRect(); svg.classList.add("neu"); } };

  if (!$(".schau")) return; // Impressum, Datenschutz

  /* ---------- Prüfstreifen: p = Mitte im Bild (0–1) und zugleich auf dem Bildschirm. Ist das Bild breiter als der
     Bildschirm (Handy), fährt es gegenläufig mit, so bleibt der Streifen unter dem Finger ---------- */
  const S = $(".schau"), Z = daten("#zonen"), buehne = $(".schau__buehne", S), welt = $(".schau__welt", S), innen = $(".schau__innen", S), rand = $(".schau__rand", S), griff = $(".schau__schiene i", S), regler = $(".schau__schiene input", S), sagt = $(".schau__sagt", S), pfeil = $(":scope > .zeig", S), wahl = $$(".schau__wahl button", S);
  const schmal = matchMedia("(max-width: 1100px)");
  let zone = 0, p = Z[0].x / 100, V = 1, W = 1, H = 1, halb = .13, von = .4, halt = () => {}, zieht = false;
  const messe = () => { V = buehne.clientWidth; W = welt.offsetWidth; H = welt.offsetHeight; halb = schmal.matches ? kl(118 / W, .13, .2) : .13; von = schmal.matches ? halb : .4; }; // links davon steht der Titel
  const pfeilSetzen = (neu) => {
    const [zx, zy] = Z[zone].ziel, zu = S.getBoundingClientRect(), b = buehne.getBoundingClientRect(), t = sagt.getBoundingClientRect(), z = [zx / 100 * W - (W - V) * p, b.bottom - zu.top - H * (1 - zy / 100)];
    if (schmal.matches) { const seite = z[0] < V / 2 ? 1 : -1, x = kl(p * V + seite * 78, 34, V - 34); z[1] += 9; setze(pfeil, weg([x, t.top - zu.top + 36], z, seite * .2, 22), neu); }
    else { const a = [t.left - zu.left + t.width * (z[0] < t.left - zu.left + t.width / 2 ? .72 : .3), $("p", sagt).getBoundingClientRect().bottom - zu.top + 14]; setze(pfeil, weg(a, [z[0], z[1] - 12], a[0] > z[0] ? -.2 : .2, 28), neu); }
  };
  const lege = (neu) => {
    p = neu; const c = p * W, li = kl(c - halb * W, 0, W), re = kl(c + halb * W, 0, W), px = p * V;
    welt.style.transform = `translate3d(${-(W - V) * p}px, 0, 0)`; innen.style.clipPath = `inset(0 ${W - re}px 0 ${li}px)`; rand.style.transform = `translate3d(${li}px, 0, 0)`; rand.style.width = `${re - li}px`; griff.style.transform = `translate3d(${px}px, 0, 0)`;
    sagt.style.transform = schmal.matches ? "" : `translate3d(${li}px, 0, 0)`; sagt.style.width = schmal.matches ? "" : `${re - li}px`;
  };
  const imStreifen = () => Math.abs(Z[zone].ziel[0] / 100 - p) < halb - .025;
  const texte = () => {
    const z = Z[zone]; $("h3", sagt).textContent = z.titel; $("p", sagt).textContent = z.text; regler.value = zone; regler.setAttribute("aria-valuetext", z.tab);
    wahl.forEach((b, i) => b.setAttribute("aria-pressed", String(i === zone))); $$(".sicht", S).forEach((s) => s.classList.toggle("da", s.dataset.sicht === z.sicht));
  };
  const ruhe = (neu) => { S.classList.add("ruht"); pfeilSetzen(neu); };
  function zeige(n, ms = 620) {
    halt(); S.classList.remove("ruht"); const wechsel = n !== zone; zone = n; if (wechsel) { texte(); nachricht(); }
    halt = fahre(p, kl(Z[n].x / 100, von, 1 - halb), ms, lege, () => ruhe(true));
  }
  wahl.forEach((b, i) => b.addEventListener("click", () => zeige(i))); regler.addEventListener("input", () => zeige(+regler.value));
  const naechste = () => { let n = zone, d = 9; Z.forEach((z, i) => { const w = Math.abs(z.x / 100 - p); if (z.sicht === Z[zone].sicht && w < d) { d = w; n = i; } }); return n; };
  const unter = (e) => { const r = S.getBoundingClientRect(); lege(kl((e.clientX - r.left) / V, von, 1 - halb)); const n = naechste(); if (n !== zone) { zone = n; texte(); nachricht(); } S.classList.toggle("ruht", imStreifen()); if (imStreifen()) pfeilSetzen(); };
  let ab = null;
  for (const el of [buehne, griff]) {
    el.addEventListener("pointerdown", (e) => { if (e.button) return; halt(); zieht = true; ab = [e.clientX, p, el === griff || Math.abs(e.clientX - S.getBoundingClientRect().left - p * V) < halb * W]; el.setPointerCapture(e.pointerId); S.classList.add("zieht", "benutzt"); });
    el.addEventListener("pointermove", (e) => { if (!zieht) return; if (ab[2]) unter({ clientX: e.clientX + (ab[1] * V + S.getBoundingClientRect().left - ab[0]) }); else if (Math.abs(e.clientX - ab[0]) > 5) unter(e); });
    const los = (e) => {
      if (!zieht) return; zieht = false; S.classList.remove("zieht");
      if (e.type === "pointerup" && Math.abs(e.clientX - ab[0]) < 6 && !ab[2]) { const x = (e.clientX - S.getBoundingClientRect().left) / V; let n = zone, d = 9; Z.forEach((z, i) => { const w = Math.abs(z.x / 100 - x); if (z.sicht === Z[zone].sicht && w < d) { d = w; n = i; } }); zeige(n); }
      else if (!imStreifen()) zeige(naechste(), 420); else ruhe(false);
    };
    el.addEventListener("pointerup", los); el.addEventListener("pointercancel", los);
  }

  /* ---------- Fertige Nachricht: Auswahl im Satz und Stelle am Auto gehören zusammen ---------- */
  const M = $(".satz"), wo = $('[name="stelle"]', M), schuld = $('[name="schuld"]', M), fahrt = $('[name="fahrt"]', M), wer = daten("#schuld"), senden = $(".satz__wa", M), faelle = $$(".satz__fall", M), form = $(".st-form", M);
  let fall = 0;
  const fallPfeil = (neu) => {
    const f = faelle[fall], zu = f.getBoundingClientRect(), k = $("figcaption", f).getBoundingClientRect(), z = imFoto($("img", f), ...f.dataset.zeigt.split(",").map(Number), zu), mitte = k.left - zu.left + k.width / 2;
    setze($(".zeig", f), weg([kl(z[0] + (z[0] > mitte ? -90 : 90), k.left - zu.left + 34, k.right - zu.left - 34), k.top - zu.top - 9], [z[0], z[1] + 8], z[0] > mitte ? .22 : -.22, 26), neu);
  };
  function nachricht() {
    if (wo.selectedIndex !== zone) wo.selectedIndex = zone;
    $$(".wort", M).forEach((w) => { $("span", w).textContent = $("select", w).value; });
    const text = `Guten Tag, mein Auto hat einen Schaden ${wo.value}. ${schuld.value}. ${fahrt.value}. Wann können Sie es sich ansehen?`;
    senden.href = `${senden.dataset.nummer}?text=${encodeURIComponent(text)}`; form.elements.nachricht.value = text; $(".satz__zahlt span", M).textContent = wer[schuld.selectedIndex];
    if (fall !== zone) { fall = zone; faelle.forEach((f, i) => { f.hidden = i !== fall; f.classList.toggle("neu", i === fall); }); fallPfeil(true); }
  }
  wo.addEventListener("change", () => zeige(wo.selectedIndex)); for (const s of [schuld, fahrt]) s.addEventListener("change", nachricht);

  /* ---------- Nuri, Bewertungen, Rotstift ---------- */
  const portraet = $(".nuri__bild"), ruf = $(".nuri__ruf");
  const nuriPfeil = () => {
    const zu = portraet.getBoundingClientRect(), r = ruf.getBoundingClientRect(), neben = r.left > zu.right;
    setze($(".zeig", portraet), neben ? weg([r.left - zu.left - 6, r.top - zu.top + 14], [zu.width + 9, zu.height * .42], .24, 18) : weg([r.left - zu.left + 74, r.top - zu.top - 8], [zu.width * .4, zu.height + 11], .26, 22));
  };
  const lob = $$(".lob__wahl button"); lob.forEach((b, i) => b.addEventListener("click", () => { lob.forEach((x, j) => { x.setAttribute("aria-pressed", String(i === j)); const q = $(`#lob-${j}`); q.hidden = i !== j; q.classList.toggle("neu", i === j); }); }));
  const zeilen = $$(".stift__blatt button"), stand = $(".stift__stand");
  zeilen.forEach((b) => { const s = $("small", b), alt = s.textContent; b.addEventListener("click", () => { const an = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(an)); s.textContent = an ? b.dataset.doch : alt; const n = zeilen.filter((x) => x.getAttribute("aria-pressed") === "true").length; stand.textContent = n ? "Genau das prüfe ich in Ihrem Fall." : "Tippen Sie eine Zeile an."; }); });

  /* ---------- Schluss: Schaden fotografieren, Foto fliegt ins Gutachten, Betrag kommt dazu ---------- */
  const A = $(".akte"), sucher = $$(".sucher", A), posten = $$(".papier li", A), summe = $(".papier__summe strong", A), name = $(".papier__name", A), alle = $(".akte__alle", A), hoert = $(".akte__sagt", A);
  let gemacht = new Set(), betrag = 0, zaehler = () => {}, runde = 0; const labels = sucher.map((s) => s.getAttribute("aria-label"));
  const zaehle = (nach) => { zaehler(); zaehler = fahre(betrag, nach, 600, (v) => { betrag = v; summe.textContent = `${de(v)} €`; }); };
  const leeren = () => { runde++; gemacht = new Set(); zaehler(); betrag = 0; summe.textContent = "0 €"; posten.forEach((l) => l.classList.add("leer")); name.classList.add("leer"); sucher.forEach((s, i) => { s.classList.remove("fertig", "blitz"); s.setAttribute("aria-label", labels[i]); }); alle.textContent = "Alle auf einmal"; hoert.textContent = ""; };
  const klick = (i) => {
    if (gemacht.has(i)) return; gemacht.add(i); const s = sucher[i], l = posten[i], r = s.getBoundingClientRect(), z = $(".papier__foto", l).getBoundingClientRect(), diese = runde;
    s.classList.add("fertig", "blitz"); s.setAttribute("aria-label", `${labels[i].replace(" fotografieren", "")} fotografiert, ${de(+l.dataset.betrag)} Euro`);
    const an = () => { if (diese !== runde) return; l.classList.remove("leer"); let soll = 0; gemacht.forEach((n) => { if (!posten[n].classList.contains("leer")) soll += +posten[n].dataset.betrag; }); zaehle(soll); if (gemacht.size === posten.length && !posten.some((x) => x.classList.contains("leer"))) { name.classList.remove("leer"); alle.textContent = "Noch einmal"; hoert.textContent = `Gutachten fertig, Schadenhöhe ${de(soll)} Euro.`; } };
    if (ruhig) return an();
    const f = new Image(); f.src = $("img", l).src; f.className = "flug"; f.alt = ""; f.style.width = `${r.width}px`; f.style.height = `${r.height}px`; document.body.append(f);
    const k = z.width / r.width;
    f.animate([{ transform: `translate(${r.left}px, ${r.top}px)`, offset: 0 }, { transform: `translate(${r.left - 6}px, ${r.top - 12}px) rotate(-2deg)`, offset: .3, easing: "cubic-bezier(.5, 0, .2, 1)" }, { transform: `translate(${z.left}px, ${z.top}px) scale(${k})`, offset: 1 }], { duration: 760, easing: "ease-out", fill: "forwards" }).finished.then(() => { f.remove(); an(); }, () => f.remove());
  };
  leeren(); sucher.forEach((s, i) => s.addEventListener("click", () => klick(i)));
  alle.addEventListener("click", () => { if (gemacht.size === posten.length) return leeren(); const offen = posten.map((_, i) => i).filter((i) => !gemacht.has(i)), diese = runde; offen.forEach((i, n) => setTimeout(() => { if (diese === runde) klick(i); }, ruhig ? 0 : n * 170)); });

  /* ---------- Einrichten und bei neuer Größe nachziehen ---------- */
  const alles = () => { messe(); if (!zieht) lege(kl(p, von, 1 - halb)); if (S.classList.contains("ruht")) pfeilSetzen(); fallPfeil(); nuriPfeil(); };
  rand.style.left = sagt.style.left = 0; messe(); texte(); nachricht();
  if (ruhig) { lege(kl(p, von, 1 - halb)); ruhe(false); }
  else { lege(1 - halb); const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); if (!S.classList.contains("benutzt") && !S.classList.contains("ruht")) zeige(zone, 1500); }, { threshold: .55 }); o.observe(buehne); }
  alles(); document.fonts?.ready.then(alles); addEventListener("load", alles); if (window.ResizeObserver) { let b = 0; new ResizeObserver(() => { cancelAnimationFrame(b); b = requestAnimationFrame(alles); }).observe($("main")); }

  /* ---------- Rückruf (Standard: Brain/04 Standards/Kontaktformular-Standard.md) ---------- */
  const status = $(".st-form__status", form), melde = (text, ok) => { status.textContent = text; status.hidden = false; status.classList.toggle("st-form__status--fehler", !ok); };
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (!form.checkValidity()) { melde("Bitte füllen Sie Name, Telefon und die Einwilligung aus.", false); $(":invalid", form).focus(); return; }
    if (/github\.io$|^localhost$|^127\./.test(location.hostname)) { melde("Das ist die Vorschau der neuen Seite. Das Formular sendet erst, wenn sie live ist. Bitte rufen Sie an.", false); return; }
    const knopf = $('button[type="submit"]', form); knopf.disabled = true;
    try {
      const antwort = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { "X-Requested-With": "fetch" }, credentials: "same-origin" });
      const d = await antwort.json().catch(() => ({ ok: false, text: "Das Formular konnte gerade nicht gesendet werden. Bitte rufen Sie kurz an." })); melde(d.text, d.ok);
      if (d.ok) $$("label, button", form).forEach((el) => { el.hidden = true; }); else knopf.disabled = false;
    } catch { melde("Keine Verbindung. Bitte versuchen Sie es erneut oder rufen Sie an.", false); knopf.disabled = false; }
  });
})();
