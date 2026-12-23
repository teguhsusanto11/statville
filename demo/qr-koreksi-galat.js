/* StatVille · Topik 82: koreksi galat dengan garis lurus. Penyederhanaan dari kode Reed-Solomon di QR. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let y = [], kunci = "";
  const jalan = geser({ a: v => v, b: v => v, n: v => v + " angka" }, v => {
    const kirim = Array.from({ length: v.n }, (_, i) => v.a + v.b * i); if (kunci !== [v.a, v.b, v.n].join()) { kunci = [v.a, v.b, v.n].join(); y = kirim.slice(); }
    let S = []; for (let i = 0; i < v.n; i++) for (let j = i + 1; j < v.n; j++) { const m = (y[j] - y[i]) / (j - i), q = y[i] - m * i, k = y.filter((z, l) => Math.abs(z - q - m * l) < 1e-9).length; S.push([k, m, q]); }
    S.sort((a, b) => b[0] - a[0]); const [k, m, q] = S[0], seri = S.some(s => s[0] === k && (Math.abs(s[1] - m) > 1e-9 || Math.abs(s[2] - q) > 1e-9)), batas = Math.floor((v.n - 2) / 2), rusak = y.filter((z, i) => z !== kirim[i]).length, pulih = !seri && m === v.b && q === v.a, ym = Math.max(...kirim, ...y) + 3; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 40, R: 18, T: 18, B: 46, x0: .5, x1: v.n + .5, y0: 0, y1: ym, xt: kirim.map((_, i) => i + 1), yt: [0, .25, .5, .75, 1].map(z => Math.round(ym * z)) });
    if (!seri) { x.strokeStyle = pulih ? "#2563EB" : "#F59E0B"; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X(.6), Y(q - .4 * m)); x.lineTo(X(v.n + .4), Y(q + (v.n - .6) * m)); x.stroke(); }
    y.forEach((z, i) => { const cocok = !seri && Math.abs(z - q - m * i) < 1e-9; if (!cocok && !seri) { x.strokeStyle = "#8DA9C4"; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(X(i + 1), Y(z)); x.lineTo(X(i + 1), Y(q + m * i)); x.stroke(); x.setLineDash([]); } x.fillStyle = z !== kirim[i] ? "#F59E0B" : i < 2 ? "#2563EB" : "#9CA3AF"; x.beginPath(); x.arc(X(i + 1), Y(z), 9, 0, 7); x.fill(); hand(x, z, X(i + 1), Y(z) - 14, "#3A3A3A", 21, "center"); });
    hand(x, "biru = pesan, abu-abu = cadangan, oranye = rusak", w / 2, h - 6, "#6B7280", 18, "center");
    kv([[rusak + " rusak", "batas yang pasti bisa dibetulkan: (" + v.n + " − 2) ÷ 2 = " + batas, rusak > batas ? "or" : "gr"], [seri ? "seri" : k + " dari " + v.n, seri ? "ada beberapa garis yang sama kuatnya, jadi tidak ada pemenang" : "titik yang cocok dengan garis terbaik", "bl"], [pulih ? kirim.slice(0, 2).join(" dan ") : "gagal", pulih ? "pesan yang berhasil dibaca" : "pesannya tidak kembali", pulih ? "gr" : "or"]]);
  });
  const acak = rng(82);
  $("#rs").addEventListener("click", () => { const L = y.map((_, i) => i).filter(i => y[i] === +$("#a").value + +$("#b").value * i); if (!L.length) return; const i = L[acak.i(L.length)]; let z; do z = acak.i(+$("#a").value + +$("#b").value * y.length + 3); while (z === y[i]); y[i] = z; jalan(); });
  $("#ul").addEventListener("click", () => { kunci = ""; jalan(); });
})();
