/* StatVille · Topik 46: sebaran hasil investasi setahun. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d");
  geser({ m: v => fmt(v) + "%", s: v => v + "%", n: v => v + " saham" }, v => {
    const u = rng(46), P = 3000, sb = v.s / 100 / Math.sqrt(12), mu = v.m / 1200, L = []; let semua = 0;
    for (let p = 0; p < P; p++) { const a = new Array(v.n).fill(1 / v.n), j = [1]; let ok = true; for (let b = 0; b < 12; b++) { const z = u.n(); for (let i = 0; i < v.n; i++) a[i] *= Math.max(0, 1 + mu + sb * (Math.sqrt(.3) * z + Math.sqrt(.7) * u.n())); const t = a.reduce((q, r) => q + r, 0); if (t / j[b] < 1.1) ok = false; j.push(t); } if (ok) semua++; L.push(j); }
    const E = L.map(j => j[12]).sort((a, b) => a - b), q = f => E[Math.floor(f * P)] - 1, w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 46, R: 34, T: 30, B: 34, x0: 0, x1: 12, y0: 0, y1: 3.2, xt: [0, 3, 6, 9, 12], xf: z => "bulan " + z, yt: [0, 1, 2, 3], yf: z => fmt(z * 100) });
    x.save(); x.beginPath(); x.rect(46, 0, w - 46, h - 34); x.clip(); x.strokeStyle = "rgba(37,99,235,.28)"; x.lineWidth = 1.2; for (let i = 0; i < 90; i++) { x.beginPath(); L[i].forEach((z, b) => b ? x.lineTo(X(b), Y(z)) : x.moveTo(X(0), Y(z))); x.stroke(); } x.restore();
    x.strokeStyle = "#F59E0B"; x.lineWidth = 3; x.setLineDash([7, 5]); x.beginPath(); for (let b = 0; b <= 12; b++) b ? x.lineTo(X(b), Y(1.1 ** b)) : x.moveTo(X(0), Y(1)); x.stroke(); x.setLineDash([]); hand(x, "janji 10% per bulan", X(7), Y(2.75), "#D97706", 20, "center");
    kv([[fmt(E.filter(z => z < 1).length / P * 100) + "%", "peluang rugi setelah setahun", "or"], [fmt(q(.025) * 100) + "% s.d. " + fmt(q(.975) * 100) + "%", "95% kemungkinan hasil", "bl"], [semua + " dari " + fmt(P), "masa depan yang naik 10% setiap bulan"]]);
  });
})();
