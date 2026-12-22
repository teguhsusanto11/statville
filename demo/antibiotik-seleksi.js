/* StatVille · Topik 76: seleksi bakteri kebal. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let kuman = true; const u = rng(76), pasien = Array.from({ length: 1000 }, () => 10 ** (5 + 2.5 * u()));
  const sembuh = (d, a) => { let z = a; for (let t = 0; t < 30; t++) { z = z * (t < d ? .35 : 2) - 2e4; if (z <= 0) return true; if (z > 1e9) return false; } return false; };
  const jalan = geser({ d: v => v + " hari", w: v => fmt(v / 10, 1) + "×", a: v => fmt(v / 100, 2) + "%" }, v => {
    const lama = d => { let o = v.a / 1e4 / (1 - v.a / 1e4); const J = [o / (1 + o)]; for (let t = 0; t < 30; t++) { o *= t < d ? v.w / 10 : .95; J.push(o / (1 + o)); } return J; }, J = lama(v.d), S = kuman ? pasien.filter(a => sembuh(v.d, a)).length / 10 : 0; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 50, R: 16, T: 16, B: 42, x0: 0, x1: 30, y0: 0, y1: 1, xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, .25, .5, .75, 1], yf: z => fmt(z * 100) + "%" });
    x.fillStyle = "rgba(37,99,235,.09)"; x.fillRect(X(0), 16, X(v.d) - X(0), h - 58); if (v.d > 3) hand(x, "minum obat", X(v.d / 2), h - 52, "#6B8CAE", 19, "center");
    x.strokeStyle = "#F59E0B"; x.lineWidth = 3.2; x.beginPath(); J.forEach((z, i) => x[i ? "lineTo" : "moveTo"](X(i), Y(z))); x.stroke(); hand(x, "bakteri usus yang kebal", w - 20, 34, "#B45309", 21, "right"); hand(x, "hari", w - 16, h - 4, "#6B7280", 17, "right");
    const P = z => fmt(z * 100, z < .1 ? 1 : 0) + "%";
    kv([[kuman ? fmt(S) + "%" : "0%", kuman ? "dari 1.000 pasien simulasi, infeksinya beres" : "terbantu. Antibiotik tidak membunuh virus", kuman && S > 95 ? "gr" : "or"], [P(Math.max(...J)), "porsi bakteri kebal di usus pada puncaknya", "or"], [P(J[30]), "porsi yang masih kebal di hari ke-30"]]);
  });
  seg("#pn", v => { kuman = v === "b"; jalan(); });
})();
