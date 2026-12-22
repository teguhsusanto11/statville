/* StatVille · Topik 60: titik perubahan pola tidur. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 60;
  const seri = (u, d) => Array.from({ length: 120 }, (_, i) => 7 + .8 * u.n() - (i >= 69 ? d : 0)), cus = (z, k, H) => { let s = 0, a = 0; const S = z.map((q, i) => { s = Math.max(0, s + (7 - q) / .8 - k); if (s > H && !a) a = i + 1; return s; }); return [S, a]; };
  const jalan = geser({ d: v => fmt(v / 10, 1) + " jam", k: v => fmt(v / 10, 1), h: v => v }, v => {
    const T = seri(rng(benih), v.d / 10), [S, a] = cus(T, v.k / 10, v.h), u = rng(1), n = 500; let palsu = 0, L = []; for (let i = 0; i < n; i++) { const q = cus(seri(u, v.d / 10), v.k / 10, v.h)[1]; if (q && q < 70) palsu++; else if (q) L.push(q - 70); } L.sort((p, q) => p - q);
    x.clearRect(0, 0, w, h); let g = axes(x, { w, h: 190, L: 40, R: 26, T: 14, B: 10, x0: 1, x1: 120, y0: 3, y1: 10, yt: [4, 7, 10] }); x.fillStyle = "#8DA9C4"; T.forEach((z, i) => { x.beginPath(); x.arc(g.X(i + 1), g.Y(clamp(z, 3, 10)), 3, 0, 7); x.fill(); }); hand(x, "jam tidur", 46, 26, "#6B7280", 19);
    const mx = Math.max(v.h * 1.4, Math.min(30, ...[Math.max(...S)])); x.save(); x.translate(0, 200); g = axes(x, { w, h: 200, L: 40, R: 26, T: 14, B: 30, x0: 1, x1: 120, y0: 0, y1: mx, xt: [1, 30, 70, 100, 120], xf: z => "hari " + z, yt: [0, v.h] }); x.strokeStyle = "#2563EB"; x.lineWidth = 2.6; x.beginPath(); S.forEach((z, i) => i ? x.lineTo(g.X(i + 1), g.Y(Math.min(z, mx))) : x.moveTo(g.X(1), g.Y(z))); x.stroke(); x.strokeStyle = "#F59E0B"; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(40, g.Y(v.h)); x.lineTo(w - 26, g.Y(v.h)); x.stroke(); x.setLineDash([]); hand(x, "tabungan penyimpangan (CUSUM)", 46, 26, "#2563EB", 19); x.restore();
    x.strokeStyle = "#D1D5DB"; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(g.X(70), 10); x.lineTo(g.X(70), h - 30); x.stroke(); x.setLineDash([]); if (a) { x.strokeStyle = "#B45309"; x.lineWidth = 2; x.beginPath(); x.moveTo(g.X(a), 214); x.lineTo(g.X(a), h - 30); x.stroke(); }
    kv([[a ? "hari " + a : "tidak ada", "alarm untuk orang ini" + (a && a < 70 ? " (palsu)" : ""), a && a >= 70 ? "bl" : "or"], [fmt(palsu / n * 100) + "%", "orang yang dapat alarm palsu sebelum hari 70 (500 simulasi)", palsu / n > .1 ? "or" : "gr"], [L.length ? fmt(L[Math.floor(L.length / 2)]) + " hari" : "–", v.d ? "keterlambatan yang khas setelah pola berubah" : "sampai alarm palsu berikutnya"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
