/* StatVille · Topik 54: menebak sikap dari akun yang diikuti. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const N = 400, u = rng(54), T = Array.from({ length: N }, () => u.n()), F = Array.from({ length: 60 }, (_, i) => -2 + 4 * i / 59), P = F.map(() => -.5 + .7 * u.n()), R = T.map(() => F.map(() => u())), urut = F.map((_, i) => i).map(i => [u(), i]).sort((a, b) => a[0] - b[0]).map(z => z[1]);
  geser({ m: v => v + " akun", s: v => v ? fmt(v / 10, 1) : "tidak sama sekali" }, v => {
    const g = v.s / 10, I = urut.slice(0, v.m), M = T.map((t, i) => I.map(j => R[i][j] < 1 / (1 + Math.exp(-(P[j] - g * (t - F[j]) ** 2))) ? 1 : 0)), mu = I.map((_, j) => M.reduce((a, r) => a + r[j], 0) / N), Z = M.map(r => r.map((z, j) => z - mu[j]));
    let q = I.map(j => F[j] + .01), y; for (let k = 0; k < 150; k++) { y = Z.map(r => r.reduce((a, z, j) => a + z * q[j], 0)); q = q.map((_, j) => Z.reduce((a, r, i) => a + r[j] * y[i], 0)); const n = Math.hypot(...q) || 1; q = q.map(z => z / n); }
    let kor = T.reduce((a, t, i) => a + t * y[i], 0); if (kor < 0) y = y.map(z => -z);
    const mt = T.reduce((a, b) => a + b) / N, sy = Math.sqrt(y.reduce((a, z) => a + z * z, 0) / N) || 1, st = Math.sqrt(T.reduce((a, z) => a + (z - mt) ** 2, 0) / N), r = Math.abs(kor) / N / sy / st, b = T.reduce((a, t, i) => a + (t * y[i] > 0), 0) / N;
    x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 40, R: 14, T: 14, B: 40, x0: -3, x1: 3, y0: -3, y1: 3, xt: [], yt: [] }); x.strokeStyle = "#E5E7EB"; x.beginPath(); x.moveTo(X(0), 14); x.lineTo(X(0), h - 40); x.stroke();
    T.forEach((t, i) => { x.fillStyle = t * y[i] > 0 ? "rgba(37,99,235,.55)" : "rgba(245,158,11,.8)"; x.beginPath(); x.arc(X(clamp(t, -3, 3)), Y(clamp(y[i] / sy, -3, 3)), 3.6, 0, 7); x.fill(); });
    hand(x, "sikap asli: Kereta", 44, h - 14, "#3A3A3A", 19); hand(x, "Jalan Tol", w - 14, h - 14, "#3A3A3A", 19, "right"); x.save(); x.translate(24, h / 2 - 12); x.rotate(-Math.PI / 2); hand(x, "tebakan algoritma →", 0, 0, "#3A3A3A", 19, "center"); x.restore();
    kv([[fmt(b * 100) + "%", "tebakan kubu yang benar", b > .75 ? "bl" : "or"], [fmt(r, 2), "korelasi tebakan dengan sikap asli"]]);
  });
})();
