/* StatVille · Topik 67: ikatan lemah dan betweenness. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const N = 48; let benih = 67, asal = 3, E, P;
  const jalan = geser({ w: v => v + " ikatan", l: v => v + " langkah" }, v => {
    const u = rng(benih); E = []; P = Array.from({ length: N }, (_, i) => { const g = Math.floor(i / 12), q = (i % 12) / 12 * 6.283, r = i % 2 ? 72 : 46; return [[145, 415][g % 2] + r * 1.15 * Math.cos(q), [102, 298][g >> 1] + r * Math.sin(q)]; });
    for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) if (a / 12 >> 0 === b / 12 >> 0 && (u() < .25 || b - a === 1)) E.push([a, b, 0]); const us = rng(benih + 500); const R = [[0, 1], [1, 3], [3, 2], [2, 0]]; for (let i = 0; i < v.w; i++) { const [a, b] = R[i % 4]; E.push([a * 12 + us.i(12), b * 12 + us.i(12), 1]); }
    const T = Array.from({ length: N }, () => []); E.forEach(([a, b], i) => { T[a].push([b, i]); T[b].push([a, i]); }); const B = new Float64Array(E.length); let d0;
    for (let s = 0; s < N; s++) { const d = new Array(N).fill(-1), sg = new Float64Array(N), O = [s]; d[s] = 0; sg[s] = 1; for (let i = 0; i < O.length; i++) T[O[i]].forEach(([b]) => { if (d[b] < 0) { d[b] = d[O[i]] + 1; O.push(b); } if (d[b] === d[O[i]] + 1) sg[b] += sg[O[i]]; }); const de = new Float64Array(N); for (let i = O.length - 1; i > 0; i--) T[O[i]].forEach(([a, e]) => { if (d[a] === d[O[i]] - 1) { const z = sg[a] / sg[O[i]] * (1 + de[O[i]]); de[a] += z; B[e] += z; } }); if (s === asal) d0 = d; }
    const tahu = d0.map(z => z >= 0 && z <= v.l), rt = k => { const z = E.map((e, i) => e[2] === k ? B[i] / 2 : -1).filter(q => q >= 0); return z.length ? z.reduce((a, b) => a + b) / z.length : 0; };
    x.clearRect(0, 0, w, h); E.forEach(([a, b, k]) => { const t = tahu[a] && tahu[b] && v.l > 0; x.strokeStyle = k ? (t ? "#B45309" : "#F59E0B") : t ? "rgba(37,99,235,.5)" : "rgba(107,114,128,.22)"; x.lineWidth = k ? 3 : 1.2; x.beginPath(); x.moveTo(...P[a]); x.lineTo(...P[b]); x.stroke(); }); P.forEach(([a, b], i) => { x.fillStyle = i === asal ? "#13315C" : tahu[i] ? "#2563EB" : "#C7D2DE"; x.beginPath(); x.arc(a, b, i === asal ? 11 : 7.5, 0, 7); x.fill(); });
    const lk = [0, 1, 2, 3].filter(g => tahu.slice(g * 12, g * 12 + 12).some(Boolean)).length, bk = rt(0), bl = rt(1);
    kv([[tahu.filter(Boolean).length + " dari 48", "orang yang sudah tahu", "bl"], [lk + " dari 4", "lingkaran yang sudah kemasukan info", lk > 1 ? "gr" : "or"], [v.w ? fmt(bl) + " vs " + fmt(bk) : "–", "jalur terpendek yang lewat: ikatan lemah vs kuat (rata-rata)", "or"]]);
  });
  c.addEventListener("click", e => { const r = c.getBoundingClientRect(), a = (e.clientX - r.left) * w / r.width, b = (e.clientY - r.top) * h / r.height; let m = 1e9; P.forEach((p, i) => { const d = Math.hypot(p[0] - a, p[1] - b); if (d < m) { m = d; asal = i; } }); jalan(); });
  $("#ul").addEventListener("click", () => { benih++; jalan(); });
})();
