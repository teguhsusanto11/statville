/* StatVille · Topik 42: sebaran digit pertama. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg } = SV, c = $("#dC"), x = c.getContext("2d"), B = Array.from({ length: 9 }, (_, i) => Math.log10(1 + 1 / (i + 1))), Kr = [.08, .10, .12, .13, .15, .13, .12, .10, .07], NS = [50, 100, 250, 500, 1000, 5000]; let data = "t";
  const jalan = geser({ k: v => v + "%", n: v => fmt(NS[v]) + " angka" }, v => {
    const u = rng(42), N = NS[v.n], H = new Array(9).fill(0), nk = Math.round(N * v.k / 100);
    for (let i = 0; i < N; i++) { let d; if (i < nk) { let r = u(), j = 0; while (j < 8 && (r -= Kr[j]) > 0) j++; d = j + 1; } else { const z = data === "t" ? Math.exp(Math.log(25e4) + 1.8 * u.n()) : 165 + 8 * u.n(); d = Math.floor(z / 10 ** Math.floor(Math.log10(z))); } H[d - 1]++; }
    const chi = H.reduce((s, h, i) => s + (h - N * B[i]) ** 2 / (N * B[i]), 0), w = c.width, h = c.height, mx = Math.max(.4, ...H.map(z => z / N)); x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 46, R: 14, T: 34, B: 34, x0: .4, x1: 9.6, y0: 0, y1: mx, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9], yt: mx > .5 ? [0, .25, .5, .75, 1] : [0, .1, .2, .3, .4], yf: z => fmt(z * 100) + "%" });
    x.fillStyle = "#8DA9C4"; H.forEach((z, i) => x.fillRect(X(i + 1) - 17, Y(z / N), 34, Y(0) - Y(z / N))); x.strokeStyle = "#13315C"; x.lineWidth = 3; x.beginPath(); B.forEach((z, i) => i ? x.lineTo(X(i + 1), Y(z)) : x.moveTo(X(1), Y(z))); x.stroke();
    hand(x, "■ data ini", w - 230, 24, "#8DA9C4", 20); hand(x, "— Benford", w - 120, 24, "#13315C", 20);
    kv([[fmt(chi, 1), "chi-kuadrat (batas curiga 20,1)", chi > 20.09 ? "or" : "gr"], [chi > 20.09 ? "perlu diperiksa" : "wajar", "kesimpulan uji", chi > 20.09 ? "or" : "gr"], [fmt(H[0] / N * 100) + "%", "diawali angka 1 (Benford 30%)"]]);
  });
  seg("#dt", v => { data = v; jalan(); });
})();
