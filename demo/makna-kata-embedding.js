/* StatVille · Topik 32: makna 'bisa' dari rata-rata kata di sekitarnya. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, $$, fmt, kv, hand, fontsReady } = SV, c = $("#dC"), x = c.getContext("2d");
  const K = { ular: [.93, .32], kobra: [.97, .18], gigitan: [.96, .28], dokter: [.8, .55], taring: [.99, .08], berenang: [.3, .95], besok: [.08, .99], adik: [.12, .98], datang: [.05, .99], cepat: [.22, .97] };
  const A = { racun: [.99, .12], mampu: [.1, .99] }, pilih = new Set(["ular"]);
  const cos = (a, b) => (a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b);
  $("#kt").innerHTML = Object.keys(K).map(w => `<button type="button" class="btn" data-w="${w}">${w}</button>`).join(" ");
  function draw() {
    $$("#kt button").forEach(b => b.classList.toggle("pri", pilih.has(b.dataset.w)));
    const O = [40, 330], R = 290; x.clearRect(0, 0, c.width, c.height);
    const pana = (v, w, t, l, r = R) => { const n = Math.hypot(...v), X = O[0] + v[0] / n * r, Y = O[1] - v[1] / n * r; x.strokeStyle = w; x.lineWidth = l; x.beginPath(); x.moveTo(...O); x.lineTo(X, Y); x.stroke(); hand(x, t, X + 6, Y + 4, w, l > 2 ? 24 : 19); };
    Object.entries(K).forEach(([w, v]) => { if (pilih.has(w)) pana(v, "#8DA9C4", w, 1.5, R * .8); });
    pana(A.racun, "#13315C", "racun", 3); pana(A.mampu, "#13315C", "mampu", 3);
    if (!pilih.size) { kv([["–", "pilih minimal satu kata"]]); return; }
    const m = [0, 1].map(i => [...pilih].reduce((s, w) => s + K[w][i], 0) / pilih.size), r = cos(m, A.racun), p = cos(m, A.mampu);
    pana(m, "#2563EB", '"bisa"', 5, R * .95);
    kv([[Math.abs(r - p) < .03 ? "ragu-ragu" : r > p ? "racun" : "mampu", "tebakan arti", "bl"], [fmt(r, 2), "kemiripan dengan racun"], [fmt(p, 2), "kemiripan dengan mampu"]]);
  }
  $("#kt").addEventListener("click", e => { const w = e.target.dataset.w; if (!w) return; pilih.has(w) ? pilih.delete(w) : pilih.add(w); draw(); });
  fontsReady(draw);
})();
