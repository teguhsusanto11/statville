/* StatVille · Topik 89: suara mayoritas dan teorema juri Condorcet. Simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const pmf = (n, p) => { const R = [1]; for (let i = 0; i < n; i++) { const S = new Array(R.length + 1).fill(0); R.forEach((z, k) => { S[k] += z * (1 - p); S[k + 1] += z * p; }); R.splice(0, R.length, ...S); } return R; }, may = (n, p) => pmf(n, p).reduce((s, z, k) => s + (k > n / 2 ? z : 0), 0);
  geser({ n: v => v + " orang", p: v => v + "%", b: v => v + "%" }, v => {
    const p = v.p / 100 * (1 - v.b / 100) + .5 * v.b / 100, P = pmf(v.n, p), m = may(v.n, p), mx = Math.max(...P); x.clearRect(0, 0, w, h); hand(x, "Berapa orang yang menjawab benar?", 14, 26, "#3A3A3A", 22);
    const L = (w - 28) / (v.n + 1); P.forEach((z, k) => { const t = z / mx * 110; x.fillStyle = k > v.n / 2 ? "#2563EB" : "#F59E0B"; x.fillRect(14 + k * L + 1, 160 - t, Math.max(2, L - 3), t); if (v.n <= 15 || k % 5 === 0) { x.fillStyle = "#6B7280"; x.font = "12px Inter"; x.textAlign = "center"; x.fillText(k, 14 + (k + .5) * L, 176); } }); hand(x, "biru: mayoritas benar", w - 14, 26, "#2563EB", 19, "right");
    const Y = z => h - 34 - (z - 0) * (h - 34 - 216), X = z => 48 + (z - 1) / 40 * (w - 66); x.font = "12px Inter"; [0, .5, 1].forEach(z => { x.strokeStyle = "#E5E7EB"; x.lineWidth = 1; x.beginPath(); x.moveTo(48, Y(z)); x.lineTo(w - 18, Y(z)); x.stroke(); x.fillStyle = "#6B7280"; x.textAlign = "right"; x.fillText(z * 100 + "%", 42, Y(z) + 4); }); [1, 11, 21, 31, 41].forEach(z => { x.textAlign = "center"; x.fillText(z, X(z), h - 14); });
    x.strokeStyle = "#13315C"; x.lineWidth = 3; x.beginPath(); for (let n = 1; n <= 41; n += 2) x[n === 1 ? "moveTo" : "lineTo"](X(n), Y(may(n, p))); x.stroke(); x.fillStyle = "#F59E0B"; x.beginPath(); x.arc(X(v.n), Y(m), 8, 0, 7); x.fill(); hand(x, "keputusan benar menurut banyak orang", 52, 208, "#13315C", 20);
    kv([[fmt(m * 100, 1) + "%", "keputusan mayoritas yang benar", m > .95 ? "gr" : m < .5 ? "or" : "bl"], [fmt(p * 100, 1) + "%", "kemampuan satu orang rata-rata, setelah dicampur yang asal klik"], [fmt((m - p) * 100, 1) + " poin", "untung atau rugi dari bertanya ramai-ramai", m >= p ? "gr" : "or"]]);
  });
})();
