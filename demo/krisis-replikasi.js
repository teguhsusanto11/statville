/* StatVille · Topik 63: p-hacking dan replikasi. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 63; const ND = z => { const t = 1 / (1 + .2316419 * z), d = .3989423 * Math.exp(-z * z / 2); return d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); };
  const jalan = geser({ k: v => v + " hal", n: v => v + " orang", e: v => fmt(v / 10, 1) }, v => {
    const u = rng(benih), se = Math.sqrt(2 / v.n), sr = Math.sqrt(2 / 100), e = v.e / 10, A = [];
    for (let i = 0; i < 200; i++) { let b = 0; for (let k = 0; k < v.k; k++) { const d = e + se * u.n(); if (Math.abs(d) > Math.abs(b)) b = d; } const p = 2 * ND(Math.abs(b) / se), r = (e + sr * u.n()) * Math.sign(b); A.push({ b: Math.abs(b), terbit: p < .05, r, ok: r / sr > 1.96 }); }
    const T = A.filter(a => a.terbit), O = T.filter(a => a.ok); x.clearRect(0, 0, w, h);
    A.forEach((a, i) => { const X = 22 + i % 25 * 21.6, Y = 24 + Math.floor(i / 25) * 25; x.fillStyle = a.terbit ? a.ok ? "#2563EB" : "#F59E0B" : "#E5E7EB"; x.beginPath(); x.arc(X, Y, 8, 0, 7); x.fill(); });
    hand(x, "● tidak terbit", 16, 240, "#9CA3AF", 20); hand(x, "● terbit, gagal diulang", 150, 240, "#B45309", 20); hand(x, "● terbit dan berhasil diulang", 344, 240, "#2563EB", 20);
    const m = f => T.length ? T.reduce((a, z) => a + f(z), 0) / T.length : 0, bar = (t, z, k, y) => { hand(x, t, 16, y + 17, "#3A3A3A", 19); x.fillStyle = k; x.fillRect(180, y, Math.max(2, clamp(z, 0, 1.4) * 230), 22); hand(x, fmt(Math.abs(z) < .005 ? 0 : z, 2), 190 + clamp(z, 0, 1.4) * 230, y + 17, "#3A3A3A", 19); }; bar("efek yang diumumkan", m(a => a.b), "#F59E0B", 262); bar("efek saat diulang", m(a => a.r), "#2563EB", 296);
    kv([[fmt(T.length / 2) + "%", "studi yang 'berhasil' dan terbit (rumus tanpa efek: " + fmt((1 - .95 ** v.k) * 100) + "%)", "or"], [T.length ? fmt(O.length / T.length * 100) + "%" : "–", "studi terbit yang berhasil diulang dengan 100 orang per kelompok", "bl"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
