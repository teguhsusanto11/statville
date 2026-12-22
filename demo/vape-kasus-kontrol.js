/* StatVille · Topik 78: rasio odds dan variabel perancu. Simulasi, bukan data nyata dan bukan saran medis. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  geser({ v: v => fmt(v / 10, 1), r: v => v, p: v => v + "%" }, v => {
    const or = (a, b, c, d) => a * d / (b * c), sel = (sm, vp) => { const o = .004 * (sm ? v.r : 1) * (vp ? v.v / 10 : 1); return o / (1 + o); }, n = (sm, vp) => (sm ? .3 : .7) * (vp ? (sm ? v.p / 100 : .08) : 1 - (sm ? v.p / 100 : .08));
    const T = [0, 1].map(s => [n(s, 1) * sel(s, 1), n(s, 0) * sel(s, 0), n(s, 1) * (1 - sel(s, 1)), n(s, 0) * (1 - sel(s, 0))]), K = T[0].map((z, i) => z + T[1][i]), kasar = or(...K), A = v.v / 10; x.clearRect(0, 0, w, h);
    const sm = [n(1, 1) / (n(1, 1) + n(0, 1)), n(1, 0) / (n(1, 0) + n(0, 0))]; hand(x, "Siapa yang juga merokok?", 12, 24, "#3A3A3A", 22); [["pemakai vape", sm[0]], ["bukan pemakai", sm[1]]].forEach(([t, z], i) => { const y = 38 + i * 44; hand(x, t, 12, y + 23, "#6B7280", 20); x.fillStyle = "#E5E9EE"; x.fillRect(140, y, w - 160, 32); x.fillStyle = "#8DA9C4"; x.fillRect(140, y, (w - 160) * z, 32); hand(x, fmt(z * 100) + "%", 150, y + 23, "#13315C", 21); });
    const X = z => 140 + Math.log(z) / Math.log(10) * (w - 170); hand(x, "Berapa kali lipat odds sakitnya?", 12, 168, "#3A3A3A", 22); x.font = "12px Inter"; [1, 2, 3, 5, 10].forEach(z => { x.strokeStyle = z === 1 ? "#3A3A3A" : "#E5E7EB"; x.lineWidth = z === 1 ? 2 : 1; x.beginPath(); x.moveTo(X(z), 180); x.lineTo(X(z), h - 34); x.stroke(); x.fillStyle = "#6B7280"; x.textAlign = "center"; x.fillText(z, X(z), h - 16); });
    [["dicampur", kasar, "#F59E0B"], ["rokok dipisah", A, "#2563EB"]].forEach(([t, z, k], i) => { const y = 210 + i * 52; hand(x, t, 12, y + 7, "#3A3A3A", 20); x.strokeStyle = k; x.lineWidth = 4; x.beginPath(); x.moveTo(X(1), y); x.lineTo(X(clamp(z, 1, 10)), y); x.stroke(); x.fillStyle = k; x.beginPath(); x.arc(X(clamp(z, 1, 10)), y, 10, 0, 7); x.fill(); hand(x, fmt(z, 2), X(clamp(z, 1, 10)) + 16, y + 7, "#13315C", 22); });
    kv([[fmt(kasar, 2), "rasio odds kalau semua orang dicampur", "or"], [fmt(A, 2), "rasio odds setelah perokok dan bukan perokok dipisah", "bl"], [fmt(kasar / A, 2) + "×", "pembesaran yang datang dari rokok, bukan vape", kasar / A > 1.1 ? "or" : "gr"]]);
  });
})();
