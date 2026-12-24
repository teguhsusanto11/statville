/* StatVille · Topik 108: ARIMA dan SARIMA. Penjualannya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, urut = a => a.slice().sort((p, q) => p - q), BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let benih = 108; const MU = [0, -4, -2, 0, 2, 3, 5, 30, 75, 25, 0, 8], BL = "Muharam Safar R.Awal R.Akhir J.Awal J.Akhir Rajab Syaban Ramadan Syawal Zulkaidah Zulhijah".split(" ");
  const ar = W => { const a = W.slice(0, -1), b = W.slice(1), p = rata(a), q = rata(b), f = jum(a.map((v, i) => (v - p) * (b[i] - q))) / (jum(a.map(v => (v - p) ** 2)) || 1); return [q - f * p, f]; };
  const jalan = geser({ m: v => v + "% dari biasanya", t: v => fmt(v / 10, 1) + " ribu", e: v => fmt(v) + " ribu" }, v => {
    const u = rng(benih), Y = []; let g = 0; for (let i = 0; i < 84; i++) { g = .5 * g + v.e * u.n(); Y.push(60 + v.t / 10 * i + MU[i % 12] * v.m / 100 + g); } const L = Y.slice(0, 72), U = Y.slice(72), d = L.slice(1).map((q, i) => q - L[i]), [c1, f1] = ar(d), W = L.slice(12).map((q, i) => q - L[i]), [c2, f2] = ar(W); let z = d[70], l = L[71], s = W[59]; const A = U.map(() => l += z = c1 + f1 * z), S = U.map((_, k) => L[60 + k] + (s = c2 + f2 * s));
    x.clearRect(0, 0, w, h); const P = [...Y, ...A, ...S], { X, Y: V } = axes(x, { w, h: 320, L: 40, R: 12, T: 30, B: 30, x0: 24, x1: 84, y0: Math.min(...P) - 5, y1: Math.max(...P) + 5, xt: [], yt: [60, 100, 140, 180].filter(q => q < Math.max(...P)) }); kotak(x, X(72), 20, X(84) - X(72), 270, "rgba(37,99,235,.05)");
    const G = (B, o, k, t, p) => lin(x, B.map((q, i) => [X(o + i), V(q)]), k, t, p); G(L.slice(24), 24, ABU, 2); G([L[71], ...U], 71, "#3A3A3A", 2); G([L[71], ...A], 71, KUN, 2.6, [6, 5]); G([L[71], ...S], 71, BIRU, 2.8); hand(x, "ribu tiket", 44, 22, TEKS, 18); hand(x, "tahun yang ditebak", X(78), 312, BIRU, 18, "center"); hand(x, "hitam kenyataan, kuning ARIMA, biru SARIMA", 40, 342, TEKS, 19);
    const e = B => rata(B.map((q, i) => Math.abs(q - U[i]))); kv([[fmt(e(A), 1) + " ribu", "rata-rata meleset ARIMA", "or"], [fmt(e(S), 1) + " ribu", "rata-rata meleset SARIMA", "bl"], [BL[S.indexOf(Math.max(...S))], "bulan puncak menurut SARIMA"]]);
  }); $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
