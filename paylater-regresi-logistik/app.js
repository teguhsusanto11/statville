/* StatVille · Topik 23: regresi logistik untuk limit. Koefisien ilustrasi (mirip rumus simulasi bagian 2). */
(function () {
  "use strict";
  const { $, fmt, axes, hand, fontsReady } = SV;
  const c = $("#dC"), x = c.getContext("2d");
  function draw() {
    const g = +$("#g").value, u = +$("#u").value, t = +$("#t").value, r = +$("#r").value / 100;
    $("#gO").textContent = "Rp" + g + " jt"; $("#uO").textContent = u; $("#tO").textContent = t + "×"; $("#rO").textContent = fmt(r * 100) + "%";
    const s = -2.2 - .25 * g - .03 * u + .7 * t + 3.5 * r, p = 1 / (1 + Math.exp(-s));
    const lim = p < .05 ? g * 2 : p < .15 ? g : p < .3 ? g * .3 : 0;
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 44, R: 14, T: 16, B: 34, x0: -7, x1: 5, y0: 0, y1: 1, yt: [0, .25, .5, .75, 1], yf: v => fmt(v * 100) + "%", xt: [-6, -4, -2, 0, 2, 4] });
    [[.05, "#047857"], [.15, "#2563EB"], [.3, "#F59E0B"]].forEach(([q, col]) => { x.strokeStyle = col; x.setLineDash([5, 5]); x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(-7), Y(q)); x.lineTo(X(5), Y(q)); x.stroke(); });
    x.setLineDash([]); x.strokeStyle = "#13315C"; x.lineWidth = 3; x.beginPath();
    for (let z = -7; z <= 5; z += .05) { const v = 1 / (1 + Math.exp(-z)); z === -7 ? x.moveTo(X(z), Y(v)) : x.lineTo(X(z), Y(v)); } x.stroke();
    const sc = Math.max(-7, Math.min(5, s)); x.fillStyle = "#2563EB"; x.beginPath(); x.arc(X(sc), Y(p), 9, 0, 7); x.fill();
    hand(x, "skor risiko →", w - 120, h - 4, "#6B7280", 18); hand(x, "kamu", X(sc) + 12, Y(p) - 10, "#2563EB", 20);
    $("#dK").innerHTML = `<div><b>${fmt(s, 2)}</b><span>skor risiko</span></div><div><b class="${p < .15 ? "gr" : "or"}">${fmt(p * 100, 1)}%</b><span>peluang gagal bayar</span></div><div><b class="bl">${lim ? "Rp" + fmt(lim, lim % 1 ? 1 : 0) + " jt" : "ditolak"}</b><span>limit</span></div>`;
  }
  ["g", "u", "t", "r"].forEach(id => $("#" + id).addEventListener("input", draw));
  fontsReady(draw);
})();
