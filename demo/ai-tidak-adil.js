/* StatVille · Topik 66: bias data dan ukuran keadilan. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  const u = rng(66), Q = []; while (Q.length < 4000) { const m = u.n(); Q.push([m, m + .5 * u.n()]); } const L = Q.filter(z => z[0] > .5);
  let v0; const jalan = geser({ b: v => fmt(v / 10, 1), u: v => fmt(v / 10, 1), s: v => fmt(v / 10, 1) }, v => {
    v0 = v; const b = v.b / 10, tu = v.u / 10, ts = v.s / 10, tr = [Q.filter(z => z[1] > tu).length / Q.length, Q.filter(z => z[1] - b > ts).length / Q.length], fn = [L.filter(z => z[1] <= tu).length / L.length, L.filter(z => z[1] - b <= ts).length / L.length];
    x.clearRect(0, 0, w, h); [["Utara", 0, tu, "#2563EB", 0], ["Selatan", b, ts, "#F59E0B", 160]].forEach(([n, g, t, k, o]) => { const H = new Array(40).fill(0); L.forEach(z => { const i = Math.floor((z[1] - g + 3) / 7 * 40); if (i >= 0 && i < 40) H[i]++; }); const mx = Math.max(...H), X = z => 20 + (z + 3) / 7 * (w - 40), y0 = 145 + o; H.forEach((z, i) => { const q = -3 + (i + .5) / 40 * 7; x.fillStyle = q > t ? k : "#D1D5DB"; const t1 = z / mx * 100; x.fillRect(20 + i * (w - 40) / 40 + 1, y0 - t1, (w - 40) / 40 - 2, t1); }); x.strokeStyle = "#3A3A3A"; x.lineWidth = 1.4; x.beginPath(); x.moveTo(20, y0); x.lineTo(w - 20, y0); x.stroke(); x.strokeStyle = "#13315C"; x.lineWidth = 2.5; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(X(t), y0 - 118); x.lineTo(X(t), y0); x.stroke(); x.setLineDash([]); hand(x, n + ", pelamar yang layak", 20, y0 - 104, k === "#F59E0B" ? "#B45309" : k, 21); hand(x, "ambang", X(t) + 6, y0 - 104, "#13315C", 18); });
    hand(x, "skor AI: ditolak ←   → diterima", w / 2, h - 14, "#6B7280", 19, "center"); const d = Math.abs(fn[0] - fn[1]) * 100;
    kv([[fmt(tr[0] * 100) + "% vs " + fmt(tr[1] * 100) + "%", "tingkat diterima, Utara dan Selatan", "bl"], [fmt(fn[0] * 100) + "% vs " + fmt(fn[1] * 100) + "%", "layak tapi ditolak, Utara dan Selatan", d > 5 ? "or" : "gr"]]);
  });
  const set = (i, z) => { $(i).value = z; jalan(); }; $("#sm").addEventListener("click", () => set("#s", v0.u - v0.b)); $("#rs").addEventListener("click", () => set("#s", v0.u));
})();
