/* StatVille · Topik 69: survivorship bias. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const u = rng(69), O = Array.from({ length: 1000 }, (_, i) => [u(), u()]), BB = [0, .2, 1, 5, 20, 50];
  geser({ s: v => fmt(v / 10, 1) + "%", a: v => v + "%", b: v => fmt(BB[v], BB[v] % 1 ? 1 : 0) + "%" }, v => {
    const s = v.s / 1000, a = v.a / 100, b = BB[v.b] / 100, n = Math.round(s * 1000), pp = s * a / (s * a + (1 - s) * b); x.clearRect(0, 0, w, h);
    O.forEach((o, i) => { const ok = (i * 389) % 1000 < n, t = o[0] < (ok ? a : b), X = 12 + i % 50 * 10.9, Y = 40 + Math.floor(i / 50) * 13; x.fillStyle = t ? ok ? "#2563EB" : "#F59E0B" : ok ? "rgba(37,99,235,.3)" : "#E5E7EB"; x.beginPath(); x.arc(X, Y, t ? 5 : 3.6, 0, 7); x.fill(); });
    hand(x, "1.000 orang yang memilih jalan nekat (titik terang = tampil di feed)", 10, 22, "#3A3A3A", 19); [["yang tampil di feed", pp], ["semua orang", s]].forEach(([t, z], i) => { const y = 312 + i * 34; hand(x, t, 10, y + 18, "#3A3A3A", 19); x.fillStyle = "#E5E7EB"; x.fillRect(165, y, 300, 22); x.fillStyle = "#2563EB"; x.fillRect(165, y, 300 * z, 22); hand(x, fmt(z * 100, z < .1 ? 1 : 0) + "% sukses", 474, y + 18, "#2563EB", 19); });
    kv([[fmt(pp * 100) + "%", "kisah di feed yang berakhir sukses", "or"], [fmt(s * 100, 1) + "%", "yang benar-benar sukses", "bl"], [fmt(pp * 200 + (1 - pp) * 4) + " vs " + fmt(s * 200 + (1 - s) * 4, 1), "juta: rata-rata penghasilan di feed dan yang sebenarnya"]]);
  });
})();
