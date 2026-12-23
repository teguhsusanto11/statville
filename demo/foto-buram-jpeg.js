/* StatVille · Topik 83: DCT dan pembulatan pada potongan 8 x 8. Fotonya gambar buatan. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const N = 64, Q0 = [16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99];
  const C = Array.from({ length: 8 }, (_, k) => Array.from({ length: 8 }, (_, i) => Math.cos(Math.PI * (2 * i + 1) * k / 16) / 2 * (k ? 1 : Math.SQRT1_2)));
  let jenis = "t"; const G = {};
  { const u = rng(83), k = document.createElement("canvas"); k.width = k.height = N; const g = k.getContext("2d", { willReadFrequently: true }); ["t", "l"].forEach(j => { if (j === "t") { g.fillStyle = "#f2f2f2"; g.fillRect(0, 0, N, N); g.fillStyle = "#181818"; g.font = "700 13px Arial"; g.fillText("Rp25.000", 3, 20); g.fillText("lunas ya", 3, 38); g.font = "9px Arial"; g.fillText("terima kasih", 3, 54); } else { const a = g.createLinearGradient(0, 0, 0, N); a.addColorStop(0, "#8c8c8c"); a.addColorStop(1, "#dcdcdc"); g.fillStyle = a; g.fillRect(0, 0, N, N); g.fillStyle = "#f8f8f8"; g.beginPath(); g.arc(46, 17, 8, 0, 7); g.fill(); g.fillStyle = "#555"; g.beginPath(); g.moveTo(0, 50); g.quadraticCurveTo(22, 34, 40, 52); g.quadraticCurveTo(52, 44, 64, 50); g.lineTo(64, 64); g.lineTo(0, 64); g.fill(); } const d = g.getImageData(0, 0, N, N).data; G[j] = Array.from({ length: N * N }, (_, i) => clamp(d[i * 4] + 2 * u.n(), 0, 255)); }); }
  const ubah = (B, balik) => { const T = new Array(64).fill(0), R = new Array(64).fill(0); for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) for (let i = 0; i < 8; i++) T[a * 8 + b] += (balik ? C[i][a] : C[a][i]) * B[i * 8 + b]; for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) for (let i = 0; i < 8; i++) R[a * 8 + b] += (balik ? C[i][b] : C[b][i]) * T[a * 8 + i]; return R; };
  const simpan = (f, q) => { const s = q < 50 ? 5000 / q : 200 - 2 * q, Q = Q0.map(z => clamp(Math.floor((z * s + 50) / 100), 1, 255)), o = new Array(N * N); let isi = 0; for (let r = 0; r < N; r += 8) for (let k = 0; k < N; k += 8) { const B = []; for (let i = 0; i < 64; i++) B.push(f[(r + (i >> 3)) * N + k + (i & 7)] - 128); const g = ubah(B).map((z, i) => Math.round(z / Q[i])); isi += g.filter(z => z).length; ubah(g.map((z, i) => z * Q[i]), true).forEach((z, i) => { o[(r + (i >> 3)) * N + k + (i & 7)] = clamp(Math.round(z + 128), 0, 255); }); } return [o, isi / 64]; };
  const kecil = f => f.map((_, i) => { const r = (i / N | 0) & ~1, k = i % N & ~1; return (f[r * N + k] + f[r * N + k + 1] + f[(r + 1) * N + k] + f[(r + 1) * N + k + 1]) / 4; });
  const t = document.createElement("canvas"); t.width = t.height = N; const tg = t.getContext("2d");
  const lukis = (f, px, p) => { const d = tg.createImageData(N, N); f.forEach((z, i) => { d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = z; d.data[i * 4 + 3] = 255; }); tg.putImageData(d, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(t, px, 40, p, p); };
  const jalan = geser({ q: v => v, k: v => v ? "ya, separuh" : "tidak", n: v => v + " kali" }, v => {
    const f = G[jenis]; let g = v.k ? kecil(f) : f, isi; for (let i = 0; i < v.n; i++) [g, isi] = simpan(g, v.q); x.clearRect(0, 0, w, h); const p = 262; lukis(f, 10, p); lukis(g, w - p - 10, p);
    hand(x, "asli", 10, 28, "#3A3A3A", 23); hand(x, "setelah dikirim", w - p - 10, 28, "#2563EB", 23); x.strokeStyle = "rgba(245,158,11,.9)"; x.lineWidth = 2; x.strokeRect(w - p - 10, 40, p / 8, p / 8); hand(x, "kotak oranye: satu potongan 8 × 8 piksel", w - 10, h - 10, "#B45309", 19, "right");
    const e = Math.sqrt(f.reduce((s, z, i) => s + (z - g[i]) ** 2, 0) / f.length);
    kv([[fmt(isi, 1) + " dari 64", "angka yang masih disimpan per potongan", "bl"], [fmt(e, 1), "rata-rata meleset per piksel (skala 0 sampai 255)", e > 12 ? "or" : "gr"]]);
  });
  seg("#jk", v => { jenis = v; jalan(); });
})();
