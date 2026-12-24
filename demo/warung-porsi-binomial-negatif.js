/* StatVille · Topik 106: berapa porsi yang disiapkan warung? */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, urut = a => a.slice().sort((p, q) => p - q), BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let cara = "p"; const lg = z => { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .001208650973866179, -5.395239384953e-6]; let y = z, t = z + 5.5, s = 1.000000000190015; t -= (z + .5) * Math.log(t); g.forEach(q => { s += q / ++y; }); return -t + Math.log(2.5066282746310005 * s / z); };
  const pmf = (m, a) => Array.from({ length: 400 }, (_, y) => { if (a < .005) return Math.exp(y * Math.log(m) - m - lg(y + 1)); const r = 1 / a; return Math.exp(lg(y + r) - lg(r) - lg(y + 1) + r * Math.log(r / (r + m)) + y * Math.log(m / (r + m))); }), siap = (P, t) => { let s = 0; for (let y = 0; y < 400; y++) { s += P[y]; if (s >= t - 1e-9) return y; } return 399; };
  const jalan = geser({ u: v => v + (v < 1 ? " (cerah)" : v < 4 ? " (gerimis)" : " (deras)"), a: v => fmt(v / 100, 2), t: v => v + "% hari cukup" }, v => {
    const m = Math.exp(3.67 - .28 * v.u), P = pmf(m, v.a / 100), g = 32.1 - 4 * v.u, n = cara === "l" ? Math.max(0, Math.round(g)) : siap(cara === "p" ? pmf(m, 0) : P, v.t / 100), habis = 1 - jum(P.slice(0, Math.max(0, n + 1))), mx = Math.max(12, siap(P, .995)), top = Math.max(...P);
    x.clearRect(0, 0, w, h); const X = q => 40 + (q + (cara === "l" ? 12 : 0)) / (mx + (cara === "l" ? 12 : 0)) * (w - 70), y0 = 290, lb = Math.max(1.5, (X(1) - X(0)) * .8); P.slice(0, mx + 1).forEach((q, y) => kotak(x, X(y) - lb / 2, y0 - q / top * 220, lb, q / top * 220, y > n ? KUN : "#8DA9C4")); lin(x, [[24, y0], [w - 20, y0]], "#3A3A3A", 1.6);
    lin(x, [[X(n), 40], [X(n), y0]], BIRU, 3); hand(x, "siapkan " + n, clamp(X(n), 60, w - 70), 32, BIRU, 22, "center"); [0, .25, .5, .75, 1].forEach(k => hand(x, Math.round(k * mx), X(Math.round(k * mx)), y0 + 24, TEKS, 18, "center")); hand(x, "porsi yang dicari pembeli. Kuning = kehabisan", 40, y0 + 52, TEKS, 19);
    kv([[fmt(cara === "l" ? g : m, 1), "rata-rata pembeli yang ditebak"], [n + " porsi", "yang disiapkan", "bl"], [pct(Math.min(1, habis), 0), "hari yang kehabisan", habis > 1.3 * (1 - v.t / 100) ? "or" : "gr"]]);
  }); seg("#cr", v => { cara = v; jalan(); });
})();
