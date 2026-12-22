/* StatVille · Topik 68: model ambang. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const F = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - d : d; };
  geser({ r: v => v + "% orang", s: v => fmt(v / 10, 1), o: v => fmt(v * 10) + " orang" }, v => {
    const o = v.o / 100, f = r => o + (1 - o) * F((r * 100 - v.r) / (v.s / 10)); let r = 0; const J = [0]; for (let i = 0; i < 400; i++) { const n = f(r); J.push(n); if (Math.abs(n - r) < 5e-5) break; r = n; }
    const L = J.findIndex(z => Math.abs(z - J[J.length - 1]) < .005); x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 52, R: 16, T: 14, B: 54, x0: 0, x1: 1, y0: 0, y1: 1, xt: [0, .25, .5, .75, 1], xf: z => fmt(z * 100) + "%", yt: [0, .5, 1], yf: z => fmt(z * 100) + "%" });
    x.setLineDash([6, 5]); x.strokeStyle = "#9CA3AF"; x.lineWidth = 2; x.beginPath(); x.moveTo(X(0), Y(0)); x.lineTo(X(1), Y(1)); x.stroke(); x.setLineDash([]); x.strokeStyle = "#2563EB"; x.lineWidth = 3.5; x.beginPath(); for (let i = 0; i <= 200; i++) i ? x.lineTo(X(i / 200), Y(f(i / 200))) : x.moveTo(X(0), Y(f(0))); x.stroke();
    x.strokeStyle = "#F59E0B"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(X(0), Y(0)); for (let i = 1; i < J.length; i++) { x.lineTo(X(J[i - 1]), Y(J[i])); x.lineTo(X(J[i]), Y(J[i])); } x.stroke(); x.fillStyle = "#B45309"; x.beginPath(); x.arc(X(r), Y(r), 7, 0, 7); x.fill();
    hand(x, "yang sudah ikut sekarang", X(.5), h - 10, "#6B7280", 19, "center"); hand(x, "yang ikut berikutnya", 58, 28, "#2563EB", 19); const ak = J[J.length - 1];
    kv([[fmt(ak * 1000) + " dari 1.000", "orang yang akhirnya ikut", ak > .5 ? "or" : "bl"], [fmt(f(0) * 1000) + " orang", "mulai tanpa menunggu siapa pun"], [L, "langkah sampai berhenti"]]);
  });
})();
