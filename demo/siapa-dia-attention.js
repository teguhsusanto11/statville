/* StatVille · Topik 119: bobot attention untuk satu kata. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  const KT = ["Andi", "menelepon", "Budi", "karena", "dia", "sakit"], K = [[2, 1], [0, 0], [2, 2], [0, 0], [1, 0], [0, 1]];
  geser({ a: v => fmt(v / 10, 1), b: v => fmt(v / 10, 1), t: v => fmt(v / 100, 2) + "×" }, v => {
    const s = K.map(k => (k[0] * v.a / 10 + k[1] * v.b / 10) / Math.SQRT2 * v.t / 100), mx = Math.max(...s), e = s.map(q => Math.exp(q - mx)), j = jum(e), W = e.map(q => q / j); x.clearRect(0, 0, w, h); const X = [50, 150, 252, 342, 420, 500];
    W.forEach((q, i) => { if (i === 4) return; x.strokeStyle = `rgba(37,99,235,${.15 + .85 * q})`; x.lineWidth = 1 + q * 16; x.beginPath(); x.moveTo(X[4], 128); x.quadraticCurveTo((X[4] + X[i]) / 2, 128 - Math.abs(X[4] - X[i]) * .42 - 14, X[i], 128); x.stroke(); }); KT.forEach((k, i) => hand(x, k, X[i], 154, i === 4 ? BIRU : "#3A3A3A", 25, "center"));
    lin(x, [[20, 330], [w - 20, 330]], "#3A3A3A", 1.5); W.forEach((q, i) => { kotak(x, X[i] - 26, 330 - q * 130, 52, q * 130, i === W.indexOf(Math.max(...W)) ? BIRU : "#C3CEDB"); hand(x, pct(q, 0), X[i], 322 - q * 130, "#3A3A3A", 20, "center"); hand(x, fmt(s[i], 1), X[i], 352, TEKS, 18, "center"); }); hand(x, "batang: bobot perhatian, angka bawah: skor sebelum softmax", 20, 380, TEKS, 18); const m = W.indexOf(Math.max(...W));
    kv([[KT[m], "kata yang paling diperhatikan oleh “dia”", "bl"], [pct(W[m], 0), "bobotnya"], [pct(W[0], 0) + " / " + pct(W[2], 0), "Andi / Budi"]]);
  });
})();
