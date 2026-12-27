// Zweite Fassung der Startseite: Prüfstreifen, fertige Nachricht, Bewertungen, Formular.
// Keine Scroll-Effekte: Bewegung nur als Antwort auf Maus, Tippen und Tastatur und einmal beim ersten Blick auf das Auto. Der Film steht in ../hero.js.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const daten = (id) => JSON.parse($(id).textContent);
  // Bewegung von a nach b in fester Zeit, sanft anlaufend und auslaufend. Gibt eine Funktion zum Abbrechen zurück
  function fahre(a, b, ms, bild, ende) {
    let raf = 0, t0 = 0; if (ruhig || a === b) { bild(b); ende && ende(); return () => {}; }
    const s = (t) => { t0 ||= t; const u = kl((t - t0) / ms), k = u < .5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2; bild(a + (b - a) * k); if (u < 1) raf = requestAnimationFrame(s); else ende && ende(); };
    raf = requestAnimationFrame(s); return () => cancelAnimationFrame(raf);
  }

  /* ---------- Kopf ---------- */
  const kopf = $(".kopf"), menueKnopf = $(".kopf__menue"), menue = $("#menue-mobil");
  const menueZu = () => { menue.hidden = true; menueKnopf.setAttribute("aria-expanded", "false"); };
  menueKnopf.addEventListener("click", () => { menue.hidden = !menue.hidden; menueKnopf.setAttribute("aria-expanded", String(!menue.hidden)); });
  menue.addEventListener("click", (e) => { if (e.target.closest("a")) menueZu(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menue.hidden) { menueZu(); menueKnopf.focus(); } });
  document.addEventListener("click", (e) => { if (!menue.hidden && !e.target.closest(".kopf")) menueZu(); });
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

  /* ---------- Große Nummer: jede Ziffer doppelt, unter der Maus rollen sie einmal durch ---------- */
  const tel = $(".melden__tel");
  if (tel) { const z = tel.textContent; tel.setAttribute("aria-label", z); tel.innerHTML = [...z].map((c, i) => (/\d/.test(c) ? `<span class="rolle" aria-hidden="true" style="--n:${i}"><b>${c}</b><b>${c}</b></span>` : c)).join(""); }

  if (!$(".schau")) return; // alles Weitere gibt es nur auf der Startseite

  /* ---------- Weitere Gutachten: Die Zeile unter der Maus holt ihr Foto. Am Handy steht das Foto über der Liste, dort bleibt es, wie es ist ---------- */
  {
    const bild = $(".weitere__bild"), zeilen = $$(".weitere__liste li"), breit = matchMedia("(min-width: 1101px)"), text = $("figcaption", bild), buehne = document.createElement("div"); let da = -1, schichten = null;
    const erst = $("picture", bild), satz0 = document.createElement("span"); buehne.className = "weitere__buehne"; erst.before(buehne); buehne.append(erst); satz0.append(...text.childNodes); text.append(satz0);
    const lade = () => { schichten ||= zeilen.map((li) => { const [p, s] = [...$("template", li).content.cloneNode(true).children]; p.className = "weitere__foto"; $("img", p).loading = "eager"; /* verdeckt würde „lazy“ nie laden */ s.hidden = true; buehne.append(p); text.append(s); return { li, p, s }; }); };
    const zeige = (n) => {
      if (n === da || !breit.matches) return; lade(); const neu = schichten[n], vorher = schichten[da]; da = n; satz0.hidden = true;
      schichten.forEach((x, i) => { x.li.classList.toggle("da", i === n); x.s.hidden = i !== n; x.s.classList.toggle("neu", i === n); if (x !== vorher && x !== neu) x.p.classList.remove("alt", "neu"); });
      if (vorher) { vorher.p.classList.remove("neu"); vorher.p.classList.add("alt"); } neu.p.classList.remove("alt", "neu");
      const los = () => { if (da !== n) return; void neu.p.offsetWidth; neu.p.classList.add("neu"); }; $("img", neu.p).decode().then(los, los);
    };
    zeilen.forEach((li, i) => { li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") zeige(i); }); li.addEventListener("focusin", () => zeige(i)); });
    $(".weitere__liste").addEventListener("pointerenter", () => { if (breit.matches) lade(); }, { once: true });
  }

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

  /* ---------- Bewertungen ---------- */
  const lob = $$(".lob__wahl button"), gleiter = $(".lob__gleiter"); let lobWar = 0;
  const gleite = (sofort) => { const b = lob[lobWar]; gleiter.style.transition = sofort ? "none" : ""; gleiter.style.width = b.offsetWidth + "px"; gleiter.style.height = b.offsetHeight + "px"; gleiter.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`; if (sofort) void gleiter.offsetWidth; };
  lob.forEach((b, i) => b.addEventListener("click", () => { lob.forEach((x, j) => { x.setAttribute("aria-pressed", String(i === j)); const q = $(`#lob-${j}`); q.hidden = i !== j; q.classList.toggle("neu", i === j); q.classList.toggle("rueck", i < lobWar); }); lobWar = i; gleite(); }));
  $(".lob__wahl").classList.add("gleitet"); gleite(true); document.fonts?.ready.then(() => gleite(true)); if (window.ResizeObserver) new ResizeObserver(() => gleite(true)).observe($(".lob__wahl"));

  /* ---------- Einrichten und bei neuer Größe nachziehen ---------- */
  const alles = () => { messe(); if (!zieht) lege(kl(p, von, 1 - halb)); if (S.classList.contains("ruht")) pfeilSetzen(); fallPfeil(); };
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
