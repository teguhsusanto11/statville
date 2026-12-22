/* StatVille · Topik 51: pembobotan sampel. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const W = [.30, .40, .30], P = [.45, .32, .20], B = .321; let bobot = 0;
  /* nilai harapan survei, supaya yang terlihat hanya akibat susunan sampel dan cara bertanya */
  const jalan = geser({ m: v => v + "%", n: v => fmt(v * 100) + " orang", h: v => (v > 0 ? "+" : "") + v + " poin" }, v => {
    const m = v.m / 100, s = [m, (1 - m) * 4 / 7, (1 - m) * 3 / 7], n = v.n * 100, hs = v.h / 100;
    const mentah = s.reduce((a, z, i) => a + z * (P[i] + hs), 0), p = bobot ? W.reduce((a, z, i) => a + z * (P[i] + hs), 0) : mentah;
    const ne = bobot ? n / W.reduce((a, z, i) => a + z * z / s[i], 0) : n, me = 1.96 * Math.sqrt(p * (1 - p) / ne), as = W.reduce((a, z, i) => a + z * P[i], 0);
    x.clearRect(0, 0, w, h); const { X } = axes(x, { w, h, L: 24, R: 24, T: 20, B: 36, x0: .15, x1: .5, y0: 0, y1: 1, xt: [.2, .3, .4, .5], xf: z => fmt(z * 100) + "%" });
    x.setLineDash([7, 5]); x.strokeStyle = "#F59E0B"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(X(as), 40); x.lineTo(X(as), h - 36); x.stroke(); x.setLineDash([]); hand(x, "sebenarnya " + fmt(as * 100, 1) + "%", X(as), 30, "#B45309", 20, "center");
    x.strokeStyle = "#2563EB"; x.lineWidth = 4; x.beginPath(); x.moveTo(X(p - me), 120); x.lineTo(X(p + me), 120); x.stroke(); x.fillStyle = "#2563EB"; x.beginPath(); x.arc(X(p), 120, 10, 0, 7); x.fill(); hand(x, "hasil survei " + fmt(p * 100, 1) + "%", X(p), 98, "#2563EB", 22, "center");
    let q = 24; ["17–30", "31–50", "51+"].forEach((t, i) => { const l = s[i] * (w - 48); x.fillStyle = ["#2563EB", "#8DA9C4", "#13315C"][i]; x.fillRect(q, 190, l - 2, 38); if (l > 50) hand(x, t, q + l / 2, 216, i === 1 ? "#13315C" : "#fff", 19, "center"); q += l; }); hand(x, "susunan usia sampel (seharusnya 30, 40, 30)", 24, 180, "#6B7280", 18);
    const e = (p - as) * 100; kv([[fmt(p * 100, 1) + "%", "hasil survei, ± " + fmt(me * 100, 1) + " poin", "bl"], [(e > 0 ? "+" : "") + fmt(e, 1), "poin melesetnya dari yang sebenarnya", Math.abs(e) > me * 100 ? "or" : "gr"], [fmt(ne), "orang: setara dengan sampel acak sebanyak ini"]]);
  });
  seg("#bb", v => { bobot = +v; jalan(); });
})();
