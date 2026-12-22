/* StatVille · Topik 41: entropi dan waktu tebak. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, hand } = SV, c = $("#dC"), x = c.getContext("2d"), J = { a: [10, "angka"], h: [26, "huruf kecil"], c: [94, "campuran"], k: [7776, "kata acak"] }; let jn = "a";
  const T = [[1, "1 detik"], [3600, "1 jam"], [3.15e7, "1 tahun"], [3.15e9, "100 th"], [4.35e17, "umur alam semesta"]];
  const lama = d => d < 1 ? "< 1 detik" : d < 60 ? fmt(d) + " detik" : d < 3600 ? fmt(d / 60) + " menit" : d < 86400 ? fmt(d / 3600) + " jam" : d < 3.15e7 ? fmt(d / 86400) + " hari" : d < 3.15e13 ? fmt(d / 3.15e7) + " tahun" : "> 1 juta tahun";
  const jalan = geser({ p: v => v + (jn === "k" ? " kata" : " karakter"), v: v => "10 pangkat " + v + " per detik" }, v => {
    const bit = v.p * Math.log2(J[jn][0]), lg = bit * Math.log10(2) - Math.log10(2) - v.v, X = z => 40 + SV.clamp((z + 6) / 30, 0, 1) * 480;
    x.clearRect(0, 0, c.width, c.height); hand(x, "rata-rata waktu sampai tertebak", 280, 34, "#6B7280", 22, "center"); x.fillStyle = "#EEF2F7"; x.fillRect(40, 130, 480, 44); x.fillStyle = lg < 7.5 ? "#F59E0B" : "#2563EB"; x.fillRect(40, 130, X(lg) - 40, 44);
    T.forEach(([d, n], i) => { const a = X(Math.log10(d)), at = i % 2; x.strokeStyle = "#6B7280"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(a, 122); x.lineTo(a, 182); x.stroke(); hand(x, n, a, at ? 204 : 112, "#3A3A3A", 18, "center"); });
    kv([[fmt(bit) + " bit", "entropi", "bl"], ["10^" + fmt(bit * Math.log10(2)), "banyak kemungkinan"], [lama(10 ** lg), "rata-rata waktu tebak", lg < 7.5 ? "or" : "gr"]]);
  });
  SV.seg("#jn", v => { jn = v; jalan(); });
})();
