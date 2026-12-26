/* Vorderachse für den Röntgenblick: ein einfaches 3D-Modell (Doppelquerlenker mit Federbein), gebaut aus Rohren.
   Punkte = [nach innen, nach oben, nach hinten] in Metern ab der Mitte des nahen Vorderrads. Die ferne Seite ist gespiegelt.
   Die nahe Spurstange ist krumm; gestrichelt daneben steht, wie sie sein muss. */
(() => {
  const SPUR = 1.68, KNICK = { hoch: .1, bei: .44, breit: .27 }, VON = [.15, .03, -.165], BIS = [.56, .06, -.19];
  const mix = (a, b, x) => a + (b - a) * x, zw = (a, b, x) => a.map((v, i) => mix(v, b[i], x));
  const minus = (a, b) => a.map((v, i) => v - b[i]), kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const beule = (s) => { const x = Math.abs(s - KNICK.bei), r = s < KNICK.bei ? KNICK.bei : 1 - KNICK.bei, t = Math.min(1, x / r), scharf = Math.sqrt(t * t + .012) - .11; return Math.max(0, 1 - scharf / .896) * (1 - Math.pow(t, 6)); }; // Knick mit kurzer Rundung
  const ALU = [.6, .65, .72], STAHL = [.4, .45, .53], GUSS = [.25, .29, .36], GUMMI = [.12, .14, .18], FEDER = [.3, .45, .78], ROT = [.95, .27, .16], SOLL = [.82, .9, 1];
  function bauen() {
    const p = [], n = [], f = [], ix = []; let spiegel = false;
    // Rohr entlang der Punkte; r: Halbmesser je Punkt; art: 0 = Metall, 1 = leuchtet; biegt: Stärke des Knicks je Ring
    function rohr(weg, r, farbe, { ecken = 14, art = 0, biegt = null } = {}) {
      const w = spiegel ? weg.map((q) => [SPUR - q[0], q[1], q[2]]) : weg, m = w.length, ab = p.length / 3; let u = null;
      for (let i = 0; i < m; i++) {
        let t = minus(w[Math.min(m - 1, i + 1)], w[Math.max(0, i - 1)]); if (Math.hypot(...t) < 1e-6) t = minus(w[m - 1], w[0]); t = norm(t); if (!u) u = norm(kreuz(t, Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0])); u = norm(minus(u, t.map((v) => v * punkt(u, t)))); const v = kreuz(t, u);
        const a = Math.max(0, i - 1), b = Math.min(m - 1, i + 1), steig = (r[b] - r[a]) / Math.max(1e-5, Math.hypot(...minus(w[b], w[a])));
        for (let k = 0; k < ecken; k++) { const c = Math.cos(k / ecken * 2 * Math.PI), s = Math.sin(k / ecken * 2 * Math.PI), d = u.map((x, j) => x * c + v[j] * s); p.push(...w[i].map((x, j) => x + d[j] * r[i])); n.push(...norm(d.map((x, j) => x - t[j] * steig))); f.push(...farbe, art + (biegt ? 2 * Math.round(biegt[i] * 1000) : 0)); }
        if (i) for (let k = 0; k < ecken; k++) { const A = ab + (i - 1) * ecken + k, B = ab + (i - 1) * ecken + (k + 1) % ecken; ix.push(A, B, A + ecken, B, B + ecken, A + ecken); }
      }
    }
    const glatt = (P, R, je = 7) => { const w = [], r = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < je + (i === P.length - 2); k++) { const t = k / je; w.push(b.map((v, j) => .5 * (2 * v + (c[j] - a[j]) * t + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * t * t + (3 * v - a[j] - 3 * c[j] + d[j]) * t * t * t))); r.push(mix(R[i], R[i + 1], t * t * (3 - 2 * t))); } } return [w, r]; };
    const rund = ([w, r]) => { const a = norm(minus(w[0], w[1])), b = norm(minus(w.at(-1), w.at(-2))), k = [[1, .02], [.92, .4], [.7, .72], [.38, .93]], x = r[0], y = r.at(-1); return [[...k.map(([h]) => w[0].map((v, j) => v + a[j] * x * h)), ...w, ...k.toReversed().map(([h]) => w.at(-1).map((v, j) => v + b[j] * y * h))], [...k.map(([, h]) => x * h), ...r, ...k.toReversed().map(([, h]) => y * h)]]; };
    const arm = (P, R, farbe, o) => rohr(...rund(glatt(P, R)), farbe, o);
    const walze = (a, b, r, farbe, fase = .006) => { const d = norm(minus(b, a)), z = (q, x) => q.map((v, j) => v + d[j] * x); rohr([a, a, z(a, fase), z(b, -fase), b, b], [.001, r - fase, r, r, r - fase, .001], farbe, { ecken: 22 }); };
    const kugel = (m, r, farbe) => { const w = [], s = []; for (let i = 0; i <= 10; i++) { const x = i / 10 * Math.PI; w.push([m[0], m[1] - Math.cos(x) * r, m[2]]); s.push(Math.max(.0005, Math.sin(x) * r)); } rohr(w, s, farbe, { ecken: 16 }); };
    const balg = (a, b, r0, r1, rillen) => { const w = [], s = [], k = rillen * 6; for (let i = 0; i <= k; i++) { const x = i / k; w.push(zw(a, b, x)); s.push(mix(r0, r1, x) + .0055 * Math.cos(x * rillen * 2 * Math.PI)); } rohr(w, s, GUMMI, { ecken: 18 }); };
    function seite(krumm) {
      arm([[.6, -.1, .07], [.36, -.15, .05], [.14, -.175, 0]], [.019, .022, .018], ALU); walze([.6, -.1, .03], [.6, -.1, .11], .034, STAHL); kugel([.14, -.17, 0], .027, STAHL); // Querlenker
      arm([[.6, -.1, -.34], [.36, -.13, -.2], [.14, -.16, -.03]], [.018, .02, .016], ALU); walze([.6, -.1, -.38], [.6, -.1, -.3], .036, STAHL); // Zugstrebe
      walze([.02, 0, 0], [.13, 0, 0], .06, STAHL); balg([.13, 0, 0], [.25, .005, .01], .048, .022, 4); arm([[.24, .005, .01], [.56, .02, .03]], [.0145, .0145], STAHL); balg([.52, .018, .028], [.62, .022, .03], .024, .046, 3); // Radnabe, Antriebswelle
      arm([[.14, -.175, 0], [.12, -.09, 0], [.105, 0, 0], [.125, .11, 0], [.165, .23, 0], [.19, .35, 0]], [.022, .032, .046, .033, .023, .017], ALU); arm([[.11, 0, -.03], [.125, .02, -.1], [.15, .028, -.165]], [.026, .019, .017], ALU); // Radträger mit Lenkhebel
      for (const z of [-1, 1]) { arm([[.19, .355, 0], [.3, .372, z * .08], [.43, .375, z * .15]], [.016, .013, .015], ALU); walze([.43, .375, z * .15 - .03], [.43, .375, z * .15 + .03], .022, STAHL); } kugel([.19, .355, 0], .022, STAHL); // oberer Lenker
      const F = [.25, -.12, .035], G = [.385, .53, .04], q = (x) => zw(F, G, x); arm([q(0), q(.05), q(.12), q(.55)], [.02, .022, .029, .029], STAHL); arm([q(.5), q(.98)], [.0115, .0115], ALU); walze(q(.44), q(.465), .078, GUSS); walze(q(.965), q(1), .088, GUSS); // Federbein
      { const w = [], K = 150; for (let i = 0; i <= K; i++) { const x = i / K, m = q(mix(.475, .955, x)), a = x * 5.6 * 2 * Math.PI; w.push([m[0] + .062 * Math.cos(a), m[1], m[2] + .062 * Math.sin(a)]); } rohr(w, w.map(() => .0085), FEDER, { ecken: 8 }); }
      const P = [], R = [], B = [], M = 60; for (let i = 0; i <= M; i++) { const s = i / M; P.push(zw(VON, BIS, s)); R.push(s < .24 ? .0165 : .0125); B.push(beule(s)); } rohr(P, R, krumm ? ROT : ALU, { biegt: krumm ? B : null }); kugel(VON, .025, STAHL); balg([.55, .06, -.19], [.68, .065, -.195], .021, .034, 5); // Spurstange mit Balg
      if (krumm) for (let i = 0; i < 9; i++) rohr([zw(VON, BIS, .06 + i * .1), zw(VON, BIS, .06 + i * .1 + .058)], [.0052, .0052], SOLL, { art: 1, ecken: 8 });
    }
    spiegel = true; seite(false); spiegel = false;
    for (const x of [.6, 1.08]) arm([[x, -.1, -.38], [x, -.115, -.1], [x, -.1, .2]], [.03, .034, .03], GUSS); // Achsträger
    arm([[.6, -.11, -.29], [.84, -.14, -.31], [1.08, -.11, -.29]], [.033, .037, .033], GUSS); arm([[.6, -.11, .13], [.84, -.14, .14], [1.08, -.11, .13]], [.036, .04, .036], GUSS);
    walze([.67, .065, -.195], [1.01, .065, -.195], .037, ALU); arm([[.62, .022, .03], [.74, .02, .03], [.94, .02, .03], [1.06, .022, .03]], [.05, .085, .085, .05], GUSS); // Lenkgetriebe, Achsgetriebe
    seite(true);
    return { p: new Float32Array(p), n: new Float32Array(n), f: new Float32Array(f), ix: new Uint16Array(ix) };
  }
  window.ACHSE = { nabe: [-.0126, .4066, 4.73], spur: SPUR, tief: -.22, hoch: KNICK.hoch, spitze: (() => { const q = zw(VON, BIS, KNICK.bei); return [q[0], q[1] + KNICK.hoch + .012, q[2]]; })(), bauen };
})();
