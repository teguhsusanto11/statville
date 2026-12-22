/* StatVille · Topik 37: jeda antarbus dan waktu tunggu. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d");
  geser({ g: v => fmt(v / 10, 1) + " menit", n: v => fmt(v / 10, 1) + " menit" }, v => {
    const u = rng(37), N = 600, H = 20; let t = Array.from({ length: N }, (_, i) => i * 10); const J = [t];
    for (let s = 0; s < H; s++) { const b = t.map((z, i) => z + 3 + v.n / 100 * (i ? z - t[i - 1] : 10) + v.g / 10 * u.n()); for (let i = 1; i < N; i++) b[i] = Math.max(b[i], b[i - 1]); t = b; J.push(t); }
    const d = t.slice(1).map((z, i) => z - t[i]), m = d.reduce((a, b) => a + b, 0) / d.length, m2 = d.reduce((a, b) => a + b * b, 0) / d.length;
    const w = c.width, h = c.height, x1 = 200; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 60, R: 14, T: 14, B: 34, x0: 0, x1, y0: 0, y1: 20, xt: [0, 40, 80, 120, 160, 200], yt: [0, 5, 10, 15, 20], yf: z => "halte " + z });
    x.save(); x.beginPath(); x.rect(60, 0, w - 74, h - 34); x.clip(); x.strokeStyle = "#2563EB"; x.lineWidth = 2;
    for (let i = 0; i < 20; i++) { x.beginPath(); J.forEach((r, s) => s ? x.lineTo(X(r[i]), Y(s)) : x.moveTo(X(r[i]), Y(s))); x.stroke(); } x.restore(); hand(x, "menit", w - 46, h - 2, "#6B7280", 18);
    kv([[fmt(m, 1) + " menit", "rata-rata jeda antarbus"], [fmt(m2 / m / 2, 1) + " menit", "rata-rata kamu menunggu", "bl"], [fmt(m2 / m, 1) + " menit", "rata-rata jeda yang kamu alami", "or"], [fmt(d.filter(z => z < 2).length / d.length * 100) + "%", "bus menempel (jeda di bawah 2 menit)"]]);
  });
})();
