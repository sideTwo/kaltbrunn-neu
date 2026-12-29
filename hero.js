// Hero „Gutachten entsteht“: Der Film läuft als Hintergrund in Schleife, Titel und Knöpfe stehen fest davor.
// Die Kamera fährt gerade und in gleichem Abstand am Auto entlang, von der Front nach hinten.
// An jedem Schaden wird sie sehr langsam, dazwischen fährt sie normal. Alles hängt an einer Filmzeit t (?t=5 zeigt einen Moment).
(() => {
  const A = window.AUTO, T = window.TIEFE, K = A && A.kamera, gh = document.querySelector(".gh"); if (!A || !T || !gh) return;
  const [cg, cv] = gh.querySelectorAll("canvas"), gl = cg.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" }); if (!gl) return; // ohne WebGL bleibt das Standbild
  gh.classList.add("js");
  const c = cv.getContext("2d"), $ = (s) => gh.querySelector(s), text = $(".gh__text"), befund = $(".gh__befund"), zahl = $(".gh__zahl"), summe = $(".gh__summe strong"), steuer = $(".gh__steuer"), akte = $(".gh__akte");
  const posten = [...gh.querySelectorAll(".gh__posten li")];
  const euro = (n) => Math.round(n).toLocaleString("de-DE") + " €";
  const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p, raus = (p) => 1 - (1 - kl(p)) ** 4, inout = (p) => (p = kl(p), p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches, N = A.stellen.length, GESAMT = A.stellen.reduce((s, x) => s + x.betrag, 0);

  // Handys laden kleinere Bilder und ein leichteres Video
  const handy = matchMedia("(max-width: 599px), (max-height: 480px) and (max-width: 960px)").matches, datei = (s) => (handy ? s.replace(/(\.\w+)$/, "-handy$1") : s);

  // Tempo in Metern je Sekunde, Zeiten in Sekunden
  const TEMPO = { schleich: .034, normal: .5, weiter: 1.7 }, ZEIT = { titel: .9, stelle: 2.8, anlauf: .8 };

  /* ---------- Raum: Foto-Punkt + Tiefe → Punkt auf dem Bildschirm, wenn die Kamera d Meter weitergefahren ist ---------- */
  const zr = new Uint16Array(Uint8Array.from(atob(T.d), (x) => x.charCodeAt(0)).buffer), zAn = (i, j) => T.z0 + zr[kl(j, 0, T.m - 1) * T.n + kl(i, 0, T.n - 1)] / 65535 * T.zw;
  function tiefe(u, v) { const x = kl((u - T.x0) / T.st, 0, T.n - 1.001), y = kl((v - T.y0) / T.st, 0, T.m - 1.001), i = x | 0, j = y | 0, a = x - i, b = y - j; return mix(mix(zAn(i, j), zAn(i + 1, j), a), mix(zAn(i, j + 1), zAn(i + 1, j + 1), a), b); }
  const bodenZ = (u, v) => K.hoehe / ((v - K.v0) / K.f);
  let vw = 0, vh = 0, dpr = 1, S = 1, mx = 0, yh = 0;
  function wo(u, v, d, z = tiefe(u, v)) {  const x = (u - K.u0) / K.f * z - K.ax * d, y = (v - K.v0) / K.f * z, w = z - K.az * d; return { x: mx + K.f * S * x / w, y: yh + K.f * S * y / w, z: w }; }
  function fahrtBis(p, sx, mx) { const z = tiefe(p.x, p.y), k = (sx - mx) / (K.f * S), x = (p.x - K.u0) / K.f * z; return (x - k * z) / (K.ax - k * K.az); } // wie weit fahren, bis Punkt p bei sx steht
  // Punkt der Vorderachse (achse.js) im Fenster
  const V_ = window.ACHSE, teil = (p, d) => { const X = V_.nabe[0] - K.az * p[0] + K.ax * p[2], Y = V_.nabe[1] - p[1], Z = V_.nabe[2] + K.ax * p[0] + K.az * p[2], w = Z - K.az * d; return { x: mx + K.f * S * (X - K.ax * d) / w, y: yh + K.f * S * Y / w, z: w }; };
  const punkt = (e, d) => (e.innen ? teil(V_.spitze, d) : wo(e.px, e.py, d));
  const schmal = () => vw < 861;

  /* ---------- Fahrplan ---------- */
  const RG = A.stellen.findIndex((e) => e.innen); // Stelle mit Röntgenblick
  let schwenk = [], textEnde = 0, quer = false, kasten = { b: 0 }, ortX = [], D0 = 0, D = [], plan = [], ENDE = 1, an = [], ab = [];
  function achseBei(d) { const n = schwenk.findIndex((p) => d < p[0]), i = n < 0 ? schwenk.length - 1 : Math.max(1, n), [a, x] = schwenk[i - 1], [b, y] = schwenk[i], r = Math.min(.12, (b - a) / 3), q = kl((d - a - r) / (b - a - 2 * r)); return mix(x, y, q * q * q * (q * (q * 6 - 15) + 10)); }
  let yh0 = 0, hub = 0, hubAn = [0, 1, 2, 3]; // Für die Achse senkt sich die Kamera ein Stück, damit Rad und Lenker über der Leiste stehen
  const hoeheBei = (d) => { const [a, b, x, y] = hubAn, w = (v) => { v = kl(v); return v * v * v * (v * (v * 6 - 15) + 10); }; return yh0 - hub * Math.min(w((d - a) / (b - a)), w((y - d) / (y - x))); };
  const Sm = (x) => x * x * x - x * x * x * x / 2; // Weg bei weichem Anlauf
  function abschnitt(weg, va, vb, vp, r1, r2) { let h = (weg - (va + vp) / 2 * r1 - (vb + vp) / 2 * r2) / vp; if (h < 0) { h = 0; vp = (weg - va / 2 * r1 - vb / 2 * r2) / ((r1 + r2) / 2); } return { weg, va, vb, vp, r1, r2, h, T: r1 + h + r2 }; }
  function wegBei(a, t) { if (t <= a.r1) return a.va * t + (a.vp - a.va) * a.r1 * Sm(t / a.r1); const w1 = (a.va + a.vp) / 2 * a.r1; if (t <= a.r1 + a.h) return w1 + a.vp * (t - a.r1); const q = a.T - t; return a.weg - (a.vb * q + (a.vp - a.vb) * a.r2 * Sm(q / a.r2)); }
  function fahrplan() {
    const m = schmal(); vw = gh.clientWidth; vh = gh.clientHeight; 
    quer = m && vw > vh * 1.25; // Handy quer: Text links, Auto rechts wie am PC
    for (const [k, an_] of [["quer", quer], ["knapp", m && !quer && vh < (innerWidth < 380 ? 840 : 770)], ["eng", m && !quer && vh < 600]]) gh.classList.toggle(k, an_); // wenig Höhe: Leiste unten schmaler, zuletzt ohne Karte
    const boden = akte.offsetTop, tr = text.offsetLeft + $(".knoepfe").lastElementChild.offsetLeft + $(".knoepfe").lastElementChild.offsetWidth, tu = text.offsetTop + text.offsetHeight;
    // Größe: 1 = ganzes Auto in der Höhe (am Handy Haube unter dem Text), A.nah holt die Kamera näher heran
    const nah = m ? A.nahHandy : A.nah; S = nah * (m ? kl((boden - tu + 20) / 690, quer || vh < 600 ? .4 : .5, .8) : Math.max((boden - 30) / A.hoch, vw / 1900));
    textEnde = m && !quer ? tu : 0; gh.style.setProperty("--tu", textEnde + "px"); gh.style.setProperty("--bo", vh - boden + "px"); // bis hier bleibt der Schleier dicht
    if (!befund.querySelector("h2").textContent) { befund.querySelector("h2").textContent = A.stellen[0].name; befund.querySelector("p").textContent = A.stellen[0].befund; }
    if (schmal()) { befund.style.left = ""; befund.style.top = text.offsetTop + text.offsetHeight + 12 + "px"; } else { befund.style.top = Math.round(text.offsetTop + 26) + "px"; } kasten = { x: befund.offsetLeft, y: befund.offsetTop, b: befund.offsetWidth, h: befund.offsetHeight };
    yh = boden - (m ? 4 : 6) - (m ? A.unterHandy : A.unter) * S;
    // Blickachse: An der Front steht die Kamera fast wie im Foto, sonst verzieht sich die abgewandte Seite. Nach hinten schwenkt sie leicht mit.
    const ziel = quer ? Math.max(vw * .78, vw - 130) : vw * (m ? .5 : .6), achse = A.stellen.map((e) => ziel + e.achse * 442 * S);
    D = A.stellen.map((e, i) => fahrtBis(e, ziel, achse[i]));
    D0 = Math.min(D[0] - .3, fahrtBis(A.nase, m && !quer ? vw * mix(.32, .13, kl((S - .42) / .15)) : Math.max(tr + 30, vw * .5), achse[0])); // Start immer vor dem ersten Schaden
    // Platz für den Pfeil: Am PC steht die Karte über allen Stellen, das Auto rückt so tief, dass die Spitze senkrecht hinunterreicht
    { const orte = A.stellen.map((e, i) => (mx = achse[i], punkt(e, D[i]))), xe = ortX = orte.map((o) => o.x); if (!m) { const z = document.createRange(); z.selectNodeContents($("h1", text)); const frei = Math.max(tr, z.getBoundingClientRect().right - gh.getBoundingClientRect().left) + 24; kasten.x = Math.round(kl((Math.min(...xe) + Math.max(...xe) - kasten.b) / 2, Math.min(frei, vw - kasten.b - 24), vw - kasten.b - 24)); befund.style.left = kasten.x + "px"; }
      const unten = quer ? 62 : kasten.b ? kasten.y + kasten.h : tu; const fehlt = Math.max(0, ...orte.map((o, i) => unten + (m && kasten.b && A.stellen[i].innen ? 86 : 62) - o.y)); yh += Math.min(fehlt, Math.max(0, boden - 16 - Math.max(...orte.map((o) => o.y)))); }
    yh0 = yh; schwenk = [[D0, achse[0]], ...D.map((d, i) => [d, achse[i]])]; const raus_ = fahrtBis(A.heck, -50, achse.at(-1)); // Ende: Das Heck ist links aus dem Bild
    schwenk.push([raus_ + 1, achse.at(-1)]);
    const s = TEMPO.schleich, halb = s * ZEIT.stelle / 2; plan = []; an = []; ab = []; let ort = D0, t = 0;
    const dazu = (a) => { plan.push({ ...a, ab: t, ort }); t += a.T; ort += a.weg; };
    dazu({ weg: 0, va: 0, vb: 0, vp: 0, r1: ZEIT.titel, r2: 0, h: 0, T: ZEIT.titel });
    D.forEach((z, i) => { const w = Math.max(.02, z - halb - ort); dazu(abschnitt(w, i ? s : 0, s, TEMPO.normal, i ? ZEIT.anlauf : .75, ZEIT.anlauf + .1)); an[i] = t; dazu({ weg: 2 * halb, va: s, vb: s, vp: s, r1: 0, r2: 0, h: ZEIT.stelle, T: ZEIT.stelle }); ab[i] = t; });
    dazu(abschnitt(raus_ - ort, s, 0, TEMPO.weiter, .9, 1.1)); ENDE = t;
    if (RG > 0) { mx = achse[RG]; const u = teil([.14, V_.tief, 0], D[RG]).y; hub = kl(u + (m ? 10 : 22) - boden, 0, vh * .2); const o = (i) => plan[2 * i + 2].ort; hubAn = [o(RG - 1) + plan[2 * RG].weg * .5, o(RG), o(RG) + 2 * halb, RG < N - 1 ? o(RG + 1) : o(RG) + 1]; }
  }
  const ortBei = (t) => { t = kl(t, 0, ENDE); const a = plan.findLast((p) => t >= p.ab) || plan[0]; return a.ort + (a.r1 === ZEIT.titel && !a.weg ? 0 : a.va === a.vp && a.vb === a.vp ? a.vp * (t - a.ab) : wegBei(a, t - a.ab)); };

  let t = 0, laeuft = !ruhig, frei = null, letzte = 0, bereit = false;
  function lage(t) {
    const d = ortBei(t), z = A.stellen.map((_, i) => raus((t - an[i] - .3) / 1.3));
    const i = an.findLastIndex((x) => t >= x - .1), da = i >= 0 && t <= ab[i] + .02 ? i : -1;
    const r = RG < 0 ? 0 : Math.min(weich((t - an[RG]) / .7), weich((ab[RG] + .3 - t) / .5));
    return { d, z, i: da, rg: r, summe: A.stellen.reduce((s, e, j) => s + e.betrag * z[j], 0), voll: A.stellen.map((_, j) => kl((t - an[j]) / ZEIT.stelle)), ende: t >= ENDE };
  }
  function lageFrei(jetzt) {
    const u = (jetzt - frei.seit) / 1000, d = mix(frei.von, frei.nach, inout(u / frei.T)), v = u - frei.T + .25, eins = A.stellen.map(() => 1);
    return { d, rg: frei.i === RG && RG >= 0 ? weich(v / .7) : 0, z: A.stellen.map((_, i) => i === frei.i ? raus((v - .3) / 1.1) : 1), i: frei.i >= 0 && v > 0 ? frei.i : -1, u: v, summe: GESAMT, voll: eins, frei: true, ruht: v > 3.2 };
  }

  /* ---------- WebGL: Platz, Pflaster, Schatten, Auto ---------- */
  const shader = (art, q) => { const s = gl.createShader(art); gl.shaderSource(s, "#version 300 es\nprecision highp float;\n" + q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const programm = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, v)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const gz = (x) => Number(x).toFixed(5); // Zahl als GLSL-Kommazahl
  const P = A.platz;
  // Eine Kamera für alles: V rechnet von Metern (rechts, unten, vor) auf Bildpunkte, C ist ihr Ort. Im Film schaut sie immer geradeaus, in der Runde dreht sie sich.
  const HINTEN = programm(`in vec2 q; void main(){ gl_Position = vec4(q, 0., 1.); }`, `
    uniform vec4 B; uniform vec3 C; uniform mat3 I; uniform sampler2D platz, boden; out vec4 o; // B: Breite, Höhe, Pixeldichte; I: Bildpunkt → Blickrichtung
    const float H=${gz(K.hoehe)}, WEIT=${gz(P.weit)}, TA=.5463, CA=.87758; // WEIT: Abstand der Häuser in Metern, seitlich ab 28,6° biegt sich die Wand rund ums Auto
    void main(){
      vec3 r = I * vec3(vec2(gl_FragCoord.x, B.y * B.z - gl_FragCoord.y) / B.z, 1.); float tb = r.y > 1e-4 ? (H - C.y) / r.y : 1e4, tw = r.z > 1e-4 ? (WEIT - C.z) / r.z : 1e5; vec3 w = C + r * tw;
      if (r.z <= 1e-4 || abs(w.x) > TA * WEIT) { float a = dot(r.xz, r.xz), b = dot(C.xz, r.xz), c = dot(C.xz, C.xz) - WEIT * WEIT / (CA * CA); tw = (sqrt(max(b * b - a * c, 0.)) - b) / a; }
      w = C + r * min(tb, tw); float th = atan(w.x, w.z), ab = abs(th), fx = ab < .5 ? tan(th) : sign(th) * (TA + (ab - .5) * (1. + TA * TA)), Z = ab < .5 ? w.z : length(w.xz) * CA;
      vec2 f = vec2(fx, (${gz(P.auge)} - H + w.y) / Z); // wo die Kamera des Platzfotos diesen Punkt gesehen hat
      vec3 h = texture(platz, vec2(.5 + ${gz(P.mitte)} + f.x * ${gz(P.brennweite)}, ${gz(P.horizont)} + f.y * ${gz(P.brennweite * 1.5)})).rgb;
      vec2 g = w.xz - vec2(${P.kachel.mitte.map(gz)}), p = mat2(${P.kachel.netz.map(gz)}) * g; float fern = smoothstep(4.6, 10., tb);
      vec3 e = texture(boden, p, fern * 2.4).rgb; float fleck = dot(texture(boden, p * .19 + .3, 5.5).rgb, vec3(.33)); e *= mix(1., fleck / .52, .5);
      float nah = (1. - smoothstep(8., 13., Z)) * step(tb, tw);
      o = vec4(mix(h, e, nah), 1.); }`);
  const FLAECHE = programm(`layout(location=0) in vec3 p; uniform vec4 B, R; uniform vec3 C; uniform mat3 V; out vec2 uv; // p: Fotopunkt + Tiefe
    void main(){ vec3 k = V * (vec3((p.x - ${gz(K.u0)}) / ${gz(K.f)} * p.z, (p.y - ${gz(K.v0)}) / ${gz(K.f)} * p.z, p.z) - C);
      vec2 s = k.xy / B.xy; uv = (p.xy - R.xy) / R.zw;
      gl_Position = vec4(s.x * 2. - k.z, k.z - s.y * 2., (k.z - 12.) / 12. * k.z, k.z); }`, `
    in vec2 uv; uniform sampler2D bild, offen; uniform float r; out vec4 o; // offen: Auto ohne Verkleidung, erscheint mit r von vorn nach hinten
    void main(){ o = texture(bild, uv, -.35); if (r > 0.) o = mix(o, texture(offen, uv, -.35), smoothstep(0., .16, r * 1.2 - .04 - clamp((uv.x - .12) / .62, 0., 1.))); if (o.a < .012) discard; }`);
  const VIDEO = programm(`in vec2 q; void main(){ gl_Position = vec4(q, 0., 1.); }`, `
    uniform vec4 B, O; uniform vec3 G, U; uniform float w; uniform sampler2D film; out vec4 o; // O: Lage des Videos (x, y, Breite, Höhe), G/U: Farbe an den Film angleichen, w: Deckung
    void main(){ vec2 p = (vec2(gl_FragCoord.x, B.y * B.z - gl_FragCoord.y) / B.z - O.xy) / O.zw; o = vec4(clamp(texture(film, p).rgb * G + U, 0., 1.) * w, w); }`);
  const ABBLENDE = programm(`in vec2 q; void main(){ gl_Position = vec4(q, 0., 1.); }`, `uniform sampler2D achse; uniform float r; out vec4 o; void main(){ vec4 a = texelFetch(achse, ivec2(gl_FragCoord.xy), 0) * r; float d = .56 * r; o = a + vec4(vec3(.024, .07, .19) * d, d) * (1. - a.a); }`);
  const METALL = programm(`layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 f; uniform vec4 B; uniform vec3 C; uniform mat3 V; uniform float k; out vec3 N, W, F; out float q, art;
    const vec2 A = vec2(${gz(K.ax)}, ${gz(K.az)}); vec3 welt(vec3 a){ return vec3(-A.y * a.x + A.x * a.z, -a.y, A.x * a.x + A.y * a.z); } // nach innen, oben, hinten → rechts, unten, vor
    void main(){ float b = floor(f.w / 2.); art = f.w - 2. * b; vec3 a = p + vec3(0., b / 1000. * k, 0.); W = vec3(${V_.nabe.map(gz)}) + welt(a) - C; N = welt(n); F = f.rgb; q = p.x;
      vec3 r = V * W; vec2 s = r.xy / B.xy; gl_Position = vec4(s.x * 2. - r.z, r.z - s.y * 2., (r.z - 12.) / 12. * r.z, r.z); }`, `
    in vec3 N, W, F; in float q, art; out vec4 o; // Licht von links oben wie auf dem Platz, dazu ein Himmel, der sich spiegelt
    void main(){ vec3 n = normalize(N), v = normalize(-W), l = normalize(vec3(-.45, -.85, -.55)), h = normalize(l + v), r = reflect(-v, n);
      float d = max(dot(n, l), 0.), g = pow(max(dot(n, h), 0.), 46.), rand = pow(1. - max(dot(n, v), 0.), 2.6), himmel = smoothstep(-.15, .75, -r.y);
      vec3 c = F * (.2 + .85 * d + .5 * himmel) + vec3(.9, .95, 1.) * g * .55 + vec3(.42, .6, 1.) * rand * .5;
      o = vec4(mix(c, F, art), 1.) * mix(1., .3, smoothstep(.62, 1.35, q)); }`);
  const voll = gl.createVertexArray(); gl.bindVertexArray(voll); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); for (const p of [HINTEN.p, VIDEO.p, ABBLENDE.p]) { const o = gl.getAttribLocation(p, "q"); gl.enableVertexAttribArray(o); gl.vertexAttribPointer(o, 2, gl.FLOAT, false, 0, 0); }
  function netz(r, n, m, z) { const p = new Float32Array(n * m * 3), ix = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const u = r.x + r.w * i / (n - 1), v = r.y + r.h * j / (m - 1); p.set([u, v, z(u, v)], (j * n + i) * 3); if (i < n - 1 && j < m - 1) { const a = j * n + i; ix.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return { vao, n: ix.length, r }; }
  const nAuto = netz(A.auto, T.n, T.m, tiefe), nSch = netz(A.schatten, 60, 22, bodenZ);
  const nAchse = (() => { const g = V_.bauen(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); [[g.p, 3], [g.n, 3], [g.f, 4]].forEach(([d, k], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.ix, gl.STATIC_DRAW); return { vao, n: g.ix.length }; })();
  // Röntgenblick: Das Bild wird dunkler, die Achse erscheint im Auto, die Spurstange biegt sich. Die Achse entsteht für glatte Kanten auf einer eigenen Fläche mit Mehrfachabtastung.
  let glatt = null;
  function flaeche() {
    const b = cg.width, h = cg.height; if (glatt && glatt.b === b && glatt.h === h) return glatt;
    if (glatt) { gl.deleteFramebuffer(glatt.roh); gl.deleteFramebuffer(glatt.fertig); gl.deleteRenderbuffer(glatt.farbe); gl.deleteRenderbuffer(glatt.tiefe); gl.deleteTexture(glatt.bild); }
    const n = Math.min(b * h > 2.5e6 ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)), [roh, fertig] = [gl.createFramebuffer(), gl.createFramebuffer()], [farbe, tiefe] = [gl.createRenderbuffer(), gl.createRenderbuffer()], bild = gl.createTexture();
    gl.bindFramebuffer(gl.FRAMEBUFFER, roh); for (const [x, art, an_] of [[farbe, gl.RGBA8, gl.COLOR_ATTACHMENT0], [tiefe, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, x); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, art, b, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, an_, gl.RENDERBUFFER, x); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bild); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, b, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fertig); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bild, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return glatt = { b, h, roh, fertig, farbe, tiefe, bild };
  }
  function achseMalen({ V, C }, r) {
    const g = flaeche(); gl.bindFramebuffer(gl.FRAMEBUFFER, g.roh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.useProgram(METALL.p); const u = METALL.u; gl.uniform4f(u.B, vw, vh, dpr, 0); gl.uniform3fv(u.C, C); gl.uniformMatrix3fv(u.V, true, V); gl.uniform1f(u.k, V_.hoch * raus(kl(r * 1.7 - .7))); gl.bindVertexArray(nAchse.vao); gl.drawElements(gl.TRIANGLES, nAchse.n, gl.UNSIGNED_SHORT, 0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, g.roh); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, g.fertig); gl.blitFramebuffer(0, 0, g.b, g.h, 0, 0, g.b, g.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(ABBLENDE.p); gl.uniform1f(ABBLENDE.u.r, r); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.bild); gl.uniform1i(ABBLENDE.u.achse, 0); gl.bindVertexArray(voll); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic"), tex = {};
  function textur(name, bild, art) { const x = tex[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, art === "deckung"); let b = bild; const max = gl.getParameter(gl.MAX_TEXTURE_SIZE); if (b.naturalWidth > max) { const k = document.createElement("canvas"); k.width = max; k.height = Math.round(b.naturalHeight * max / b.naturalWidth); k.getContext("2d").drawImage(b, 0, 0, k.width, k.height); b = k; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, art === "reihe" ? gl.REPEAT : art === "spiegel" ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, art === "reihe" ? gl.REPEAT : gl.CLAMP_TO_EDGE); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
  const binde = (P, name, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.uniform1i(P.u[name === "auto" || name === "schatten" ? "bild" : name], i); };
  const gerade = (d) => ({ V: [K.f * S, 0, mx, 0, K.f * S, yh, 0, 0, 1], C: [K.ax * d, 0, K.az * d] }); // Kamera im Film
  function kehrwert(m) { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, D = f * g - d * i, G = d * h - e * g, q = 1 / (a * A + b * D + c * G); return [A, c * h - b * i, b * f - c * e, D, a * i - c * g, c * d - a * f, G, b * g - a * h, a * e - b * d].map((x) => x * q); }
  function male3d(L_) {
    const { V, C } = gerade(L_.d), film = L_.film; gl.viewport(0, 0, cg.width, cg.height); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    if (!film || film.w < 1) {
      gl.useProgram(HINTEN.p); gl.uniform4f(HINTEN.u.B, vw, vh, dpr, 0); gl.uniform3fv(HINTEN.u.C, C); gl.uniformMatrix3fv(HINTEN.u.I, true, kehrwert(V)); binde(HINTEN, "platz", 0); binde(HINTEN, "boden", 1); gl.bindVertexArray(voll); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(FLAECHE.p); const u = FLAECHE.u; gl.uniform4f(u.B, vw, vh, dpr, 0); gl.uniform3fv(u.C, C); gl.uniformMatrix3fv(u.V, true, V);
      for (const [name, z] of [["schatten", nSch], ["auto", nAuto]]) { gl.uniform4f(u.R, z.r.x, z.r.y, z.r.w, z.r.h); binde(FLAECHE, name, 0); const auf = name === "auto" && tex.offen ? L_.rg || 0 : 0; gl.uniform1f(u.r, auf); if (tex.offen) binde(FLAECHE, "offen", 1); if (name === "auto") { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); } gl.bindVertexArray(z.vao); gl.drawElements(gl.TRIANGLES, z.n, gl.UNSIGNED_SHORT, 0); }
      gl.disable(gl.DEPTH_TEST); if (L_.rg > 0 && !tex.offen) achseMalen({ V, C }, L_.rg);
    }
    if (film && film.w > 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(VIDEO.p); const u = VIDEO.u; gl.uniform4f(u.B, vw, vh, dpr, 0); gl.uniform4fv(u.O, film.lage); gl.uniform3fv(u.G, film.farbe[0]); gl.uniform3fv(u.U, film.farbe[1]); gl.uniform1f(u.w, film.w); binde(VIDEO, "film", 0); gl.bindVertexArray(voll); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }

  /* ---------- Runde ums Auto: Reset am Ende (runde.js, bilder/runde.mp4) ----------
     Nach dem letzten Schaden zieht die Kamera ohne Halt nach hinten, das Bild blendet kurz ins Dunkel der Seite, das Video fährt ums Heck.
     Nach einer zweiten Abblende kommt die Kamera vorn im Film an. Kein Zoom, keine Überblendung zweier Autos. */
  const U = window.RUNDE, video = U && !ruhig && !(navigator.connection || {}).saveData ? document.createElement("video") : null; let runde = null, medien = -1, kaputt = false;
  const reihe = (p, x) => { x = kl(x, 0, p.length - 1); const i = Math.min(p.length - 2, x | 0); return p[i].map((v, k) => mix(v, p[i + 1][k], x - i)); };
  function ausschnitt(z) { // wie das Video im Fenster liegt; links und oben darf es fehlen, dort ist der Schleier fast deckend
    const m = schmal() && !quer, o = m ? textEnde - 6 : 0, f = m ? vh - o - 40 : vh, h = Math.max(f, vw * 9 / 16) * (m ? U.nahHandy : U.nah), b = h * 16 / 9, q = reihe(m ? U.mitteHandy : U.mitte, z / U.schluss * ((m ? U.mitteHandy : U.mitte).length - 1))[0];
    const x = kl(vw * (m ? .5 : .64) - q / 1280 * b, vw - b, m ? 0 : vw * .15), y = o + (f - h) * U.hoch; return [x, y, b, h]; }
  const bereitZurRunde = () => video && !kaputt && video.readyState >= 3;
  function starteRunde() { runde = { t: 0, d: ortBei(ab[N - 1]), spielt: false, T: U.hin, ende: U.hin + U.schluss + U.zurueck }; video.currentTime = 0; medien = -1; }
  function lageRunde() { // Filmlage während der Runde
    const t = runde.t, z = t - runde.T, y = z - U.schluss, zu = 1 - weich((y - .2) / 1.2), a = Math.min(1, t / U.anlauf);
    const d = y < 0 ? runde.d + U.tempo * (U.anlauf * Sm(a) + Math.max(0, t - U.anlauf)) + TEMPO.schleich * (a - Sm(a)) * U.anlauf : D0 - U.ankunft * (1 - sanft(kl(.5 + y / U.zurueck / 2)) ) * 2;
    const dunkel = Math.max(weich(1 + z / U.rein[0]) * (z < 0), weich(1 - z / U.rein[1]) * (z >= 0 && y < -U.ab), weich(1 + y / U.ab) * (y < 0), weich(1 - y / U.auf) * (y >= 0));
    return { d, z: A.stellen.map(() => zu), i: -1, summe: GESAMT * zu, voll: A.stellen.map(() => zu), dunkel, film: z >= 0 && y < 0 && tex.film ? { w: 1, lage: ausschnitt(z), farbe: U.farbe } : null };
  }
  const weich = (x) => (x = kl(x), x * x * (3 - 2 * x)), sanft = (x) => (x = kl(x), x * x * x * (x * (x * 6 - 15) + 10));
  function videoBild() { // aktuelles Videobild auf die Grafikkarte
    if (!tex.film) { gl.bindTexture(gl.TEXTURE_2D, tex.film = gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.film); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, video); } catch { kaputt = true; } }
  function taktRunde(dt) { // Uhr läuft mit dem Video mit; bleibt das Video hängen, wartet sie
    const z = runde.t - runde.T, imVideo = z >= 0 && z < U.schluss;
    if (!runde.spielt && z > -.06) { runde.spielt = true; video.play().catch(() => { kaputt = true; }); }
    if (kaputt) { runde = null; return anfang(); }
    if (imVideo && video.paused && runde.spielt && !video.ended) video.play().catch(() => { kaputt = true; });
    const vz = medien >= 0 ? medien : video.currentTime; const vorn = vz + .02 - z - dt; // so weit ist das Video voraus
    runde.t += !imVideo || video.ended ? dt : vorn > .12 ? vorn + dt : vorn < -.12 ? 0 : dt + vorn * .15;
    if (imVideo) videoBild(); else if (z >= U.schluss && !video.paused) video.pause();
    if (runde.t >= runde.ende) { video.pause(); runde = null; t = 0; }
  }
  if (video) { Object.assign(video, { muted: true, playsInline: true, preload: "auto" }); video.setAttribute("muted", ""); video.setAttribute("playsinline", ""); video.addEventListener("error", () => { if (video.src.startsWith("blob:")) { video.src = datei(U.src); video.load(); } else kaputt = true; }); if (video.requestVideoFrameCallback) { const r = (_, m) => { medien = m.mediaTime; video.requestVideoFrameCallback(r); }; video.requestVideoFrameCallback(r); } }
  let geholt = false; const holeVideo = () => { if (!video || geholt || (navigator.connection || {}).saveData) return; geholt = true; fetch(datei(U.src)).then((r) => { if (!r.ok) throw 0; return r.blob(); }).then((b) => URL.createObjectURL(b.type === "video/mp4" ? b : new Blob([b], { type: "video/mp4" }))).catch(() => datei(U.src)).then((q) => { video.src = q; video.load(); return video.play().then(() => { if (!runde) video.pause(); }); }).catch(() => {}); }; // kurz anspielen: iPhones laden sonst nicht vor
  // erst wenn der Film schon läuft; ganz in den Speicher, damit nichts hakt und der Sprung zum Anfang immer geht

  /* ---------- Zeichnen ---------- */
  const bilder = {};
  const lade = (src) => new Promise((ok, nein) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(bilder[src] = i)); i.onerror = nein; i.src = src; });
  let cvVoll = true; const NACHT = getComputedStyle(gh).getPropertyValue("--sch").trim() || "6, 18, 48"; // dieselbe Farbe wie der Schleier
  function male(L_) {
    const d = L_.d; mx = achseBei(d); yh = hoeheBei(d); if (cvVoll) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); } cvVoll = L_.dunkel > 0 || alt.ab;
    if (L_.dunkel > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${NACHT}, ${L_.dunkel})`; c.fillRect(0, 0, cv.width, cv.height); } // Abblende in der Runde
    male3d(L_);
    if (alt.ab) { const q = (performance.now() - alt.ab) / BLENDE; if (q >= 1) alt.ab = 0; else { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - q * q * (3 - 2 * q); c.drawImage(alt.bild, 0, 0); c.globalAlpha = 1; } }
    zeiger(L_);
  }

  /* ---------- Pfeil: Die Karte selbst läuft spitz zum Schaden aus, die Spitze bleibt beim Fahren dort. Ohne Karte steht eine kurze Spitze darüber ---------- */
  befund.insertAdjacentHTML("beforebegin", '<svg class="gh__pfeil" aria-hidden="true"><path class="k"/><path/></svg>');
  const pfeil = $(".gh__pfeil"), flaechen = pfeil.querySelectorAll("path"); let pfeilAlt = "";
  function zeiger(L_) {
    const da = L_.i >= 0 && L_.z[L_.i] > 0; pfeil.classList.toggle("da", da); if (zeigtI < 0) return;
    const o = punkt(A.stellen[zeigtI], L_.d), k = kasten, rechts = k.x + k.b, tief = k.y + k.h, w = schmal() ? 11 : 13, P = (x, y) => x.toFixed(1) + " " + y.toFixed(1);
    let a, b; // Fuß der Spitze, liegt verdeckt unter der Karte
    if (!k.b) { a = [o.x - 8, o.y - 58]; b = [o.x + 8, o.y - 58]; }
    else if (o.y < tief) { const y = kl(o.y, k.y + 30, tief - 30); a = [k.x + 8, y - w]; b = [k.x + 8, y + w]; } // Schaden neben der Karte
    else if (o.x < k.x + w) { a = [k.x + 1, tief - 2 * w]; b = [k.x + 2 * w, tief - 1]; } // links darunter: aus der Ecke
    else { const x = kl(o.x, k.x + 26, rechts - 26); a = [x - w, tief - 8]; b = [x + w, tief - 8]; } // darunter: senkrecht aus der Kante
    const mx_ = (a[0] + b[0]) / 2, my_ = (a[1] + b[1]) / 2, l = Math.hypot(o.x - mx_, o.y - my_) || 1, p = (da ? raus(Math.min(1, L_.z[L_.i] * 3.2)) : 1) * (l - 5) / l;
    const d = `M${P(...a)}L${P(mix(mx_, o.x, p), mix(my_, o.y, p))}L${P(...b)}Z`;
    if (d !== pfeilAlt) { pfeilAlt = d; flaechen.forEach((f) => f.setAttribute("d", d)); }
  }

  /* ---------- Oberfläche ---------- */
  let zeigtI = -1, drin = "";
  const setz = (el, txt) => { if (el.zuletzt !== txt) el.textContent = el.zuletzt = txt; }; // unveränderten Text nicht neu setzen, das spart auf dem Handy Rechenzeit
  let stellen = 0;
  // Je Stelle einmal: Platz für den vollen Betrag, damit die Karte beim Zählen ruhig bleibt. Am Handy rückt sie so weit, dass die Spitze senkrecht steht
  function karteLegen(i) {
    stellen = 1; zahl.style.minWidth = ""; setz(zahl, euro(A.stellen[i].betrag)); zahl.style.minWidth = Math.ceil(zahl.getBoundingClientRect().width) + "px";
    if (schmal() && befund.offsetWidth) { const b = befund.offsetWidth, rand = text.offsetLeft; befund.style.left = Math.round(kl(ortX[i] - b + 58, rand, Math.max(rand, vw - rand - b))) + "px"; }
    kasten = { x: befund.offsetLeft, y: befund.offsetTop, b: befund.offsetWidth, h: befund.offsetHeight };
  }
  function oberflaeche(L_) {
    if (L_.i >= 0 && L_.i !== zeigtI) { const e = A.stellen[L_.i]; befund.querySelector("h2").textContent = e.name; befund.querySelector("p").textContent = e.befund; zeigtI = L_.i; befund.classList.toggle("innen", !!e.innen); stellen = 0; }
    befund.classList.toggle("da", L_.i >= 0); if (zeigtI >= 0) { const w = euro(A.stellen[zeigtI].betrag * L_.z[zeigtI]); if (!stellen) karteLegen(zeigtI); setz(zahl, w); }
    setz(summe, euro(L_.summe));
    posten.forEach((li, i) => { const z = L_.frei ? 1 : L_.z[i], fertig = z >= 1 && i !== L_.i; li.classList.toggle("fertig", fertig || z > .999); li.classList.toggle("an", i === L_.i); const v = L_.voll[i].toFixed(3); if (li.voll !== v) li.firstElementChild.style.setProperty("--voll", li.voll = v); setz(li.b ||= li.querySelector("b"), euro(A.stellen[i].betrag * z)); });
    const zustand = frei && frei.i >= 0 ? "ganz" : laeuft ? "halt" : t >= ENDE ? "neu" : "weiter";
    if (zustand !== drin) { drin = zustand; const [txt, d] = { halt: ["Anhalten", "M9 6v12M15 6v12"], weiter: ["Weiter", "M8 5.5v13l10.5-6.5Z"], neu: ["Noch einmal ansehen", "M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"], ganz: ["Film weiter ansehen", "M8 5.5v13l10.5-6.5Z"] }[zustand]; steuer.title = txt; steuer.setAttribute("aria-label", txt); steuer.querySelector("path").setAttribute("d", d); }
  }
  const alt = { bild: document.createElement("canvas"), ab: 0 }, BLENDE = 900; // letztes Bild liegt oben und blendet aus, darunter beginnt der Film neu
  function blende() { if (!tex.auto) return; bild(performance.now()); alt.ab = 0; alt.bild.width = cg.width; alt.bild.height = cg.height; const x = alt.bild.getContext("2d"); x.drawImage(cg, 0, 0); x.drawImage(cv, 0, 0); alt.ab = performance.now(); }
  let raf = 0, sichtbar = true;
  let rgIst = 0, rgZeit = 0; // Röntgenblick blendet auch dann weich aus, wenn jemand mittendrin eine andere Stelle antippt
  function bild(jetzt) { const L_ = runde ? lageRunde() : frei ? lageFrei(jetzt) : lage(t), s = Math.min(.5, (jetzt - rgZeit) / 1000) * 4; rgZeit = jetzt; rgIst += kl((L_.rg || 0) - rgIst, -s, s); L_.rg = rgIst; oberflaeche(L_); if (tex.auto) male(L_); return frei ? L_.ruht : !laeuft; }
  function takt(jetzt) { raf = 0; const dt = Math.min(.12, (jetzt - letzte) / 1000 || 0); letzte = jetzt; if (frei && frei.i < 0 && lageFrei(jetzt).u > .1 && !ruhig) anfang(); // wieder vorn: Schleife läuft weiter
    if (bereit && laeuft && !frei && !window.__fest) { if (runde) taktRunde(dt); else { const vor = t; t += dt; if (t > 1.5) holeVideo(); if (vor < ab[N - 1] && t >= ab[N - 1] && bereitZurRunde()) { t = ab[N - 1]; starteRunde(); } else if (t >= ENDE) { t = ENDE; anfang(); } } } const ruht = bild(jetzt); if (!ruht && !document.hidden && sichtbar && bereit) los(); }
  const anfang = () => { blende(); runde = frei = null; t = 0; laeuft = true; };
  const weiter = () => { const i = frei.i; t = an[i] + ZEIT.stelle / 2; frei = null; laeuft = true; los(); }; // ab der angeklickten Stelle vorwärts
  const los = () => { if (!raf) raf = requestAnimationFrame((j) => { if (j - letzte > 200) letzte = j - 100; takt(j); }); };
  function groesse() {
    fahrplan(); alt.ab = stellen = 0; if (frei) { frei.nach = frei.von = frei.i < 0 ? D0 : D[frei.i]; frei.seit -= 9e3; }
    dpr = Math.min(2, devicePixelRatio || 1); for (const k of [cg, cv]) { k.width = Math.round(vw * dpr); k.height = Math.round(vh * dpr); }
    los();
  }
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; if (sichtbar) los(); else if (runde) video.pause(); }).observe(gh);
  document.addEventListener("visibilitychange", () => { if (document.hidden && runde) video.pause(); los(); }); addEventListener("resize", () => { if (gh.clientWidth !== vw || gh.clientHeight !== vh || Math.min(2, devicePixelRatio || 1) !== dpr) groesse(); }); // Browserleiste klappt beim Scrollen ein: nichts neu aufbauen
  cg.addEventListener("webglcontextlost", () => { bereit = false; if (video) video.pause(); gh.classList.remove("js", "bereit"); }); // Handy räumt den Grafikspeicher: Standbild zeigen

  function zu(i) { // per Klick gerade zu einer Stelle fahren
    if (runde) { const d = i < 0 ? D0 : D[i]; blende(); video.pause(); runde = null; t = ab[N - 1]; frei = { von: d + .3, nach: d, i, seit: performance.now(), T: 1 }; laeuft = true; return los(); }
    const jetzt = performance.now(), L_ = frei ? lageFrei(jetzt) : lage(t), nach = i < 0 ? D0 : D[i], vorher = frei ? frei.i : L_.i; if (vorher === i && frei) return; frei = { von: L_.d, nach, i, seit: jetzt, T: kl(.8 + Math.abs(nach - L_.d) * .32, 1, 2.6) }; if (ruhig) frei.seit = jetzt - 2e4; los();
  }
  posten.forEach((li, i) => li.firstElementChild.addEventListener("click", () => zu(i)));
  steuer.addEventListener("click", () => { if (frei && frei.i >= 0) return weiter(); if (frei || t >= ENDE) anfang(); else { laeuft = !laeuft; if (runde && !laeuft) video.pause(); } los(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && frei && frei.i >= 0) ruhig ? zu(-1) : weiter(); });

  const fest = new URLSearchParams(location.search).get("t"); if (fest !== null) window.__fest = true;
  groesse(); if (ruhig) { t = ENDE; frei = { von: D0, nach: D0, i: -1, seit: -1e5, T: 1 }; } // Bewegung aus: Auto von vorn mit fertiger Summe
  if (fest !== null) t = +fest; document.fonts.ready.then(groesse);
  const zeigRunde = async (x) => { laeuft = false; holeVideo(); for (let i = 0; i < 100 && video.readyState < 4; i++) await new Promise((r) => setTimeout(r, 50)); starteRunde(); if (x > runde.T) { video.currentTime = Math.min(U.dauer - .02, x - runde.T + .001); while (video.seeking) await new Promise((r) => setTimeout(r, 20)); medien = x - runde.T; videoBild(); } runde.t = x; bild(performance.now()); return runde; }; // Prüfhilfe: Moment der Runde zeigen
  window.__hero = { runde: (x) => (x === undefined ? runde : zeigRunde(x)), video, ort: (x) => (x === undefined ? (runde ? lageRunde() : frei ? lageFrei(performance.now()) : lage(t)).d : ortBei(x)), zeit: (x) => { t = x; runde = frei = null; bild(performance.now()); }, zu, achse: (x) => achseBei(ortBei(x)), rg: () => rgIst, hoehe: (x) => hoeheBei(ortBei(x)), plan: () => ({ an, ab, ENDE, S, D0, D }) };
  const B = [["auto", datei(A.auto.src), "deckung"], ["schatten", datei(A.schatten.src), "deckung"], ["platz", datei(P.src), "spiegel"], ["boden", datei(A.boden), "reihe"], ...(A.offen ? [["offen", datei(A.offen), "deckung"]] : [])];
  Promise.all([...B.map(([, s]) => lade(s)), document.fonts.ready]).then(() => { for (const [n, s, art] of B) textur(n, bilder[s], art); fahrplan(); if (RG >= 0 && !tex.offen) achseMalen(gerade(D0), 0); bild(performance.now()); gh.classList.add("bereit"); bereit = true; letzte = performance.now(); los(); document.documentElement.dataset.bereit = "1"; })
    .catch((e) => { console.warn(e); gh.classList.remove("js", "bereit"); }); // Bild fehlt: Standbild bleibt stehen
})();
