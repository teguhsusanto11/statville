/* StatVille · Topik 114: SVM linear dan SVM kernel. Mangganya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp, titik, lin, kotak } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const jum = a => a.reduce((s, v) => s + v, 0), rata = a => jum(a) / a.length, BIRU = "#2563EB", NAVY = "#13315C", KUN = "#F59E0B", ABU = "#9CA3AF", TEKS = "#6B7280", HIJ = "#0F766E";
  let cara = "l"; const Gm = [.02, .05, .1, .3, 1, 3, 10, 30, 100], mg = (n, u) => Array.from({ length: n }, () => { const a = 10 * u(), b = 10 * u(); return [a, b, ((a - 5) / 2.8) ** 2 + ((b - 5.5) / 3.2) ** 2 + .15 * u.n() < 1 ? 1 : -1]; }), u0 = rng(114), D = mg(140, u0), T = mg(1500, u0), n = D.length;
  const jalan = geser({ g: v => fmt(Gm[v], 2) }, v => {
    const g = Gm[v.g], z = q => (q - 5) / 3, k = cara === "l" ? (a, b) => z(a[0]) * z(b[0]) + z(a[1]) * z(b[1]) + 1 : (a, b) => Math.exp(-g * ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / 9) + 1, K = D.map(a => D.map(b => k(a, b))), al = Array(n).fill(0), F = Array(n).fill(0);
    for (let t = 0; t < 60; t++) for (let i = 0; i < n; i++) { const b = clamp(al[i] + (1 - D[i][2] * F[i]) / K[i][i], 0, 3), e = (b - al[i]) * D[i][2]; if (e) { for (let j = 0; j < n; j++) F[j] += e * K[i][j]; al[i] = b; } }
    const S = D.map((d, i) => [d, al[i] * d[2]]).filter(q => q[1]), f = p => S.reduce((s, [d, a]) => s + a * k(p, d), 0), benar = L => rata(L.map(d => f(d) * d[2] > 0 ? 1 : 0)), pas = T.filter(d => d[2] === 1); x.clearRect(0, 0, w, h); const X = q => 40 + q / 10 * 440, Y = q => 340 - q / 10 * 320, N = 50;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = [(i + .5) / N * 10, (j + .5) / N * 10]; kotak(x, X(i / N * 10), Y((j + 1) / N * 10), 440 / N + .6, 320 / N + .6, f(p) > 0 ? "#DBEAFE" : "#F3F4F6"); } D.forEach(d => titik(x, X(d[0]), Y(d[1]), 5, d[2] === 1 ? BIRU : KUN)); hand(x, "kekerasan: lembek ke keras", 260, 364, TEKS, 19, "center"); hand(x, "biru pas matang, kuning mentah atau kematangan", 40, 390, TEKS, 18); x.save(); x.translate(26, 180); x.rotate(-Math.PI / 2); hand(x, "warna kulit", 0, 0, TEKS, 19, "center"); x.restore();
    kv([[pct(benar(T), 0), "benar di mangga baru", "bl"], [pct(rata(pas.map(d => f(d) > 0 ? 1 : 0)), 0), "mangga pas matang yang dikenali"], [pct(benar(D), 0), "benar di mangga yang dipelajari"]]);
  }); seg("#jk", v => { cara = v; jalan(); });
})();
