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

  // Tempo in Metern je Sekunde, Zeiten in Sekunden
  const TEMPO = { schleich: .034, normal: .62, weiter: 1.7 }, ZEIT = { titel: .9, stelle: 2.8, anlauf: .8 };

  /* ---------- Raum: Foto-Punkt + Tiefe → Punkt auf dem Bildschirm, wenn die Kamera d Meter weitergefahren ist ---------- */
  const zr = new Uint16Array(Uint8Array.from(atob(T.d), (x) => x.charCodeAt(0)).buffer), zAn = (i, j) => T.z0 + zr[kl(j, 0, T.m - 1) * T.n + kl(i, 0, T.n - 1)] / 65535 * T.zw;
  function tiefe(u, v) { const x = kl((u - T.x0) / T.st, 0, T.n - 1.001), y = kl((v - T.y0) / T.st, 0, T.m - 1.001), i = x | 0, j = y | 0, a = x - i, b = y - j; return mix(mix(zAn(i, j), zAn(i + 1, j), a), mix(zAn(i, j + 1), zAn(i + 1, j + 1), a), b); }
  const bodenZ = (u, v) => K.hoehe / ((v - K.v0) / K.f);
  let vw = 0, vh = 0, dpr = 1, S = 1, mx = 0, yh = 0, frK = null; // frK: freie Kamera in der Runde
  function wo(u, v, d, z = tiefe(u, v)) { if (frK) { const { V, C } = frK, a = (u - K.u0) / K.f * z - C[0], b = (v - K.v0) / K.f * z - C[1], e = z - C[2], w = V[6] * a + V[7] * b + V[8] * e; return { x: (V[0] * a + V[1] * b + V[2] * e) / w, y: (V[3] * a + V[4] * b + V[5] * e) / w, z: w }; } const x = (u - K.u0) / K.f * z - K.ax * d, y = (v - K.v0) / K.f * z, w = z - K.az * d; return { x: mx + K.f * S * x / w, y: yh + K.f * S * y / w, z: w }; }
  function fahrtBis(p, sx, mx) { const z = tiefe(p.x, p.y), k = (sx - mx) / (K.f * S), x = (p.x - K.u0) / K.f * z; return (x - k * z) / (K.ax - k * K.az); } // wie weit fahren, bis Punkt p bei sx steht
  const schmal = () => vw < 861;

  /* ---------- Fahrplan ---------- */
  let schwenk = [], textEnde = 0, D0 = 0, D = [], plan = [], ENDE = 1, an = [], ab = [];
  function achseBei(d) { const n = schwenk.findIndex((p) => d < p[0]), i = n < 0 ? schwenk.length - 1 : Math.max(1, n), [a, x] = schwenk[i - 1], [b, y] = schwenk[i], r = Math.min(.12, (b - a) / 3), q = kl((d - a - r) / (b - a - 2 * r)); return mix(x, y, q * q * q * (q * (q * 6 - 15) + 10)); }
  const Sm = (x) => x * x * x - x * x * x * x / 2; // Weg bei weichem Anlauf
  function abschnitt(weg, va, vb, vp, r1, r2) { let h = (weg - (va + vp) / 2 * r1 - (vb + vp) / 2 * r2) / vp; if (h < 0) { h = 0; vp = (weg - va / 2 * r1 - vb / 2 * r2) / ((r1 + r2) / 2); } return { weg, va, vb, vp, r1, r2, h, T: r1 + h + r2 }; }
  function wegBei(a, t) { if (t <= a.r1) return a.va * t + (a.vp - a.va) * a.r1 * Sm(t / a.r1); const w1 = (a.va + a.vp) / 2 * a.r1; if (t <= a.r1 + a.h) return w1 + a.vp * (t - a.r1); const q = a.T - t; return a.weg - (a.vb * q + (a.vp - a.vb) * a.r2 * Sm(q / a.r2)); }
  function fahrplan() {
    const m = schmal(); vw = gh.clientWidth; vh = gh.clientHeight; 
    const boden = akte.offsetTop, tr = text.offsetLeft + $(".knoepfe").lastElementChild.offsetLeft + $(".knoepfe").lastElementChild.offsetWidth, tu = text.offsetTop + text.offsetHeight;
    // Größe: am PC füllt das Auto die Höhe, am Handy bleibt die Haube unter dem Text
    S = m ? kl((boden - tu + 20) / 690, .42, .8) : Math.max((boden - 30) / A.hoch, vw / 1900);
    textEnde = m ? tu : 0; gh.style.setProperty("--tu", textEnde + "px"); // bis hier bleibt der Schleier dicht
    gh.classList.toggle("eng", m && boden - tu < 330); // wenig Höhe: Der Betrag zählt dann nur unten in der Leiste
    yh = boden - (m ? 4 : 6) - (m ? A.unterHandy : A.unter) * S;
    // Blickachse: An der Front steht die Kamera fast wie im Foto, sonst verzieht sich die abgewandte Seite. Nach hinten schwenkt sie leicht mit.
    const ziel = vw * (m ? .5 : .63), achse = A.stellen.map((e) => ziel + e.achse * 442 * S);
    D0 = fahrtBis(A.nase, m ? vw * mix(.32, .13, kl((S - .42) / .15)) : Math.max(tr + 30, vw * .5), achse[0]);
    D = A.stellen.map((e, i) => fahrtBis(e, ziel, achse[i])); schwenk = [[D0, achse[0]], ...D.map((d, i) => [d, achse[i]])]; const raus_ = fahrtBis(A.heck, -50, achse[3]); // Ende: Das Heck ist links aus dem Bild
    schwenk.push([raus_ + 1, achse[3]]);
    const s = TEMPO.schleich, halb = s * ZEIT.stelle / 2; plan = []; an = []; ab = []; let ort = D0, t = 0;
    const dazu = (a) => { plan.push({ ...a, ab: t, ort }); t += a.T; ort += a.weg; };
    dazu({ weg: 0, va: 0, vb: 0, vp: 0, r1: ZEIT.titel, r2: 0, h: 0, T: ZEIT.titel });
    D.forEach((z, i) => { const w = Math.max(.02, z - halb - ort); dazu(abschnitt(w, i ? s : 0, s, TEMPO.normal, i ? ZEIT.anlauf : .75, ZEIT.anlauf + .1)); an[i] = t; dazu({ weg: 2 * halb, va: s, vb: s, vp: s, r1: 0, r2: 0, h: ZEIT.stelle, T: ZEIT.stelle }); ab[i] = t; });
    dazu(abschnitt(raus_ - ort, s, 0, TEMPO.weiter, .9, 1.1)); ENDE = t;
  }
  const ortBei = (t) => { t = kl(t, 0, ENDE); const a = plan.findLast((p) => t >= p.ab) || plan[0]; return a.ort + (a.r1 === ZEIT.titel && !a.weg ? 0 : a.va === a.vp && a.vb === a.vp ? a.vp * (t - a.ab) : wegBei(a, t - a.ab)); };

  let t = 0, laeuft = !ruhig, frei = null, letzte = 0, bereit = false;
  const stehtBei = (w) => schmal() && w.handy || w.fuer; // erste und letzte Stelle, an der die Latte steht
  function lage(t) {
    const d = ortBei(t), w = A.stellen.map((_, i) => t < an[i] - .35 || t > ab[i] + .4 ? 0 : t <= ab[i] ? raus((t - an[i] + .35) / .75) : 1 - raus((t - ab[i]) / .4)), z = A.stellen.map((_, i) => raus((t - an[i] - .3) / 1.3));
    const l = A.latten.map((w) => { const [v, n] = stehtBei(w); return t < an[v] - .35 ? 0 : t <= ab[n] ? raus((t - an[v] + .35) / .75) : 1 - raus((t - ab[n]) / .4); });
    const i = an.findLastIndex((x) => t >= x - .1), da = i >= 0 && t <= ab[i] + .02 ? i : -1;
    return { d, w, l, z, i: da, u: da >= 0 ? t - an[da] : 9, summe: A.stellen.reduce((s, e, j) => s + e.betrag * z[j], 0), voll: A.stellen.map((_, j) => kl((t - an[j]) / ZEIT.stelle)), ende: t >= ENDE };
  }
  function lageFrei(jetzt) {
    const u = (jetzt - frei.seit) / 1000, d = mix(frei.von, frei.nach, inout(u / frei.T)), v = u - frei.T + .25, eins = A.stellen.map(() => 1), l = A.latten.map((w, j) => { const vor = frei.l[j]; return stehtBei(w).includes(frei.i) ? vor + (1 - vor) * raus(v / .75) : vor * (1 - raus(u / .35)); });
    return { d, l, w: A.stellen.map((_, i) => i === frei.i ? raus(v / .75) : i === frei.alt ? 1 - raus(u / .35) : 0), z: A.stellen.map((_, i) => i === frei.i ? raus((v - .3) / 1.1) : 1), i: frei.i >= 0 && v > 0 ? frei.i : -1, u: v, summe: GESAMT, voll: eins, frei: true, ruht: v > 3.2 };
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
  const FLAECHE = programm(`layout(location=0) in vec3 p; uniform vec4 B, R; uniform vec3 C; uniform mat3 V; out vec2 uv, foto; // p: Fotopunkt + Tiefe
    void main(){ vec3 k = V * (vec3((p.x - ${gz(K.u0)}) / ${gz(K.f)} * p.z, (p.y - ${gz(K.v0)}) / ${gz(K.f)} * p.z, p.z) - C);
      vec2 s = k.xy / B.xy; uv = (p.xy - R.xy) / R.zw; foto = p.xy;
      gl_Position = vec4(s.x * 2. - k.z, k.z - s.y * 2., (k.z - 12.) / 12. * k.z, k.z); }`, `
    in vec2 uv, foto; uniform sampler2D bild, streif; uniform vec4 L, Q; uniform float an; out vec4 o; // L: Lichtkegel x, y, Weite, Stärke; Q: Lage des Streiflicht-Bilds
    void main(){ o = texture(bild, uv, -.35); if (o.a < .012) discard;
      if (L.w > 0.) { vec2 q = (foto - Q.xy) / Q.zw; vec4 s = texture(streif, q); float r = distance(foto, L.xy) / L.z, m = r < .55 ? mix(1., .85, r / .55) : mix(.85, 0., clamp((r - .55) / .45, 0., 1.)); vec2 i = step(vec2(0.), q) * step(q, vec2(1.)); o.rgb = mix(o.rgb, s.rgb * o.a, s.a * m * L.w * i.x * i.y); } }`);
  const VIDEO = programm(`in vec2 q; void main(){ gl_Position = vec4(q, 0., 1.); }`, `
    uniform vec4 B, O; uniform vec3 G, U; uniform float w; uniform sampler2D film; out vec4 o; // O: Lage des Videos (x, y, Breite, Höhe), G/U: Farbe an den Film angleichen, w: Deckung
    void main(){ vec2 p = (vec2(gl_FragCoord.x, B.y * B.z - gl_FragCoord.y) / B.z - O.xy) / O.zw; o = vec4(clamp(texture(film, p).rgb * G + U, 0., 1.) * w, w); }`);
  const voll = gl.createVertexArray(); gl.bindVertexArray(voll); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); for (const p of [HINTEN.p, VIDEO.p]) { const o = gl.getAttribLocation(p, "q"); gl.enableVertexAttribArray(o); gl.vertexAttribPointer(o, 2, gl.FLOAT, false, 0, 0); }
  function netz(r, n, m, z) { const p = new Float32Array(n * m * 3), ix = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const u = r.x + r.w * i / (n - 1), v = r.y + r.h * j / (m - 1); p.set([u, v, z(u, v)], (j * n + i) * 3); if (i < n - 1 && j < m - 1) { const a = j * n + i; ix.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return { vao, n: ix.length, r }; }
  const nAuto = netz(A.auto, T.n, T.m, tiefe), nSch = netz(A.schatten, 60, 22, bodenZ);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic"), tex = {};
  function textur(name, bild, art) { const x = tex[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, art === "deckung"); let b = bild; const max = gl.getParameter(gl.MAX_TEXTURE_SIZE); if (b.naturalWidth > max) { const k = document.createElement("canvas"); k.width = max; k.height = Math.round(b.naturalHeight * max / b.naturalWidth); k.getContext("2d").drawImage(b, 0, 0, k.width, k.height); b = k; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, art === "reihe" ? gl.REPEAT : art === "spiegel" ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, art === "reihe" ? gl.REPEAT : gl.CLAMP_TO_EDGE); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
  const binde = (P, name, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.uniform1i(P.u[name === "auto" || name === "schatten" ? "bild" : name], i); };
  const gerade = (d) => ({ V: [K.f * S, 0, mx, 0, K.f * S, yh, 0, 0, 1], C: [K.ax * d, 0, K.az * d] }); // Kamera im Film
  const mal = (a, b) => [0, 1, 2].flatMap((z) => [0, 1, 2].map((s) => a[z * 3] * b[s] + a[z * 3 + 1] * b[s + 3] + a[z * 3 + 2] * b[s + 6]));
  function kehrwert(m) { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, D = f * g - d * i, G = d * h - e * g, q = 1 / (a * A + b * D + c * G); return [A, c * h - b * i, b * f - c * e, D, a * i - c * g, c * d - a * f, G, b * g - a * h, a * e - b * d].map((x) => x * q); }
  function male3d(L_) {
    const { V, C } = L_.kamera || gerade(L_.d), film = L_.film; gl.viewport(0, 0, cg.width, cg.height); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    if (!film || film.w < 1) {
      gl.useProgram(HINTEN.p); gl.uniform4f(HINTEN.u.B, vw, vh, dpr, 0); gl.uniform3fv(HINTEN.u.C, C); gl.uniformMatrix3fv(HINTEN.u.I, true, kehrwert(V)); binde(HINTEN, "platz", 0); binde(HINTEN, "boden", 1); gl.bindVertexArray(voll); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(FLAECHE.p); const u = FLAECHE.u; gl.uniform4f(u.B, vw, vh, dpr, 0); gl.uniform3fv(u.C, C); gl.uniformMatrix3fv(u.V, true, V); binde(FLAECHE, "streif", 1); const q = A.streif; gl.uniform4f(u.Q, q.x, q.y, q.w, q.h);
      gl.uniform4f(u.L, 0, 0, 1, 0);
      for (const [name, z] of [["schatten", nSch], ["auto", nAuto]]) { gl.uniform4f(u.R, z.r.x, z.r.y, z.r.w, z.r.h); binde(FLAECHE, name, 0); if (name === "auto") { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); const s = A.licht, w = L_.w[s.stelle], q = inout(kl(((L_.i === s.stelle ? L_.u : 9) - .1) / 2.2)); if (w > 0) gl.uniform4f(u.L, mix(s.x0, s.x1, q), mix(s.y0, s.y1, q), s.weite, kl(w * 1.8)); } gl.bindVertexArray(z.vao); gl.drawElements(gl.TRIANGLES, z.n, gl.UNSIGNED_SHORT, 0); }
      gl.disable(gl.DEPTH_TEST);
    }
    if (film && film.w > 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(VIDEO.p); const u = VIDEO.u; gl.uniform4f(u.B, vw, vh, dpr, 0); gl.uniform4fv(u.O, film.lage); gl.uniform3fv(u.G, film.farbe[0]); gl.uniform3fv(u.U, film.farbe[1]); gl.uniform1f(u.w, film.w); binde(VIDEO, "film", 0); gl.bindVertexArray(voll); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  }

  /* ---------- Runde ums Auto: Reset am Ende (runde.js, bilder/runde.mp4) ----------
     Die Kamera fährt dicht an den schwarzen Lack, dort wechselt die Szene unsichtbar ins Video, das am Heck wieder aufzieht. Vorn übernimmt die Szene das gleiche Bild wieder. */
  const U = window.RUNDE, video = U && !ruhig && !(navigator.connection || {}).saveData ? document.createElement("video") : null; let runde = null, medien = -1, kaputt = false;
  const reihe = (p, x) => { x = kl(x, 0, p.length - 1); const i = Math.min(p.length - 2, x | 0); return p[i].map((v, k) => mix(v, p[i + 1][k], x - i)); };
  const imClip = (z) => reihe(U.hinten.p, (z - U.hinten.ab) / U.hinten.schritt); // Kamera im Video zur Videozeit z: x, y, z, Gier, Nick, Roll, Brennweite, Bildmitte (1280 × 720)
  function ausschnitt(z) { // wie das Video im Fenster liegt; links und oben darf es fehlen, dort ist der Schleier fast deckend
    const m = schmal(), o = m ? textEnde - 6 : 0, h = Math.max(m ? vh - o - 40 : vh, vw * 9 / 16), b = h * 16 / 9, q = reihe(m ? U.mitteHandy : U.mitte, z / U.schluss * ((m ? U.mitteHandy : U.mitte).length - 1))[0];
    const x = kl(vw * (m ? .5 : .64) - q / 1280 * b, vw - b, m ? 0 : vw * .15), y = m ? vh - 40 - h : (vh - h) * .6, g = 1 - weich(z / U.weg); if (g <= 0) return [x, y, b, h];
    const n = U.nah, k = n.lupe ** g, [zx, zy] = blick(), fx = mix(x + n.x / 1280 * b, zx, g), fy = mix(y + n.y / 720 * h, zy, g); return [fx - n.x / 1280 * b * k, fy - n.y / 720 * h * k, b * k, h * k]; }
  const blick = () => schmal() ? [vw * .5, (textEnde + akte.offsetTop) / 2] : [vw * .66, vh * .5]; // dorthin rückt der Lack beim Schnitt
  function aufSchirm(p, [x, y, b]) { const s = b / 1280; return [...p.slice(0, 6), Math.log(p[6] * s), p[7] * s + x, p[8] * s + y]; }
  const vorFilm = (d, m) => [K.ax * d, K.hoehe, K.az * d, 0, 0, 0, Math.log(K.f * S), m, yh];
  function kamera(p, M) { // Kamerawerte → V und C, M: kleine Restanpassung im Bild
    const [cx, h, cz, g, n, r, f, u, v] = p, [cg, sg, cn, sn, cr, sr] = [g, n, r].flatMap((w) => [Math.cos(w), Math.sin(w)]), F = Math.exp(f), a = [cg, 0, -sg], y = [-sn * sg, cn, -sn * cg], z = [cn * sg, sn, cn * cg], X = a.map((w, i) => w * cr - y[i] * sr), Y = a.map((w, i) => w * sr + y[i] * cr);
    const V = mal([F, 0, u, 0, F, v, 0, 0, 1], [X[0], -X[1], X[2], -Y[0], Y[1], -Y[2], z[0], -z[1], z[2]]); return { V: M ? mal(M, V) : V, C: [cx, K.hoehe - h, cz] }; }
  function passt(k, [x, y, b]) { const s = b / 1280, m = mal(mal([s, 0, x, 0, s, y, 0, 0, 1], U.passt), [1 / s, 0, -x / s, 0, 1 / s, -y / s, 0, 0, 1]); return [1, 0, 0, 0, 1, 0, 0, 0, 1].map((e, j) => mix(e, m[j], k)); }
  const bereitZurRunde = () => video && !kaputt && video.readyState >= 3;
  function starteRunde() { runde = { t: 0, d: ortBei(ab[N - 1]), spielt: false, T: U.hin, ende: U.hin + U.schluss + U.zurueck }; video.currentTime = 0; medien = -1; }
  function amLack() { // Kamera zwei Meter vor der hinteren Tür, Lack in Bildmitte
    const l = U.lack, z = tiefe(l.x, l.y), F = K.f * S * l.lupe, [zx, zy] = blick(), x = (l.x - K.u0) / K.f * z, y = K.hoehe - (l.y - K.v0) / K.f * z; return [x - .15, y, z - l.meter, 0, 0, 0, Math.log(F), zx - F * .15 / l.meter, zy]; }
  function lageRunde() { // Filmlage während der Runde
    const t = runde.t, z = t - runde.T, zb = medien >= 0 && z > 0 && z < U.dauer ? medien : z, q = ausschnitt(Math.max(0, z)), eins = A.stellen.map(() => 1), hinten = z > U.schluss / 2; let p, M = null, w = 0;
    if (!hinten) { p = vorFilm(runde.d, achseBei(runde.d)).map(((n) => (v, k) => mix(v, n[k], sanft(t / runde.T)))(amLack())); w = weich((z + U.schnitt * .15) / U.schnitt); }
    else { const y = z - U.schluss; w = 1 - weich(y / U.blende); p = vorFilm(D0, achseBei(D0)).map(((n) => (v, k) => mix(n[k], v, sanft(y / U.zurueck)))(aufSchirm(imClip(zb), q))); M = passt(1 - weich((y - U.blende) / (U.zurueck - U.blende)), q); }
    const nah = weich((z - U.schluss + 1)), farbe = U.farbe.map((r, j) => r.map((x) => mix(j ? 0 : 1, x, nah))), zu = 1 - weich((z - U.schluss - .6) / 1.2);
    return { d: hinten ? D0 : runde.d, w: A.stellen.map(() => 0), l: A.latten.map(() => 1 - raus(t / .8)), z: eins.map(() => zu), i: -1, u: 9, summe: GESAMT * zu, voll: eins.map(() => zu), kamera: kamera(p, M), dFilm: runde.d, dunkel: .5 * weich(1 - Math.abs(z - .15) / .9), film: z >= 0 && w > 0 && tex.film ? { w, lage: q, farbe } : null };
  }
  const weich = (x) => (x = kl(x), x * x * (3 - 2 * x)), sanft = (x) => (x = kl(x), x * x * x * (x * (x * 6 - 15) + 10));
  function videoBild() { // aktuelles Videobild auf die Grafikkarte
    if (!tex.film) { gl.bindTexture(gl.TEXTURE_2D, tex.film = gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.film); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, video); } catch { kaputt = true; } }
  function taktRunde(dt) { // Uhr läuft mit dem Video mit; bleibt das Video hängen, wartet sie
    const z = runde.t - runde.T, imVideo = z >= 0 && z < U.schluss + U.blende;
    if (!runde.spielt && z > -.06) { runde.spielt = true; video.play().catch(() => { kaputt = true; }); }
    if (kaputt) { runde = null; return anfang(); }
    if (imVideo && video.paused && runde.spielt && !video.ended) video.play().catch(() => { kaputt = true; });
    const vz = medien >= 0 ? medien : video.currentTime; const vorn = vz + .02 - z - dt; // so weit ist das Video voraus
    runde.t += !imVideo || video.ended ? dt : vorn > .12 ? vorn + dt : vorn < -.12 ? 0 : dt + vorn * .15;
    if (imVideo) videoBild(); else if (z >= U.schluss + U.blende && !video.paused) video.pause();
    if (runde.t >= runde.ende) { video.pause(); runde = null; t = 0; }
  }
  if (video) { Object.assign(video, { muted: true, playsInline: true, preload: "auto" }); video.setAttribute("muted", ""); video.setAttribute("playsinline", ""); video.addEventListener("error", () => { if (video.src.startsWith("blob:")) { video.src = U.src; video.load(); } else kaputt = true; }); if (video.requestVideoFrameCallback) { const r = (_, m) => { medien = m.mediaTime; video.requestVideoFrameCallback(r); }; video.requestVideoFrameCallback(r); } }
  let geholt = false; const holeVideo = () => { if (!video || geholt) return; geholt = true; fetch(U.src).then((r) => { if (!r.ok) throw 0; return r.blob(); }).then((b) => URL.createObjectURL(b.type === "video/mp4" ? b : new Blob([b], { type: "video/mp4" }))).catch(() => U.src).then((q) => { video.src = q; video.load(); return video.play().then(() => { if (!runde) video.pause(); }); }).catch(() => {}); }; // kurz anspielen: iPhones laden sonst nicht vor
  // erst wenn der Film schon läuft; ganz in den Speicher, damit nichts hakt und der Sprung zum Anfang immer geht

  /* ---------- Messlatten: hängen am Foto-Punkt und fahren mit ---------- */
  const bilder = {}, schatten = {};
  const lade = (src) => new Promise((ok, nein) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(bilder[src] = i)); i.onerror = nein; i.src = src; });
  function schattenVon(name) { // weicher Schlagschatten, einmal vorberechnet
    if (schatten[name]) return schatten[name]; const b = bilder[name]; if (!b) return null;
    const q = 260 / Math.max(b.naturalWidth, b.naturalHeight), r = 18, s = document.createElement("canvas"); s.width = b.naturalWidth * q + 4 * r; s.height = b.naturalHeight * q + 4 * r;
    const x = s.getContext("2d"); x.filter = "blur(6px)"; x.drawImage(b, 2 * r, 2 * r, b.naturalWidth * q, b.naturalHeight * q); x.filter = "none"; x.globalCompositeOperation = "source-in"; x.fillStyle = "#05070c"; x.fillRect(0, 0, s.width, s.height);
    return schatten[name] = { s, r: 2 * r / q, q };
  }
  function stueck(name, x, y, breite, o = {}) { // Bild in Bildeinheiten; ax/ay = Ankerpunkt im Bild (0..1)
    const b = bilder[name]; if (!b) return; const h = breite * b.naturalHeight / b.naturalWidth, f = breite / b.naturalWidth, ax = o.ax ?? .5, ay = o.ay ?? .5;
    c.save(); c.globalAlpha = o.a ?? 1; c.translate(x, y); if (o.dreh) c.rotate(o.dreh);
    const sch = schattenVon(name), hoch = o.hoch ?? 0;
    if (sch) { c.save(); c.globalAlpha = (o.a ?? 1) * (o.dunkel ?? .5) * (1 - hoch * .55); const d = (o.fall ?? 5) + hoch * 26, g = 1 + hoch * .12; c.translate(d * .7, d); c.scale(g, g); c.drawImage(sch.s, -ax * breite - sch.r * f, -ay * h - sch.r * f, sch.s.width / sch.q * f, sch.s.height / sch.q * f); c.restore(); }
    c.drawImage(b, -ax * breite, -ay * h, breite, h);
    c.restore();
  }
  function hefte(u, v, d) { // Bildeinheiten rund um (u, v) so verzerren, wie die Kamera das Blech dort sieht
    const z = tiefe(u, v), e = 24, o = wo(u, v, d, z), r = wo(u + e, v, d, (tiefe(u + e, v) - tiefe(u - e, v)) / 2 + z), w = wo(u, v + e, d, z), a = (r.x - o.x) / e, b = (r.y - o.y) / e, f = (w.y - o.y) / e;
    c.setTransform(a * dpr, b * dpr, 0, f * dpr, (o.x - a * u) * dpr, (o.y - b * u - f * v) * dpr);
  }
  function latte(w, p, d) { if (p <= .001) return; const hoch = 1 - p; hefte(w.x, w.y - 180, d);
    c.save(); c.translate(w.x + w.b * .35, w.y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w.b * 1.5); g.addColorStop(0, `rgba(4,6,11,${.85 * p})`); g.addColorStop(.4, `rgba(4,6,11,${.5 * p})`); g.addColorStop(1, "rgba(4,6,11,0)"); c.fillStyle = g; c.fillRect(-w.b * 2, -w.b * 2, w.b * 4, w.b * 4); c.restore(); // Schatten am Fuß
    stueck(A.latte, w.x, w.y - hoch * 90, w.b, { ax: .5, ay: 1, a: kl(p * 1.8), hoch, fall: 4, dunkel: .5 }); }
  function male(L_) {
    const d = L_.dFilm ?? L_.d; mx = achseBei(d); frK = L_.kamera || null; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingQuality = "high";
    A.latten.forEach((w, j) => latte(w, L_.l[j], d));
    if (textEnde) { c.setTransform(dpr, 0, 0, dpr, 0, 0); const g = c.createLinearGradient(0, textEnde, 0, textEnde + 22); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); c.globalCompositeOperation = "destination-out"; c.fillStyle = g; c.fillRect(0, 0, vw, textEnde + 22); c.globalCompositeOperation = "source-over"; } // Handy: Latte endet unter dem Text
    if (L_.dunkel > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(4, 7, 14, ${L_.dunkel})`; c.fillRect(0, 0, cv.width, cv.height); } // im Lack wird es kurz dunkel
    male3d(L_);
    if (alt.ab) { const q = (performance.now() - alt.ab) / BLENDE; if (q >= 1) alt.ab = 0; else { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - q * q * (3 - 2 * q); c.drawImage(alt.bild, 0, 0); c.globalAlpha = 1; } }
    if (L_.i >= 0 && L_.z[L_.i] > 0 && !schmal()) { const e = A.stellen[L_.i], o = wo(e.px, e.py, d), p = raus(L_.z[L_.i] * 2.2); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.strokeStyle = "#fbfcfd"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(mix(o.x, bx, p), mix(o.y, by + 60, p)); c.stroke(); c.fillStyle = "#003da5"; c.beginPath(); c.arc(o.x, o.y, 7, 0, 7); c.fill(); c.stroke(); }
  }

  /* ---------- Oberfläche ---------- */
  let bx = 0, by = 0, zeigtI = -1, drin = "";
  function oberflaeche(L_) {
    if (L_.i >= 0 && L_.i !== zeigtI) { const e = A.stellen[L_.i]; befund.querySelector("h2").textContent = e.name; befund.querySelector("p").textContent = e.befund; zeigtI = L_.i; }
    befund.classList.toggle("da", L_.i >= 0); if (zeigtI >= 0) zahl.textContent = euro(A.stellen[zeigtI].betrag * L_.z[zeigtI]);
    summe.textContent = euro(L_.summe);
    posten.forEach((li, i) => { const z = L_.frei ? 1 : L_.z[i], fertig = z >= 1 && i !== L_.i; li.classList.toggle("fertig", fertig || z > .999); li.classList.toggle("an", i === L_.i); li.firstElementChild.style.setProperty("--voll", L_.voll[i]); li.querySelector("b").textContent = euro(A.stellen[i].betrag * z); });
    const zustand = frei && frei.i >= 0 ? "ganz" : laeuft ? "halt" : t >= ENDE ? "neu" : "weiter";
    if (zustand !== drin) { drin = zustand; const [txt, d] = { halt: ["Anhalten", "M9 6v12M15 6v12"], weiter: ["Weiter", "M8 5.5v13l10.5-6.5Z"], neu: ["Noch einmal ansehen", "M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"], ganz: ["Film weiter ansehen", "M8 5.5v13l10.5-6.5Z"] }[zustand]; steuer.title = txt; steuer.setAttribute("aria-label", txt); steuer.querySelector("path").setAttribute("d", d); }
  }
  const alt = { bild: document.createElement("canvas"), ab: 0 }, BLENDE = 900; // letztes Bild liegt oben und blendet aus, darunter beginnt der Film neu
  function blende() { if (!tex.auto) return; bild(performance.now()); alt.ab = 0; alt.bild.width = cg.width; alt.bild.height = cg.height; const x = alt.bild.getContext("2d"); x.drawImage(cg, 0, 0); x.drawImage(cv, 0, 0); alt.ab = performance.now(); }
  let raf = 0, sichtbar = true;
  function bild(jetzt) { const L_ = runde ? lageRunde() : frei ? lageFrei(jetzt) : lage(t); oberflaeche(L_); if (tex.auto) male(L_); return frei ? L_.ruht : !laeuft; }
  function takt(jetzt) { raf = 0; const dt = Math.min(.12, (jetzt - letzte) / 1000 || 0); letzte = jetzt; if (frei && frei.i < 0 && lageFrei(jetzt).u > .1 && !ruhig) anfang(); // wieder vorn: Schleife läuft weiter
    if (bereit && laeuft && !frei && !window.__fest) { if (runde) taktRunde(dt); else { const vor = t; t += dt; if (t > 1.5) holeVideo(); if (vor < ab[N - 1] && t >= ab[N - 1] && bereitZurRunde()) { t = ab[N - 1]; starteRunde(); } else if (t >= ENDE) { t = ENDE; anfang(); } } } const ruht = bild(jetzt); if (!ruht && !document.hidden && sichtbar && bereit) los(); }
  const anfang = () => { blende(); runde = frei = null; t = 0; laeuft = true; };
  const weiter = () => { const i = frei.i; t = an[i] + ZEIT.stelle / 2; frei = null; laeuft = true; los(); }; // ab der angeklickten Stelle vorwärts
  const los = () => { if (!raf) raf = requestAnimationFrame((j) => { if (j - letzte > 200) letzte = j - 100; takt(j); }); };
  function groesse() {
    fahrplan(); alt.ab = 0; if (frei) { frei.nach = frei.von = frei.i < 0 ? D0 : D[frei.i]; frei.seit -= 9e3; }
    dpr = Math.min(2, devicePixelRatio || 1); for (const k of [cg, cv]) { k.width = Math.round(vw * dpr); k.height = Math.round(vh * dpr); }
    if (schmal()) { befund.style.left = ""; befund.style.top = text.offsetTop + text.offsetHeight + 12 + "px"; } else { const b = befund.offsetWidth; bx = Math.round(Math.min(akte.offsetLeft + akte.offsetWidth - b, vw * .63 + Math.max(150, vw * .12))); by = Math.round(text.offsetTop + 26); befund.style.left = bx + "px"; befund.style.top = by + "px"; } los();
  }
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; if (sichtbar) los(); else if (runde) video.pause(); }).observe(gh);
  document.addEventListener("visibilitychange", () => { if (document.hidden && runde) video.pause(); los(); }); addEventListener("resize", groesse);

  function zu(i) { // per Klick gerade zu einer Stelle fahren
    if (runde) { const d = i < 0 ? D0 : D[i]; blende(); video.pause(); runde = null; t = ab[N - 1]; frei = { von: d + .3, nach: d, i, l: A.latten.map(() => 0), alt: -1, seit: performance.now(), T: 1 }; laeuft = true; return los(); }
    const jetzt = performance.now(), L_ = frei ? lageFrei(jetzt) : lage(t), nach = i < 0 ? D0 : D[i], vorher = frei ? frei.i : L_.i; if (vorher === i && frei) return; frei = { von: L_.d, nach, i, l: L_.l, alt: vorher, seit: jetzt, T: kl(.8 + Math.abs(nach - L_.d) * .32, 1, 2.6) }; if (ruhig) frei.seit = jetzt - 2e4; los();
  }
  posten.forEach((li, i) => li.firstElementChild.addEventListener("click", () => zu(i)));
  steuer.addEventListener("click", () => { if (frei && frei.i >= 0) return weiter(); if (frei || t >= ENDE) anfang(); else { laeuft = !laeuft; if (runde && !laeuft) video.pause(); } los(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && frei && frei.i >= 0) ruhig ? zu(-1) : weiter(); });

  const fest = new URLSearchParams(location.search).get("t"); if (fest !== null) window.__fest = true;
  groesse(); if (ruhig) { t = ENDE; frei = { von: D0, nach: D0, i: -1, l: [0, 0], alt: -1, seit: -1e5, T: 1 }; } // Bewegung aus: Auto von vorn mit fertiger Summe
  if (fest !== null) t = +fest; document.fonts.ready.then(groesse);
  const zeigRunde = async (x) => { laeuft = false; holeVideo(); for (let i = 0; i < 100 && video.readyState < 4; i++) await new Promise((r) => setTimeout(r, 50)); starteRunde(); if (x > runde.T) { video.currentTime = Math.min(U.dauer - .02, x - runde.T + .001); while (video.seeking) await new Promise((r) => setTimeout(r, 20)); medien = x - runde.T; videoBild(); } runde.t = x; bild(performance.now()); return runde; }; // Prüfhilfe: Moment der Runde zeigen
  window.__hero = { runde: (x) => (x === undefined ? runde : zeigRunde(x)), video, ort: (x) => (x === undefined ? (runde ? lageRunde() : frei ? lageFrei(performance.now()) : lage(t)).d : ortBei(x)), zeit: (x) => { t = x; runde = frei = null; bild(performance.now()); }, zu, achse: (x) => achseBei(ortBei(x)), plan: () => ({ an, ab, ENDE, S, D0, D }) };
  const B = [["auto", A.auto.src, "deckung"], ["schatten", A.schatten.src, "deckung"], ["platz", P.src, "spiegel"], ["boden", A.boden, "reihe"], ["streif", A.streif.src]];
  Promise.all([...B.map(([, s]) => lade(s)), lade(A.latte), document.fonts.ready]).then(() => { for (const [n, s, art] of B) textur(n, bilder[s], art); fahrplan(); bild(performance.now()); gh.classList.add("bereit"); bereit = true; letzte = performance.now(); los(); document.documentElement.dataset.bereit = "1"; })
    .catch((e) => { console.warn(e); gh.classList.remove("js", "bereit"); }); // Bild fehlt: Standbild bleibt stehen
})();
