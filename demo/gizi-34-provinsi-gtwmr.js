/* StatVille · Topik 121: regresi berbobot ruang dan waktu untuk satu provinsi, dihitung langsung dari data panelnya. */
(async function () {
  "use strict";
  const { $, fmt, kv, geser, seg, hand } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const [csv, peta] = await Promise.all([fetch("../data/gizi_34_provinsi.csv").then(r => r.text()), fetch("../data/peta_34_provinsi.json").then(r => r.json())]);
  const [K, ...R] = csv.trim().split("\n").map(b => b.split(",")), N = R.length, TH = [...new Set(R.map(r => +r[1]))], SAN = K.indexOf("sanitasi") - 6;
  const X = R.map(r => [1, ...r.slice(7).map(Number)]), y = R.map(r => +r[4]), P = X[0].length, bentuk = Object.entries(peta).map(([n, d]) => [n, new Path2D(d)]);
  const jarak = (a, b) => Math.hypot(R[a][2] - R[b][2], R[a][3] - R[b][3]), selang = (a, b) => Math.abs(R[a][1] - R[b][1]);
  const bobot = (a, b, s, t) => Math.exp(-.5 * (jarak(a, b) / s) ** 2) * Math.exp(-.5 * (selang(a, b) / t) ** 2);
  /* selesaikan A b = r dan A c = xz sekaligus (eliminasi Gauss) */
  function lokal(z, s, t) {
    const A = Array.from({ length: P }, () => new Float64Array(P + 2));
    for (let j = 0; j < N; j++) { const v = bobot(z, j, s, t); if (v < 1e-14) continue; for (let a = 0; a < P; a++) { const u = v * X[j][a]; for (let b = 0; b < P; b++) A[a][b] += u * X[j][b]; A[a][P] += u * y[j]; } }
    for (let a = 0; a < P; a++) A[a][P + 1] = X[z][a];
    for (let k = 0; k < P; k++) {
      let m = k; for (let r = k + 1; r < P; r++) if (Math.abs(A[r][k]) > Math.abs(A[m][k])) m = r;
      [A[k], A[m]] = [A[m], A[k]];
      for (let r = 0; r < P; r++) if (r !== k) { const f = A[r][k] / A[k][k]; for (let q = k; q < P + 2; q++) A[r][q] -= f * A[k][q]; }
    }
    const B = A.map((r, k) => r[P] / r[k]), tuas = A.reduce((n, r, k) => n + X[z][k] * r[P + 1] / r[k], 0);
    return { B, sisa: (y[z] - B.reduce((n, b, k) => n + b * X[z][k], 0)) / (1 - tuas) };      // sisa kalau baris z disembunyikan
  }
  const S = v => v > 30 ? 1e6 : v, T = v => v > 10 ? 1e6 : v; let pilih = "DI Yogyakarta", ingat = {};
  const jalan = geser({ s: v => v > 30 ? "seluruh Indonesia" : v + "° (± " + fmt(v * 111) + " km)", w: v => v > 10 ? "semua tahun sama" : v + " tahun", t: v => TH[v] }, v => {
    const s = S(v.s), t = T(v.w), z = R.findIndex(r => r[0] === pilih && +r[1] === TH[v.t]), k = v.s + "|" + v.w, bw = {};
    R.forEach((r, j) => { if (+r[1] === TH[v.t]) bw[r[0]] = bobot(z, j, s, t); });
    if (!(k in ingat)) ingat[k] = Math.sqrt(R.reduce((n, _, j) => n + lokal(j, s, t).sisa ** 2, 0) / N);
    x.clearRect(0, 0, w, h); x.save(); x.scale(w / 470, w / 470);
    bentuk.forEach(([n, d]) => { const b = bw[n]; x.fillStyle = `rgb(${[37, 99, 235].map((q, i) => Math.round([238, 241, 245][i] + (q - [238, 241, 245][i]) * b)).join()})`; x.fill(d); x.strokeStyle = n === pilih ? "#F59E0B" : "#9CA3AF"; x.lineWidth = n === pilih ? 1.8 : .4; x.stroke(d); }); x.restore();
    hand(x, "semakin biru, semakin didengar saat menghitung " + pilih, 10, 248, "#13315C", 20); hand(x, "sanitasi naik 1 poin → stunting " + (lokal(z, s, t).B[SAN] < 0 ? "turun " : "naik ") + fmt(Math.abs(lokal(z, s, t).B[SAN]), 2) + " poin", 10, 280, "#B45309", 22);
    const n = R.reduce((q, _, j) => q + bobot(z, j, s, t), 0);
    kv([[fmt(Math.round(lokal(z, s, t).B[SAN] * 100) / 100 + 0, 2), "koefisien sanitasi di " + pilih + " " + TH[v.t], "bl"], [fmt(n, 0) + " dari 170", "jumlah bobot, kira-kira banyak baris yang didengar"], [fmt(ingat[k], 2) + " poin", "meleset pada baris yang disembunyikan, 34 provinsi", "or"]]);
  });
  seg("#pr", v => { pilih = v; jalan(); });
})();
