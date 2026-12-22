/* StatVille · Topik 72: risiko relatif, absolut, dan NNT. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  geser({ r: v => fmt(v / 10, 1) + "%", k: v => v + "%", e: v => fmt(v / 10, 1) + "%" }, v => {
    const a = v.r, b = v.r * (1 - v.k / 100), tb = a - b, na = Math.round(a), nb = Math.round(b); x.clearRect(0, 0, w, h); const K = 40, s = (w - 20) / K;
    for (let i = 0; i < 1000; i++) { x.fillStyle = i < nb ? "#F59E0B" : i < na ? "#2563EB" : "#DDE3EA"; x.beginPath(); x.arc(10 + s * (i % K + .5), 12 + s * (Math.floor(i / K) + .5), s * .36, 0, 7); x.fill(); }
    [["#2563EB", "terbantu"], ["#F59E0B", "tetap sakit"], ["#DDE3EA", "memang tidak akan sakit"]].forEach(([k, t], i) => { const px = [20, 150, 300][i]; x.fillStyle = k; x.beginPath(); x.arc(px, h - 14, 7, 0, 7); x.fill(); hand(x, t, px + 13, h - 8, "#3A3A3A", 20); });
    kv([[v.k + "%", "penurunan relatif, angka yang masuk iklan"], [fmt(tb / 10, 2) + " poin", "penurunan absolut, dari " + fmt(a / 10, 1) + "% menjadi " + fmt(b / 10, 2) + "%", "bl"], [fmt(Math.ceil(1000 / tb - 1e-9)) + " orang", "harus minum supaya 1 orang terbantu (NNT)", "or"], [fmt(tb, tb < 10 ? 1 : 0) + " banding " + v.e, "terbantu banding kena efek samping, per 1.000 peminum", tb >= v.e ? "gr" : "or"]]);
  });
})();
