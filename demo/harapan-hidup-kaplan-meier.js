/* StatVille · Topik 74: kurva Kaplan-Meier. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 74;
  const jalan = geser({ l: v => v + "%", s: v => v + " tahun", n: v => v + " pasien" }, v => {
    const u = rng(benih), la = -Math.log(1 - v.l / 100), D = Array.from({ length: v.n }, () => { const T = -Math.log(1 - u()) / la, C = Math.min(v.s - u() * v.s * .75, -Math.log(1 - u()) * 25); return [Math.min(T, C), T <= C]; }).sort((a, b) => a[0] - b[0]);
    let S = 1, r = v.n; const K = [[0, 1]], sen = []; D.forEach(([t, d]) => { if (d) { S *= 1 - 1 / r; K.push([t, S]); } else sen.push([t, S]); r--; }); const akhir = D[D.length - 1][0], di = t => { let s = 1; K.forEach(z => { if (z[0] <= t) s = z[1]; }); return s; }, P = z => fmt(z * 100) + "%";
    x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 48, R: 16, T: 16, B: 40, x0: 0, x1: 12, y0: 0, y1: 1, xt: [0, 2, 4, 5, 6, 8, 10, 12], yt: [0, .25, .5, .75, 1], yf: z => fmt(z * 100) + "%" });
    x.strokeStyle = "#F59E0B"; x.lineWidth = 2; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(X(5), 16); x.lineTo(X(5), h - 40); x.stroke(); x.strokeStyle = "#9CA3AF"; x.beginPath(); for (let t = 0; t <= 12; t += .2) x[t ? "lineTo" : "moveTo"](X(t), Y(Math.exp(-la * t))); x.stroke(); x.setLineDash([]);
    x.strokeStyle = "#2563EB"; x.lineWidth = 3; x.beginPath(); K.forEach(([t, s], i) => { if (i) { x.lineTo(X(t), Y(K[i - 1][1])); x.lineTo(X(t), Y(s)); } else x.moveTo(X(0), Y(1)); }); x.lineTo(X(akhir), Y(S)); x.stroke(); x.lineWidth = 1.5; sen.forEach(([t, s]) => { x.beginPath(); x.moveTo(X(t), Y(s) - 6); x.lineTo(X(t), Y(s) + 6); x.stroke(); });
    hand(x, "— Kaplan-Meier", w - 20, 34, "#2563EB", 20, "right"); hand(x, "- - yang sebenarnya", w - 20, 56, "#6B7280", 20, "right"); hand(x, "tahun", w - 16, h - 4, "#6B7280", 17, "right");
    const bisa = akhir >= 5, tahu = D.filter(z => z[1] || z[0] >= 5);
    kv([[bisa ? P(di(5)) : "belum bisa", "kesintasan 5 tahun menurut Kaplan-Meier" + (bisa ? "" : ": belum ada pasien yang diamati selama itu"), "bl"], [P(Math.exp(-5 * la)), "yang sebenarnya, dan di dunia nyata tidak diketahui", "gr"], [bisa ? P(tahu.filter(z => z[0] >= 5).length / tahu.length) : "–", "kalau pasien tersensor dibuang", "or"], [sen.length + " dari " + v.n, "pasien tersensor (garis kecil di kurva)"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
