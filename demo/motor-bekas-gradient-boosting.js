/* StatVille · Topik 113: pohon kecil yang dijumlahkan. Motornya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  const f = q => 6 + 13 * Math.exp(-q / 4), motor = (n, u) => Array.from({ length: n }, () => { const q = 12 * u(); return [q, f(q) + 1.3 * u.n()]; }), u0 = rng(113), D = motor(90, u0).sort((a, b) => a[0] - b[0]), T = motor(3000, u0), n = D.length;
  const jalan = geser({ m: v => v + " pohon", l: v => fmt(v / 100, 2) }, v => {
    const m0 = rata(D.map(d => d[1])), F = D.map(() => m0), P = []; for (let t = 0; t < v.m; t++) { const s = D.map((d, i) => d[1] - F[i]), tot = jum(s); let a = 0, B = [-1]; for (let i = 0; i < n - 3; i++) { a += s[i]; if (i > 1) { const g = a * a / (i + 1) + (tot - a) ** 2 / (n - i - 1); if (g > B[0]) B = [g, (D[i][0] + D[i + 1][0]) / 2, a / (i + 1), (tot - a) / (n - i - 1)]; } } P.push(B); D.forEach((d, i) => { F[i] += v.l / 100 * (d[0] <= B[1] ? B[2] : B[3]); }); }
    const tb = q => P.reduce((s, B) => s + v.l / 100 * (q <= B[1] ? B[2] : B[3]), m0), e = S => Math.sqrt(rata(S.map(d => (tb(d[0]) - d[1]) ** 2))); x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h: 330, L: 34, R: 14, T: 26, B: 32, x0: 0, x1: 12, y0: 3, y1: 23, xt: [0, 3, 6, 9, 12], yt: [5, 10, 15, 20] });
    D.forEach((d, i) => { lin(x, [[X(d[0]), Y(d[1])], [X(d[0]), Y(F[i])]], "rgba(245,158,11,.45)", 1.4); titik(x, X(d[0]), Y(d[1]), 4, "#8DA9C4"); }); const L = []; for (let q = 0; q <= 12; q += .03) L.push([X(q), Y(tb(q))]); lin(x, L, BIRU, 3); hand(x, "harga (juta)", 40, 22, TEKS, 18); hand(x, "umur motor (tahun)", w / 2, 350, TEKS, 18, "center"); hand(x, "garis kuning: sisa yang belum terjelaskan", 34, 374, "#B45309", 18);
    kv([[fmt(e(D), 2) + " juta", "meleset di motor yang dipelajari"], [fmt(e(T), 2) + " juta", "meleset di motor baru", "bl"]]);
  });
})();
