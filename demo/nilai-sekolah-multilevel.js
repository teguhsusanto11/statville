/* StatVille · Topik 107: menarik rata-rata sekolah ke rata-rata semua. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, urut = a => a.slice().sort((p, q) => p - q), BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  geser({ n: v => v + " murid", r: v => v, s: v => v + " poin", t: v => v + " poin" }, v => {
    const k = v.s ** 2 / v.t ** 2, b = n => n / (n + k), T = n => 70 + b(n) * (v.r - 70); x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h: 320, L: 40, R: 16, T: 24, B: 34, x0: 0, x1: 100, y0: 45, y1: 100, xt: [1, 25, 50, 75, 100], yt: [50, 60, 70, 80, 90, 100] });
    lin(x, [[X(0), Y(70)], [X(100), Y(70)]], ABU, 2, [7, 6]); hand(x, "rata-rata semua sekolah: 70", X(100), Y(70) + (v.r < 70 ? -8 : 20), TEKS, 19, "right"); lin(x, [[X(0), Y(v.r)], [X(100), Y(v.r)]], KUN, 2, [4, 5]); hand(x, "rata-rata mentah", X(100), Y(v.r) + (v.r < 70 ? 20 : -8), "#B45309", 19, "right");
    lin(x, Array.from({ length: 100 }, (_, i) => [X(i + 1), Y(T(i + 1))]), BIRU, 3); lin(x, [[X(v.n), Y(v.r)], [X(v.n), Y(T(v.n))]], NAVY, 2, [3, 4]); titik(x, X(v.n), Y(v.r), 6, KUN); titik(x, X(v.n), Y(T(v.n)), 8, BIRU); hand(x, "banyak murid yang datanya ada", X(50), 342, TEKS, 19, "center");
    kv([[pct(b(v.n), 0), "dipercaya dari data sekolah itu sendiri"], [fmt(T(v.n), 1), "taksiran multilevel", "bl"], [pct(v.t ** 2 / (v.t ** 2 + v.s ** 2), 0), "bagian perbedaan nilai yang berasal dari sekolah"]]);
  });
})();
