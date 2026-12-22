/* StatVille · Topik 52: suara menjadi kursi. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const N = ["Mangga", "Jambu", "Salak", "Duku"], W = ["#2563EB", "#13315C", "#6B7280", "#F59E0B"]; let cara = "s";
  const rb = v => fmt(v) + " ribu";
  const jalan = geser({ a: rb, b: rb, c: rb, d: rb, k: v => v + " kursi", t: v => v + "%" }, v => {
    const S = [v.a, v.b, v.c, v.d], T = S.reduce((a, b) => a + b), ok = S.map(z => z / T >= v.t / 100), K = [0, 0, 0, 0], M = {};
    for (let i = 0; i < v.k; i++) { let b = -1, q = -1; S.forEach((s, j) => { const z = ok[j] ? s / (cara === "s" ? 2 * K[j] + 1 : K[j] + 1) : -1; if (z > q) { q = z; b = j; } }); M[b + "-" + K[b]] = i + 1; K[b]++; }
    x.clearRect(0, 0, w, h); const L = 96, kw = (w - L - 8) / 6; x.textAlign = "center"; x.font = "600 13px Inter"; x.fillStyle = "#6B7280"; for (let j = 0; j < 6; j++) x.fillText("÷ " + (cara === "s" ? 2 * j + 1 : j + 1), L + kw * (j + .5), 22);
    S.forEach((s, i) => { const y = 34 + i * 72; hand(x, N[i], 8, y + 30, ok[i] ? W[i] : "#9CA3AF", 22); x.font = "12px Inter"; x.fillStyle = "#6B7280"; x.textAlign = "left"; x.fillText(ok[i] ? fmt(s / T * 100, 1) + "% suara" : "di bawah batas", 8, y + 50);
      for (let j = 0; j < 6; j++) { const n = M[i + "-" + j], q = s / (cara === "s" ? 2 * j + 1 : j + 1); x.fillStyle = n ? W[i] : "#F3F4F6"; x.fillRect(L + kw * j + 2, y, kw - 4, 62); x.textAlign = "center"; x.font = "600 15px Inter"; x.fillStyle = n ? "#fff" : ok[i] ? "#6B7280" : "#D1D5DB"; x.fillText(fmt(q, 1), L + kw * (j + .5), y + (n ? 27 : 36)); if (n) { x.font = "12px Inter"; x.fillText("kursi " + n, L + kw * (j + .5), y + 47); } } });
    const G = Math.sqrt(S.reduce((a, s, i) => a + (s / T - K[i] / v.k) ** 2, 0) / 2) * 100;
    kv([[K.join(" · "), "kursi Mangga, Jambu, Salak, Duku", "bl"], [fmt(G, 1), "indeks Gallagher (0 = kursi persis seperti suara)", G > 10 ? "or" : "gr"], [fmt(S.reduce((a, s, i) => a + (K[i] ? 0 : s), 0) / T * 100, 1) + "%", "suara yang tidak menjadi kursi"]]);
  });
  seg("#mt", v => { cara = v; jalan(); });
})();
