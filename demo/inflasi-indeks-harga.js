/* StatVille · Topik 34: indeks harga tertimbang. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, hand } = SV, c = $("#dC"), x = c.getContext("2d");
  geser({ cn: v => fmt(v) + "%", cp: v => fmt(v, 1) + "%", bn: v => fmt(v) + "%" }, v => {
    const sisa = (100 - v.cp) / 98;                                   // porsi lain menyesuaikan supaya totalnya 100%
    const I = [["cabai", v.cp, v.cn], ["beras", 12 * sisa, v.bn], ["makanan lain", 26 * sisa, 5], ["rumah, listrik", 25 * sisa, 1], ["transportasi", 16 * sisa, 1], ["lainnya", 19 * sisa, 2]];
    const and = I.map(([, p, n]) => p * n / 100), inf = and.reduce((a, b) => a + b, 0), rata = I.reduce((a, b) => a + b[2], 0) / 6;
    x.clearRect(0, 0, c.width, c.height); hand(x, "sumbangan ke inflasi (poin persen)", 150, 26, "#6B7280", 20);
    const mx = Math.max(2, ...and.map(Math.abs)), nol = 210, sk = 260 / mx;
    I.forEach(([n, p], i) => { const y = 50 + i * 46; hand(x, n, 140, y + 20, "#3A3A3A", 20, "right"); x.fillStyle = i ? "#8DA9C4" : "#F59E0B"; const L = and[i] * sk; x.fillRect(Math.min(nol, nol + L), y, Math.max(2, Math.abs(L)), 28); hand(x, fmt(and[i], 2), nol + Math.max(L, 0) + 8, y + 20, "#13315C", 20); });
    kv([[fmt(inf, 1) + "%", "inflasi (tertimbang)", "bl"], [fmt(rata, 1) + "%", "rata-rata biasa, tanpa bobot", "or"], [fmt(and[0] / inf * 100) + "%", "bagian inflasi yang berasal dari cabai"]]);
  });
})();
