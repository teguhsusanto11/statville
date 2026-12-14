/* StatVille · Topik 30: kurva lupa dan pengulangan berjarak. Ilustrasi. */
(function () {
  "use strict";
  const { $, fmt, axes, hand, fontsReady } = SV;
  const c = $("#dC"), x = c.getContext("2d");
  function draw() {
    let S = +$("#s").value / 10; const a = +$("#a").value / 100, m = +$("#m").value / 10;
    $("#sO").textContent = fmt(S, 1); $("#aO").textContent = fmt(a * 100) + "%"; $("#mO").textContent = fmt(m, 1) + "×";
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 44, R: 14, T: 16, B: 34, x0: 0, x1: 30, y0: 0, y1: 1, xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, .25, .5, .75, 1], yf: v => fmt(v * 100) + "%" });
    x.strokeStyle = "#F59E0B"; x.setLineDash([7, 5]); x.lineWidth = 2; x.beginPath(); x.moveTo(X(0), Y(a)); x.lineTo(X(30), Y(a)); x.stroke(); x.setLineDash([]);
    x.strokeStyle = "#CBD5E1"; x.lineWidth = 2; x.beginPath(); for (let t = 0; t <= 30; t += .1) { const v = Math.exp(-t / S); t ? x.lineTo(X(t), Y(v)) : x.moveTo(X(t), Y(v)); } x.stroke();
    let t0 = 0, rev = []; x.strokeStyle = "#2563EB"; x.lineWidth = 3; x.beginPath(); x.moveTo(X(0), Y(1));
    for (let t = 0; t <= 30; t += .02) { const v = Math.exp(-(t - t0) / S); if (v <= a) { x.lineTo(X(t), Y(v)); rev.push(t); t0 = t; S *= m; x.lineTo(X(t), Y(1)); } else x.lineTo(X(t), Y(v)); }
    x.stroke(); rev.forEach(t => { x.fillStyle = "#13315C"; x.beginPath(); x.arc(X(t), Y(1), 4, 0, 7); x.fill(); });
    hand(x, "tanpa mengulang", X(4), Y(Math.exp(-4 / (+$("#s").value / 10))) + 22, "#94A3B8", 18); hand(x, "ambang", X(30) - 4, Y(a) - 8, "#B45309", 18, "right"); hand(x, "hari", w - 40, h - 2, "#6B7280", 18);
    const gaps = rev.map((t, i) => t - (i ? rev[i - 1] : 0));
    $("#dK").innerHTML = `<div><b class="bl">${rev.length}</b><span>pengulangan dalam 30 hari</span></div><div><b>${gaps.slice(0, 4).map(g => fmt(g, 1)).join(" → ")}${gaps.length > 4 ? " → …" : ""}</b><span>jarak antarpengulangan (hari)</span></div><div><b class="gr">${fmt(Math.exp(-(37 - t0) / S) * 100, 0)}%</b><span>peluang ingat seminggu setelah hari ke-30</span></div>`;
  }
  ["s", "a", "m"].forEach(id => $("#" + id).addEventListener("input", draw));
  fontsReady(draw);
})();
