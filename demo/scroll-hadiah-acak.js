/* StatVille · Topik 57: hadiah acak dan sebaran geometrik. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 7;
  const jalan = geser({ p: v => v + "%", k: v => v + " video" }, v => {
    const p = v.p / 100, u = rng(benih); x.clearRect(0, 0, w, h); let n = 0, kering = 0, mx = 0;
    for (let i = 0; i < 100; i++) { const b = u() < p, X = 16 + i % 25 * 21.3, Y = 16 + Math.floor(i / 25) * 30; if (b) { n++; kering = 0; } else mx = Math.max(mx, ++kering); x.fillStyle = b ? "#2563EB" : "#E5E7EB"; x.fillRect(X, Y, 17, 25); if (b) hand(x, "★", X + 8.5, Y + 19, "#fff", 17, "center"); }
    const N = 60; const { X, Y } = axes(x, { w, h: h, L: 46, R: 14, T: 160, B: 38, x0: 0, x1: N + 1, y0: 0, y1: Math.max(.12, p * 1.1), xt: [1, 10, 20, 30, 40, 50, 60], yt: p > .25 ? [0, .25, .5] : p > .1 ? [0, .1, .2] : [0, .05, .1], yf: z => fmt(z * 100) + "%" });
    for (let i = 1; i <= N; i++) { const q = p * (1 - p) ** (i - 1); x.fillStyle = i <= v.k ? "#E5E7EB" : "#8DA9C4"; x.fillRect(X(i) - 3, Y(q), 6, Y(0) - Y(q)); } hand(x, "video ke berapa yang bagus muncul", w - 14, 176, "#6B7280", 19, "right");
    if (v.k) { x.strokeStyle = "#F59E0B"; x.lineWidth = 2; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(X(v.k + .5), 185); x.lineTo(X(v.k + .5), h - 38); x.stroke(); x.setLineDash([]); }
    const s = Math.ceil(Math.log(.05) / Math.log(1 - p));
    kv([[fmt(p * 100) + "%", "peluang video berikutnya bagus, setelah " + v.k + " video kosong", "bl"], [fmt(1 / p, p > .3 ? 1 : 0), "video, rata-rata sampai bertemu yang bagus"], [fmt((1 - p) ** v.k * 100, v.k && (1 - p) ** v.k < .1 ? 1 : 0) + "%", "peluang sekering ini terjadi secara kebetulan"], [s, "video kosong sebelum kita wajar curiga (di bawah 5%)", "or"], [n + " bagus, " + mx + " kosong", "di 100 video ini, dan deret kosong terpanjangnya"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
