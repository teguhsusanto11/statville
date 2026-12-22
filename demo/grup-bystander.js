/* StatVille · Topik 62: efek penonton di grup. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const NS = [1, 2, 3, 5, 10, 20, 50, 200, 500, 1000];
  geser({ p: v => v + "%", a: v => fmt(v / 10, 1), n: v => fmt(NS[v]) + " orang" }, v => {
    const a = v.a / 10, p = v.p / 100, q = N => p / N ** a, f = N => 1 - (1 - q(N)) ** N, N = NS[v.n]; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 50, R: 18, T: 16, B: 38, x0: 0, x1: 3, y0: 0, y1: 1, xt: [0, .699, 1.301, 2.301, 3], xf: z => fmt(Math.round(10 ** z)), yt: [0, .25, .5, .75, 1], yf: z => fmt(z * 100) + "%" }); const garis = (fn, k, t) => { x.strokeStyle = k; x.lineWidth = t; x.beginPath(); for (let i = 0; i <= 90; i++) { const z = i / 30, y = Y(fn(10 ** z)); i ? x.lineTo(X(z), y) : x.moveTo(X(0), y); } x.stroke(); };
    x.setLineDash([6, 5]); garis(q, "#8DA9C4", 2.5); x.setLineDash([]); garis(f, "#2563EB", 3.5); x.fillStyle = "#F59E0B"; [f(N), q(N)].forEach(z => { x.beginPath(); x.arc(X(Math.log10(N)), Y(z), 7, 0, 7); x.fill(); }); hand(x, "— minimal satu orang membalas", w - 18, 30, "#2563EB", 19, "right"); hand(x, "- - satu orang tertentu", w - 18, 52, "#6B8CAE", 19, "right"); hand(x, "anggota grup", w - 18, h - 46, "#6B7280", 17, "right");
    kv([[fmt(q(N) * 100, q(N) < .1 ? 1 : 0) + "%", "peluang satu orang tertentu membalas"], [fmt(f(N) * 100) + "%", "peluang minimal satu orang membalas", f(N) < p - .005 ? "or" : "gr"], [fmt(N * q(N), 1), "orang, rata-rata yang membalas"], [v.p + "%", "kalau kamu menyebut satu nama saja", "bl"]]);
  });
})();
