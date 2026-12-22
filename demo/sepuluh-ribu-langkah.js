/* StatVille · Topik 79: kurva dosis-respons langkah. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let tua = false;
  const jalan = geser({ s: v => fmt(v * 1000) + " langkah", t: v => "+" + fmt(v * 500) + " langkah" }, v => {
    const d = tua ? 7 : 9, g = z => .45 + .55 * clamp((d - z) / (d - 2), 0, 1.3) ** 1.6, f = z => g(z) / g(2), a = v.s, b = v.s + v.t / 2; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 48, R: 16, T: 16, B: 42, x0: 2, x1: 16, y0: 0, y1: 1.08, xt: [2, 4, 6, 8, 10, 12, 14, 16], xf: z => z + " rb", yt: [0, .25, .5, .75, 1], yf: z => fmt(z * 100) + "%" });
    x.fillStyle = "rgba(37,99,235,.13)"; x.beginPath(); x.moveTo(X(a), Y(0)); for (let z = a; z <= Math.min(b, 16) + .001; z += .1) x.lineTo(X(z), Y(f(z))); x.lineTo(X(Math.min(b, 16)), Y(0)); x.fill();
    x.strokeStyle = "#9CA3AF"; x.lineWidth = 1.5; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(X(10), 16); x.lineTo(X(10), h - 42); x.stroke(); x.setLineDash([]); hand(x, "10.000", X(10) + 6, 34, "#6B7280", 19);
    x.strokeStyle = "#2563EB"; x.lineWidth = 3; x.beginPath(); for (let z = 2; z <= 16; z += .1) x[z > 2 ? "lineTo" : "moveTo"](X(z), Y(f(z))); x.stroke(); x.fillStyle = "#F59E0B"; [a, Math.min(b, 16)].forEach(z => { x.beginPath(); x.arc(X(z), Y(f(z)), 8, 0, 7); x.fill(); });
    hand(x, "langkah per hari", w - 18, h - 4, "#6B7280", 17, "right"); hand(x, "mulai mendatar", X(d), Y(f(d)) + 30, "#2563EB", 20, "center");
    kv([[fmt(f(a) * 100) + "%", "risiko sekarang, dibanding orang yang berjalan 2.000 langkah"], [fmt(f(b) * 100) + "%", "risiko setelah ditambah " + fmt(v.t * 500) + " langkah", "bl"], [fmt((f(a) - f(b)) * 100, 1) + " poin", "hasil dari tambahan itu", f(a) - f(b) > .05 ? "gr" : "or"], [fmt(d * 1000), "langkah, tempat kurva ini mulai mendatar"]]);
  });
  seg("#um", v => { tua = v === "t"; jalan(); });
})();
