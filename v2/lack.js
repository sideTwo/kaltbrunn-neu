/* Fuß: „Kaltbrunn“ im Streifenmuster, wie beim Prüfen von Lack mit dem Dellenspiegel. Maus und Finger drücken Dellen hinein.
   Ohne WebGL 2 oder ohne Skript bleibt das ruhige SVG darunter stehen. Eigener Code, Idee „Name antwortet auf die Maus“ gesehen auf 21st.dev */
(() => {
  const lack = document.querySelector(".lack"), c = lack?.querySelector("canvas"); if (!c || !window.IntersectionObserver) return;
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches, HALT = 3200, WEG = 900;

  const VS = "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}";
  const FS = `#version 300 es
precision highp float;
uniform sampler2D T;   // Schriftzug als weiches Relief
uniform vec2 G;        // Größe in CSS-Pixeln
uniform float P, Z;    // Bildpunkte je CSS-Pixel, Streifenabstand
uniform vec4 D[7];     // Dellen: Ort, Stärke, Radius. Nr. 0 folgt der Maus
out vec4 o;
void main() {
  vec2 p = vec2(gl_FragCoord.x, P * G.y - gl_FragCoord.y) / P;
  float t = texture(T, p / G).r, v = p.y + Z * .5 * t, tief = 0.;   // im Buchstaben sind die Streifen um einen halben Abstand versetzt
  for (int i = 0; i < 7; i++) {                                     // jede Delle verbiegt das Spiegelbild wie eine flache Schüssel
    vec2 q = p - D[i].xy; float g = D[i].z * exp(-dot(q, q) / (2. * D[i].w * D[i].w));
    v -= g * (q.y * 2.6 + q.x * .55); tief += g;
  }
  float f = v / Z, w = fwidth(f) * 1.1 + 1e-4, s = abs(fract(f) - .5) * 2.;
  s = mix(smoothstep(.5 - w, .5 + w, s), .5, smoothstep(.35, 1.1, w));   // wo Streifen feiner als ein Bildpunkt werden: grau statt Flimmern
  vec3 grund = mix(vec3(.066, .073, .08), vec3(.10, .108, .118), p.y / G.y), streif = mix(vec3(.27, .285, .30), vec3(.93, .94, .945), t);
  o = vec4(mix(grund, streif, s) * (1. + .10 * tief), 1.);
}`;

  function start() {
    const gl = c.getContext("webgl2", { antialias: false, alpha: false }); if (!gl) return;
    const teil = (art, text) => { const s = gl.createShader(art); gl.shaderSource(s, text); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, teil(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, teil(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const [uG, uP, uZ, uD] = ["G", "P", "Z", "D"].map((n) => gl.getUniformLocation(pr, n)); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w);

    let b = 0, h = 0, dichte = 0, r = 60, lauf = 0, zuletzt = 0; const maus = { x: 0, y: 0, zx: 0, zy: 0, s: 0, soll: 0 }, dellen = [], d = new Float32Array(28);
    const male = () => {
      d.fill(0); d.set([maus.x, maus.y, maus.s, r]); for (let i = 0; i < 6; i++) { const e = dellen[i]; d.set(e ? [e.x, e.y, e.s, r * .8] : [0, 0, 0, 1], 4 + i * 4); }
      gl.uniform4fv(uD, d); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const richte = () => {
      const nb = c.clientWidth, nh = c.clientHeight, nd = Math.min(2, devicePixelRatio || 1); if (!nb || !nh || (nb === b && nh === h && nd === dichte)) return;
      b = nb; h = nh; dichte = nd; c.width = Math.round(b * dichte); c.height = Math.round(h * dichte); gl.viewport(0, 0, c.width, c.height);
      // Der Name füllt genau die Breite des Inhalts darunter. Weiche Kanten über den Schatten, das kann jeder Browser
      const t = document.createElement("canvas"), x = t.getContext("2d"), zeile = document.querySelector(".fuss__innen"), rand = zeile.getBoundingClientRect().left + parseFloat(getComputedStyle(zeile).paddingLeft), wort = "Kaltbrunn", art = (g) => `750 ${g}px "Sofia Sans Semi Condensed", sans-serif`;
      t.width = b; t.height = h; x.fillStyle = "#000"; x.fillRect(0, 0, b, h); x.font = art(200);
      const g = 200 * (b - 2 * rand) / x.measureText(wort).width; x.font = art(g); const m = x.measureText(wort);
      x.shadowColor = "#fff"; x.shadowBlur = Math.max(1.5, g / 90); x.shadowOffsetX = 5000; x.fillStyle = "#fff"; x.fillText(wort, rand - 5000, (h + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t); r = Math.max(19, h * .16);
      gl.uniform2f(uG, b, h); gl.uniform1f(uP, dichte); gl.uniform1f(uZ, Math.max(5, Math.min(11, b / 130))); male();
    };
    const schritt = (jetzt) => {
      const dt = Math.min(40, jetzt - zuletzt || 16), nah = 1 - Math.exp(-dt / 70), weich = 1 - Math.exp(-dt / (maus.soll > maus.s ? 90 : 170)); zuletzt = jetzt;
      maus.x += (maus.zx - maus.x) * nah; maus.y += (maus.zy - maus.y) * nah; maus.s += (maus.soll - maus.s) * weich;
      let lebt = Math.abs(maus.soll - maus.s) > .004 || Math.hypot(maus.zx - maus.x, maus.zy - maus.y) > .1; if (!lebt) maus.s = maus.soll;
      for (let i = dellen.length; i--;) { const e = dellen[i]; e.t += dt; e.s = ruhig ? 1 : e.t < 160 ? e.t / 160 : e.t < HALT ? 1 : Math.max(0, 1 - (e.t - HALT) / WEG) ** 2; if (e.t > HALT + WEG) dellen.splice(i, 1); lebt = true; }
      male(); lauf = lebt ? requestAnimationFrame(schritt) : 0;
    };
    const los = () => { if (!lauf) { zuletzt = performance.now(); lauf = requestAnimationFrame(schritt); } };
    const wo = (e) => { const k = c.getBoundingClientRect(); return [e.clientX - k.left, e.clientY - k.top]; };
    if (!ruhig) {
      c.addEventListener("pointermove", (e) => { [maus.zx, maus.zy] = wo(e); if (maus.s < .02) { maus.x = maus.zx; maus.y = maus.zy; } maus.soll = 1; los(); });
      for (const n of ["pointerleave", "pointercancel"]) c.addEventListener(n, () => { maus.soll = 0; los(); });
      c.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") { maus.soll = 0; los(); } });
    }
    c.addEventListener("click", (e) => { const [x, y] = wo(e); if (dellen.length > 5) dellen.shift(); dellen.push({ x, y, s: 0, t: 0 }); los(); });
    c.addEventListener("webglcontextlost", () => { cancelAnimationFrame(lauf); lack.classList.remove("bereit"); });
    const fertig = () => { lack.classList.add("bereit"); richte(); if (window.ResizeObserver) new ResizeObserver(richte).observe(c); else addEventListener("resize", richte); };
    document.fonts.load('750 100px "Sofia Sans Semi Condensed"').then(fertig, fertig);
  }
  // Erst kurz bevor der Fuß ins Bild kommt, damit der Einstieg nichts davon merkt
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); start(); } }, { rootMargin: "700px 0px" }); o.observe(lack);
})();
