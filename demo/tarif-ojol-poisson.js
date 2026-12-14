/* StatVille · Topik 14: distribusi Poisson dan peluang kekurangan driver. Ilustrasi. */
(function () {
  "use strict";
  const { $, fmt, axes, hand, fontsReady } = SV;
  const c = $("#dC"), x = c.getContext("2d"); let rain = false;
  const pmf = (k, l) => { let lp = -l + k * Math.log(l); for (let i = 2; i <= k; i++) lp -= Math.log(i); return Math.exp(lp); };
  function draw() {
    let l = +$("#l").value, d = +$("#d").value;
    $("#lO").textContent = l; $("#dO").textContent = d;
    if (rain) { l = Math.round(l * 1.3); d = Math.floor(d * 0.85); }
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const K = Math.max(60, Math.ceil(Math.max(l + 5 * Math.sqrt(l), d + 15) / 20) * 20), ps = []; let mx = 0; for (let k = 0; k <= K; k++) { ps.push(pmf(k, l)); mx = Math.max(mx, ps[k]); }
    const { X, Y } = axes(x, { w, h, L: 20, R: 14, T: 20, B: 34, x0: 0, x1: K, y0: 0, y1: mx * 1.15, xt: Array.from({ length: K / 20 + 1 }, (_, i) => i * 20) });
    let pk = 0;
    for (let k = 0; k <= K; k++) { x.fillStyle = k > d ? "#2563EB" : "#C7D3E0"; if (k > d) pk += ps[k]; x.fillRect(X(k) - 1, Y(ps[k]), Math.max(1.5, X(1) - X(0) - 0.5), Y(0) - Y(ps[k])); }
    x.strokeStyle = "#13315C"; x.lineWidth = 2; x.setLineDash([7, 5]); x.beginPath(); x.moveTo(X(d + 0.5), 14); x.lineTo(X(d + 0.5), h - 34); x.stroke(); x.setLineDash([]);
    hand(x, d + " driver", X(d) + 6, 30, "#13315C", 20); hand(x, "jumlah order per 15 menit", w / 2, h - 4, "#6B7280", 18, "center");
    const m = pk > .9 ? 1.5 : pk > .5 ? 1.3 : pk > .2 ? 1.1 : 1.0;
    $("#dK").innerHTML = `<div><b>${l}</b><span>λ ${rain ? "(hujan)" : ""}</span></div><div><b class="bl">${fmt(pk * 100, pk < .01 ? 1 : 0)}%</b><span>P(order &gt; ${d} driver)</span></div><div><b class="${m > 1 ? "or" : "gr"}">${fmt(m, 1)}×</b><span>pengali tarif</span></div>`;
  }
  ["l", "d"].forEach(id => $("#" + id).addEventListener("input", draw));
  $("#rain").addEventListener("click", () => { rain = !rain; $("#rain").classList.toggle("pri", rain); draw(); });
  fontsReady(draw);
})();
