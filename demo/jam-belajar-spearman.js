/* StatVille · Topik 104: korelasi Pearson dan Spearman. Muridnya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, urut = a => a.slice().sort((p, q) => p - q), BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let pola = "m"; const per = a => a.map(v => a.filter(q => q < v).length + (a.filter(q => q === v).length + 1) / 2), kor = (a, b) => { const p = rata(a), q = rata(b); return jum(a.map((v, i) => (v - p) * (b[i] - q))) / Math.sqrt(jum(a.map(v => (v - p) ** 2)) * jum(b.map(v => (v - q) ** 2))); };
  const jalan = geser({ e: v => v + " poin", j: v => v ? v + " jam" : "tidak ada" }, v => {
    const u = rng(104), A = Array.from({ length: 40 }, () => .3 + 9.7 * u()), F = { m: q => 90 * q / (q + 1.2), l: q => 35 + 5 * q, n: q => 85 - 2.2 * (q - 5) ** 2 }[pola], B = A.map(q => F(q) + v.e * u.n()); if (v.j) { A.push(v.j); B.push(pola === "l" ? 60 : pola === "n" ? 60 : 82); }
    const r = kor(A, B), pa = per(A), pb = per(B), s = kor(pa, pb), n = A.length; x.clearRect(0, 0, w, h); const kiri = 262, gb = (P, Q, x0, mx, y0, y1, k) => P.forEach((q, i) => titik(x, x0 + q / mx * 222, 290 - (Q[i] - y0) / (y1 - y0) * 230, i === 40 ? 7 : 4.5, i === 40 ? KUN : k));
    [[24, "angka aslinya (Pearson)"], [310, "peringkatnya (Spearman)"]].forEach(([a, t]) => { lin(x, [[a, 50], [a, 296], [a + 236, 296]], "#3A3A3A", 1.6); hand(x, t, a, 34, "#3A3A3A", 21); }); const mx = Math.max(10, v.j), lo = Math.min(...B), hi = Math.max(...B);
    gb(A, B, 28, mx, lo, hi, NAVY); gb(pa, pb, 314, n, 1, n, BIRU); hand(x, "jam belajar, 0 sampai " + mx, 24, 320, TEKS, 18); hand(x, "peringkat jam belajar", 310, 320, TEKS, 18); if (v.j) hand(x, "kuning: murid yang belajar " + v.j + " jam", 24, 346, "#B45309", 18);
    kv([[fmt(r, 2), "korelasi Pearson"], [fmt(s, 2), "korelasi Spearman", "bl"]]);
  }); seg("#jk", v => { pola = v; jalan(); });
})();
