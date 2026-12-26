// Ingenieurbüro Kaltbrunn: Kopf, Pfeile, Kostenrechner, Fälle, Karte, Schaden wegwischen, Formular.
// Keine Scroll-Effekte: Bewegung nur über Zeit, Maus, Tippen und Klick. Der Film steht in hero.js.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Annäherung nach Zeit, nicht nach Bildern: gleich schnell auf jedem Bildschirm
  const naeher = (ist, soll, t, tau, nah) => { const d = soll - ist; return ruhig || Math.abs(d) < nah ? soll : ist + d * (1 - Math.exp(-t / tau)); };
  const de = (n) => Math.round(n).toLocaleString("de-DE");

  /* ---------- Kopf ---------- */
  const kopf = $(".kopf"), menueKnopf = $(".kopf__menue"), menue = $("#menue-mobil"), film = $(".gh");
  const menueZu = () => { menue.hidden = true; menueKnopf.setAttribute("aria-expanded", "false"); };
  menueKnopf.addEventListener("click", () => { menue.hidden = !menue.hidden; menueKnopf.setAttribute("aria-expanded", String(!menue.hidden)); });
  menue.addEventListener("click", (e) => { if (e.target.closest("a")) menueZu(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menue.hidden) { menueZu(); menueKnopf.focus(); } });
  document.addEventListener("click", (e) => { if (!menue.hidden && !e.target.closest(".kopf")) menueZu(); });
  if (film) new IntersectionObserver(([e]) => kopf.classList.toggle("fest", !e.isIntersecting), { rootMargin: "-80px 0px 0px" }).observe(film);
  $$("[data-jahr]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Pfeil: feine Kurve mit offener Spitze, dieselbe Form wie im Film ----------
     von, nach: Punkte; bogen: Auslenkung als Anteil der Länge, Vorzeichen = Seite */
  function weg([ax, ay], [zx, zy], bogen, k = 26) {
    const dx = zx - ax, dy = zy - ay, L = Math.hypot(dx, dy) || 1, qx = (ax + zx) / 2 - dy * bogen, qy = (ay + zy) / 2 + dx * bogen;
    let ux = zx - qx, uy = zy - qy; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; k = Math.min(k, L * .4);
    const q = k * .46, h = k * .62, P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    return `M${P(ax, ay)}Q${P(qx, qy)} ${P(zx, zy)}M${P(zx - ux * h - uy * q, zy - uy * h + ux * q)}L${P(zx, zy)}L${P(zx - ux * h + uy * q, zy - uy * h - ux * q)}`;
  }
  // Punkt im Foto (Prozent) → Punkt auf der Fläche, auch wenn object-fit: cover das Bild beschneidet
  function imFoto(img, x, y, zu) {
    const r = img.getBoundingClientRect(), b = +img.getAttribute("width"), h = +img.getAttribute("height"), s = Math.max(r.width / b, r.height / h);
    const [px, py] = getComputedStyle(img).objectPosition.split(" ").map(parseFloat);
    return [r.left - zu.left + (r.width - b * s) * px / 100 + b * s * x / 100, r.top - zu.top + (r.height - h * s) * py / 100 + h * s * y / 100];
  }
  // Startpunkt am Rand des Zettels, auf der Seite, die dem Ziel zugewandt ist
  function vomRand(el, [zx, zy], zu) {
    const r = el.getBoundingClientRect(), l = r.left - zu.left, o = r.top - zu.top, re = l + r.width, u = o + r.height;
    if (zx > re + 20) return [re + 8, kl(zy, o + 26, u - 26)];
    if (zx < l - 20 && !(zy > u + 60 && zx > l - 90)) return [l - 8, kl(zy, o + 26, u - 26)];
    return zy > u ? [kl(zx, l + 34, re - 34), u + 8] : [kl(zx, l + 34, re - 34), o - 8];
  }
  const NS = "http://www.w3.org/2000/svg";
  function ebene(el) { let s = $(":scope > .zeig", el); if (!s) { s = document.createElementNS(NS, "svg"); s.setAttribute("class", "zeig"); s.setAttribute("aria-hidden", "true"); s.innerHTML = '<path class="zeig__k" pathLength="1"/><path pathLength="1"/>'; el.append(s); } return s; }
  const setze = (svg, d, neu) => { $$("path", svg).forEach((p) => p.setAttribute("d", d)); if (neu) { svg.classList.remove("neu"); void svg.getBoundingClientRect(); svg.classList.add("neu"); } };

  // Feste Pfeile: Zettel mit data-zeigt (Punkt im Foto, %) oder data-ziel (Element)
  const feste = $$("[data-zeigt], [data-ziel]").map((el) => ({ el, feld: el.closest(".art a, .ablauf__bild, .person__bild") })).filter((x) => x.feld);
  const zeichneFeste = () => feste.forEach(({ el, feld }) => {
    const zu = feld.getBoundingClientRect(); let z, neben = false;
    if (el.dataset.zeigt) z = imFoto($("img", feld), ...el.dataset.zeigt.split(",").map(Number), zu);
    else { const r = $(el.dataset.ziel, feld).getBoundingClientRect(), n = el.className === "person__ruf" && el.getBoundingClientRect().left > r.right, [sx, sy] = n ? [100, 30] : (el.dataset.stelle || "88,50").split(",").map(Number); neben = n; z = [r.left - zu.left + r.width * sx / 100 + (n ? 10 : 0), r.top - zu.top + r.height * sy / 100 + (sy === 100 ? 12 : 0)]; }
    let a = vomRand(el, z, zu); if (neben) { const t = el.getBoundingClientRect(); a = [t.left - zu.left + 52, t.top - zu.top - 9]; } setze(ebene(feld), Math.hypot(z[0] - a[0], z[1] - a[1]) < 24 ? "" : weg(a, z, +el.dataset.bogen || .2)); // zu dicht: kein Stummel
  });

  /* ---------- Leistung angetippt → Betreff im Formular ist schon gewählt ---------- */
  const form = $(".st-form");
  $$("[data-betreff]").forEach((a) => a.addEventListener("click", () => { form.elements.betreff.selectedIndex = +a.dataset.betreff; }));

  /* ---------- Wer zahlt? ---------- */
  const kosten = $(".kosten"); let anteil = 100, ziel = 100, eigen = "", zeichneKosten = () => {};
  if (kosten) {
    const [gegner, wir] = $$(".zahler", kosten), pfade = $$(".kosten__pfeile path", kosten), mappe = $(".mappe", kosten), buehne = $(".kosten__buehne", kosten), regler = $(".kosten__regler", kosten), schieber = $("input", regler); let raf = 0;
    zeichneKosten = () => {
      const zu = buehne.getBoundingClientRect(), m = mappe.getBoundingClientRect(), unten = m.top > gegner.getBoundingClientRect().bottom - 10;
      [[gegner, anteil], [wir, 100 - anteil]].forEach(([k, p], i) => {
        k.style.setProperty("--a", p / 100); $("strong span", k).textContent = Math.round(p);
        const r = k.getBoundingClientRect();
        const a = unten ? [r.left - zu.left + r.width / 2, r.bottom - zu.top + 8] : [r.right - zu.left + 8, r.top - zu.top + r.height / 2];
        const z = unten ? [m.left - zu.left + m.width * (i ? .74 : .26), m.top - zu.top - 8] : [m.left - zu.left - 12, m.top - zu.top + m.height * (i ? .66 : .34)];
        pfade[i].setAttribute("d", weg(a, z, (unten ? .2 : -.2) * (i ? -1 : 1), 30)); pfade[i].style.strokeWidth = p ? 2.5 + p * .04 : 0; pfade[i].style.opacity = p ? 1 : 0;
      });
    };
    let zuletzt = 0; const lauf = (t) => { anteil = naeher(anteil, ziel, Math.min(120, zuletzt ? t - zuletzt : 16), 95, .6); zeichneKosten(); zuletzt = anteil === ziel ? 0 : t; raf = zuletzt ? requestAnimationFrame(lauf) : 0; };
    const waehle = (r) => { regler.hidden = r.value !== "1"; ziel = r.value === "1" ? +schieber.value : +r.dataset.anteil; eigen = r.dataset.eigen; $("small", wir).textContent = eigen; $(".kosten__antwort .lead", kosten).textContent = r.dataset.text; if (!raf) raf = requestAnimationFrame(lauf); };
    $$('input[name="lage"]', kosten).forEach((r) => { r.addEventListener("change", () => waehle(r)); if (r.checked) { waehle(r); } });
    schieber.addEventListener("input", () => { ziel = +schieber.value; if (!raf) raf = requestAnimationFrame(lauf); });
  }

  /* ---------- Referenzen: Fälle laufen durch wie im Film. Taktgeber füllt die Linie über dem Namen ---------- */
  const F = $(".faelle"); let zeichneFall = () => {};
  if (F) {
    const TAKT = 4200, bilder = $$(".faelle__bild", F), karten = $$(".faelle__karte", F), reiter = $$('[role="tab"]', F), svg = $(":scope > .zeig", F), steuer = $(".faelle__steuer", F);
    const punkte = bilder.map((b) => b.dataset.punkte.split(" ").map((p) => p.split(",").map(Number)));
    let fall = 0, n = 0, uhr = 0, laeuft = !ruhig, sichtbar = false, zeiger = false, letzte = 0, raf = 0;
    const balken = () => reiter.forEach((r, i) => r.style.setProperty("--voll", i < fall ? 1 : i > fall ? 0 : laeuft ? (n + uhr / TAKT) / punkte[fall].length : 1));
    zeichneFall = (neu) => {
      const zu = F.getBoundingClientRect(), z = imFoto($("img", bilder[fall]), ...punkte[fall][n], zu), k = karten[fall].getBoundingClientRect(), b = $$("button", karten[fall])[n].getBoundingClientRect(), bild = bilder[fall].getBoundingClientRect();
      const hub = new DOMMatrix(getComputedStyle(karten[fall]).transform).m42, oben = k.top - hub >= bild.bottom - 60; // Handy: Zettel liegt unter dem Foto
      const a = oben ? [kl(z[0] + (z[0] > k.width / 2 ? -70 : 70), k.left - zu.left + 40, k.right - zu.left - 40), k.top - hub - zu.top - 9] : [k.right - zu.left + 9, b.top - hub - zu.top + b.height / 2];
      setze(svg, weg(a, z, oben ? (z[0] > k.width / 2 ? .22 : -.22) : z[1] < a[1] ? -.24 : .2, oben ? 22 : 28), neu);
    };
    const zeige = (f, p) => {
      const wechsel = f !== fall; fall = f; n = p; uhr = 0;
      if (wechsel) {
        bilder.forEach((b, i) => b.classList.toggle("da", i === f)); karten.forEach((k, i) => { k.hidden = i !== f; k.classList.toggle("neu", i === f); });
        reiter.forEach((r, i) => { r.setAttribute("aria-selected", String(i === f)); r.tabIndex = i === f ? 0 : -1; });
      }
      $$("button", karten[f]).forEach((b, i) => b.classList.toggle("an", i === p)); balken(); zeichneFall(true);
    };
    const takt = (t) => { raf = 0; const dt = Math.min(80, t - letzte); letzte = t; if (!laeuft || !sichtbar || document.hidden) return; if (!zeiger) uhr += dt; if (uhr >= TAKT) n + 1 < punkte[fall].length ? zeige(fall, n + 1) : zeige((fall + 1) % bilder.length, 0); else balken(); raf = requestAnimationFrame(takt); };
    const los = () => { if (!raf && laeuft && sichtbar) { letzte = performance.now(); raf = requestAnimationFrame(takt); } };
    const halt = (an) => { laeuft = !an; F.classList.toggle("haelt", an); steuer.setAttribute("aria-label", an ? "Durchlauf starten" : "Durchlauf anhalten"); balken(); los(); };
    reiter.forEach((r, i) => { r.addEventListener("click", () => zeige(i, 0)); r.addEventListener("keydown", (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); const j = (i + s + reiter.length) % reiter.length; zeige(j, 0); reiter[j].focus(); } }); });
    karten.forEach((k, f) => $$("button", k).forEach((b, p) => { b.addEventListener("click", () => { halt(true); zeige(f, p); }); b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && p !== n) zeige(f, p); }); }));
    const feld = $(".faelle__karten", F); feld.addEventListener("pointerenter", (e) => { zeiger = e.pointerType === "mouse"; }); feld.addEventListener("pointerleave", () => { zeiger = false; });
    steuer.addEventListener("click", () => halt(laeuft)); if (ruhig) { steuer.hidden = true; F.classList.add("haelt"); }
    new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; los(); }, { threshold: .25 }).observe(F); document.addEventListener("visibilitychange", los);
    balken();
  }

  /* ---------- Gebiet: Pfeil von Heppenheim zum Ort ---------- */
  const plan = $(".gebiet__plan"); if (plan) {
    const orte = $$(".plan__ort", plan), pfeil = $(".plan__pfeil", plan), karte = $(".gebiet__karte");
    const zu = (g, neu = true) => {
      orte.forEach((o) => o.classList.toggle("an", o === g)); const x = +g.dataset.x, y = +g.dataset.y, L = Math.hypot(x, y), a = 16 / L, z = 1 - 13 / L;
      $("path", pfeil).setAttribute("d", weg([x * a, y * a], [x * z, y * z], (x < 0) === (y > 0) ? .2 : -.2, 18)); $("b", karte).textContent = g.dataset.ort; $("i", karte).textContent = g.dataset.km;
      if (neu) { pfeil.classList.remove("neu"); void pfeil.getBoundingClientRect(); pfeil.classList.add("neu"); }
    };
    orte.forEach((g) => { g.addEventListener("click", () => zu(g)); g.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !g.classList.contains("an")) zu(g); }); g.addEventListener("focus", () => { if (!g.classList.contains("an")) zu(g); }); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); zu(g); } }); });
    zu(orte.find((o) => o.classList.contains("an")), false);
  }

  /* ---------- Schaden wegwischen: Jede Stelle, die der Griff passiert, zieht ihren Betrag ab ---------- */
  const W = $(".wisch"); if (W) {
    const buehne = $(".wisch__buehne", W), regler = $(".wisch__regler", W), zahl = $(".wisch__summe strong", W), gross = $("img", buehne);
    const STELLEN = [[41, 5870], [50, 11240], [60, 6420], [79, 5460], [90, 3480]]; // Lage im großen Bild in %, Beträge wie auto.js
    const handy = () => /handy/.test(gross.currentSrc); const imBild = (x) => (handy() ? (x - 25) / .75 : x);
    let w = handy() ? 13 : 22, summe = 32470, soll = 32470, raf = 0, zieht = false;
    let zuletzt = 0; const zaehle = (t) => { summe = naeher(summe, soll, Math.min(120, zuletzt ? t - zuletzt : 16), 110, 12); zahl.textContent = `${de(summe)} €`; zuletzt = summe === soll ? 0 : t; raf = zuletzt ? requestAnimationFrame(zaehle) : 0; };
    const stelle = (x) => {
      w = kl(x, 0, 100); W.style.setProperty("--w", `${w}%`); regler.value = w; const r = buehne.getBoundingClientRect();
      soll = STELLEN.reduce((s, [p, b]) => s + (imFoto(gross, imBild(p), 50, r)[0] / r.width * 100 < w ? 0 : b), 0);
      regler.setAttribute("aria-valuetext", `Schadenhöhe ${de(soll)} Euro`); if (!raf && soll !== summe) raf = requestAnimationFrame(zaehle);
    };
    const nach = (e) => { const r = buehne.getBoundingClientRect(); stelle((e.clientX - r.left) / r.width * 100); };
    buehne.addEventListener("pointerdown", (e) => { if (e.button) return; const r = buehne.getBoundingClientRect(), weit = Math.abs(e.clientX - r.left - w / 100 * r.width) > 50; buehne.classList.toggle("weich", weit); zieht = true; buehne.classList.add("zieht"); W.classList.add("benutzt"); buehne.setPointerCapture(e.pointerId); if (weit || e.pointerType === "mouse") nach(e); });
    buehne.addEventListener("pointermove", (e) => { if (!zieht) return; buehne.classList.remove("weich"); nach(e); });
    for (const t of ["pointerup", "pointercancel"]) buehne.addEventListener(t, () => { zieht = false; buehne.classList.remove("zieht"); });
    regler.addEventListener("input", () => { buehne.classList.add("weich"); W.classList.add("benutzt"); stelle(+regler.value); });
    const richten = () => stelle(w); gross.complete ? richten() : gross.addEventListener("load", () => { if (!W.classList.contains("benutzt")) w = handy() ? 13 : 22; richten(); }); addEventListener("resize", richten);
  }

  /* ---------- Pfeile bei neuer Größe und nach dem Laden der Schriften neu setzen ---------- */
  const alles = () => { zeichneFeste(); zeichneKosten(); zeichneFall(); };
  alles(); document.fonts?.ready.then(alles); addEventListener("load", alles); if (window.ResizeObserver) { let b = 0; new ResizeObserver(() => { cancelAnimationFrame(b); b = requestAnimationFrame(alles); }).observe($("main")); }

  /* ---------- Kontaktformular (Standard: Brain/04 Standards/Kontaktformular-Standard.md) ---------- */
  if (form) {
    const status = $(".st-form__status", form), zeige = (text, ok) => { status.textContent = text; status.hidden = false; status.classList.toggle("st-form__status--fehler", !ok); };
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); const tel = form.elements.telefon.value.trim(), mail = form.elements.email.value.trim();
      if (!form.checkValidity() || (!tel && !mail)) { const erstes = $(":invalid", form) || form.elements.telefon; zeige(!tel && !mail && form.checkValidity() ? "Bitte geben Sie Telefon oder E-Mail an, damit ich Sie erreiche." : "Bitte füllen Sie Name, Nachricht und die Einwilligung aus.", false); erstes.focus(); return; }
      if (/github\.io$|^localhost$|^127\./.test(location.hostname)) { zeige("Das ist die Vorschau der neuen Seite. Das Formular sendet erst, wenn sie live ist. Bitte rufen Sie an.", false); return; }
      const senden = $('button[type="submit"]', form); senden.disabled = true;
      try {
        const antwort = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { "X-Requested-With": "fetch" }, credentials: "same-origin" });
        const daten = await antwort.json().catch(() => ({ ok: false, text: "Das Formular konnte gerade nicht gesendet werden. Bitte rufen Sie kurz an." })); zeige(daten.text, daten.ok);
        if (daten.ok) $$("label, .formular__reihe, .formular__hinweis, button", form).forEach((el) => { el.hidden = true; }); else senden.disabled = false;
      } catch { zeige("Keine Verbindung. Bitte versuchen Sie es erneut oder rufen Sie an.", false); senden.disabled = false; }
    });
  }
})();
