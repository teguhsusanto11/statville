/* StatVille · Topik 93: uji runtun. Tembakannya simulasi atau dari klikmu. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let S = "MMMMGGMMMGGGMMMMMGGG".split(""), benih = 93;
  const run = s => 1 + s.slice(1).filter((z, i) => z !== s[i]).length;
  const gambar = () => {
    x.clearRect(0, 0, w, h); const n = S.length, m = S.filter(z => z === "M").length, g = n - m, r = run(S), mu = 2 * m * g / n + 1, u = rng(7), J = {}; let kurang = 0; const D = S.slice();
    S.forEach((z, i) => { const px = 28 + (i % 10) * 54, py = 60 + (i / 10 | 0) * 58; x.fillStyle = z === "M" ? "#2563EB" : "#fff"; x.strokeStyle = z === "M" ? "#13315C" : "#9CA3AF"; x.lineWidth = 2.5; x.beginPath(); x.arc(px, py, 18, 0, 7); x.fill(); x.stroke(); hand(x, z === "M" ? "✓" : "×", px, py + 7, z === "M" ? "#fff" : "#6B7280", 22, "center"); if (i && z !== S[i - 1]) { const a = i % 10 ? px - 27 : 8; x.strokeStyle = "#F59E0B"; x.lineWidth = 3; x.beginPath(); x.moveTo(a, py - 22); x.lineTo(a, py + 22); x.stroke(); } });
    hand(x, "20 tembakan. Klik bola untuk mengubahnya.", 10, 26, "#3A3A3A", 21); for (let k = 0; k < 4000; k++) { for (let i = n - 1; i; i--) { const j = u.i(i + 1); [D[i], D[j]] = [D[j], D[i]]; } const q = run(D); J[q] = (J[q] || 0) + 1; if (q <= r) kurang++; }
    const mx = Math.max(...Object.values(J)), y0 = h - 30, L = 25; hand(x, "banyak runtun kalau urutannya dikocok 4.000 kali", 10, 172, "#6B7280", 20); for (let q = 1; q <= 20; q++) { const t = (J[q] || 0) / mx * 120; x.fillStyle = q === r ? "#F59E0B" : "#C3CEDB"; x.fillRect(20 + (q - 1) * (L + 1), y0 - t, L, Math.max(t, q === r ? 3 : 0)); x.fillStyle = q === r ? "#B45309" : "#6B7280"; x.font = "12px Inter"; x.textAlign = "center"; x.fillText(q, 32 + (q - 1) * (L + 1), y0 + 16); }
    const p = kurang / 4000; let t = 0, mt = 0; S.forEach(z => { t = z === "M" ? t + 1 : 0; mt = Math.max(mt, t); });
    kv([[r + " runtun", "dipisah garis oranye. Kalau acak rata-ratanya " + fmt(mu, 1), "bl"], [fmt(p * 100, 1) + "%", "kocokan yang runtunnya sesedikit ini atau kurang", p < .05 ? "or" : "gr"], [mt + " beruntun", "masuk berturut-turut paling panjang, dari " + m + " yang masuk"]]);
  };
  c.style.cursor = "pointer"; c.addEventListener("click", e => { const q = c.getBoundingClientRect(), k = Math.floor(((e.clientX - q.left) / q.width * w - 1) / 54), b = Math.floor(((e.clientY - q.top) / q.height * h - 31) / 58), i = b * 10 + k; if (b >= 0 && b < 2 && k >= 0 && k < 10) { S[i] = S[i] === "M" ? "G" : "M"; gambar(); } });
  const buat = panas => { const u = rng(++benih); let s = 1; S = Array.from({ length: 20 }, () => { if (u() < .15) s = -s; return u() < .5 + (panas ? .35 * s : 0) ? "M" : "G"; }); if (!S.includes("M") || !S.includes("G")) S[0] = S[0] === "M" ? "G" : "M"; gambar(); };
  $("#ac").addEventListener("click", () => buat(false)); $("#pn").addEventListener("click", () => buat(true)); SV.fontsReady(gambar);
})();
