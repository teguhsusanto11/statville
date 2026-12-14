/* StatVille · Topik 29: rating Elo dan matchmaking. Simulasi. */
(function () {
  "use strict";
  const { $, fmt, gauss, axes, hand, fontsReady } = SV;
  const P = (a, b) => 1 / (1 + 10 ** ((b - a) / 400));
  const c = $("#dC"), x = c.getContext("2d"); let hist = [1000], wins = 0, games = 0;
  function play(n) {
    const sk = +$("#s").value, K = +$("#k").value;
    for (let i = 0; i < n; i++) {
      const r = hist[hist.length - 1], opR = r + 40 * gauss(), opS = opR + 60 * gauss();
      const win = Math.random() < P(sk, opS), e = P(r, opR), nr = r + K * ((win ? 1 : 0) - e);
      hist.push(nr); games++; if (win) wins++;
      $("#last").innerHTML = `Laga terakhir: lawan rating ${fmt(opR, 0)}, peluang menang menurut rating ${fmt(e * 100, 0)}%. Kamu <b>${win ? "menang" : "kalah"}</b>, rating ${win ? "+" : ""}${fmt(nr - r, 1)}.`;
    }
    draw();
  }
  function draw() {
    const sk = +$("#s").value; $("#sO").textContent = sk; $("#kO").textContent = $("#k").value;
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const n = Math.max(20, hist.length - 1), lo = Math.min(600, ...hist) - 50, hi = Math.max(1600, ...hist) + 50;
    const { X, Y } = axes(x, { w, h, L: 50, R: 14, T: 16, B: 34, x0: 0, x1: n, y0: lo, y1: hi, yt: [600, 800, 1000, 1200, 1400, 1600], xt: [0, Math.round(n / 2), n] });
    x.strokeStyle = "#F59E0B"; x.setLineDash([7, 5]); x.lineWidth = 2; x.beginPath(); x.moveTo(X(0), Y(sk)); x.lineTo(X(n), Y(sk)); x.stroke(); x.setLineDash([]);
    hand(x, "kemampuan asli", X(n) - 4, Y(sk) - 8, "#B45309", 19, "right");
    x.strokeStyle = "#2563EB"; x.lineWidth = 3; x.beginPath(); hist.forEach((r, i) => i ? x.lineTo(X(i), Y(r)) : x.moveTo(X(i), Y(r))); x.stroke();
    hand(x, "laga ke-", w / 2, h - 2, "#6B7280", 18, "center");
    const r = hist[hist.length - 1];
    $("#dK").innerHTML = `<div><b class="bl">${fmt(r, 0)}</b><span>ratingmu</span></div><div><b>${games}</b><span>laga</span></div><div><b>${games ? fmt(wins / games * 100, 0) + "%" : "–"}</b><span>win rate</span></div>`;
  }
  $("#p1").onclick = () => play(1); $("#p20").onclick = () => play(20);
  $("#rst").onclick = () => { hist = [1000]; wins = 0; games = 0; $("#last").textContent = ""; draw(); };
  ["s", "k"].forEach(id => $("#" + id).addEventListener("input", draw));
  fontsReady(draw);
})();
