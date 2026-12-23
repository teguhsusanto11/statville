/* StatVille · Topik 91: titik seimbang adu penalti. Peluang tertahan dibulatkan dari Bar-Eli dkk. (2007). */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const A = ["kiri", "tengah", "kanan"], S = [.30, .60, .25];
  geser({ k: v => v, t: v => v, r: v => v, m: v => v + "%" }, v => {
    const j = v.k + v.t + v.r || 1, q = [v.k, v.t, v.r].map(z => z / j), s = S.slice(); s[1] = v.m / 100; const d = q.map((z, i) => z * s[i]), i = d.indexOf(Math.min(...d)), e = s.map(z => 1 / z), J = e.reduce((a, b) => a + b); x.clearRect(0, 0, w, h);
    x.strokeStyle = "#3A3A3A"; x.lineWidth = 5; x.beginPath(); x.moveTo(40, 226); x.lineTo(40, 40); x.lineTo(w - 40, 40); x.lineTo(w - 40, 226); x.stroke(); x.strokeStyle = "#E5E7EB"; x.lineWidth = 1; for (let a = 60; a < w - 40; a += 20) { x.beginPath(); x.moveTo(a, 43); x.lineTo(a, 226); x.stroke(); } for (let b = 60; b < 226; b += 20) { x.beginPath(); x.moveTo(43, b); x.lineTo(w - 43, b); x.stroke(); }
    const L = (w - 80) / 3; q.forEach((z, a) => { const px = 40 + a * L; x.fillStyle = `rgba(37,99,235,${.08 + z * .75})`; x.fillRect(px + 6, 46, L - 12, 176); hand(x, A[a], px + L / 2, 78, z > .55 ? "#fff" : "#13315C", 25, "center"); hand(x, "kiper ke sini " + fmt(z * 100) + "%", px + L / 2, 110, z > .55 ? "#fff" : "#3A3A3A", 20, "center"); hand(x, "tertahan " + fmt(d[a] * 100, 1) + "%", px + L / 2, 140, z > .55 ? "#fff" : "#3A3A3A", 20, "center"); });
    const bx = 40 + (i + .5) * L; x.strokeStyle = "#F59E0B"; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(w / 2, 312); x.lineTo(bx, 186); x.stroke(); x.setLineDash([]); [[w / 2, 318], [bx, 182]].forEach(([a, b]) => { x.fillStyle = "#fff"; x.strokeStyle = "#B45309"; x.lineWidth = 3; x.beginPath(); x.arc(a, b, 13, 0, 7); x.fill(); x.stroke(); }); hand(x, "penendang memilih " + A[i], w / 2 + 28, 326, "#B45309", 22);
    kv([[fmt(d[i] * 100, 1) + "%", "tendangan yang tertahan kalau penendang tahu kebiasaan kiper ini", d[i] > 1 / J - .005 ? "gr" : "or"], [fmt(100 / J, 1) + "%", "yang terbaik yang bisa dijamin kiper", "bl"], [e.map(z => fmt(z / J * 100) + "%").join(", "), "kebiasaan kiper di titik seimbang: kiri, tengah, kanan"]]);
  });
})();
