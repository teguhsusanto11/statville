/* StatVille · Topik 71: BMI dan persen lemak. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let pria = true;
  const awan = {}; [true, false].forEach(p => { const u = rng(71); awan[p] = Array.from({ length: 900 }, () => { const l = Math.max(1.5, p ? 5.2 + 2.2 * u.n() : 7.8 + 2.5 * u.n()), o = (p ? 17.6 + 1.6 * u.n() : 14.7 + 1.3 * u.n()) + .15 * (l - 6.5); return [l + o, l / (l + o) * 100]; }); });
  const jalan = geser({ t: v => v + " cm", b: v => v + " kg", l: v => v + "%", s: v => fmt(v, 1) }, v => {
    const D = awan[pria], P = pria ? 25 : 35, B = v.b / (v.t / 100) ** 2, k = D.filter(z => z[1] > P), a = D.filter(z => z[1] <= P); x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 44, R: 14, T: 14, B: 42, x0: 14, x1: 38, y0: 4, y1: 50, xt: [15, 20, 25, 30, 35], yt: [10, 20, 30, 40, 50], yf: z => z + "%" });
    x.fillStyle = "rgba(245,158,11,.10)"; x.fillRect(X(14), Y(50), X(v.s) - X(14), Y(P) - Y(50)); x.fillRect(X(v.s), Y(P), X(38) - X(v.s), Y(4) - Y(P));
    D.forEach(z => { x.fillStyle = z[1] > P ? "#2563EB" : "#C3CEDB"; x.beginPath(); x.arc(X(z[0]), Y(clamp(z[1], 4, 50)), 2.4, 0, 7); x.fill(); });
    x.strokeStyle = "#F59E0B"; x.lineWidth = 2; x.beginPath(); x.moveTo(X(v.s), 14); x.lineTo(X(v.s), h - 42); x.stroke(); x.setLineDash([5, 5]); x.strokeStyle = "#6B7280"; x.beginPath(); x.moveTo(44, Y(P)); x.lineTo(w - 14, Y(P)); x.stroke(); x.setLineDash([]);
    hand(x, "lolos dari BMI", X(14) + 8, 34, "#B45309", 20); hand(x, "ditandai, padahal lemaknya tidak berlebih", w - 18, h - 52, "#B45309", 20, "right"); hand(x, "BMI", w - 14, h - 6, "#6B7280", 18, "right");
    const px = X(clamp(B, 14, 38)), py = Y(clamp(v.l, 4, 50)); x.fillStyle = "#13315C"; x.beginPath(); x.arc(px, py, 9, 0, 7); x.fill(); hand(x, "orang ini", px + (B > 32 ? -14 : 14), py + 6, "#13315C", 22, B > 32 ? "right" : "left");
    const tanda = B >= v.s, lebih = v.l > P;
    kv([[fmt(B, 1), "BMI orang ini, dari " + v.b + " ÷ " + fmt(v.t / 100, 2) + "²", "bl"], [tanda === lebih ? "cocok" : "salah golongan", "BMI-nya " + (tanda ? "melewati" : "di bawah") + " batas, lemaknya " + (lebih ? "berlebih" : "tidak berlebih") + " (patokan " + P + "%)", tanda === lebih ? "gr" : "or"], [fmt(k.filter(z => z[0] >= v.s).length / k.length * 100) + "%", "orang berlemak berlebih yang tertangkap batas ini"], [fmt(a.filter(z => z[0] >= v.s).length / a.length * 100) + "%", "orang yang lemaknya tidak berlebih ikut ditandai"]]);
  });
  seg("#jk", v => { pria = v === "p"; jalan(); });
})();
