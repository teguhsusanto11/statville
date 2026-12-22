/* StatVille · Topik 45: menyusun rute 30 alamat. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d"), u = rng(45), N = 31, P = Array.from({ length: N }, () => [u() * 10, u() * 10]); P[0] = [5, 5];
  const D = P.map(a => P.map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))), pj = r => r.reduce((s, z, i) => s + D[z][r[(i + 1) % N]], 0);
  const dekat = (() => { const r = [0], s = new Set(P.keys()); s.delete(0); while (s.size) { let b = -1; s.forEach(j => { if (b < 0 || D[r[r.length - 1]][j] < D[r[r.length - 1]][b]) b = j; }); r.push(b); s.delete(b); } return r; })();
  function anil(T0, seed, M) { const g = rng(seed), r = [...P.keys()]; for (let i = N - 1; i > 1; i--) { const j = 1 + g.i(i); [r[i], r[j]] = [r[j], r[i]]; } let t = 0, p = pj(r); return { r, get p() { return p; }, maju(n) { for (; n-- && t < M; t++) { const T = T0 * (1 - t / M) ** 2 + 1e-9; let i = 1 + g.i(N - 1), j = 1 + g.i(N - 1); if (i > j) [i, j] = [j, i]; const a = r[i - 1], b = r[i], e = r[j], d = r[(j + 1) % N], q = D[a][e] + D[b][d] - D[a][b] - D[e][d]; if (q < 0 || g() < Math.exp(-q / T)) { for (; i < j; i++, j--) [r[i], r[j]] = [r[j], r[i]]; p += q; } } return t < M; } }; }
  function lukis(r, w, t) { x.clearRect(0, 0, c.width, c.height); const X = z => 40 + z[0] * 48, Y = z => 44 + z[1] * 33; x.strokeStyle = w; x.lineWidth = 2.5; x.beginPath(); [...r, 0].forEach((z, i) => i ? x.lineTo(X(P[z]), Y(P[z])) : x.moveTo(X(P[z]), Y(P[z]))); x.stroke(); P.forEach((z, i) => { x.fillStyle = i ? "#13315C" : "#F59E0B"; x.beginPath(); x.arc(X(z), Y(z), i ? 5 : 9, 0, 7); x.fill(); }); hand(x, t, 14, 26, w, 22); }
  let id = 0, suhu = 2;
  const angka = p => { const h = Array.from({ length: 20 }, (_, i) => { const a = anil(suhu, 100 + i, 6000); a.maju(6000); return a.p; }); kv([[fmt(p, 1) + " km", "rute di gambar", "bl"], [fmt(pj(dekat), 1) + " km", "cara terdekat dulu", "or"], [fmt(h.reduce((a, b) => a + b, 0) / 20, 1) + " km", "rata-rata 20 percobaan pada suhu ini"], [fmt(Math.max(...h), 1) + " km", "yang paling sial"]]); };
  const terdekat = () => { cancelAnimationFrame(id); lukis(dekat, "#D97706", "terdekat dulu: " + fmt(pj(dekat), 1) + " km"); angka(pj(dekat)); };
  function mulai() { cancelAnimationFrame(id); const a = anil(suhu, 7, 18000); const f = () => { const l = a.maju(120); lukis(a.r, "#2563EB", fmt(a.p, 1) + " km"); if (l) id = requestAnimationFrame(f); else angka(a.p); }; f(); }
  geser({ s: v => fmt(v / 10, 1) }, v => { suhu = v.s / 10; terdekat(); });
  $("#an").addEventListener("click", mulai); $("#td").addEventListener("click", terdekat);
})();
