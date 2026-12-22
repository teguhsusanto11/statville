/* StatVille · Topik 58: bias konfirmasi. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const u = rng(58), R = Array.from({ length: 100 }, (_, i) => [u(), i]).sort((a, b) => a[0] - b[0]).map(z => z[1]);
  geser({ w: v => fmt(v / 100, 2), d: v => v + " dari 100", a: v => v + "%", b: v => v + "%" }, v => {
    const E = R.map(r => r < v.d ? 1 : -1), baca = a => { let l = Math.log(a / (100 - a)); const J = [a / 100]; E.forEach(e => { l += (e * l < 0 ? v.w / 100 : 1) * e * Math.log(1.5); J.push(1 / (1 + Math.exp(-l))); }); return J; }, A = baca(v.a), B = baca(v.b);
    x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 50, R: 16, T: 16, B: 56, x0: 0, x1: 100, y0: 0, y1: 1, xt: [0, 25, 50, 75, 100], yt: [0, .5, 1], yf: z => fmt(z * 100) + "%" });
    E.forEach((e, i) => { x.fillStyle = e > 0 ? "#2563EB" : "#F59E0B"; x.fillRect(X(i + .15), h - 22, X(1) - X(0) - 1.4, 12); });
    [[A, "#2563EB", "Rani"], [B, "#B45309", "Bayu"]].forEach(([J, k, n], q) => { x.strokeStyle = k; x.lineWidth = 3; x.beginPath(); J.forEach((z, i) => i ? x.lineTo(X(i), Y(z)) : x.moveTo(X(0), Y(z))); x.stroke(); hand(x, n, X(3), Y(J[0]) + (q ? 26 : -12), k, 22); });
    kv([[fmt(A[100] * 100, 1) + "%", "keyakinan akhir Rani", "bl"], [fmt(B[100] * 100, 1) + "%", "keyakinan akhir Bayu", "or"], [fmt(Math.abs(A[100] - B[100]) * 100) + " poin", "jarak mereka (awalnya " + (v.a - v.b) + ")", Math.abs(A[100] - B[100]) * 100 > v.a - v.b + 1 ? "or" : "gr"]]);
  });
})();
