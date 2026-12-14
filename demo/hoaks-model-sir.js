/* StatVille · Topik 25: model SIR untuk hoaks. Simulasi. */
(function () {
  "use strict";
  const { $, fmt, axes, hand, fontsReady } = SV;
  const c = $("#dC"), x = c.getContext("2d");
  function draw() {
    const R0 = +$("#r").value / 10, D = +$("#d").value, k = +$("#k").value / 100;
    $("#rO").textContent = fmt(R0, 1); $("#dO").textContent = D + " hari"; $("#kO").textContent = fmt(k * 100) + "%";
    const g = 1 / D, b = R0 * g, dt = .05, T = 60;
    let S = .999 * (1 - k), I = .001, R = .999 * k; const pts = []; let pk = 0, pd = 0;
    for (let t = 0; t <= T; t += dt) { if (Math.abs(t - Math.round(t * 4) / 4) < dt / 2) pts.push([t, S, I, R]); if (I > pk) { pk = I; pd = t; } const ds = -b * S * I, dr = g * I; S += ds * dt; I += (-ds - dr) * dt; R += dr * dt; }
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 44, R: 14, T: 16, B: 34, x0: 0, x1: T, y0: 0, y1: 1, xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, .25, .5, .75, 1], yf: v => fmt(v * 100) + "%" });
    [[1, "#8DA9C4", "belum menerima"], [2, "#2563EB", "sedang meneruskan"], [3, "#13315C", "sudah berhenti"]].forEach(([i, col, nm], j) => {
      x.strokeStyle = col; x.lineWidth = i === 2 ? 3.5 : 2.5; x.beginPath(); pts.forEach((p, n) => n ? x.lineTo(X(p[0]), Y(p[i])) : x.moveTo(X(p[0]), Y(p[i]))); x.stroke();
      hand(x, "— " + nm, w - 175, 30 + j * 22, col, 19);
    });
    hand(x, "hari", w - 40, h - 4, "#6B7280", 18);
    const reff = R0 * (1 - k), tot = 1 - S - k;
    $("#dK").innerHTML = `<div><b class="${reff < 1 ? "gr" : "or"}">${fmt(reff, 2)}</b><span>R efektif awal</span></div><div><b class="bl">${fmt(tot * 100, 1)}%</b><span>pernah ikut menyebar</span></div><div><b>${pk > .0011 ? "hari " + fmt(pd, 0) : "–"}</b><span>puncak (${fmt(pk * 100, 1)}% sedang menyebar)</span></div><div><b>${R0 > 1 ? fmt((1 - 1 / R0) * 100, 0) + "%" : "0%"}</b><span>ambang kekebalan kelompok</span></div>`;
  }
  ["r", "d", "k"].forEach(id => $("#" + id).addEventListener("input", draw));
  fontsReady(draw);
})();
