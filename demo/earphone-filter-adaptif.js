/* StatVille · Topik 85: melawan suara dengan kebalikannya. Simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  geser({ f: v => fmt(v) + " Hz", k: v => fmt(v / 100, 2) + "×", t: v => fmt(v / 100, 2) + " milidetik", l: v => fmt(v / 100, 2) }, v => {
    x.clearRect(0, 0, w, h); const fase = 2 * Math.PI * v.f * v.t / 1e5, rentang = 3 / v.f, G = [[70, "bising yang masuk", "#6B7280", z => Math.sin(z)], [185, "suara lawan dari earphone", "#2563EB", z => -v.k / 100 * Math.sin(z - fase)], [300, "yang sampai ke telinga", "#F59E0B", z => Math.sin(z) - v.k / 100 * Math.sin(z - fase)]];
    G.forEach(([y, n, k, f]) => { x.strokeStyle = "#E5E7EB"; x.lineWidth = 1; x.beginPath(); x.moveTo(10, y); x.lineTo(w - 10, y); x.stroke(); x.strokeStyle = k; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 540; i += 2) { const z = 2 * Math.PI * v.f * rentang * i / 540; x[i ? "lineTo" : "moveTo"](10 + i, y - 22 * f(z)); } x.stroke(); hand(x, n, 12, y - 46, k === "#F59E0B" ? "#B45309" : k, 21); });
    const a = v.k / 100, sisa = Math.sqrt(1 + a * a - 2 * a * Math.cos(fase));
    /* belajar: w bergerak mengikuti sisa bising */
    let b = 0, n = 0; const mu = v.l / 100; while (Math.abs(.8 - b) > .008 && n < 200 && Math.abs(b) < 50) { b += mu * (.8 - b); n++; }
    kv([[fmt(sisa * 100) + "%", sisa > 1.005 ? "bising malah bertambah keras" : "bising yang tersisa", sisa > 1.005 ? "or" : sisa < .3 ? "gr" : ""], [fmt(1000 / v.f, 1) + " milidetik", "lama satu gelombang. Telat " + fmt(v.t / 100, 2) + " berarti " + fmt(v.t / 1e5 * v.f * 100) + "% gelombang"], [n >= 200 || Math.abs(b) >= 50 ? "tidak pernah" : n + " putaran", "sampai kerasnya dipelajari, dengan langkah belajar " + fmt(mu, 2), n >= 200 || Math.abs(b) >= 50 ? "or" : "bl"]]);
  });
})();
