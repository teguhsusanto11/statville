/* StatVille · Topik 81: sisa waktu download dan rata-rata harmonik. Koneksinya simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 81;
  const har = a => a.length / a.reduce((s, z) => s + 1 / z, 0), rata = a => a.reduce((s, z) => s + z, 0) / a.length;
  const jalan = geser({ g: v => v + "%", s: v => v ? v + " kali" : "tidak pernah", n: v => v + " potongan" }, v => {
    /* 60 potongan 10 MB; kecepatan tiap potongan dalam MB per detik */
    const u = rng(benih), lambat = new Set(); while (lambat.size < v.s) lambat.add(5 + u.i(50));
    const V = Array.from({ length: 60 }, (_, i) => 8 * Math.exp(v.g / 100 * u.n()) * (lambat.has(i) ? .12 : 1)), T = V.map(z => 10 / z), total = T.reduce((a, b) => a + b);
    let t = 0; const J = V.map((_, i) => { t += T[i]; const k = V.slice(Math.max(0, i + 1 - v.n), i + 1), s = 10 * (59 - i); return [t, total - t, s / V[i], s / rata(k), s / har(k)]; });
    const m = i => rata(J.slice(2).map(z => Math.abs(z[i] - z[1]))), ym = Math.max(120, total * 1.7); x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 48, R: 14, T: 14, B: 42, x0: 0, x1: total, y0: 0, y1: ym, xt: [0, .25, .5, .75, 1].map(z => Math.round(total * z)), yt: [0, .25, .5, .75, 1].map(z => Math.round(ym * z)) });
    [[2, "#C3CEDB", 1.6], [3, "#F59E0B", 2.4], [4, "#2563EB", 3], [1, "#3A3A3A", 1.8]].forEach(([i, k, l]) => { x.strokeStyle = k; x.lineWidth = l; x.setLineDash(i === 1 ? [6, 5] : []); x.beginPath(); J.forEach((z, j) => x[j ? "lineTo" : "moveTo"](X(z[0]), Y(Math.min(z[i], ym)))); x.stroke(); }); x.setLineDash([]);
    hand(x, "tebakan sisa waktu (detik)", 54, 30, "#6B7280", 19); hand(x, "detik sejak mulai", w - 14, h - 5, "#6B7280", 17, "right");
    kv([[fmt(total) + " detik", "lama download sebenarnya untuk 600 MB"], ["±" + fmt(m(2)) + " detik", "meleset kalau hanya melihat kecepatan sekarang (abu-abu)", "or"], ["±" + fmt(m(3)) + " detik", "meleset dengan rata-rata biasa (oranye)", "or"], ["±" + fmt(m(4)) + " detik", "meleset dengan rata-rata harmonik (biru)", "bl"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
