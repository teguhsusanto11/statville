/* StatVille · Topik 105: regresi linear lawan regresi kuantil. Paketnya simulasi. */
(function () {
  "use strict";
  const { $, fmt, pct, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"], KEL = [["dekat", 50, 500], ["sedang", 500, 1000], ["jauh", 1000, 1501]];
  let benih = 7, cara = "r";
  const kirim = (n, u) => Array.from({ length: n }, () => { const km = 50 + 1450 * u(), g = (u.n() ** 2 + u.n() ** 2 + u.n() ** 2) / 2; return [km, .7 + .001 * km + (.05 + .0012 * km) * g]; });
  const kuantil = (a, t) => a.slice().sort((p, q) => p - q)[Math.min(a.length, Math.ceil(t * a.length - 1e-9)) - 1];
  function linear(D) { const n = D.length, mx = D.reduce((s, d) => s + d[0], 0) / n, my = D.reduce((s, d) => s + d[1], 0) / n, b = D.reduce((s, d) => s + (d[0] - mx) * (d[1] - my), 0) / D.reduce((s, d) => s + (d[0] - mx) ** 2, 0); return [my - b * mx, b]; }
  function garisKuantil(D, t) {                      // sama dengan versi Python: pangkal = kuantil sisa, kemiringan dipersempit
    const pangkal = m => kuantil(D.map(d => d[1] - m * d[0]), t), rugi = m => { const a = pangkal(m); return D.reduce((s, d) => { const r = d[1] - m * d[0] - a; return s + (r > 0 ? t * r : (t - 1) * r); }, 0); };
    let l = -.01, r = .02; for (let i = 0; i < 40; i++) { const p = l + (r - l) / 3, q = r - (r - l) / 3; if (rugi(p) < rugi(q)) r = q; else l = p; } return [pangkal(l), l];
  }
  let D, U; const baru = () => { const u = rng(benih); D = kirim(1000, u); U = kirim(12000, u); }; baru();
  const jalan = geser({ d: v => fmt(v) + " km", t: v => v + "% paket" }, v => {
    const t = v.t / 100, [a, b] = linear(D), cad = kuantil(D.map(d => d[1] - a - b * d[0]), t), [qa, qb] = garisKuantil(D, t);
    const G = { r: [a, b], c: [a + cad, b], k: [qa, qb] }, [p, m] = G[cara], janji = p + m * v.d, ym = 14;
    x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h: 310, L: 34, R: 14, T: 30, B: 30, x0: 0, x1: 1500, y0: 0, y1: ym, xt: [0, 300, 600, 900, 1200, 1500], yt: [2, 4, 6, 8, 10, 12], xf: z => fmt(z) });
    D.slice(0, 450).forEach(([k, y]) => { if (y > ym) return; x.fillStyle = y > p + m * k ? "rgba(245,158,11,.75)" : "rgba(141,169,196,.6)"; x.beginPath(); x.arc(X(k), Y(y), 3, 0, 7); x.fill(); });
    const g = ([e, f], k, tebal, d) => { x.strokeStyle = k; x.lineWidth = tebal; x.setLineDash(d); x.beginPath(); x.moveTo(X(50), Y(e + f * 50)); x.lineTo(X(1500), Y(Math.min(ym, e + f * 1500))); x.stroke(); x.setLineDash([]); };
    if (cara !== "r") g(G.r, "#6B7280", 2, [7, 6]); g(G[cara], cara === "k" ? "#2563EB" : "#13315C", 3.2, []);
    x.strokeStyle = "#3A3A3A"; x.lineWidth = 1.4; x.setLineDash([3, 5]); x.beginPath(); x.moveTo(X(v.d), Y(0)); x.lineTo(X(v.d), Y(janji)); x.lineTo(X(0), Y(janji)); x.stroke(); x.setLineDash([]);
    x.fillStyle = "#1F2937"; x.beginPath(); x.arc(X(v.d), Y(janji), 6, 0, 7); x.fill();
    hand(x, "sampai dalam (hari). Kuning = telat dari garis", 38, 22, "#6B7280", 19); hand(x, "jarak (km)", w - 18, 275, "#6B7280", 17, "right");
    const telat = (lo, hi) => { const S = U.filter(d => d[0] >= lo && d[0] < hi); return S.filter(d => d[1] > p + m * d[0]).length / S.length; }, y0 = 336, W = w - 210, mx = .55;
    KEL.forEach(([n, lo, hi], i) => { const z = telat(lo, hi), y = y0 + i * 28; hand(x, "paket " + n, 100, y + 15, "#3A3A3A", 19, "right"); x.fillStyle = "#F59E0B"; x.fillRect(110, y, clamp(z / mx, 0, 1) * W, 18); hand(x, pct(z, 0) + " telat", 118 + clamp(z / mx, 0, 1) * W, y + 15, "#92400E", 19); });
    const tx = 110 + (1 - t) / mx * W; if (1 - t <= mx) { x.strokeStyle = "#2563EB"; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(tx, y0 - 6); x.lineTo(tx, y0 + 80); x.stroke(); x.setLineDash([]); hand(x, "target " + fmt(100 - v.t) + "%", tx, y0 + 97, "#2563EB", 18, "center"); }
    const n = Math.ceil(Math.round(janji * 10) / 10 - 1e-9);
    kv([[fmt(janji, 1) + " hari", "janji untuk paketmu", "bl"], [n > 7 ? "hari ke-" + n : HARI[n % 7] + (n === 7 ? " depan" : ""), "kalau dipesan hari Minggu"], [pct(telat(0, 2000), 0), "dari 12.000 paket baru telat dari janjinya", "or"]]);
  });
  seg("#cr", v => { cara = v; jalan(); });
  $("#ul").addEventListener("click", () => { benih++; baru(); jalan(); });
})();
