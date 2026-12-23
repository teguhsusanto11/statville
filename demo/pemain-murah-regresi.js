/* StatVille · Topik 99: regresi berganda dan harga pemain. Pemainnya simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const u = rng(99), P = Array.from({ length: 220 }, () => { const s = u.n(); return [.7 * s + .7 * u.n(), .7 * s + .7 * u.n(), u.n(), u.n(), u.n()]; });
  geser({ g: v => fmt(v / 10, 1) + " miliar", k: v => fmt(v / 10, 1) + " miliar", r: v => fmt(v / 10, 1) + " miliar", u: v => fmt(v) + " miliar" }, v => {
    const D = P.map((z, i) => ({ i, z, h: Math.max(2, 20 + v.g / 10 * z[0] + v.k / 10 * z[1] + v.r / 10 * z[2] + 3 * z[4]), d: 10 + z[0] + 1.2 * z[1] + 1.1 * z[2] }));
    const beli = f => { for (let l = 0; l < 6; l += .005) { const t = D.slice().sort((a, b) => f(b) - l * b.h - f(a) + l * a.h).slice(0, 11); if (t.reduce((s, z) => s + z.h, 0) <= v.u) return t; } return D.slice().sort((a, b) => a.h - b.h).slice(0, 11); }, A = beli(z => z.d), B = beli(z => z.z[0]), jum = (t, f) => t.reduce((s, z) => s + f(z), 0);
    x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 42, R: 14, T: 16, B: 42, x0: 0, x1: 48, y0: 3, y1: 18, xt: [0, 10, 20, 30, 40], yt: [4, 8, 12, 16] }); D.forEach(z => { x.fillStyle = "#D3DAE3"; x.beginPath(); x.arc(X(clamp(z.h, 0, 48)), Y(clamp(z.d, 3, 18)), 4, 0, 7); x.fill(); }); [[B, "#F59E0B", 8], [A, "#2563EB", 6]].forEach(([t, k, r]) => t.forEach(z => { x.strokeStyle = x.fillStyle = k; x.lineWidth = 3; x.beginPath(); x.arc(X(clamp(z.h, 0, 48)), Y(clamp(z.d, 3, 18)), r, 0, 7); k === "#2563EB" ? x.fill() : x.stroke(); }));
    hand(x, "dugaan sumbangan poin", 48, 30, "#6B7280", 20); hand(x, "harga (miliar rupiah)", w - 14, h - 5, "#6B7280", 17, "right"); hand(x, "biru: dipilih dari dugaan poin", w - 16, h - 78, "#2563EB", 20, "right"); hand(x, "oranye: dipilih dari jumlah gol", w - 16, h - 54, "#B45309", 20, "right");
    const pa = jum(A, z => z.d), pb = jum(B, z => z.d); kv([[fmt(pa), "dugaan poin tim biru, belanja " + fmt(jum(A, z => z.h)) + " miliar", "bl"], [fmt(pb), "dugaan poin tim oranye, belanja " + fmt(jum(B, z => z.h)) + " miliar", "or"], [["gol", "umpan kunci", "rebut bola"].map((n, i) => [[v.g, v.k, v.r][i] / 10 / [1, 1.2, 1.1][i], n]).sort((a, b) => a[0] - b[0])[0][1], "kemampuan yang paling murah untuk setiap poin yang diberikannya", "gr"]]);
  });
})();
