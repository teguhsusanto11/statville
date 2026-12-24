/* StatVille · Topik 117: gradient descent, momentum, dan Adam. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let cara = "g"; const LJ = { g: [.002, .005, .01, .02, .03, .038, .042, .06], m: [.002, .005, .01, .02, .03, .038, .042, .06], a: [.02, .05, .1, .3, .5, 1, 2, 5] };
  const jalan = geser({ l: v => fmt(LJ[cara][v], 3), k: v => v, m: v => fmt(v / 100, 2) }, v => {
    const L = LJ[cara][v.l], b = v.m / 100, f = p => (p[0] ** 2 + v.k * p[1] ** 2) / 2; let p = [10, 1], a = [0, 0], s = [0, 0]; const J = [p]; for (let t = 1; t <= 3000; t++) { const g = [p[0], v.k * p[1]]; p = p.map((q, i) => { if (cara === "g") return q - L * g[i]; if (cara === "m") { a[i] = b * a[i] + g[i]; return q - L * a[i]; } a[i] = b * a[i] + (1 - b) * g[i]; s[i] = .999 * s[i] + .001 * g[i] ** 2; return q - L * (a[i] / (1 - b ** t)) / (Math.sqrt(s[i] / (1 - .999 ** t)) + 1e-8); }); J.push(p); if (!(f(p) < 1e8)) break; }
    let ak = -1; for (let i = J.length - 1; i >= 0; i--) if (!(f(J[i]) <= .01)) { ak = i; break; } const lempar = !(f(J[J.length - 1]) < 1e8), t = lempar ? "terlempar" : ak === J.length - 1 ? "belum sampai" : ak + 1 + " langkah"; x.clearRect(0, 0, w, h); const X = q => 170 + q * 33, Y = q => 175 - q * 105;
    [1, 5, 15, 30, 50, 80, 120].forEach(z => { x.strokeStyle = "#C3CEDB"; x.lineWidth = 1.4; x.beginPath(); x.ellipse(X(0), Y(0), Math.sqrt(2 * z) * 33, Math.sqrt(2 * z / v.k) * 105, 0, 0, 7); x.stroke(); }); const D = J.slice(0, 120).map(q => [clamp(X(q[0]), -500, 1500), clamp(Y(q[1]), -800, 1200)]); lin(x, D, BIRU, 1.8); D.forEach(q => titik(x, q[0], q[1], 3, BIRU)); titik(x, X(10), Y(1), 8, KUN); titik(x, X(0), Y(0), 7, HIJ); kotak(x, 0, 334, w, h - 334, "#fff"); hand(x, "kuning: mulai, hijau: dasar lembah", 16, 358, TEKS, 19); hand(x, "digambar 120 langkah pertama", 16, 382, TEKS, 18);
    kv([[t, "sampai dasar lembah dan tetap di sana", lempar || ak === J.length - 1 ? "or" : "bl"], [fmt(Math.abs(J[1][0] - 10), 2) + " / " + fmt(Math.abs(J[1][1] - 1), 2), "langkah pertama ke timur / ke utara"]]);
  }); seg("#jk", v => { cara = v; jalan(); });
})();
