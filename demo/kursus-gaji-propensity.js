/* StatVille · Topik 110: membandingkan peserta dengan kembarannya. Orangnya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, urut = a => a.slice().sort((p, q) => p - q), BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let benih = 110; const sg = z => 1 / (1 + Math.exp(-z));
  const jalan = geser({ e: v => fmt(v / 10, 1) + " juta", r: v => fmt(v / 100, 2), s: v => v ? fmt(v / 10, 1) : "tidak ada" }, v => {
    const u = rng(benih), n = 1200, R = [], I = [], G = []; for (let i = 0; i < n; i++) { const r = clamp(5 + 2 * u.n(), 0, 10), z = u.n(), k = u() < sg(-.9 + v.r / 100 * (r - 5) + v.s / 10 * z); R.push(r); I.push(k); G.push(3.5 + .5 * r + v.e / 10 * k + v.s / 10 * z + .8 * u.n()); }
    let a = 0, b = 0; for (let t = 0; t < 15; t++) { let g0 = 0, g1 = 0, A = 0, B = 0, C = 0; R.forEach((r, i) => { const q = r - 5, p = sg(a + b * q), e = I[i] - p, z = p * (1 - p); g0 += e; g1 += e * q; A += z; B += z * q; C += z * q * q; }); const D = A * C - B * B; a += (C * g0 - B * g1) / D; b += (A * g1 - B * g0) / D; }
    const S = R.map(r => sg(a + b * (r - 5))), ya = [], td = []; I.forEach((k, i) => (k ? ya : td).push(i)); td.sort((p, q) => S[p] - S[q]); const beda = []; ya.forEach(i => { let l = 0, r = td.length - 1; while (l < r) { const m = (l + r) >> 1; S[td[m]] < S[i] ? l = m + 1 : r = m; } if (l && Math.abs(S[td[l - 1]] - S[i]) < Math.abs(S[td[l]] - S[i])) l--; if (Math.abs(S[td[l]] - S[i]) < .02) beda.push(G[i] - G[td[l]]); });
    const mentah = rata(ya.map(i => G[i])) - rata(td.map(i => G[i])), pas = beda.length ? rata(beda) : 0; x.clearRect(0, 0, w, h); const bin = L => { const B = Array(20).fill(0); L.forEach(i => B[Math.min(19, Math.floor(R[i] * 2))]++); return B; }, B1 = bin(ya), B0 = bin(td), mb = Math.max(...B1, ...B0);
    B0.forEach((q, i) => { kotak(x, 30 + i * 25, 170 - q / mb * 130, 11, q / mb * 130, "#C3CEDB"); kotak(x, 41 + i * 25, 170 - B1[i] / mb * 130, 11, B1[i] / mb * 130, BIRU); }); lin(x, [[26, 170], [534, 170]], "#3A3A3A", 1.5); hand(x, "biru ikut kursus, abu-abu tidak", 30, 26, TEKS, 19); hand(x, "malas", 30, 192, TEKS, 18); hand(x, "rajin", 530, 192, TEKS, 18, "right");
    const X = q => 210 + q / 3.5 * 300; [[mentah, "rata-rata mentah", KUN], [pas, "setelah dipasangkan", BIRU]].forEach(([q, t, k], i) => { const y = 218 + i * 44; hand(x, t, 200, y + 20, "#3A3A3A", 20, "right"); kotak(x, Math.min(X(0), X(q)), y, Math.abs(X(q) - X(0)), 28, k); hand(x, fmt(q, 2) + " juta", X(Math.max(q, 0)) + 8, y + 20, "#3A3A3A", 19); }); lin(x, [[X(v.e / 10), 208], [X(v.e / 10), 306]], HIJ, 3, [6, 4]); hand(x, "pengaruh sebenarnya", X(v.e / 10), 328, HIJ, 19, "center");
    kv([[fmt(mentah, 2) + " juta", "selisih rata-rata mentah", "or"], [fmt(pas, 2) + " juta", "selisih setelah dipasangkan", "bl"], [beda.length + " dari " + ya.length, "peserta yang dapat kembaran"]]);
  }); $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
