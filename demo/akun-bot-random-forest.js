/* StatVille · Topik 28: akurasi suara terbanyak (pohon dengan kesalahan berkorelasi). Ilustrasi. */
(function () {
  "use strict";
  const { $, fmt, axes, hand, fontsReady } = SV;
  const c = $("#dC"), x = c.getContext("2d"), NS = [1, 3, 11, 31, 101, 301, 1001, 3001];
  const LF = [0]; for (let i = 1; i <= 1002; i++) LF.push(LF[i - 1] + Math.log(i)); const lgam = z => LF[z - 1];
  function major(p, n) { let s = 0; for (let k = Math.ceil((n + 1) / 2); k <= n; k++) s += Math.exp(lgam(n + 1) - lgam(k + 1) - lgam(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p)); return Math.min(1, s); }
  // korelasi ρ: dengan peluang ρ semua pohon mengikuti satu "pohon bersama", selebihnya bebas
  const acc = (p, n, r) => r * p + (1 - r) * major(p, Math.min(n, 1001));
  function draw() {
    const p = +$("#p").value / 100, n = NS[+$("#n").value], r = +$("#r").value / 100;
    $("#pO").textContent = fmt(p * 100) + "%"; $("#nO").textContent = n; $("#rO").textContent = fmt(r * 100) + "%";
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 44, R: 14, T: 16, B: 34, x0: 0, x1: 6, y0: .5, y1: 1, xt: [0, 1, 2, 3, 4, 5, 6], xf: v => NS[v], yt: [.5, .6, .7, .8, .9, 1], yf: v => fmt(v * 100) + "%" });
    [[0, "#8DA9C4", "kesalahan tidak terkait"], [r, "#2563EB", "kemiripan " + fmt(r * 100) + "%"]].forEach(([rr, col, nm], j) => {
      x.strokeStyle = col; x.lineWidth = j ? 3.5 : 2; x.setLineDash(j ? [] : [6, 5]); x.beginPath(); NS.slice(0, 7).forEach((m, i) => { const v = acc(p, m, rr); i ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v)); }); x.stroke(); x.setLineDash([]);
      hand(x, "— " + nm, w - 200, 34 + j * 24, col, 19);
    });
    const a = acc(p, n, r); x.fillStyle = "#F59E0B"; x.beginPath(); x.arc(X(+$("#n").value), Y(a), 8, 0, 7); x.fill();
    hand(x, "jumlah penilai (skala log)", w / 2, h - 2, "#6B7280", 18, "center");
    $("#dK").innerHTML = `<div><b>${fmt(p * 100)}%</b><span>ketepatan 1 penilai</span></div><div><b class="bl">${fmt(a * 100, 1)}%</b><span>ketepatan ${n} penilai (suara terbanyak)</span></div>`;
  }
  ["p", "n", "r"].forEach(id => $("#" + id).addEventListener("input", draw));
  fontsReady(draw);
})();
