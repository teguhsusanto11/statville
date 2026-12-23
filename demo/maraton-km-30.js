/* StatVille · Topik 97: regresi titik patah. Pelarinya simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 97;
  const jalan = geser({ p: v => v < 43 ? "km " + v : "tidak ada", l: v => v + " detik per km", n: v => v + " detik", c: v => "km " + v }, v => {
    const u = rng(benih), K = Array.from({ length: 42 }, (_, i) => i + 1), D = K.map(k => 336 + .3 * k + v.l * Math.max(0, k - v.p) + v.n * u.n());
    const cocok = q => { const X = K.map(k => q ? [1, k, Math.max(0, k - q)] : [1, k]), m = X[0].length, A = Array.from({ length: m }, (_, i) => [...Array.from({ length: m }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0)), X.reduce((s, r, a) => s + r[i] * D[a], 0)]); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (i !== j) { const f = A[j][i] / A[i][i]; A[j] = A[j].map((z, a) => z - f * A[i][a]); } const b = A.map((r, i) => r[m] / r[i]); return [b, X.reduce((s, r, a) => s + (D[a] - r.reduce((t, z, i) => t + z * b[i], 0)) ** 2, 0)]; };
    const [b1, s1] = cocok(0), [b2, s2] = cocok(v.c), S = K.slice(4, 39).map(q => [q, cocok(q)[1]]), T = S.reduce((a, z) => z[1] < a[1] ? z : a); x.clearRect(0, 0, w, h); const ym = Math.max(420, ...D) + 10, mm = z => Math.floor(z / 60) + "." + String(Math.round(z % 60)).padStart(2, "0");
    const { X, Y } = axes(x, { w, h: 290, L: 48, R: 14, T: 14, B: 34, x0: 0, x1: 43, y0: 310, y1: ym, xt: [0, 10, 20, 30, 40], yt: [330, (330 + ym) / 2, ym - 10].map(Math.round), yf: mm }); D.forEach((z, i) => { x.fillStyle = "#9CA3AF"; x.beginPath(); x.arc(X(i + 1), Y(z), 4.5, 0, 7); x.fill(); });
    const g = (f, k, d) => { x.strokeStyle = k; x.lineWidth = 3; x.setLineDash(d); x.beginPath(); for (let q = 1; q <= 42; q += .5) x[q === 1 ? "moveTo" : "lineTo"](X(q), Y(clamp(f(q), 310, ym))); x.stroke(); x.setLineDash([]); }; g(q => b1[0] + b1[1] * q, "#C3CEDB", [6, 5]); g(q => b2[0] + b2[1] * q + b2[2] * Math.max(0, q - v.c), "#2563EB", []); hand(x, "menit per km (atas = melambat)", 54, 30, "#6B7280", 19);
    const y0 = h - 24, mx = Math.max(...S.map(z => z[1])); hand(x, "sisa kuadrat untuk setiap titik patah (makin pendek makin cocok)", 14, 312, "#6B7280", 18); S.forEach(([q, z]) => { const t = 6 + z / mx * 62; x.fillStyle = q === T[0] ? "#0F766E" : q === v.c ? "#2563EB" : "#D9DEE5"; x.fillRect(X(q) - 5, y0 - t, 10, t); });
    kv([[fmt(s2), "sisa kuadrat garis patah di km " + v.c, v.c === T[0] ? "gr" : "bl"], [fmt(s1), "sisa kuadrat satu garis lurus (abu-abu)"], ["km " + T[0], "titik patah dengan sisa paling kecil: " + fmt(T[1]), "gr"], [v.p < 43 ? "km " + v.p : "tidak ada", "titik patah yang sebenarnya"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
