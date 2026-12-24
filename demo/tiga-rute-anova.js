/* StatVille · Topik 103: ANOVA untuk tiga rute. Waktunya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, urut = a => a.slice().sort((p, q) => p - q), BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let benih = 105; const N = ["tol", "jalan utama", "gang"];
  const jalan = geser({ a: v => v + " menit", b: v => v + " menit", g: v => v + " menit", s: v => v + " menit", n: v => v + " hari" }, v => {
    const u = rng(benih), D = [v.a, v.b, v.g].map(m => Array.from({ length: v.n }, () => m + v.s * u.n())), M = D.map(rata), G = rata(M), antar = v.n * jum(M.map(m => (m - G) ** 2)), dalam = jum(D.map((d, i) => jum(d.map(q => (q - M[i]) ** 2)))), db = 3 * v.n - 3, F = antar / 2 / (dalam / db), p = (1 + 2 * F / db) ** (-db / 2);
    x.clearRect(0, 0, w, h); const S = D.flat(), lo = Math.min(...S) - 1, hi = Math.max(...S) + 1, Y = q => 270 - (q - lo) / (hi - lo) * 230; lin(x, [[50, Y(G)], [w - 14, Y(G)]], ABU, 2, [7, 6]); hand(x, "rata-rata semua", w - 14, Y(G) - 6, TEKS, 18, "right");
    D.forEach((d, i) => { const px = 120 + i * 165; d.forEach((q, j) => titik(x, px + ((j * 37) % 60) - 30, Y(q), 4.5, "rgba(141,169,196,.9)")); lin(x, [[px - 46, Y(M[i])], [px + 46, Y(M[i])]], BIRU, 4); hand(x, N[i], px, 300, "#3A3A3A", 21, "center"); hand(x, fmt(M[i], 1), px + 50, Y(M[i]) + 6, BIRU, 19); });
    hand(x, fmt(hi) + " mnt", 6, 40, TEKS, 16); hand(x, fmt(lo) + " mnt", 6, 272, TEKS, 16); const tot = antar + dalam, W = w - 40; kotak(x, 20, 326, antar / tot * W, 22, BIRU); kotak(x, 20 + antar / tot * W, 326, dalam / tot * W, 22, "#D9DEE5"); hand(x, "biru: beda antar rute, abu-abu: naik turun harian", 20, 368, TEKS, 18);
    kv([[fmt(F, 1), "F: beda antar rute dibagi naik turun harian", "bl"], [p < .001 ? "< 0,1%" : pct(p, 1), "peluang F sebesar ini kalau rutenya sama saja"], [p < .05 ? "ada yang beda" : "belum terbukti beda", "keputusan dengan batas 5%", p < .05 ? "gr" : "or"]]);
  }); $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
