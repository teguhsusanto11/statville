/* StatVille · Topik 48: menaksir jumlah penonton unik. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d"), NS = [100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8]; let benih = 48;
  const jalan = geser({ n: v => fmt(NS[v]), m: v => fmt(2 ** v) }, v => {
    const u = rng(benih), n = NS[v.n], M = 2 ** v.m, K = new Array(M).fill(0); let s = 0, nol = 0;
    if (n <= 1e4) for (let i = 0; i < n; i++) { const k = u.i(M), r = 1 + Math.floor(-Math.log2(1 - u())); if (r > K[k]) K[k] = r; }
    else for (let k = 0; k < M; k++) { const z = Math.max(0, n / M + Math.sqrt(n / M) * u.n()), q = 1 - Math.pow(u(), 1 / Math.max(z, 1e-9)); K[k] = z < .5 ? 0 : Math.max(1, 1 + Math.floor(-Math.log2(Math.max(q, 1e-18)))); }   // terbesar dari z angka acak
    K.forEach(z => { s += 2 ** -z; if (!z) nol++; }); const al = M === 16 ? .673 : M === 32 ? .697 : M === 64 ? .709 : .7213 / (1 + 1.079 / M); let e = al * M * M / s; if (e < 2.5 * M && nol) e = M * Math.log(M / nol);
    const H = new Array(31).fill(0); K.forEach(z => H[Math.min(z, 30)]++); const w = c.width, h = c.height, mx = Math.max(...H) * 1.1; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 20, R: 14, T: 30, B: 48, x0: -.5, x1: 30.5, y0: 0, y1: mx, xt: [0, 5, 10, 15, 20, 25, 30] }); x.fillStyle = "#2563EB"; H.forEach((z, i) => x.fillRect(X(i) - 7, Y(z), 14, Y(0) - Y(z))); hand(x, "rekor di setiap keranjang", w / 2, h - 6, "#6B7280", 19, "center"); hand(x, "banyak keranjang", 24, 22, "#6B7280", 19);
    kv([[fmt(e), "taksiran penonton (sebenarnya " + fmt(n) + ")", "bl"], [(e > n ? "+" : "") + fmt((e / n - 1) * 100, 1) + "%", "meleset", "or"], ["±" + fmt(104 / Math.sqrt(M), 1) + "%", "meleset yang wajar menurut teori"], [M * 6 / 8 < 1024 ? fmt(M * 6 / 8) + " byte" : fmt(M * 6 / 8 / 1024, 1) + " KB", "memori yang dipakai"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
