/* StatVille · Topik 20: ciri gaya, skor AI, false positive. Simulasi. */
(function () {
  "use strict";
  const { $, fmt, gauss, axes, hand, fontsReady } = SV;
  const sc = (b, k) => 1 / (1 + Math.exp(-(-9.5 * (b - .5) - 12 * (k - .67)))); // skor AI dari ciri
  const H = [], A = [];
  for (let i = 0; i < 1000; i++) { H.push(sc(.65 + .18 * gauss(), .72 + .07 * gauss())); A.push(sc(.35 + .12 * gauss(), .62 + .06 * gauss())); }
  function ciri(t) {
    const kal = t.split(/[.!?]+/).map(s => s.trim().split(/\s+/).filter(Boolean)).filter(k => k.length);
    const pj = kal.map(k => k.length), m = pj.reduce((a, b) => a + b, 0) / (pj.length || 1);
    const sd = Math.sqrt(pj.reduce((a, b) => a + (b - m) ** 2, 0) / (pj.length || 1));
    const kata = t.toLowerCase().match(/[a-zà-ÿ0-9]+/g) || [];
    return { n: pj.length, b: m ? sd / m : 0, k: kata.length ? new Set(kata).size / kata.length : 0 };
  }
  const c = $("#dC"), x = c.getContext("2d");
  function draw() {
    const th = +$("#th").value / 100; $("#thO").textContent = $("#th").value + "%";
    const f = ciri($("#txt").value), s = sc(f.b, Math.min(f.k, .95));
    $("#tK").innerHTML = f.n < 3 ? `<div><b>–</b><span>tulis minimal 3 kalimat</span></div>` : `<div><b>${fmt(f.b, 2)}</b><span>burstiness</span></div><div><b>${fmt(f.k, 2)}</b><span>keragaman kata</span></div><div><b class="${s > th ? "or" : "gr"}">${fmt(s * 100, 0)}%</b><span>skor "AI" tulisanmu</span></div>`;
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 16, R: 16, T: 20, B: 34, x0: 0, x1: 1, y0: 0, y1: 1, xt: [0, .25, .5, .75, 1], xf: v => fmt(v * 100) + "%" });
    const bins = 25, hb = new Array(bins).fill(0), ab = new Array(bins).fill(0);
    H.forEach(v => hb[Math.min(bins - 1, Math.floor(v * bins))]++); A.forEach(v => ab[Math.min(bins - 1, Math.floor(v * bins))]++);
    const mx = Math.max(...hb, ...ab), bw = (X(1) - X(0)) / bins;
    for (let i = 0; i < bins; i++) {
      x.fillStyle = "rgba(19,49,92,.55)"; const hh = hb[i] / mx * (h - 70); x.fillRect(X(i / bins) + 1, Y(0) - hh, bw / 2 - 1, hh);
      x.fillStyle = "rgba(245,158,11,.75)"; const ha = ab[i] / mx * (h - 70); x.fillRect(X(i / bins) + bw / 2, Y(0) - ha, bw / 2 - 1, ha);
    }
    x.strokeStyle = "#2563EB"; x.lineWidth = 3; x.beginPath(); x.moveTo(X(th), 14); x.lineTo(X(th), Y(0)); x.stroke();
    hand(x, "■ esai manusia", 20, 22, "#13315C", 19); hand(x, "■ esai AI", 160, 22, "#B45309", 19); hand(x, "ambang", X(th) + 6, 40, "#2563EB", 19);
    if (f.n >= 3) { x.fillStyle = "#2563EB"; x.beginPath(); x.moveTo(X(s), Y(0) - 2); x.lineTo(X(s) - 8, Y(0) - 16); x.lineTo(X(s) + 8, Y(0) - 16); x.fill(); hand(x, "kamu", X(s), Y(0) - 22, "#2563EB", 18, "center"); }
    const fp = H.filter(v => v > th).length, tp = A.filter(v => v > th).length, acc = (1000 - fp + tp) / 2000;
    $("#dK").innerHTML = `<div><b class="or">${fmt(fp / 10, 1)}%</b><span>penulis jujur dituduh AI (FPR)</span></div><div><b class="bl">${fmt(tp / 10, 1)}%</b><span>esai AI tertangkap</span></div><div><b>${fmt(acc * 100, 1)}%</b><span>akurasi</span></div>`;
    $("#dv").className = "verdict " + (fp > 50 ? "sp" : "hm"); $("#dvn").textContent = fp;
    $("#dvt").innerHTML = `dari 1.000 penulis jujur akan dituduh memakai AI dengan ambang ini.`;
  }
  $("#th").addEventListener("input", draw); $("#txt").addEventListener("input", draw);
  fontsReady(draw);
})();
