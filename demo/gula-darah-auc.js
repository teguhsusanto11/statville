/* StatVille · Topik 73: luas di bawah kurva gula darah. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const M = { p: [42, 45, "nasi putih"], m: [39, 48, "nasi merah"], r: [44, 42, "roti putih"], s: [25, 55, "nasi, sayur, lauk"] }, I = [5, 15, 30, 60]; let m = "p";
  const f = (t, a, p) => a * t / p * Math.exp(1 - t / p), luas = (a, p, d) => { let s = 0; for (let t = 0; t < 120; t += d) s += (f(t, a, p) + f(t + d, a, p)) / 2 * d; return s; };
  const jalan = geser({ p: v => v + "%", b: v => v + "%", d: v => I[v] + " menit" }, v => {
    const [a0, tp, nama] = M[m], q = v.b / 100, a = a0 * q * v.p / 100, g = 62 * q, d = I[v.d]; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 48, R: 14, T: 14, B: 40, x0: 0, x1: 120, y0: 80, y1: 230, xt: [0, 30, 60, 90, 120], yt: [90, 140, 180, 220] });
    x.strokeStyle = "#2563EB"; x.lineWidth = 1; for (let t = 0; t < 120; t += d) { x.fillStyle = "rgba(37,99,235,.14)"; x.beginPath(); x.moveTo(X(t), Y(90)); x.lineTo(X(t), Y(Math.min(230, 90 + f(t, a, tp)))); x.lineTo(X(t + d), Y(Math.min(230, 90 + f(t + d, a, tp)))); x.lineTo(X(t + d), Y(90)); x.closePath(); x.fill(); x.stroke(); }
    const garis = (A, P, k, z) => { x.strokeStyle = k; x.lineWidth = 2.8; x.setLineDash(z); x.beginPath(); for (let t = 0; t <= 120; t += 2) x[t ? "lineTo" : "moveTo"](X(t), Y(Math.min(230, 90 + f(t, A, P)))); x.stroke(); x.setLineDash([]); }; garis(g, 38, "#9CA3AF", [6, 5]); garis(a, tp, "#2563EB", []);
    hand(x, "- - glukosa murni", w - 18, 32, "#6B7280", 20, "right"); hand(x, "— " + nama, w - 18, 56, "#2563EB", 20, "right"); hand(x, "menit setelah makan", w - 16, h - 4, "#6B7280", 17, "right"); hand(x, "mg/dL", 52, 26, "#6B7280", 17);
    const L = luas(a, tp, d), G = luas(g, 38, d);
    kv([[fmt(L), "luas di bawah kurva (mg/dL × menit)", "bl"], [fmt(90 + a), "gula darah tertinggi (mg/dL), dari gula puasa 90"], [fmt(L / G * 100), v.p === 100 ? "indeks glikemik = " + fmt(L) + " ÷ " + fmt(G) + " × 100" : "luasnya dibanding glukosa takaran baku (× 100). Indeks glikemik hanya berlaku di porsi 100%", "or"]]);
  });
  seg("#mk", v => { m = v; jalan(); });
})();
