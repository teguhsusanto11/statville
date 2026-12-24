/* StatVille · Topik 112: regresi linear, ridge, dan lasso. Kosnya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let cara = "l", benih = 112; const A = [200, 150, 180, 160, 60], K = 30, P = { r: [0, 1, 3, 6, 10, 15, 25, 40, 70, 120, 250, 500], l: [0, 100, 250, 500, 750, 1000, 1500, 2000, 3000, 4500, 7000, 11000] };
  const kos = (n, u) => Array.from({ length: n }, () => { const q = Array.from({ length: K }, () => u.n()); q[3] = .6 * q[2] + .8 * q[3]; return [q, 1200 + jum(A.map((a, i) => a * q[i])) + 200 * u.n()]; });
  const jalan = geser({ p: v => fmt(P[cara][v]), n: v => v + " kos" }, v => {
    const u = rng(benih), D = kos(v.n, u), T = kos(1500, u), m = rata(D.map(d => d[1])), mx = Array.from({ length: K }, (_, j) => rata(D.map(d => d[0][j]))), X = D.map(d => d[0].map((q, j) => q - mx[j])), L = P[cara][v.p], b = Array(K).fill(0), r = D.map(d => d[1] - m), S = mx.map((_, j) => jum(X.map(q => q[j] ** 2)));
    for (let t = 0; t < 250; t++) { let g = 0; for (let j = 0; j < K; j++) { let k = 0; for (let i = 0; i < v.n; i++) k += X[i][j] * r[i]; k += S[j] * b[j]; const z = cara === "r" ? k / (S[j] + L) : Math.sign(k) * Math.max(Math.abs(k) - L, 0) / S[j], e = z - b[j]; if (e) { for (let i = 0; i < v.n; i++) r[i] -= X[i][j] * e; b[j] = z; g = Math.max(g, Math.abs(e)); } } if (g < .01) break; }
    const e = Math.sqrt(rata(T.map(([q, y]) => (y - m - jum(q.map((z, j) => (z - mx[j]) * b[j]))) ** 2))), sis = b.slice(5).filter(q => Math.abs(q) > .5).length; x.clearRect(0, 0, w, h); const y0 = 215, V = q => y0 - clamp(q, -200, 330) / 330 * 175, l = (w - 40) / K;
    b.forEach((q, j) => { const a = 24 + j * l; kotak(x, a, Math.min(y0, V(q)), l - 4, Math.max(1, Math.abs(V(q) - y0)), j < 5 ? BIRU : KUN); if (j < 5) lin(x, [[a - 1, V(A[j])], [a + l - 3, V(A[j])]], HIJ, 3); }); lin(x, [[20, y0], [w - 12, y0]], "#3A3A3A", 1.4); hand(x, "pengaruh tiap faktor (ribu rupiah)", 24, 24, TEKS, 19); hand(x, "biru: 5 faktor yang memang penting", 24, 336, BIRU, 19); hand(x, "kuning: 25 faktor sepele", 290, 336, "#B45309", 19); hand(x, "garis hijau: pengaruh sebenarnya", 24, 360, HIJ, 19);
    kv([[fmt(e) + " ribu", "meleset di kos baru", "bl"], [Math.round(Math.sqrt(rata(r.map(q => q * q)))) + " ribu", "meleset di kos yang dipelajari"], [sis + " dari 25", "faktor sepele yang masih dipakai", sis > 8 ? "or" : "gr"]]);
  }); seg("#jk", v => { cara = v; jalan(); }); $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
