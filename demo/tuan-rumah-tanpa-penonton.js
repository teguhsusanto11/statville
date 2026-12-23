/* StatVille · Topik 92: difference-in-differences. Liganya simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 96;
  const jalan = geser({ e: v => fmt(v / 100, 2) + " kartu", t: v => fmt(v / 100, 2) + " per periode", s: v => fmt(v / 100, 2), n: v => v + " laga" }, v => {
    const u = rng(benih), g = 1.9 / Math.sqrt(v.n * 10), A = [], B = []; for (let p = 0; p < 6; p++) { B.push(.42 + v.t / 100 * p + g * u.n()); A.push(.42 + (v.t + v.s) / 100 * p + (p > 2 ? v.e / 100 : 0) + g * u.n()); }
    const r = (z, a) => (z[a] + z[a + 1] + z[a + 2]) / 3, dA = r(A, 3) - r(A, 0), dB = r(B, 3) - r(B, 0), did = dA - dB; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 50, R: 16, T: 16, B: 42, x0: .7, x1: 6.3, y0: -.7, y1: 1.1, xt: [1, 2, 3, 4, 5, 6], yt: [-.6, -.3, 0, .3, .6, .9], yf: z => fmt(z, 1) });
    x.fillStyle = "rgba(245,158,11,.08)"; x.fillRect(X(3.5), 16, X(6.3) - X(3.5), h - 58); hand(x, "tanpa penonton", X(4.9), 36, "#B45309", 21, "center"); const g1 = (D, k, d, a = 0) => { x.strokeStyle = x.fillStyle = k; x.lineWidth = 3; x.setLineDash(d); x.beginPath(); D.forEach((z, i) => x[i ? "lineTo" : "moveTo"](X(i + 1 + a), Y(z))); x.stroke(); x.setLineDash([]); D.forEach((z, i) => { x.beginPath(); x.arc(X(i + 1 + a), Y(z), 5, 0, 7); x.fill(); }); };
    g1(B, "#6B7280", []); g1([A[2], ...[3, 4, 5].map(i => r(A, 0) + B[i] - r(B, 0))], "#A9C1E8", [6, 5], 2); g1(A, "#2563EB", []); hand(x, "periode", w - 16, h - 5, "#6B7280", 17, "right"); hand(x, "biru: stadion jadi kosong", 58, h - 80, "#2563EB", 20); hand(x, "abu-abu: stadion tetap ramai", 58, h - 56, "#6B7280", 20);
    const f = z => (z > 0 ? "+" : z < 0 ? "−" : "") + fmt(Math.abs(z), 2);
    kv([[f(dA), "perubahan di stadion yang jadi kosong (sebelum-sesudah saja)", Math.abs(dA - v.e / 100) > .08 ? "or" : ""], [f(dB), "perubahan di stadion yang tetap ramai"], [f(did), "selisih dari selisih: " + f(dA) + " dikurangi " + f(dB), Math.abs(did - v.e / 100) > .08 ? "or" : "bl"], [f(v.e / 100), "pengaruh penonton yang sebenarnya", "gr"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
