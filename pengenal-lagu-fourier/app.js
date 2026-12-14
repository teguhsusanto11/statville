/* StatVille · Topik 27: dua nada + bising, spektrum DFT. Sintetis. */
(function () {
  "use strict";
  const { $, fmt, gauss, axes, hand, fontsReady } = SV;
  const sr = 4000, M = 1024, wc = $("#wC"), wx = wc.getContext("2d"), fc = $("#fC"), fx = fc.getContext("2d");
  const noise = Array.from({ length: M }, () => gauss());
  function draw() {
    const a = +$("#a").value, b = +$("#b").value, n = +$("#n").value / 100;
    $("#aO").textContent = a + " Hz"; $("#bO").textContent = b + " Hz"; $("#nO").textContent = fmt(n * 100) + "%";
    const s = new Float32Array(M); for (let i = 0; i < M; i++) { const t = i / sr; s[i] = Math.sin(2 * Math.PI * a * t) + .7 * Math.sin(2 * Math.PI * b * t) + n * 1.2 * noise[i]; }
    let w = wc.width, h = wc.height; wx.clearRect(0, 0, w, h);
    wx.strokeStyle = "#13315C"; wx.lineWidth = 1.6; wx.beginPath(); for (let i = 0; i < 240; i++) { const X = 10 + i / 240 * (w - 20), Y = h / 2 - s[i] * h / 8; i ? wx.lineTo(X, Y) : wx.moveTo(X, Y); } wx.stroke();
    hand(wx, "gelombang (60 milidetik pertama)", 14, 24, "#6B7280", 18);
    const K = 256, mag = new Float32Array(K);
    for (let k = 0; k < K; k++) { const f = k * 1000 / K; let re = 0, im = 0; for (let i = 0; i < M; i++) { const wdw = .5 - .5 * Math.cos(2 * Math.PI * i / (M - 1)), ph = 2 * Math.PI * f * i / sr; re += s[i] * wdw * Math.cos(ph); im -= s[i] * wdw * Math.sin(ph); } mag[k] = Math.sqrt(re * re + im * im); }
    const mx = Math.max(...mag); w = fc.width; h = fc.height; fx.clearRect(0, 0, w, h);
    const { X, Y } = axes(fx, { w, h, L: 16, R: 14, T: 16, B: 34, x0: 0, x1: 1000, y0: 0, y1: 1.1, xt: [0, 200, 400, 600, 800, 1000], xf: v => v + " Hz" });
    fx.fillStyle = "#2563EB"; for (let k = 0; k < K; k++) { const f = k * 1000 / K; fx.fillRect(X(f), Y(mag[k] / mx), Math.max(1.5, X(1000 / K) - X(0) - .5), Y(0) - Y(mag[k] / mx)); }
    const idx = Array.from(mag.keys()).sort((p, q) => mag[q] - mag[p]); const pk = [idx[0]]; for (const i of idx) { if (pk.every(p => Math.abs(p - i) > 6)) { pk.push(i); break; } }
    pk.forEach(k => { fx.fillStyle = "#F59E0B"; fx.beginPath(); fx.arc(X(k * 1000 / K), Y(mag[k] / mx) - 8, 6, 0, 7); fx.fill(); });
    hand(fx, "spektrum frekuensi (Fourier)", 20, 24, "#6B7280", 18);
    const found = pk.map(k => Math.round(k * 1000 / K)).sort((p, q) => p - q);
    $("#dK").innerHTML = `<div><b class="or">${found.join(" & ")} Hz</b><span>puncak yang ditemukan</span></div><div><b>${[a, b].sort((p, q) => p - q).join(" & ")} Hz</b><span>nada asli</span></div>`;
  }
  ["a", "b", "n"].forEach(id => $("#" + id).addEventListener("input", draw));
  fontsReady(draw);
})();
