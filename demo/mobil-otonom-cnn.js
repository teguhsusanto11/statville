/* StatVille · Topik 87: satu filter konvolusi digeser di atas gambar. Gambarnya buatan. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const F = { t: [[-1, 1, 1, -1], [-1, 1, 1, -1], [-1, 1, 1, -1], [-1, 1, 1, -1]], d: [[-1, -1, -1, -1], [1, 1, 1, 1], [1, 1, 1, 1], [-1, -1, -1, -1]], b: [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]] };
  let nama = "t"; const N = 20;
  const jalan = geser({ p: v => v, g: v => v + "%", c: v => v + "%", o: v => ["orang", "tiang", "kotak"][v] }, v => {
    const u = rng(87), G = Array.from({ length: N }, () => new Array(N).fill(0)), isi = (a, b, d, e) => { for (let r = a; r < b; r++) for (let k = d; k < e; k++) if (k >= 0 && k < N) G[r][k] = 1; }, k = v.p;
    if (v.o === 0) { isi(1, 5, k - 1, k + 2); isi(5, 12, k - 2, k + 3); isi(12, 19, k - 2, k); isi(12, 19, k + 1, k + 3); } else if (v.o === 1) isi(1, 19, k, k + 2); else isi(8, 19, k - 3, k + 4);
    const A = G.map(b => b.map(z => clamp(.12 + z * .85 * v.c / 100 + v.g / 100 * u.n(), 0, 1))), f = F[nama], M = Array.from({ length: N - 3 }, (_, r) => Array.from({ length: N - 3 }, (_, q) => Math.max(0, f.reduce((s, b, i) => s + b.reduce((t, z, j) => t + z * A[r + i][q + j], 0), 0))));
    let mx = 0, mr = 0, mk = 0; M.forEach((b, r) => b.forEach((z, q) => { if (z > mx) { mx = z; mr = r; mk = q; } })); x.clearRect(0, 0, w, h); const s = 13, y0 = 44, x2 = 290, s2 = 13 * N / (N - 3);
    A.forEach((b, r) => b.forEach((z, q) => { const g = Math.round(z * 255); x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(10 + q * s, y0 + r * s, s, s); })); M.forEach((b, r) => b.forEach((z, q) => { const p = Math.min(1, z / (nama === "b" ? 16 : 8)); x.fillStyle = `rgb(${Math.round(245 - 208 * p)},${Math.round(247 - 148 * p)},${Math.round(250 - 15 * p)})`; x.fillRect(x2 + q * s2, y0 + r * s2, s2 + .5, s2 + .5); }));
    x.strokeStyle = "#F59E0B"; x.lineWidth = 3; x.strokeRect(10 + mk * s, y0 + mr * s, 4 * s, 4 * s); x.strokeRect(x2 + mk * s2, y0 + mr * s2, s2, s2); hand(x, "yang dilihat kamera", 10, 30, "#3A3A3A", 22); hand(x, "peta temuan filter", x2, 30, "#2563EB", 22); hand(x, "kotak oranye: tempat yang paling cocok", 10, h - 12, "#B45309", 20);
    kv([[fmt(mx, 1), "nilai tertinggi di peta (paling banyak " + (nama === "b" ? 16 : 8) + ")", "bl"], ["kolom " + (mk + 1), "tempat nilai tertinggi ditemukan"], [fmt(M.flat().filter(z => z > mx * .8).length), "tempat lain yang hampir sama cocoknya (di atas 80% nilai tertinggi)"]]);
  });
  seg("#jk", v => { nama = v; jalan(); });
})();
