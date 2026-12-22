/* StatVille · Topik 50: mencari kumpulan lonjakan getaran. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d"), LB = [150, 420, 445, 800, 1100, 1390, 1650, 1900], PT = [600, 1250];
  geser({ e: v => v + " m", m: v => v + " lonjakan", r: v => v + " perjalanan" }, v => {
    const u = rng(50), T = []; for (let i = 0; i < v.r; i++) { LB.forEach(p => { if (u() < .6) T.push([p, 1]); }); PT.forEach(p => { if (u() < .95) T.push([p, 1]); }); if (u() < .8) T.push([u() * 2000, 0]); }
    const P = T.map(([p]) => [p + 4 * u.n(), 4 * u.n()]), N = P.length, or = P.map((_, i) => i).sort((a, b) => P[a][0] - P[b][0]), Q = or.map(i => P[i]), L = new Array(N).fill(-2), e2 = v.e * v.e;
    const tg = i => { const r = []; for (let j = i; j >= 0 && Q[i][0] - Q[j][0] <= v.e; j--) if ((Q[i][0] - Q[j][0]) ** 2 + (Q[i][1] - Q[j][1]) ** 2 <= e2) r.push(j); for (let j = i + 1; j < N && Q[j][0] - Q[i][0] <= v.e; j++) if ((Q[i][0] - Q[j][0]) ** 2 + (Q[i][1] - Q[j][1]) ** 2 <= e2) r.push(j); return r; };
    let K = 0; for (let i = 0; i < N; i++) { if (L[i] !== -2) continue; const t = tg(i); if (t.length < v.m) { L[i] = -1; continue; } L[i] = K; const s = t; while (s.length) { const j = s.pop(); if (L[j] === -1) L[j] = K; if (L[j] !== -2) continue; L[j] = K; const q = tg(j); if (q.length >= v.m) q.forEach(z => { if (L[z] < 0) s.push(z); }); } K++; }
    const C = Array.from({ length: K }, () => [0, 0]); L.forEach((l, i) => { if (l >= 0) { C[l][0] += Q[i][0]; C[l][1]++; } }); const pus = C.map(q => q[0] / q[1]), ket = LB.filter(p => pus.some(z => Math.abs(z - p) < 10)).length, tdr = PT.filter(p => pus.some(z => Math.abs(z - p) < 10)).length;
    x.clearRect(0, 0, c.width, c.height); [0, 1].forEach(b => { const y0 = 95 + b * 150, X = z => 14 + (z - b * 1000) / 1000 * 532; x.fillStyle = "#EEF2F7"; x.fillRect(0, y0 - 42, 560, 84); hand(x, b ? "meter 1.000 sampai 2.000" : "meter 0 sampai 1.000", 14, y0 + 62, "#6B7280", 18);
      LB.concat(PT).filter(p => Math.floor(p / 1000) === b).forEach(p => hand(x, PT.includes(p) ? "▬" : "▼", X(p), y0 - 46, PT.includes(p) ? "#6B7280" : "#D97706", 18, "center"));
      Q.forEach((q, i) => { if (q[0] < b * 1000 || q[0] >= (b + 1) * 1000) return; x.fillStyle = L[i] >= 0 ? "rgba(37,99,235,.55)" : "#AAB6C5"; x.beginPath(); x.arc(X(q[0]), y0 + q[1] * 2.6, 2.6, 0, 7); x.fill(); }); });
    hand(x, "▼ lubang asli", 14, 26, "#D97706", 19); hand(x, "▬ polisi tidur", 130, 26, "#6B7280", 19); hand(x, "● masuk kumpulan", 260, 26, "#2563EB", 19); hand(x, "● diabaikan", 430, 26, "#8DA9C4", 19);
    kv([[K, "kumpulan ditemukan"], [ket + " / 8", "lubang ditemukan", ket === 8 ? "gr" : "or"], [tdr + " / 2", "polisi tidur ikut terkumpul"], [Math.max(0, K - ket - tdr), "kumpulan di tempat lain", "or"]]);
  });
})();
