/* StatVille · Topik 77: kadar obat dalam darah. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const J = [4, 6, 8, 12, 24];
  geser({ j: v => J[v] + " jam", b: v => v + " butir", p: v => v + " jam", l: v => v ? "dosis ke-" + v : "tidak ada" }, v => {
    const k = Math.log(2) / v.p, A = 10 * v.b, L = []; for (let i = 0, t = 0; t < 96; i++, t += J[v.j]) if (i + 1 !== v.l) L.push(t); const C = t => L.reduce((s, z) => t >= z ? s + A * Math.exp(-k * (t - z)) : s, 0), D = []; for (let t = 0; t < 96; t += .1) D.push([t, C(t + 1e-9)]);
    const mx = Math.max(24, ...D.map(z => z[1])) * 1.08; x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 44, R: 14, T: 18, B: 42, x0: 0, x1: 96, y0: 0, y1: mx, xt: [0, 24, 48, 72, 96], xf: z => "jam " + z, yt: [0, 5, 20] });
    x.fillStyle = "rgba(37,99,235,.10)"; x.fillRect(44, Y(20), w - 58, Y(5) - Y(20)); hand(x, "terlalu tinggi", w - 18, Y(20) - 7, "#B45309", 19, "right"); hand(x, "terlalu rendah", w - 18, Y(5) + 19, "#6B7280", 19, "right");
    x.strokeStyle = "#2563EB"; x.lineWidth = 2.6; x.beginPath(); D.forEach((z, i) => x[i ? "lineTo" : "moveTo"](X(z[0]), Y(z[1]))); x.stroke(); if (v.l && (v.l - 1) * J[v.j] < 96) { const t = (v.l - 1) * J[v.j]; x.fillStyle = "#F59E0B"; x.beginPath(); x.arc(X(t), h - 42, 7, 0, 7); x.fill(); hand(x, "lupa", X(t), h - 52, "#B45309", 20, "center"); }
    const E = D.filter(z => z[0] >= 48).map(z => z[1]), hi = Math.max(...E), lo = Math.min(...E);
    kv([[fmt(hi, 1), "kadar tertinggi di hari ke-3 dan 4 (batas aman 20)", hi > 20 ? "or" : "gr"], [fmt(lo, 1), "kadar terendah di hari ke-3 dan 4 (batas efektif 5)", lo < 5 ? "or" : "gr"], [fmt(E.filter(z => z >= 5 && z <= 20).length / E.length * 100) + "%", "waktu yang dihabiskan di dalam pita biru", "bl"], [fmt(Math.pow(.5, J[v.j] / v.p) * 100, 0) + "%", "sisa obat saat butir berikutnya diminum"]]);
  });
})();
