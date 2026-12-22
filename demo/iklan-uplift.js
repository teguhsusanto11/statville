/* StatVille · Topik 53: siapa yang dikirimi iklan. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const G = 40, sig = z => 1 / (1 + Math.exp(-z)), u = rng(53), A = Array.from({ length: G * G }, (_, i) => ({ c: (i % G + .5) / G, m: (Math.floor(i / G) + .5) / G, r: u() })); let cara = "r";
  const jalan = geser({ q: v => v + "%", e: v => v + " poin" }, v => {
    A.forEach(a => { a.p = sig(8 * (a.c - .5)); a.t = clamp(a.p + v.e / 100 * Math.exp(-(((a.c - .5) / .15) ** 2)) * (1 - a.m) - .08 * Math.exp(-(((a.c - .1) / .1) ** 2)), 0, 1) - a.p; });
    const S = A.slice().sort((a, b) => cara === "r" ? b.r - a.r : cara === "p" ? b.p - a.p : b.t - a.t).slice(0, Math.round(A.length * v.q / 100)), Z = new Set(S);
    x.clearRect(0, 0, w, h); const L = 40, B = 44, kw = (w - L - 10) / G, kh = (h - B - 10) / G;
    A.forEach(a => { const px = L + a.c * G * kw - kw / 2, py = 10 + (1 - a.m) * G * kh - kh / 2, k = clamp(Math.abs(a.t) / .3, 0, 1); x.fillStyle = a.t >= 0 ? `rgba(37,99,235,${.06 + .8 * k})` : `rgba(245,158,11,${.1 + 1.6 * k})`; x.fillRect(px, py, kw + .5, kh + .5); if (Z.has(a)) { x.fillStyle = "#13315C"; x.beginPath(); x.arc(px + kw / 2, py + kh / 2, 2.4, 0, 7); x.fill(); } });
    hand(x, "menolak", L, h - 16, "#3A3A3A", 20); hand(x, "ragu", L + (w - L) / 2, h - 16, "#3A3A3A", 20, "center"); hand(x, "mendukung", w - 10, h - 16, "#3A3A3A", 20, "right"); x.save(); x.translate(24, h / 2 - 15); x.rotate(-Math.PI / 2); hand(x, "minat pada politik →", 0, 0, "#3A3A3A", 20, "center"); x.restore();
    const t = S.reduce((a, b) => a + b.t, 0) / S.length;
    kv([[(t >= 0 ? "+" : "") + fmt(t * 1000), "dukungan baru per 1.000 iklan", t > .08 ? "gr" : "or"], [(t >= 0 ? "+" : "") + fmt(t * v.q * 10, 1), "dukungan baru per 1.000 pengguna", "bl"], [fmt(S.reduce((a, b) => a + (b.t < -.001), 0) / S.length * 100) + "%", "penerima iklan yang malah menjauh"]]);
  });
  seg("#st", v => { cara = v; jalan(); });
})();
