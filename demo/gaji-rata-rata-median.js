/* StatVille · Topik 101: rata-rata dan median satu kantor. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, urut = a => a.slice().sort((p, q) => p - q), BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  geser({ b: v => v + " juta", g: v => v + " juta", n: v => v + " orang" }, v => {
    const G = [5, 5, 6, 7, 7, 8, 9, v.g, v.b, ...Array(v.n).fill(5)], S = urut(G), m = rata(G), t = S.length % 2 ? S[S.length >> 1] : (S[S.length / 2 - 1] + S[S.length / 2]) / 2, mx = Math.max(60, v.b * 1.08), tinggi = {};
    x.clearRect(0, 0, w, h); const y0 = 250, X = q => 30 + q / mx * (w - 60); lin(x, [[30, y0], [w - 30, y0]], "#3A3A3A", 1.6);
    [0, .25, .5, .75, 1].forEach(k => hand(x, fmt(k * mx) + " jt", X(k * mx), y0 + 24, TEKS, 18, "center"));
    S.forEach(q => { const k = Math.round(X(q) / 13); tinggi[k] = (tinggi[k] || 0) + 1; titik(x, X(q), y0 - 4 - tinggi[k] * 13, 6, q === v.b ? KUN : q === v.g ? NAVY : "#8DA9C4"); });
    lin(x, [[X(t), 70], [X(t), y0]], BIRU, 3); lin(x, [[X(m), 40], [X(m), y0]], KUN, 3, [7, 5]); hand(x, "median", X(t) + (m - t > mx * .16 ? 0 : -4), 62, BIRU, 21, m - t > mx * .16 ? "center" : "right"); hand(x, "rata-rata", X(m) + 6, 34, "#B45309", 21);
    hand(x, "titik kuning bos, titik biru tua kamu", 30, y0 + 58, TEKS, 19);
    kv([[fmt(m, 1) + " juta", "rata-rata", "or"], [fmt(t, 1) + " juta", "median", "bl"], [G.filter(q => q < m).length + " dari " + G.length, "orang bergaji di bawah rata-rata"]]);
  });
})();
