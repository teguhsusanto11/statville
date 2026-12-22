/* StatVille · Topik 39: makin banyak kata, makin hafal. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d"), u = rng(39), N = 156, L = 104, Kn = 300;
  const y = Array.from({ length: N }, (_, i) => 50 + 30 * Math.cos(2 * Math.PI * i / 52) + 8 * u.n()), E = Array.from({ length: Kn }, () => y.map(() => u.n()));
  function latih(A, b) {                                              // kuadrat terkecil lewat persamaan normal
    const k = A[0].length, M = Array.from({ length: k }, (_, i) => { const r = new Array(k + 1).fill(0); A.forEach((a, n) => { for (let j = 0; j < k; j++) r[j] += a[i] * a[j]; r[k] += a[i] * b[n]; }); r[i] += 1e-6; return r; });
    for (let i = 0; i < k; i++) for (let r = i + 1; r < k; r++) { const f = M[r][i] / M[i][i]; for (let j = i; j <= k; j++) M[r][j] -= f * M[i][j]; }
    const w = new Array(k); for (let i = k - 1; i >= 0; i--) { let s = M[i][k]; for (let j = i + 1; j < k; j++) s -= M[i][j] * w[j]; w[i] = s / M[i][i]; } return w;
  }
  geser({ k: v => v + " kata", r: v => v + " kata" }, v => {
    const Z = E.map((e, i) => i < v.r ? y.map((z, n) => (z - 50) / 25 + .9 * e[n]) : e), my = y.slice(0, L).reduce((a, b) => a + b, 0) / L;
    const kor = Z.map((z, i) => { let a = 0, b = 0, m = z.slice(0, L).reduce((p, q) => p + q, 0) / L; for (let n = 0; n < L; n++) { a += (z[n] - m) * (y[n] - my); b += (z[n] - m) ** 2; } return [Math.abs(a / Math.sqrt(b)), i]; }).sort((a, b) => b[0] - a[0]).slice(0, v.k).map(q => q[1]);
    const A = y.map((_, n) => [1, ...kor.map(i => Z[i][n])]), w = latih(A.slice(0, L), y.slice(0, L)), T = A.map(a => a.reduce((s, z, i) => s + z * w[i], 0));
    const g = (a, b) => Math.sqrt(T.slice(a, b).reduce((s, z, i) => s + (z - y[a + i]) ** 2, 0) / (b - a)), W = c.width, H = c.height; x.clearRect(0, 0, W, H);
    const { X, Y } = axes(x, { w: W, h: H, L: 40, R: 40, T: 40, B: 34, x0: 0, x1: N, y0: -10, y1: 120, xt: [0, 52, 104, 156], xf: z => "minggu " + z, yt: [0, 40, 80, 120] });
    x.fillStyle = "rgba(37,99,235,.07)"; x.fillRect(X(L), 40, X(N) - X(L), H - 74); hand(x, "dipakai belajar", X(52), 60, "#6B7280", 19, "center"); hand(x, "tahun baru", X(130), 60, "#2563EB", 19, "center");
    [[y, "#8DA9C4", 2], [T, "#2563EB", 2]].forEach(([a, w2, l]) => { x.strokeStyle = w2; x.lineWidth = l; x.beginPath(); a.forEach((z, i) => i ? x.lineTo(X(i), Y(SV.clamp(z, -10, 120))) : x.moveTo(X(i), Y(z))); x.stroke(); });
    hand(x, "— kasus asli", 60, 24, "#8DA9C4", 20); hand(x, "— tebakan model", 180, 24, "#2563EB", 20);
    kv([[fmt(g(0, L), 1), "meleset di data lama", "gr"], [fmt(g(L, N), 1), "meleset di tahun baru", "or"]]);
  });
})();
