/* StatVille · Topik 49: ramalan PM2.5 dengan model AR(1). Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand } = SV, c = $("#dC"), x = c.getContext("2d"); let hujan = false;
  const jalan = geser({ h: v => fmt(v), p: v => fmt(v / 100, 2), s: v => "± " + fmt(v) }, v => {
    const f = v.p / 100, mu = 35, T = [v.h], S = [0]; for (let i = 1; i <= 7; i++) { T.push(mu + f * (T[i - 1] - mu) - (hujan && i === 1 ? 8 : 0)); S.push(Math.sqrt(f * f * S[i - 1] ** 2 + v.s ** 2)); }
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 40, R: 24, T: 20, B: 34, x0: 0, x1: 7, y0: 0, y1: 120, xt: [0, 1, 2, 3, 4, 5, 6, 7], xf: z => z ? "H+" + z : "hari ini", yt: [0, 30, 60, 90, 120] });
    x.fillStyle = "rgba(37,99,235,.14)"; x.beginPath(); T.forEach((z, i) => x.lineTo(X(i), Y(Math.min(120, z + 1.96 * S[i])))); for (let i = 7; i >= 0; i--) x.lineTo(X(i), Y(Math.max(0, T[i] - 1.96 * S[i]))); x.fill();
    x.strokeStyle = "#8DA9C4"; x.setLineDash([6, 5]); x.lineWidth = 2; x.beginPath(); x.moveTo(X(0), Y(mu)); x.lineTo(X(7), Y(mu)); x.stroke(); x.setLineDash([]); hand(x, "rata-rata jangka panjang", X(7) - 4, Y(mu) + 20, "#6B7280", 18, "right");
    x.strokeStyle = "#2563EB"; x.lineWidth = 3; x.beginPath(); T.forEach((z, i) => i ? x.lineTo(X(i), Y(z)) : x.moveTo(X(0), Y(z))); x.stroke(); x.fillStyle = "#F59E0B"; x.beginPath(); x.arc(X(0), Y(v.h), 8, 0, 7); x.fill();
    const r = i => fmt(Math.max(0, T[i] - 1.96 * S[i])) + " s.d. " + fmt(T[i] + 1.96 * S[i]); kv([[fmt(T[1]), "ramalan besok", "bl"], [r(1), "rentang 95% besok"], [fmt(T[7]), "ramalan 7 hari lagi", "bl"], [r(7), "rentang 95% tujuh hari lagi"]]);
  });
  SV.seg("#hj", v => { hujan = v === "1"; jalan(); });
})();
