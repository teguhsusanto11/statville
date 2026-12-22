/* StatVille · Topik 61: risiko menurut jarak tempuh. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const R = { m: 212 / 1.609344 / 10, c: 7.3 / 1.609344 / 10, f: .07 / 1.609344 / 10 };
  geser({ m: v => v + " km", c: v => v + " km", f: v => v + " kali (@ 700 km)" }, v => {
    const D = [["motor", v.m * 300, R.m, "#F59E0B"], ["mobil", v.c * 300, R.c, "#8DA9C4"], ["pesawat", v.f * 700, R.f, "#2563EB"]].map(z => [...z, z[1] * z[2] / 1e8]); x.clearRect(0, 0, w, h);
    const X = p => 96 + (Math.log10(Math.max(p, 1e-9)) + 9) / 7 * (w - 116); x.font = "12px Inter"; [-9, -7, -5, -3].forEach(e => { const q = X(10 ** e); x.strokeStyle = "#E5E7EB"; x.lineWidth = 1; x.beginPath(); x.moveTo(q, 20); x.lineTo(q, h - 40); x.stroke(); x.fillStyle = "#6B7280"; x.textAlign = "center"; x.fillText("1 per " + { "-9": "1 miliar", "-7": "10 juta", "-5": "100 ribu", "-3": "1.000" }[e], clamp(q, 60, w - 40), h - 22); });
    D.forEach(([n, km, r, k, p], i) => { const y = 34 + i * 84; hand(x, n, 8, y + 34, "#3A3A3A", 23); x.fillStyle = k; if (p) x.fillRect(96, y, Math.max(3, X(p) - 96), 52); const t = p ? "1 dari " + fmt(1 / p) : "tidak dipakai", jauh = X(p) > 330; hand(x, t, jauh ? X(p) - 10 : (p ? X(p) : 96) + 10, y + 33, jauh && n !== "motor" && n !== "mobil" ? "#fff" : "#13315C", 21, jauh ? "right" : "left"); });
    const darat = D[0][4] + D[1][4], t = darat + D[2][4];
    kv([[D[2][4] ? fmt(darat / D[2][4]) + " kali" : "–", "risiko di jalan dibanding risiko terbangmu setahun", "or"], [t ? fmt(D[2][4] / t * 100, 3) + "%" : "–", "bagian pesawat dari seluruh risiko perjalananmu", "bl"], [v.m ? fmt(700 * v.f * R.f / R.m * 1000) + " meter" : "–", "naik motor, risikonya setara dengan semua penerbanganmu"]]);
  });
})();
