/* StatVille · Topik 59: like pertama dan guci Pólya. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let benih = 59; const H = "ABCDEFGH";
  const dunia = (u, s, b) => { const L = [1 + b, 1, 1, 1, 1, 1, 1, 1]; let T = 8 + b; for (let i = 0; i < 1000; i++) { let k; if (u() < s) { let r = u() * T; k = 0; while (k < 7 && (r -= L[k]) >= 0) k++; } else k = u.i(8); L[k]++; T++; } return L.map(z => z / T); };
  const jalan = geser({ s: v => v + "%", b: v => v + " like" }, v => {
    const u = rng(benih), D = Array.from({ length: 400 }, () => dunia(u, v.s / 100, v.b)), kw = (w - 66) / 8, kh = (h - 40) / 12; x.clearRect(0, 0, w, h);
    for (let k = 0; k < 8; k++) hand(x, H[k], 60 + kw * (k + .5), 22, "#3A3A3A", 21, "center");
    for (let i = 0; i < 12; i++) { const m = Math.max(...D[i]); hand(x, "dunia " + (i + 1), 4, 34 + kh * i + kh * .7, "#6B7280", 16); D[i].forEach((z, k) => { x.fillStyle = z === m ? "#2563EB" : `rgba(141,169,196,${clamp(z * 2.4, .06, .9)})`; x.fillRect(60 + kw * k + 1, 32 + kh * i, kw - 2, kh - 2); x.font = "600 13px Inter"; x.textAlign = "center"; x.fillStyle = z === m ? "#fff" : "#13315C"; x.fillText(fmt(z * 100) + "%", 60 + kw * (k + .5), 32 + kh * i + kh * .63); }); }
    kv([[fmt(D.reduce((a, d) => a + Math.max(...d), 0) / 4) + "%", "porsi like lagu pemenang (rata-rata 400 dunia)", "bl"], [fmt(D.filter(d => d[0] === Math.max(...d)).length / 4) + "%", "dunia yang dimenangkan lagu A", v.b ? "or" : ""], [fmt(D.reduce((a, d) => a + d[0], 0) / 4) + "%", "porsi rata-rata lagu A (kalau adil: 12,5%)"]]);
  });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
