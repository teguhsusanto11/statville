/* StatVille · Topik 47: menaksir kemampuan dari pola jawaban. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, kv, axes, hand, fontsReady } = SV, c = $("#dC"), x = c.getContext("2d"), b = [-1.8, -1.2, -.6, -.2, .2, .7, 1.2, 1.8], a = [.6, .8, 1.8, .5, 2, .6, 1.8, .9];
  const J = { Rani: [1, 1, 0, 1, 0, 1, 0, 1], Bayu: [1, 1, 1, 0, 1, 0, 1, 0] }, W = { Rani: "#D97706", Bayu: "#2563EB" }, G = Array.from({ length: 161 }, (_, i) => -4 + i * .05); let sama = false;
  const P = (t, i) => 1 / (1 + Math.exp(-(sama ? 1.1 : a[i]) * (t - b[i])));
  const kur = j => { const w = G.map(t => Math.exp(-t * t / 2) * j.reduce((s, z, i) => s * (z ? P(t, i) : 1 - P(t, i)), 1)), s = w.reduce((p, q) => p + q, 0); return w.map(z => z / s); };
  function draw() {
    $("#tb").innerHTML = "<tr><th>Soal</th>" + b.map((_, i) => `<th>${i + 1}</th>`).join("") + "</tr><tr><td>Kesulitan</td>" + b.map(z => `<td>${fmt(z, 1)}</td>`).join("") + "</tr><tr><td>Daya beda</td>" + a.map(z => `<td>${fmt(sama ? 1.1 : z, 1)}</td>`).join("") + "</tr>" + Object.entries(J).map(([n, j]) => `<tr><td><b>${n}</b></td>` + j.map((z, i) => `<td><button type="button" class="btn" style="padding:1px 5px;min-width:0;color:${z ? "#047857" : "#B45309"}" data-n="${n}" data-i="${i}" aria-label="Soal ${i + 1} ${n}: ${z ? "benar" : "salah"}">${z ? "✓" : "✗"}</button></td>`).join("") + "</tr>").join("");
    const w = c.width, h = c.height, K = {}; x.clearRect(0, 0, w, h); const mx = Math.max(...Object.values(J).flatMap(j => kur(j))) * 1.25, { X, Y } = axes(x, { w, h, L: 20, R: 14, T: 20, B: 34, x0: -3, x1: 3, y0: 0, y1: mx, xt: [-3, -2, -1, 0, 1, 2, 3], xf: z => fmt(500 + 100 * z) });
    const isi = Object.entries(J).map(([n, j], m) => { const k = kur(j), s = 500 + 100 * k.reduce((p, z, i) => p + z * G[i], 0); x.strokeStyle = W[n]; x.lineWidth = 3; x.beginPath(); let mul = 1; k.forEach((z, i) => { if (Math.abs(G[i]) > 3.001) return; mul ? x.moveTo(X(G[i]), Y(z)) : x.lineTo(X(G[i]), Y(z)); mul = 0; }); x.stroke(); hand(x, "— " + n, 30, 40 + m * 26, W[n], 22); return [fmt(s), `skor ${n} (benar ${j.reduce((p, q) => p + q, 0)} dari 8)`, m ? "bl" : "or"]; }); hand(x, "skor", w - 40, h - 2, "#6B7280", 18); kv(isi);
  }
  $("#tb").addEventListener("click", e => { const q = e.target.dataset; if (!q.n) return; J[q.n][q.i] ^= 1; draw(); }); SV.seg("#db", v => { sama = v === "1"; draw(); }); fontsReady(draw);
})();
