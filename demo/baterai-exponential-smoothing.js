/* StatVille · Topik 36: tebakan sisa waktu baterai. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d");
  const med = a => a.slice().sort((p, q) => p - q)[Math.floor(a.length / 2)];
  geser({ a: v => fmt(v / 100, 2), g: v => v + " menit" }, v => {
    const u = rng(36), pk = [], gam = m => { let s = 0; for (let i = 0; i < 3; i++) s -= Math.log(1 - u()); return s * m / 3; };
    let sisa = 100, t = 0; const S = []; while (sisa > 0 && t < 900) { const m = t < 90 ? .2 : t < 90 + v.g ? .75 : .2, z = gam(m); sisa -= z; pk.push(z); S.push(Math.max(0, sisa)); t++; }
    const N = pk.length, al = v.a / 100; let s = pk[0]; const T = pk.map((z, i) => { if (i) s = al * z + (1 - al) * s; return S[i] / s; });
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 40, R: 14, T: 30, B: 34, x0: 0, x1: N, y0: 0, y1: 12, xt: [0, 60, 120, 180, 240, 300, 360, 420].filter(z => z <= N), yt: [0, 3, 6, 9, 12], yf: z => z + " j" });
    x.fillStyle = "rgba(245,158,11,.14)"; x.fillRect(X(90), 30, X(90 + v.g) - X(90), h - 64); if (v.g) hand(x, "main game", X(90) + 4, 48, "#D97706", 18);
    x.save(); x.beginPath(); x.rect(40, 30, w - 54, h - 64); x.clip();
    x.strokeStyle = "#2563EB"; x.lineWidth = 2; x.beginPath(); T.forEach((z, i) => i ? x.lineTo(X(i), Y(z / 60)) : x.moveTo(X(i), Y(z / 60))); x.stroke(); x.restore();
    x.strokeStyle = "#13315C"; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(X(0), Y(N / 60)); x.lineTo(X(N), Y(0)); x.stroke(); x.setLineDash([]);
    hand(x, "— tebakan", w - 230, 24, "#2563EB", 20); hand(x, "- - sebenarnya", w - 130, 24, "#13315C", 20);
    kv([[fmt(med(T.map((z, i) => Math.abs(z - (N - i))).slice(10))) + " menit", "biasanya meleset", "bl"], [fmt(med(T.slice(1).map((z, i) => Math.abs(z - T[i])).slice(10)), 1) + " menit", "lompatan angka tiap menit", "or"]]);
  });
})();
