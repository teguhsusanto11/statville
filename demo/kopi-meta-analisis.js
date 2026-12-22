/* StatVille · Topik 80: meta-analisis dan forest plot. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 80;
  const jalan = geser({ e: v => fmt(v / 100, 2), t: v => v / 100 ? fmt(v / 100, 2) : "sama", k: v => v + " studi", s: v => ["kecil", "sedang", "besar"][v] }, v => {
    const u = rng(benih), S = Array.from({ length: 40 }, () => { const n = 10 ** (1.4 + v.s * .5 + 1.4 * u()), se = Math.sqrt(4 / n); return [Math.log(v.e / 100) + Math.sqrt(se * se + (v.t / 100) ** 2) * u.n(), se]; }).slice(0, v.k);
    const W = S.map(z => 1 / z[1] ** 2), sw = W.reduce((a, b) => a + b), m0 = S.reduce((a, z, i) => a + W[i] * z[0], 0) / sw, Qx = S.reduce((a, z, i) => a + W[i] * (z[0] - m0) ** 2, 0), t2 = v.k > 1 ? Math.max(0, (Qx - v.k + 1) / (sw - W.reduce((a, b) => a + b * b, 0) / sw)) : 0, V = S.map(z => 1 / (z[1] ** 2 + t2)), s = V.reduce((a, b) => a + b), m = S.reduce((a, z, i) => a + V[i] * z[0], 0) / s, g = 1.96 / Math.sqrt(s);
    x.clearRect(0, 0, w, h); const X = z => 20 + (clamp(z, -1.2, 1.2) + 1.2) / 2.4 * (w - 40), dy = (h - 110) / v.k; x.font = "12px Inter"; [.4, .6, 1, 1.6, 2.5].forEach(z => { x.strokeStyle = z === 1 ? "#3A3A3A" : "#E5E7EB"; x.lineWidth = z === 1 ? 1.6 : 1; x.beginPath(); x.moveTo(X(Math.log(z)), 30); x.lineTo(X(Math.log(z)), h - 28); x.stroke(); x.fillStyle = "#6B7280"; x.textAlign = "center"; x.fillText(fmt(z, 1), X(Math.log(z)), h - 10); });
    hand(x, "← risiko turun", X(-.1), 22, "#2563EB", 20, "right"); hand(x, "risiko naik →", X(.1), 22, "#B45309", 20); let a = 0, b = 0;
    S.forEach(([y, se], i) => { const lo = y - 1.96 * se, hi = y + 1.96 * se, k = hi < 0 ? (a++, "#2563EB") : lo > 0 ? (b++, "#F59E0B") : "#9CA3AF", py = 40 + dy * (i + .5), r = clamp(2 + 26 * Math.sqrt(V[i] / s) * .5, 2.5, Math.max(4, dy * .7)); x.strokeStyle = x.fillStyle = k; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X(lo), py); x.lineTo(X(hi), py); x.stroke(); x.fillRect(X(y) - r, py - r, 2 * r, 2 * r); });
    const py = h - 48; x.fillStyle = "#13315C"; x.beginPath(); x.moveTo(X(m - g), py); x.lineTo(X(m), py - 11); x.lineTo(X(m + g), py); x.lineTo(X(m), py + 11); x.fill(); hand(x, "gabungan", 22, py + 6, "#13315C", 21);
    const E = z => fmt(Math.exp(z), 2);
    kv([[E(m), "risiko gabungan, rentang 95% " + E(m - g) + " sampai " + E(m + g), "bl"], [fmt(v.e / 100, 2), "yang sebenarnya", "gr"], [a + " dan " + b, "studi yang jelas menulis “risiko turun” dan “risiko naik”", "or"], [v.k - a - b + " dari " + v.k, "studi yang hasilnya tidak jelas"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
