/* StatVille · Topik 75: korelasi dengan jeda waktu. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const G = t => 20 + 260 * Math.exp(-(((t - 48) / 13) ** 2)) + 420 * Math.exp(-(((t - 112) / 15) ** 2)), kor = (a, b) => { const n = a.length, p = a.reduce((s, z) => s + z, 0) / n, q = b.reduce((s, z) => s + z, 0) / n; let A = 0, B = 0, C = 0; a.forEach((z, i) => { A += (z - p) * (b[i] - q); B += (z - p) ** 2; C += (b[i] - q) ** 2; }); return A / Math.sqrt(B * C); };
  geser({ g: v => v + " hari", j: v => v + " hari", n: v => v + "%" }, v => {
    const u = rng(75), N = 150, air = [], rs = []; for (let t = 0; t < N; t++) { air.push(G(t) * Math.exp(v.n / 100 * u.n())); const m = .12 * G(t - v.j); rs.push(Math.max(0, Math.round(m + Math.sqrt(m) * u.n()))); }
    const R = Array.from({ length: 15 }, (_, k) => kor(air.slice(0, N - k), rs.slice(k))), best = R.indexOf(Math.max(...R)); x.clearRect(0, 0, w, h);
    let q = axes(x, { w, h: 200, L: 44, R: 12, T: 24, B: 24, x0: 0, x1: 149, y0: 0, y1: 1.05, xt: [0, 50, 100, 149], xf: z => "hari " + (z || 1), yt: [0, 1], yf: z => z * 100 + "%" }); const garis = (D, k, s) => { const m = Math.max(...D); x.strokeStyle = k; x.lineWidth = 2; x.beginPath(); let a = 0; D.forEach((z, i) => { if (i + s < N) { x[a ? "lineTo" : "moveTo"](q.X(i + s), q.Y(z / m)); a = 1; } }); x.stroke(); }; garis(rs, "#F59E0B", 0); garis(air, "#2563EB", v.g);
    hand(x, "air limbah" + (v.g ? ", digeser " + v.g + " hari" : ""), 48, 20, "#2563EB", 20); hand(x, "pasien rumah sakit", w - 14, 20, "#B45309", 20, "right");
    const y0 = h - 30, bw = (w - 60) / 15, lo = .3; x.font = "12px Inter"; R.forEach((r, k) => { const t = Math.max(2, (r - lo) / (1 - lo) * 120), px = 46 + k * bw; x.fillStyle = k === v.g ? "#2563EB" : k === best ? "#8DA9C4" : "#DDE3EA"; x.fillRect(px + 3, y0 - t, bw - 6, t); x.fillStyle = "#6B7280"; x.textAlign = "center"; x.fillText(k, px + bw / 2, y0 + 16); }); hand(x, "korelasi untuk tiap geseran", 48, 226, "#6B7280", 19);
    kv([[fmt(R[v.g], 2), "korelasi setelah digeser " + v.g + " hari", "bl"], [best + " hari", "geseran dengan korelasi tertinggi", "or"], [v.j + " hari", "jeda yang ditanam di simulasi", "gr"]]);
  });
})();
