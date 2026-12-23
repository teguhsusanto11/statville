/* StatVille · Topik 86: peta peluang Bayes. Rumahnya simulasi; gerakkan robot dengan mengeklik peta. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const K = 28, B = 19, s = 20, R = Array.from({ length: B }, (_, r) => Array.from({ length: K }, (_, k) => r === 0 || r === B - 1 || k === 0 || k === K - 1 || (k === 15 && r < 13 && (r < 6 || r > 8)) || (r > 2 && r < 6 && k > 3 && k < 9) || (r > 12 && r < 16 && k > 19 && k < 24)));
  let P, pos, n, u; const mulai = () => { P = R.map(b => b.map(() => 0)); pos = [15, 4]; n = 0; u = rng(86); };
  mulai(); const v = { b: 80, s: 15 };
  const pindai = () => { const a = Math.log(v.b / v.s), z = Math.log((100 - v.b) / (100 - v.s)); n++; for (let i = 0; i < 90; i++) { const t = (i + u()) / 90 * 2 * Math.PI; let lalu = -1; for (let d = .5; d < 30; d += .4) { const r = Math.round(pos[0] + d * Math.sin(t)), k = Math.round(pos[1] + d * Math.cos(t)); if (r < 0 || k < 0 || r >= B || k >= K) break; if (r * K + k === lalu) continue; lalu = r * K + k; const isi = R[r][k], lapor = u() * 100 < (isi ? v.b : v.s); P[r][k] = clamp(P[r][k] + (lapor ? a : z), -8, 8); if (isi) break; } } };
  const gambar = () => { x.clearRect(0, 0, w, h); let lihat = 0, tepat = 0; P.forEach((b, r) => b.forEach((l, k) => { const p = 1 / (1 + Math.exp(-l)); x.fillStyle = l === 0 ? "#D9DEE5" : `rgb(${Math.round(255 - 236 * p)},${Math.round(255 - 206 * p)},${Math.round(255 - 163 * p)})`; x.fillRect(k * s, r * s, s - 1, s - 1); if (l) { lihat++; tepat += (l > 0) === R[r][k]; } }));
    x.fillStyle = "#F59E0B"; x.beginPath(); x.arc(pos[1] * s + 10, pos[0] * s + 10, 10, 0, 7); x.fill();
    kv([[n, "kali memindai"], [fmt(lihat / (B * K) * 100) + "%", "rumah yang sudah pernah dilihat", "bl"], [lihat ? fmt(tepat / lihat * 100, 1) + "%" : "–", "kotak terlihat yang tebakannya benar", tepat / lihat > .97 ? "gr" : "or"], [fmt(v.b / v.s, 1) + "×", "odds isi dikalikan ini setiap sensor melapor “isi”"]]); };
  c.style.cursor = "pointer"; c.addEventListener("click", e => { const q = c.getBoundingClientRect(), k = Math.floor((e.clientX - q.left) / q.width * w / s), r = Math.floor((e.clientY - q.top) / q.height * h / s); if (R[r] && R[r][k] === false) { pos = [r, k]; pindai(); gambar(); } });
  $("#pd").addEventListener("click", () => { pindai(); gambar(); });
  $("#kl").addEventListener("click", () => { [[15, 4], [15, 10], [9, 11], [7, 15], [7, 21], [3, 24], [10, 25], [16, 18], [11, 18]].forEach(p => { pos = p; pindai(); }); gambar(); });
  $("#ul").addEventListener("click", () => { mulai(); gambar(); });
  geser({ b: z => z + "%", s: z => z + "%" }, z => { Object.assign(v, z); mulai(); gambar(); });
})();
