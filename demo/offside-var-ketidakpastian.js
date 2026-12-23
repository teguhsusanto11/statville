/* StatVille · Topik 94: ketidakpastian garis offside. Simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const Phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), p = Math.exp(-z * z / 2) / 2.50662827 * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
  const FPS = [25, 50, 100, 200, 500];
  geser({ d: v => fmt(v / 2, 1) + " cm", v: v => fmt(v / 2, 1) + " m/detik", f: v => FPS[v] + " per detik", t: v => fmt(v / 10, 1) + " cm" }, v => {
    const d = v.d / 2, geserW = v.v / 2 * 100 / FPS[v.f], st = v.t / 10 * Math.SQRT2, sw = geserW / Math.sqrt(12), s = Math.hypot(st, sw), G = z => { let a = 0; for (let i = 0; i < 60; i++) { const q = ((i + .5) / 60 - .5) * geserW; a += st ? Math.exp(-((z - q) ** 2) / 2 / st / st) / st : 0; } return a; }, pos = z => { let a = 0; for (let i = 0; i < 60; i++) a += Phi((z + ((i + .5) / 60 - .5) * geserW) / st); return a / 60; };
    x.clearRect(0, 0, w, h); const X = z => w / 2 + z * 11, y0 = h - 46; let mx = 0; for (let z = -25; z <= 25; z += .25) mx = Math.max(mx, G(z)); [[-26, 0, "245,158,11"], [0, 26, "37,99,235"]].forEach(([a, b, k]) => { x.beginPath(); x.moveTo(X(a), y0); for (let z = a; z <= b + .01; z += .25) x.lineTo(X(z), y0 - 190 * G(z - d) / mx); x.lineTo(X(b), y0); x.fillStyle = `rgba(${k},.35)`; x.fill(); });
    x.strokeStyle = "#3A3A3A"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(10, y0); x.lineTo(w - 10, y0); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(X(0), 40); x.lineTo(X(0), y0 + 6); x.stroke(); hand(x, "bek terakhir", X(0), 30, "#3A3A3A", 21, "center"); x.strokeStyle = "#13315C"; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(X(d), 60); x.lineTo(X(d), y0); x.stroke(); x.setLineDash([]); hand(x, "garis di layar", X(d) + 6, 76, "#13315C", 20); hand(x, "sebenarnya onside", 14, y0 - 12, "#B45309", 20); hand(x, "sebenarnya offside", w - 14, y0 - 12, "#2563EB", 20, "right");
    x.font = "12px Inter"; x.fillStyle = "#6B7280"; x.textAlign = "center"; [-20, -10, 0, 10, 20].forEach(z => x.fillText(z + " cm", X(z), y0 + 22)); const p = pos(d);
    kv([[fmt(p * 100) + "%", "peluang ia benar-benar offside", p > .95 ? "gr" : "or"], ["±" + fmt(1.96 * s, 1) + " cm", "rentang ragu 95% dari semua sumber", "bl"], [fmt(geserW, 1) + " cm", "jarak yang ditempuh penyerang di antara dua gambar"]]);
  });
})();
