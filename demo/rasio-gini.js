/* StatVille · Topik 65: kurva Lorenz dan rasio Gini. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jt = v => v + " juta";
  geser({ k0: jt, k1: jt, k2: jt, k3: jt, k4: jt, b: jt }, v => {
    const K = [v.k0, v.k1, v.k2, v.k3, v.k4].sort((a, b) => a - b); K[0] += v.b; K.sort((a, b) => a - b); const T = K.reduce((a, b) => a + b) || 1, L = [0]; K.forEach(z => L.push(L[L.length - 1] + z / T)); let G = 1; for (let i = 1; i < 6; i++) G -= (L[i] + L[i - 1]) / 5; G = K[4] ? Math.max(0, G) : 0;
    x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 54, R: 60, T: 16, B: 52, x0: 0, x1: 5, y0: 0, y1: 1, xt: [0, 1, 2, 3, 4, 5], xf: z => z * 20 + "%", yt: [0, .25, .5, .75, 1], yf: z => fmt(z * 100) + "%" });
    x.fillStyle = "rgba(37,99,235,.14)"; x.beginPath(); x.moveTo(X(0), Y(0)); L.forEach((z, i) => x.lineTo(X(i), Y(z))); x.closePath(); x.fill(); x.setLineDash([6, 5]); x.strokeStyle = "#9CA3AF"; x.lineWidth = 2; x.beginPath(); x.moveTo(X(0), Y(0)); x.lineTo(X(5), Y(1)); x.stroke(); x.setLineDash([]); x.strokeStyle = "#2563EB"; x.lineWidth = 3.5; x.beginPath(); L.forEach((z, i) => i ? x.lineTo(X(i), Y(z)) : x.moveTo(X(0), Y(0))); x.stroke();
    L.slice(1, 5).forEach((z, i) => { x.fillStyle = "#2563EB"; x.beginPath(); x.arc(X(i + 1), Y(z), 5, 0, 7); x.fill(); hand(x, fmt(z * 100) + "%", X(i + 1) + 8, Y(z) + 18, "#2563EB", 19); }); hand(x, "merata sempurna", X(2.1), Y(.52), "#6B7280", 20, "right"); hand(x, "keluarga, dari yang termiskin", X(2.5), h - 10, "#6B7280", 19, "center");
    kv([[fmt(Math.abs(G) < .005 ? 0 : G, 2), "rasio Gini", G > .45 ? "or" : "bl"], [fmt(L[2] * 100) + "%", "pendapatan yang diterima 40% terbawah"], [fmt(K[4] / T * 100) + "%", "pendapatan yang diterima keluarga terkaya"]]);
  });
})();
