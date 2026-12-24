/* StatVille · Topik 120: Q-learning di kota 6 x 6. Petanya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let kota = 1; const N = 6, AR = [[0, 1], [0, -1], [1, 0], [-1, 0]], id = (a, b) => a * N + b, G = N * N - 1, ke = (s, a) => { const r = Math.floor(s / N) + AR[a][0], k = s % N + AR[a][1]; return r < 0 || k < 0 || r >= N || k >= N ? -1 : id(r, k); }, BL = Array.from({ length: G + 1 }, (_, s) => [0, 1, 2, 3].filter(a => ke(s, a) >= 0));
  const jalan = geser({ n: v => fmt(v) + " antaran", g: v => pct(v / 100, 0), e: v => v + "%" }, v => {
    const u = rng(kota * 120), M = Array.from({ length: G + 1 }, (_, s) => [0, 1, 2, 3].map(a => s < N && a < 2 ? 2 : s % N === N - 1 && a > 1 ? 14 : 2 + u.i(8))), Q = M.map(() => [0, 0, 0, 0]), pil = s => BL[s].reduce((p, q) => Q[s][q] < Q[s][p] ? q : p), g = v.g / 100;
    for (let t = 0; t < v.n; t++) { let s = 0, z = 0; while (s !== G && z++ < 300) { const a = u() < v.e / 100 ? BL[s][u.i(BL[s].length)] : pil(s), b = ke(s, a); Q[s][a] += .3 * (M[s][a] + .5 * u.n() + (b === G ? 0 : g * Q[b][pil(b)]) - Q[s][a]); s = b; } }
    const J = Array(G + 1).fill(1e9); J[G] = 0; for (let t = 0; t < 40; t++) for (let s = 0; s < G; s++) BL[s].forEach(a => { J[s] = Math.min(J[s], M[s][a] + J[ke(s, a)]); }); let s = 0, tot = 0; const R = [0]; while (s !== G && R.length < 60) { const a = pil(s); tot += M[s][a]; s = ke(s, a); R.push(s); }
    x.clearRect(0, 0, w, h); const X = q => 50 + q % N * 68, Y = q => 34 + Math.floor(q / N) * 58; for (let q = 0; q <= G; q++) [0, 2].forEach(a => { const b = ke(q, a); if (b < 0) return; const m = M[q][a]; lin(x, [[X(q), Y(q)], [X(b), Y(b)]], m >= 10 ? "#F59E0B" : m >= 6 ? "#D9C38A" : "#C3CEDB", 7); hand(x, m, (X(q) + X(b)) / 2 + (a ? 11 : 0), (Y(q) + Y(b)) / 2 + (a ? 5 : -7), TEKS, 16, "center"); });
    lin(x, R.map(q => [X(q), Y(q)]), BIRU, 4); for (let q = 0; q <= G; q++) titik(x, X(q), Y(q), 4.5, "#3A3A3A"); titik(x, X(0), Y(0), 10, NAVY); titik(x, X(G), Y(G), 10, HIJ); hand(x, "biru tua: gudang", 430, 40, NAVY, 18); hand(x, "hijau: rumah", 430, 316, HIJ, 18); hand(x, "angka = menit tiap ruas (arah timur dan selatan)", 40, 362, TEKS, 18);
    kv([[s === G ? tot + " menit" : "berputar-putar", "rute yang dipilih sekarang", s === G && tot <= J[0] + 2 ? "gr" : "or"], [J[0] + " menit", "rute tercepat yang mungkin"], [fmt(Q[0][0], 1) + " / " + fmt(Q[0][2], 1), "nilai Q dari gudang: ke timur / ke selatan", "bl"]]);
  }); $("#ul").addEventListener("click", () => { kota++; jalan(); });
})();
