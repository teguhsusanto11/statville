/* StatVille · Topik 90: multi-armed bandit dengan undian Thompson. Penontonnya simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const K = ["#8DA9C4", "#F59E0B", "#2563EB", "#9CA3AF"]; let benih = 90, cara = "b";
  const gam = (a, u) => { if (a < 1) return gam(a + 1, u) * Math.pow(u() || 1e-9, 1 / a); const d = a - 1 / 3, q = 1 / Math.sqrt(9 * d); for (;;) { const z = u.n(), v = (1 + q * z) ** 3; if (v > 0 && Math.log(1 - u()) < .5 * z * z + d - d * v + d * Math.log(v)) return d * v; } }, beta = (a, b, u) => { const p = gam(a, u); return p / (p + gam(b, u)); };
  const jalan = geser({ a: v => v + "%", b: v => v + "%", c: v => v + "%", d: v => v + "%", n: v => fmt(v) }, v => {
    const p = [v.a, v.b, v.c, v.d].map(z => z / 100), u = rng(benih), S = [0, 0, 0, 0], L = [0, 0, 0, 0], J = []; let y = 0;
    for (let t = 0; t < v.n; t++) { let i = t % 4; if (cara === "b") { const z = S.map((s, k) => beta(1 + s, 1 + L[k] - s, u)); i = z.indexOf(Math.max(...z)); } else if (cara === "u" && t >= v.n * .2) { const z = S.map((s, k) => s / L[k]); i = z.indexOf(Math.max(...z)); } L[i]++; if (u() < p[i]) { S[i]++; y++; } if ((t + 1) % Math.ceil(v.n / 100) === 0) J.push(L.slice()); }
    x.clearRect(0, 0, w, h); const X = i => 14 + i / (J.length - 1) * (w - 28), T = 40, B = h - 130; for (let k = 3; k >= 0; k--) { x.beginPath(); x.moveTo(X(0), B); J.forEach((z, i) => { const l = J[i - 5] || [0, 0, 0, 0], d = z.map((a, j) => a - l[j]), s = d.reduce((a, b) => a + b); x.lineTo(X(i), B - (B - T) * d.slice(0, k + 1).reduce((a, b) => a + b) / s); }); x.lineTo(X(J.length - 1), B); x.fillStyle = K[k]; x.fill(); } hand(x, "sampul yang ditampilkan, dari penonton pertama ke terakhir", 14, 28, "#3A3A3A", 20);
    p.forEach((z, k) => { const px = 14 + k * (w - 28) / 4; x.fillStyle = K[k]; x.fillRect(px, B + 18, 24, 24); hand(x, "Sampul " + "ABCD"[k], px + 32, B + 38, "#3A3A3A", 22); hand(x, S[k] + " dari " + L[k], px, B + 66, "#6B7280", 20); hand(x, L[k] ? "= " + fmt(S[k] / L[k] * 100, 1) + "%" : "–", px, B + 90, "#13315C", 21); });
    const mx = Math.max(...p), i = p.indexOf(mx); kv([[fmt(y), "kali film diputar", "bl"], [fmt(v.n * mx), "kira-kira kalau sampul terbaik sudah diketahui dari awal"], [fmt(L[i] / v.n * 100) + "%", "penonton yang melihat sampul terbaik (" + "ABCD"[i] + ")", L[i] / v.n > .6 ? "gr" : "or"]]);
  });
  seg("#jk", v => { cara = v; jalan(); }); $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
