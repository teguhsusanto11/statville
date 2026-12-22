/* StatVille · Topik 44: meratakan histogram foto. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d"), W = 170, H = 120, u = rng(44), F = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let v = 70 + 22 * Math.sin(i / 14) + 18 * j / H; if (i > 108 && i < 160 && j > 12 && j < 72) v = 0; const w = (i - 58) ** 2 + (j - 46) ** 2 < 361; if (((i - 58) / 36) ** 2 + ((j - 116) / 46) ** 2 < 1) v = 105; if (w) v = 140; if ((i - 51) ** 2 + (j - 43) ** 2 < 8 || (i - 65) ** 2 + (j - 43) ** 2 < 8) v = 95; F.push([v, u.n() * 3]); }
  geser({ g: v => v + "%", k: v => v + "%" }, v => {
    const f = F.map(([z, n]) => SV.clamp(Math.round(z ? z * (1 - v.g / 100) + n : 225 + n), 0, 255)), h = new Array(256).fill(0); f.forEach(z => h[z]++); let s = 0; const cdf = h.map(z => (s += z) / f.length);
    const b = f.map(z => Math.round(z + (cdf[z] * 255 - z) * v.k / 100)), h2 = new Array(256).fill(0); b.forEach(z => h2[z]++);
    x.clearRect(0, 0, c.width, c.height); const lukis = (a, ox) => { const m = document.createElement("canvas"); m.width = W; m.height = H; const q = m.getContext("2d"), d = q.createImageData(W, H); a.forEach((z, i) => { d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = z; d.data[i * 4 + 3] = 255; }); q.putImageData(d, 0, 0); x.drawImage(m, ox, 30, 260, 184); };
    lukis(f, 10); lukis(b, 290); hand(x, "sebelum", 140, 22, "#3A3A3A", 22, "center"); hand(x, "sesudah", 420, 22, "#3A3A3A", 22, "center");
    [[h, 10], [h2, 290]].forEach(([a, ox]) => { const g = Array.from({ length: 32 }, (_, i) => a.slice(i * 8, i * 8 + 8).reduce((p, q) => p + q, 0)), m = Math.max(...g); x.fillStyle = "#2563EB"; g.forEach((z, i) => x.fillRect(ox + i * 8.1, 320 - z / m * 88, 7, z / m * 88)); hand(x, "gelap", ox, 340, "#6B7280", 17); hand(x, "terang", ox + 258, 340, "#6B7280", 17, "right"); });
    const rt = a => a.reduce((p, q) => p + q, 0) / a.length, at = (a, i, j) => { let t = 0, n = 0; for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) if (p * p + q * q < 6) { t += a[(j + q) * W + i + p]; n++; } return t / n; }, beda = a => at(a, 58, 54) - at(a, 51, 43);
    kv([[fmt(rt(f)) + " → " + fmt(rt(b)), "rata-rata kecerahan (0 sampai 255)", "bl"], [fmt(beda(f)) + " → " + fmt(beda(b)), "beda terang wajah dan mata", "gr"]]);
  });
})();
