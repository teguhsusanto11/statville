/* StatVille · Topik 15: hukum Gutenberg-Richter. Wilayah simulasi. */
(function () {
  "use strict";
  const { $, fmt, axes, hand, fontsReady } = SV;
  const c = $("#dC"), x = c.getContext("2d");
  function draw() {
    const a = +$("#a").value / 10, b = +$("#b").value / 100, m = +$("#m").value / 10, y = +$("#y").value;
    $("#aO").textContent = fmt(a, 1); $("#bO").textContent = fmt(b, 2); $("#mO").textContent = "M" + fmt(m, 1); $("#yO").textContent = y + " th";
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 56, R: 14, T: 16, B: 34, x0: 3, x1: 9, y0: -3, y1: 5, xt: [3, 4, 5, 6, 7, 8, 9], xf: v => "M" + v, yt: [-3, -2, -1, 0, 1, 2, 3, 4, 5], yf: v => v >= 0 ? fmt(10 ** v) : "1/" + fmt(10 ** -v) });
    x.strokeStyle = "#2563EB"; x.lineWidth = 3; x.beginPath(); x.moveTo(X(3), Y(a - b * 3)); x.lineTo(X(9), Y(a - b * 9)); x.stroke();
    const lam = 10 ** (a - b * m);
    x.fillStyle = "#13315C"; x.beginPath(); x.arc(X(m), Y(Math.log10(lam)), 7, 0, 7); x.fill();
    hand(x, "gempa ≥ M per tahun (skala log)", 60, 14, "#6B7280", 18);
    const lamY = lam * y, p = 1 - Math.exp(-lamY);
    const per = lam >= 1 ? fmt(lam, lam < 10 ? 1 : 0) + " per tahun" : "1 tiap " + fmt(1 / lam, 1 / lam < 10 ? 1 : 0) + " tahun";
    $("#dK").innerHTML = `<div><b>${per}</b><span>rata-rata gempa ≥ M${fmt(m, 1)}</span></div><div><b class="bl">${fmt(p * 100, p < .1 ? 1 : 0)}%</b><span>peluang minimal 1 dalam ${y} tahun</span></div><div><b class="or">${fmt(10 ** b, 1)}×</b><span>lebih jarang tiap naik 1 M</span></div>`;
  }
  ["a", "b", "m", "y"].forEach(id => $("#" + id).addEventListener("input", draw));
  fontsReady(draw);
})();
