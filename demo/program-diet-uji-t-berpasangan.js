/* StatVille · Topik 102: uji t biasa dan uji t berpasangan. Pesertanya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, urut = a => a.slice().sort((p, q) => p - q), BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let benih = 102; const batas = d => { const z = 1.96; return z + (z ** 3 + z) / (4 * d) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * d * d) + (3 * z ** 7 + 19 * z ** 5 + 17 * z ** 3 - 15 * z) / (384 * d ** 3); };
  const jalan = geser({ t: v => fmt(v / 10, 1) + " kg", s: v => v + " kg", e: v => fmt(v / 10, 1) + " kg", n: v => v + " orang" }, v => {
    const u = rng(benih), A = Array.from({ length: v.n }, () => 75 + v.s * u.n()), B = A.map(a => a - v.t / 10 + v.e / 10 * u.n()), D = A.map((a, i) => a - B[i]), sd = a => { const m = rata(a); return Math.sqrt(jum(a.map(q => (q - m) ** 2)) / (a.length - 1)); };
    const t1 = Math.abs(rata(D)) / Math.sqrt((sd(A) ** 2 + sd(B) ** 2) / v.n), t2 = Math.abs(rata(D)) / (sd(D) / Math.sqrt(v.n)), b1 = batas(2 * v.n - 2), b2 = batas(v.n - 1); x.clearRect(0, 0, w, h);
    const lo = Math.min(...A, ...B) - 2, hi = Math.max(...A, ...B) + 2, Y = q => 250 - (q - lo) / (hi - lo) * 210; A.forEach((a, i) => { lin(x, [[90, Y(a)], [260, Y(B[i])]], B[i] < a ? "rgba(37,99,235,.6)" : "rgba(245,158,11,.8)", 1.8); titik(x, 90, Y(a), 4, NAVY); titik(x, 260, Y(B[i]), 4, BIRU); });
    hand(x, "sebelum", 90, 278, TEKS, 20, "center"); hand(x, "sesudah", 260, 278, TEKS, 20, "center"); hand(x, fmt(hi) + " kg", 14, 40, TEKS, 17); hand(x, fmt(lo) + " kg", 14, 254, TEKS, 17);
    const mx = Math.max(5, t1 * 1.1, t2 * 1.1), H = q => 230 - q / mx * 180; [[t1, b1, 360, "biasa"], [t2, b2, 470, "berpasangan"]].forEach(([t, b, px, n]) => { kotak(x, px - 26, H(t), 52, 230 - H(t), t > b ? BIRU : "#D9DEE5"); lin(x, [[px - 40, H(b)], [px + 40, H(b)]], KUN, 2.6, [6, 4]); hand(x, "t = " + fmt(t, 1), px, H(t) - 8, "#3A3A3A", 20, "center"); hand(x, n, px, 254, TEKS, 19, "center"); }); hand(x, "garis kuning: batas", 415, 280, "#B45309", 18, "center");
    kv([[fmt(rata(D), 1) + " kg", "rata-rata turun di sampel ini"], [t1 > b1 ? "beda" : "tidak terbukti", "menurut uji t biasa", t1 > b1 ? "gr" : "or"], [t2 > b2 ? "beda" : "tidak terbukti", "menurut uji t berpasangan", t2 > b2 ? "gr" : "or"]]);
  }); $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
