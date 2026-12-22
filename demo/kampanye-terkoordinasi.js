/* StatVille · Topik 55: jaringan akun yang berbagi tautan sama. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const J = [5, 30, 60, 600, 3600, 86400], JT = ["5 detik", "30 detik", "1 menit", "10 menit", "1 jam", "1 hari"], S = [3, 20, 120, 900, 7200, 86400], ST = ["3 detik", "20 detik", "2 menit", "15 menit", "2 jam", "1 hari"], N = 150, K = 20, u = rng(55), mg = 604800;
  const biasa = []; for (let a = K; a < N; a++) for (let i = 0; i < 12; i++) biasa.push([Math.floor(40 * u() ** 2.2), u() * mg, a]); const mulai = Array.from({ length: 12 }, () => u() * mg * .8), ex = Array.from({ length: 12 * K }, () => [-Math.log(1 - u()), u()]);
  const pos = Array.from({ length: N }, (_, i) => { const q = i * 2.39996, r = i < K ? 14 + 4.2 * i : 0; if (i < K) return [280 + 84 * Math.cos(i / K * 6.283), 200 + 84 * Math.sin(i / K * 6.283)]; const z = Math.sqrt((i - K + 40) / (N - K + 40)); return [280 + 255 * z * Math.cos(q), 200 + 180 * z * Math.sin(q)]; });
  geser({ j: v => JT[v], m: v => v + " tautan", s: v => "± " + ST[v] }, v => {
    const D = biasa.slice(); for (let i = 0; i < 12; i++) for (let a = 0; a < K; a++) { const e = ex[i * K + a]; if (e[1] < .7) D.push([100 + i, mulai[i] + e[0] * S[v.s], a]); }
    const T = {}; D.forEach(d => (T[d[0]] = T[d[0]] || []).push(d)); const E = {};
    Object.values(T).forEach(L => { L.sort((a, b) => a[1] - b[1]); for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length && L[k][1] - L[i][1] <= J[v.j]; k++) { const a = Math.min(L[i][2], L[k][2]), b = Math.max(L[i][2], L[k][2]); if (a !== b) (E[a + "-" + b] = E[a + "-" + b] || new Set()).add(L[i][0]); } });
    const G = Object.entries(E).filter(z => z[1].size >= v.m).map(z => z[0].split("-").map(Number)), p = Array.from({ length: N }, (_, i) => i), f = i => p[i] === i ? i : p[i] = f(p[i]); G.forEach(([a, b]) => { p[f(a)] = f(b); }); const U = {}; p.forEach((_, i) => { U[f(i)] = (U[f(i)] || 0) + 1; }); const curiga = p.map((_, i) => U[f(i)] >= 5);
    x.clearRect(0, 0, w, h); x.lineWidth = 1; G.forEach(([a, b]) => { x.strokeStyle = a < K && b < K ? "rgba(37,99,235,.3)" : "rgba(107,114,128,.35)"; x.beginPath(); x.moveTo(...pos[a]); x.lineTo(...pos[b]); x.stroke(); });
    pos.forEach(([a, b], i) => { x.fillStyle = i < K ? "#2563EB" : "#C7D2DE"; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); if (curiga[i]) { x.strokeStyle = "#F59E0B"; x.lineWidth = 2; x.beginPath(); x.arc(a, b, 8, 0, 7); x.stroke(); } });
    const n = curiga.filter(Boolean).length, b = curiga.slice(0, K).filter(Boolean).length; hand(x, "● bekerja bersama", 10, 24, "#2563EB", 19); hand(x, "● akun biasa", 10, 46, "#8DA9C4", 19); hand(x, "○ ditandai", 10, 68, "#B45309", 19);
    kv([[n, "akun ditandai (ada di kelompok berisi 5 atau lebih)", "bl"], [b + " dari 20", "akun terkoordinasi yang tertangkap", b > 15 ? "gr" : "or"], [n - b, "akun biasa yang ikut tertuduh", n - b ? "or" : "gr"]]);
  });
})();
