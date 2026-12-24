/* StatVille · Topik 118: ingatan RNN dan ingatan LSTM. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  const jalan = geser({ T: v => v + " kata", r: v => pct(v / 100, 0), f: v => pct(v / 1000, 1), i: v => pct(v / 100, 0) }, v => {
    const u = rng(118), E = Array.from({ length: v.T }, (_, t) => t ? .5 * u.n() : 1), r = v.r / 100, f = v.f / 1000, g = v.i / 100, A = [], B = []; let a = 0, b = 0; E.forEach((e, t) => { a = r * a + (t ? (1 - r) : 1) * e; b = f * b + (t ? g : 1) * e; A.push(a); B.push(b); }); const sA = r ** (v.T - 1), sB = f ** (v.T - 1), dA = Math.sqrt(jum(E.slice(1).map((_, k) => ((1 - r) * .5 * r ** k) ** 2))), dB = Math.sqrt(jum(E.slice(1).map((_, k) => (g * .5 * f ** k) ** 2)));
    const er = z => { const t = 1 / (1 + .3275911 * z), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-z * z); return y; }, bn = (s, d) => d < 1e-9 ? 1 : .5 + .5 * er(s / d / Math.SQRT2); x.clearRect(0, 0, w, h); const X = t => 40 + t / Math.max(1, v.T - 1) * (w - 70), Y = q => 270 - q * 210; [0, .5, 1].forEach(q => { lin(x, [[40, Y(q)], [w - 20, Y(q)]], "#E5E7EB", 1); hand(x, pct(q, 0), 34, Y(q) + 5, TEKS, 16, "right"); });
    const gb = (z, k) => { const P = E.map((_, t) => [X(t), Y(z ** t)]); lin(x, P, k, 3); if (v.T <= 40) P.forEach(q => titik(x, q[0], q[1], 3.4, k)); }; gb(r, KUN); gb(f, BIRU); hand(x, "sisa ingatan tentang kata pertama", 40, 30, "#3A3A3A", 21); hand(x, "kata pertama", 40, 296, TEKS, 18); hand(x, "kata ke-" + v.T, w - 20, 296, TEKS, 18, "right"); hand(x, "kuning RNN, biru LSTM", 40, 330, TEKS, 19);
    kv([[pct(sA, sA < .01 ? 2 : 0), "sisa ingatan RNN", "or"], [pct(sB, 0), "sisa ingatan LSTM", "bl"], [pct(bn(sA, dA), 0) + " / " + pct(bn(sB, dB), 0), "peluang menjawab benar, RNN / LSTM"]]);
  });
})();
