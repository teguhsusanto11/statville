/* StatVille · Topik 96: nilai ekstrem dan batas kecepatan. Pelarinya simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 96; const dt = v => 360 / v;
  const jalan = geser({ n: v => fmt(Math.round(10 ** (v / 10) / 10) * 10), k: v => v + "%", b: v => fmt(v / 100, 2) + " detik" }, v => {
    const N = Math.round(10 ** (v.n / 10) / 10) * 10, A = 360 / (v.b / 100), u = rng(benih), k = Math.max(20, Math.round(N * v.k / 100)), D = Array.from({ length: N }, () => A - 3.75 * Math.pow(u(), .2)).sort((a, b) => b - a), am = D[k], E = D.slice(0, k).map(z => z - am); let best = [-1e9];
    for (let i = 0; i < 240; i++) { const U = E[0] + .002 * Math.pow(3000, i / 239), g = E.reduce((s, z) => s + Math.log(1 - z / U), 0) / k, L = -Math.log(-g * U) - (1 + 1 / g) * g; if (L > best[0]) best = [L, g, U]; }
    const [, g, U] = best, ujung = am + U, a0 = 9.1, a1 = 10.4; x.clearRect(0, 0, w, h); const X = z => 14 + (a1 - z) / (a1 - a0) * (w - 28), y0 = h - 40, H = new Array(52).fill(0); D.forEach(z => { const i = Math.floor((a1 - dt(z)) / .025); if (i >= 0 && i < 52) H[i]++; }); const mx = Math.max(...H);
    H.forEach((z, i) => { const t = Math.sqrt(z / mx) * 220, q = a1 - i * .025; x.fillStyle = q <= dt(am) + .013 ? "#2563EB" : "#C3CEDB"; x.fillRect(X(q), y0 - t, (w - 28) / 52 - 1, t); }); x.strokeStyle = "#3A3A3A"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(10, y0); x.lineTo(w - 10, y0); x.stroke(); x.font = "12px Inter"; x.fillStyle = "#6B7280"; x.textAlign = "center"; [10.2, 10, 9.8, 9.6, 9.4, 9.2].forEach(z => x.fillText(fmt(z, 1), X(z), y0 + 18)); hand(x, "detik, makin ke kanan makin cepat →", w - 12, h - 4, "#6B7280", 17, "right");
    [[dt(D[0]), "rekor", "#3A3A3A"], [dt(ujung), "taksiran batas", "#B45309"], [v.b / 100, "batas sebenarnya", "#0F766E"]].sort((p, q) => q[0] - p[0]).forEach(([z, t, kl], i) => { const y = 50 + i * 36, px = X(clamp(z, a0, a1)), ki = px > w - 170; x.strokeStyle = kl; x.lineWidth = 2.6; x.setLineDash(t === "batas sebenarnya" ? [5, 5] : []); x.beginPath(); x.moveTo(px, y); x.lineTo(px, y0); x.stroke(); x.setLineDash([]); hand(x, t + " " + fmt(z, 2), px + (ki ? -6 : 6), y + 10, kl, 21, ki ? "right" : "left"); });
    kv([[fmt(dt(D[0]), 2) + " detik", "rekor dari " + fmt(N) + " pelari"], [fmt(dt(ujung), 2) + " detik", "taksiran batas, dari " + fmt(k) + " pelari tercepat (biru)", "bl"], [fmt(Math.abs(dt(ujung) - v.b / 100), 2) + " detik", "taksirannya meleset", Math.abs(dt(ujung) - v.b / 100) > .08 ? "or" : "gr"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
