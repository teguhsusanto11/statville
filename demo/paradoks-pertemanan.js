/* StatVille · Topik 64: paradoks pertemanan. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const N = 50; let benih = 3, pilih = -1, P = [], A = [], v0;
  const buat = v => { const u = rng(benih), s = v.s / 10; A = Array.from({ length: N }, () => new Set()); const g = (a, b) => { A[a].add(b); A[b].add(a); }; for (let i = 0; i <= v.m; i++) for (let j = 0; j < i; j++) g(i, j);
    for (let i = v.m + 1; i < N; i++) while (A[i].size < v.m) { const W = Array.from({ length: i }, (_, j) => A[i].has(j) ? 0 : A[j].size ** s), T = W.reduce((a, b) => a + b); let r = u() * T, k = 0; while (k < i - 1 && (r -= W[k]) >= 0) k++; if (!A[i].has(k)) g(i, k); }
    P = A.map(() => [u() * w, u() * h]); for (let t = 0; t < 220; t++) { const F = P.map(([a, b]) => [(w / 2 - a) * .012, (h / 2 - b) * .02]); for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { const a = P[i][0] - P[j][0], b = P[i][1] - P[j][1], d = Math.hypot(a, b) + .1, k = 2800 / d / d - (A[i].has(j) ? d * .006 : 0); F[i][0] += a / d * k * 1.4; F[i][1] += b / d * k; F[j][0] -= a / d * k * 1.4; F[j][1] -= b / d * k; } P = P.map((p, i) => [clamp(p[0] + clamp(F[i][0], -12, 12), 18, w - 18), clamp(p[1] + clamp(F[i][1], -12, 12), 18, h - 18)]); } };
  const gambar = () => { const D = A.map(a => a.size), M = A.map(a => [...a].reduce((s, j) => s + D[j], 0) / a.size), kalah = D.map((d, i) => d < M[i]); x.clearRect(0, 0, w, h);
    A.forEach((a, i) => a.forEach(j => { if (j < i) { const t = pilih === i || pilih === j; x.strokeStyle = t ? "#2563EB" : "rgba(107,114,128,.25)"; x.lineWidth = t ? 2.4 : 1; x.beginPath(); x.moveTo(...P[i]); x.lineTo(...P[j]); x.stroke(); } }));
    P.forEach(([a, b], i) => { x.fillStyle = kalah[i] ? "#8DA9C4" : "#F59E0B"; x.beginPath(); x.arc(a, b, 5 + Math.sqrt(D[i]) * 2.2, 0, 7); x.fill(); if (i === pilih) { x.strokeStyle = "#13315C"; x.lineWidth = 3; x.stroke(); } if (D[i] > 9 || i === pilih) { x.font = "600 12px Inter"; x.textAlign = "center"; x.fillStyle = "#13315C"; x.fillText(D[i], a, b + 4); } });
    const mu = D.reduce((a, b) => a + b) / N, q = D.reduce((a, b) => a + b * b, 0) / N / mu; const K = [[fmt(kalah.filter(Boolean).length / N * 100) + "%", "akun yang kalah dari rata-rata temannya (biru muda)", "bl"], [fmt(mu, 1), "rata-rata teman seorang akun"], [fmt(q, 1), "rata-rata teman dari seorang teman", "or"]]; if (pilih >= 0) K.push([D[pilih] + " lawan " + fmt(M[pilih], 1), "akun yang kamu klik, dan rata-rata temannya", kalah[pilih] ? "bl" : "or"]); kv(K); };
  const jalan = geser({ s: v => v ? fmt(v / 10, 1) : "tidak peduli", m: v => v + " teman" }, v => { v0 = v; pilih = -1; buat(v); gambar(); });
  c.addEventListener("click", e => { const r = c.getBoundingClientRect(), a = (e.clientX - r.left) * w / r.width, b = (e.clientY - r.top) * h / r.height; let m = 26; pilih = -1; P.forEach((p, i) => { const d = Math.hypot(p[0] - a, p[1] - b); if (d < m) { m = d; pilih = i; } }); gambar(); });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
