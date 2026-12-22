/* StatVille · Topik 70: regresi ke rata-rata. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 70; const N = 1000;
  const jalan = geser({ r: v => v + "%", v: v => v + " video" }, v => {
    const u = rng(benih), k = Math.sqrt(v.r / 100), l = Math.sqrt((1 - v.r / 100)), D = Array.from({ length: N }, () => { const m = k * u.n(), a = m + l / Math.sqrt(v.v) * u.n(), b = m + l * u.n(); return [a, b]; }), T = D.slice().sort((a, b) => b[0] - a[0]).slice(0, 25), m = i => T.reduce((s, z) => s + z[i], 0) / 25, rho = (v.r / 100) / (v.r / 100 + (1 - v.r / 100) / v.v), atas = new Set(D.slice().sort((a, b) => b[1] - a[1]).slice(0, 25));
    x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 40, R: 14, T: 14, B: 44, x0: -3.6, x1: 3.6, y0: -3.6, y1: 3.6, xt: [-3, 0, 3], yt: [-3, 0, 3] }), Z = z => clamp(z, -3.6, 3.6); x.fillStyle = "#D1D5DB"; D.forEach(z => { x.beginPath(); x.arc(X(Z(z[0])), Y(Z(z[1])), 2.6, 0, 7); x.fill(); }); x.fillStyle = "#2563EB"; T.forEach(z => { x.beginPath(); x.arc(X(Z(z[0])), Y(Z(z[1])), 4.6, 0, 7); x.fill(); });
    const g = (q, c1, t, d) => { x.strokeStyle = c1; x.lineWidth = t; x.setLineDash(d); x.beginPath(); x.moveTo(X(-3.5), Y(-3.5 * q)); x.lineTo(X(3.5), Y(3.5 * q)); x.stroke(); x.setLineDash([]); }; g(1, "#9CA3AF", 1.6, [5, 5]); g(rho, "#F59E0B", 3, []); hand(x, v.v > 1 ? "rata-rata " + v.v + " video →" : "skor video 1 →", w - 14, h - 8, "#6B7280", 19, "right"); hand(x, "video berikutnya ↑", 48, 28, "#6B7280", 19); hand(x, "kalau tetap", X(2.2), Y(2.9), "#6B7280", 17, "center");
    kv([[fmt(m(0), 2) + " → " + fmt(m(1), 2), "skor 25 teratas, lalu skor video berikutnya", "bl"], [fmt(rho, 2), "bagian yang bertahan (ρ)", "or"], [T.filter(z => atas.has(z)).length + " dari 25", "yang tetap di 25 besar"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
