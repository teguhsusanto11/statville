/* StatVille · Topik 56: sentimen per cuitan dan per akun. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const P = new Set("bagus setuju membantu tepat adil mendukung lega".split(" ")), M = new Set("mahal berat kecewa menolak susah marah rugi".split(" ")), B = new Set("tidak bukan belum nggak".split(" "));
  const nilai = () => { const K = $("#tx").value.toLowerCase().split(/[^a-z]+/).filter(Boolean), H = []; let a = 0, b = 0; K.forEach((k, i) => { let n = P.has(k) - M.has(k); if (!n) return; const t = i && B.has(K[i - 1]); if (t) n = -n; n > 0 ? a++ : b++; H.push((t ? K[i - 1] + " " : "") + k + (n > 0 ? " (+)" : " (−)")); }); const s = (a - b) / Math.max(1, a + b); $("#sk").textContent = "Skor " + (s > 0 ? "+" : s < 0 ? "−" : "") + fmt(Math.abs(s), 1) + ". " + (H.length ? "Kata yang dikenali: " + H.join(", ") + "." : "Tidak ada kata yang dikenali kamus."); };
  $("#tx").addEventListener("input", nilai); nilai();
  geser({ a: v => v + "%", c: v => v + " cuitan", r: v => v + "%", b: v => v + "%" }, v => {
    const a = v.a / 100, tc = a * v.c + (1 - a) * 1.1, pc = (a * v.c * v.r + (1 - a) * 1.1 * v.b) / tc, pa = a * v.r + (1 - a) * v.b, ps = a * v.c / tc;
    x.clearRect(0, 0, w, h); [["dihitung per cuitan", pc, "#F59E0B"], ["dihitung per akun", pa, "#2563EB"]].forEach(([t, z, k], i) => { const y = 50 + i * 100; hand(x, t, 20, y - 12, "#3A3A3A", 23); x.fillStyle = "#E5E7EB"; x.fillRect(20, y, 520, 40); x.fillStyle = k; x.fillRect(20, y, 5.2 * z, 40); hand(x, fmt(z) + "% bernada positif", z > 50 ? 32 : 30 + 5.2 * z, y + 28, z > 50 ? "#fff" : "#3A3A3A", 22); });
    kv([[fmt(ps * 100) + "%", "cuitan ditulis oleh akun yang sangat rajin", "or"], [fmt(Math.abs(pa - pc)) + " poin", "jarak antara dua cara menghitung", Math.abs(pa - pc) > 10 ? "or" : "gr"]]);
  });
})();
