/* StatVille · Topik 95: simulasi Monte Carlo satu liga. Timnya fiktif. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const n = 18; let benih = 95, H = new Array(n).fill(0), M = 0, akhir = null, kunci = "";
  const poi = (r, u) => { let k = 0, p = Math.exp(-r), s = p; const z = u(); while (z > s && k < 15) { k++; p *= r / k; s += p; } return k; };
  const musim = (v, u) => { const K = Array.from({ length: n }, (_, i) => v.b / 100 * (1 - 2 * i / (n - 1))), P = new Array(n).fill(0), S = new Array(n).fill(0); for (let r = 0; r < v.r; r++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) { const d = Math.exp(K[a] - K[b]), g = poi(1.3 * d * (1 + v.t / 100), u), k = poi(1.3 / d / (1 + v.t / 100), u); S[a] += g - k; S[b] += k - g; if (g > k) P[a] += 3; else if (g < k) P[b] += 3; else { P[a]++; P[b]++; } } return P.map((p, i) => [p, S[i], i]).sort((a, b) => b[0] - a[0] || b[1] - a[1]); };
  let u = rng(benih);
  const main = k => { const v = {}; ["b", "r", "t"].forEach(i => v[i] = +$("#" + i).value); for (let i = 0; i < k; i++) { akhir = musim(v, u); H[akhir[0][2]]++; M++; } };
  const jalan = geser({ b: v => v ? fmt(Math.exp(2 * v / 100), 1) + "× gol" : "semua sama", r: v => 34 * v + " laga", t: v => "+" + v + "%" }, v => {
    const q = [v.b, v.r, v.t].join(); if (q !== kunci) { kunci = q; H.fill(0); M = 0; u = rng(benih); main(300); }
    x.clearRect(0, 0, w, h); hand(x, "klasemen musim terakhir", 12, 26, "#3A3A3A", 22); akhir.slice(0, 6).forEach(([p, s, i], k) => { const y = 54 + k * 24; hand(x, k + 1 + ".", 12, y, "#6B7280", 20); hand(x, "Tim " + (i + 1), 38, y, i ? "#3A3A3A" : "#2563EB", 21); hand(x, p + " poin", 210, y, "#3A3A3A", 20, "right"); });
    hand(x, "Tim 1 adalah tim", 290, 60, "#2563EB", 22); hand(x, "terbaik yang sebenarnya.", 290, 86, "#2563EB", 22); hand(x, "Ia finis di urutan " + (akhir.findIndex(z => !z[2]) + 1) + ".", 290, 116, "#3A3A3A", 22);
    const y0 = h - 30, L = (w - 40) / n, mx = Math.max(...H); hand(x, "berapa persen musim setiap tim juara", 12, 208, "#3A3A3A", 22); H.forEach((z, i) => { const t = z / mx * 100; x.fillStyle = i ? "#C3CEDB" : "#2563EB"; x.fillRect(20 + i * L + 2, y0 - t, L - 4, t); x.fillStyle = "#6B7280"; x.font = "12px Inter"; x.textAlign = "center"; x.fillText(i + 1, 20 + (i + .5) * L, y0 + 17); if (z / M > .005) x.fillText(fmt(z / M * 100), 20 + (i + .5) * L, y0 - t - 5); });
    kv([[fmt(H[0] / M * 100) + "%", "musim dimenangkan tim terbaik", "bl"], [fmt(100 - H[0] / M * 100) + "%", "musim dimenangkan tim lain", "or"], [fmt(M), "musim sudah dimainkan. Galat sekitar ±" + fmt(196 * Math.sqrt(H[0] / M * (1 - H[0] / M) / M), 1) + " poin"]]);
  });
  $("#m1").addEventListener("click", () => { main(1); jalan(); }); $("#mb").addEventListener("click", () => { main(1000); jalan(); });
})();
