/* StatVille · Topik 17: menumpuk frame (rata-rata vs median). Simulasi. */
(function () {
  "use strict";
  const { $, fmt, gauss, fontsReady } = SV;
  const W = 80, H = 60, N = 64, c = $("#dC"), x = c.getContext("2d");
  const asli = new Float32Array(W * H);
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) asli[yy * W + xx] = 20 + 15 * yy / H;
  [[5, 15, 35], [25, 12, 45], [42, 18, 30], [62, 12, 40]].forEach(([x0, w, h]) => {
    for (let yy = H - h; yy < H; yy++) for (let xx = x0; xx < x0 + w; xx++) asli[yy * W + xx] = 35;
    for (let yy = H - h + 3; yy < H; yy += 6) for (let xx = x0 + 2; xx < x0 + w - 2; xx += 4) { asli[yy * W + xx] = 90; asli[yy * W + xx + 1] = 90; }
  });
  const fr = []; for (let k = 0; k < N; k++) { const f = new Float32Array(W * H); for (let i = 0; i < W * H; i++) f[i] = asli[i] + 25 * gauss(); fr.push(f); }
  for (let xx = 0; xx < W; xx++) for (let yy = 20; yy < 24; yy++) fr[1][yy * W + xx] = 255;
  let mode = "mean"; const ns = [1, 2, 4, 8, 16, 32, 64];
  const img = x.createImageData(W, H), tmp = new Float32Array(64);
  function draw() {
    const n = ns[+$("#n").value]; $("#nO").textContent = n;
    const out = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) {
      if (mode === "mean") { let s = 0; for (let k = 0; k < n; k++) s += fr[k][i]; out[i] = s / n; }
      else { for (let k = 0; k < n; k++) tmp[k] = fr[k][i]; const a = Array.from(tmp.subarray(0, n)).sort((p, q) => p - q); out[i] = n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }
    }
    let se = 0; for (let i = 0; i < W * H; i++) { se += (out[i] - asli[i]) ** 2; const v = Math.max(0, Math.min(255, out[i] * 2.1)); img.data[4 * i] = v; img.data[4 * i + 1] = v; img.data[4 * i + 2] = Math.min(255, v * 1.08); img.data[4 * i + 3] = 255; }
    const o = document.createElement("canvas"); o.width = W; o.height = H; o.getContext("2d").putImageData(img, 0, 0);
    x.imageSmoothingEnabled = false; x.drawImage(o, 0, 0, c.width, c.height);
    const sd = Math.sqrt(se / (W * H)), psnr = 10 * Math.log10(255 * 255 / (se / (W * H)));
    $("#dK").innerHTML = `<div><b class="or">${fmt(sd, 1)}</b><span>noise (sd)</span></div><div><b>${fmt(25 / Math.sqrt(n), 1)}</b><span>teori 25/√${n}</span></div><div><b class="bl">${fmt(psnr, 1)} dB</b><span>PSNR</span></div>`;
  }
  $("#n").addEventListener("input", draw);
  $("#mMean").addEventListener("click", () => { mode = "mean"; $("#mMean").classList.add("pri"); $("#mMed").classList.remove("pri"); draw(); });
  $("#mMed").addEventListener("click", () => { mode = "med"; $("#mMed").classList.add("pri"); $("#mMean").classList.remove("pri"); draw(); });
  fontsReady(draw);
})();
