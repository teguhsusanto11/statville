/* StatVille · Topik 16: filter Kalman (per sumbu, model kecepatan konstan). Simulasi. */
(function () {
  "use strict";
  const { $, fmt, gauss, hand, fontsReady } = SV;
  const c = $("#dC"), x = c.getContext("2d"); let path = [], meas = [];
  function walk() {
    path = []; let px = 0, py = 0;
    for (let t = 0; t < 200; t++) { const vx = t < 100 ? 1.4 : 0.3, vy = t < 100 ? 0.2 : 1.3; px += vx; py += vy; path.push([px, py]); }
    newMeas();
  }
  function newMeas() {
    const n = +$("#n").value, j = +$("#j").value / 100;
    meas = path.map(([a, b]) => { let u = a + n * gauss(), v = b + n * gauss(); if (Math.random() < j) { u += 30 * gauss(); v += 30 * gauss(); } return [u, v]; });
    draw();
  }
  function kalman() {
    const n = +$("#n").value, trust = +$("#t").value / 100;
    const R = n * n, q = R * (trust / (1 - trust)) ** 2 / 25; // kepercayaan → noise proses
    const out = [];
    const ax = [0, 1].map(i => ({ p: meas[0][i], v: 0, P: [[100, 0], [0, 10]] }));
    meas.forEach(z => {
      const pt = [];
      ax.forEach((s, i) => {
        s.p += s.v; const P = s.P; // tebak
        const P00 = P[0][0] + 2 * P[0][1] + P[1][1] + q, P01 = P[0][1] + P[1][1], P11 = P[1][1] + q;
        const S = P00 + R, res = z[i] - s.p;
        s.P = [[P00, P01], [P01, P11]]; s.res = res; s.S = S;
      });
      const d2 = ax.reduce((m, s) => m + s.res * s.res / s.S, 0);
      ax.forEach(s => {
        if (d2 < 13.8) { const P = s.P, K0 = P[0][0] / s.S, K1 = P[0][1] / s.S; s.p += K0 * s.res; s.v += K1 * s.res; s.P = [[(1 - K0) * P[0][0], (1 - K0) * P[0][1]], [P[0][1] - K1 * P[0][0], P[1][1] - K1 * P[0][1]]]; s.K = K0; }
        pt.push(s.p);
      });
      out.push(pt);
    });
    return { out, K: ax[0].K || 0 };
  }
  function draw() {
    $("#nO").textContent = "±" + $("#n").value + " m"; $("#jO").textContent = $("#j").value + "%"; $("#tO").textContent = $("#t").value + "%";
    const { out, K } = kalman(); const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const X = v => 30 + (v + 20) / 240 * (w - 60), Y = v => h - 30 - (v + 20) / 200 * (h - 60);
    x.fillStyle = "rgba(107,114,128,.55)"; meas.forEach(([a, b]) => { x.beginPath(); x.arc(X(a), Y(b), 2.6, 0, 7); x.fill(); });
    const line = (pts, col, wd) => { x.strokeStyle = col; x.lineWidth = wd; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.stroke(); };
    line(path, "#1F2937", 2); line(out, "#2563EB", 3);
    hand(x, "start", X(0) - 10, Y(0) + 24, "#6B7280", 18); hand(x, "finish", X(path[199][0]) - 60, Y(path[199][1]) - 8, "#6B7280", 18);
    const rm = a => Math.sqrt(a.reduce((m, p, i) => m + (p[0] - path[i][0]) ** 2 + (p[1] - path[i][1]) ** 2, 0) / a.length);
    $("#dK").innerHTML = `<div><b class="or">${fmt(rm(meas), 1)} m</b><span>error GPS mentah</span></div><div><b class="bl">${fmt(rm(out), 1)} m</b><span>error setelah Kalman</span></div><div><b>${fmt(K, 2)}</b><span>Kalman gain akhir</span></div>`;
  }
  $("#n").addEventListener("input", newMeas); $("#j").addEventListener("input", newMeas); $("#t").addEventListener("input", draw);
  $("#go").addEventListener("click", newMeas);
  walk(); fontsReady(draw);
})();
