/* StatVille · Topik 08: confusion matrix, precision, recall. Data ilustrasi. */
(function () {
  "use strict";
  const { $, $$, fmt, pct, axes, hand, fontsReady, clamp } = SV;
  let seed = 8;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const g = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd());
  const MA = 0.3, MB = 0.72, SD = 0.15;
  const D = [];
  for (let i = 0; i < 320; i++) D.push({ s: clamp(MA + SD * g(), 0.01, 0.99), y: 0, j: rnd() });
  for (let i = 0; i < 80; i++) D.push({ s: clamp(MB + SD * g(), 0.01, 0.99), y: 1, j: rnd() });
  function cmAt(t, data = D) { let tp = 0, tn = 0, fp = 0, fn = 0; data.forEach(d => { const p = d.s >= t; if (p && d.y) tp++; else if (p) fp++; else if (d.y) fn++; else tn++; }); return { tp, tn, fp, fn }; }
  const metr = c => { const P = c.tp + c.fp ? c.tp / (c.tp + c.fp) : 1, R = c.tp + c.fn ? c.tp / (c.tp + c.fn) : 0; return { P, R, F: P + R ? 2 * P * R / (P + R) : 0, A: (c.tp + c.tn) / (c.tp + c.tn + c.fp + c.fn) }; };
  const BLUE = "#2563EB", OR = "#F59E0B";

  /* 01 histogram skor */
  const sc = $("#sC"), sx = sc.getContext("2d");
  function drawHist() {
    const t = +$("#tS").value / 100, w = sc.width, h = sc.height, nb = 25;
    const ba = Array(nb).fill(0), bb = Array(nb).fill(0);
    D.forEach(d => { const k = Math.min(nb - 1, Math.floor(d.s * nb)); (d.y ? bb : ba)[k]++; });
    sx.clearRect(0, 0, w, h);
    const { X, Y } = axes(sx, { w, h, L: 40, R: 14, T: 26, B: 30, x0: 0, x1: 1, y0: 0, y1: 50, yt: [0, 25, 50], xt: [0, .2, .4, .6, .8, 1], xf: v => fmt(v, 1) });
    const bw = (X(1) - X(0)) / nb;
    for (let k = 0; k < nb; k++) {
      sx.fillStyle = "rgba(37,99,235,.55)"; sx.fillRect(X(k / nb) + 1, Y(ba[k]), bw - 2, Y(0) - Y(ba[k]));
      sx.fillStyle = "rgba(245,158,11,.75)"; sx.fillRect(X(k / nb) + 1, Y(bb[k]), bw - 2, Y(0) - Y(bb[k]));
    }
    sx.strokeStyle = "#13315C"; sx.lineWidth = 2.5; sx.setLineDash([7, 6]); sx.beginPath(); sx.moveTo(X(t), 14); sx.lineTo(X(t), Y(0)); sx.stroke(); sx.setLineDash([]);
    hand(sx, "aman (320)", X(.12), Y(40), BLUE, 20, "center");
    hand(sx, "melanggar (80)", X(.86), Y(20), "#B45309", 20, "center");
    hand(sx, "← tampil", X(t) - 8, 22, "#13315C", 18, "right"); hand(sx, "dihapus →", X(t) + 8, 22, "#13315C", 18, "left");
  }
  /* 03 + 04 */
  function cmHTML(c) {
    return `<div class="h"></div><div class="h">AI: dihapus</div><div class="h">AI: tampil</div>
<div class="h" style="text-align:right">Sebenarnya<br>melanggar</div><div class="tp"><b>${c.tp}</b>TP · benar hapus</div><div class="fn"><b>${c.fn}</b>FN · salah lolos</div>
<div class="h" style="text-align:right">Sebenarnya<br>aman</div><div class="fp"><b>${c.fp}</b>FP · salah hapus</div><div class="tn"><b>${c.tn}</b>TN · benar tampil</div>`;
  }
  /* 05 kurva */
  const pc = $("#pC"), px = pc.getContext("2d");
  function drawPR() {
    const t = +$("#tS").value / 100, w = pc.width, h = pc.height;
    px.clearRect(0, 0, w, h);
    const { X, Y } = axes(px, { w, h, L: 44, R: 14, T: 16, B: 30, x0: 0.05, x1: 0.95, y0: 0, y1: 1, yt: [0, .5, 1], yf: v => (v * 100) + "%", xt: [.1, .3, .5, .7, .9], xf: v => "ambang " + fmt(v, 1) });
    const line = (key, col) => { px.beginPath(); for (let a = 0.05; a <= 0.951; a += 0.01) { const m = metr(cmAt(a)); a === 0.05 ? px.moveTo(X(a), Y(m[key])) : px.lineTo(X(a), Y(m[key])); } px.strokeStyle = col; px.lineWidth = 2.5; px.stroke(); };
    line("P", BLUE); line("R", OR);
    const m = metr(cmAt(t));
    px.strokeStyle = "#13315C"; px.lineWidth = 1.5; px.setLineDash([5, 5]); px.beginPath(); px.moveTo(X(t), Y(1)); px.lineTo(X(t), Y(0)); px.stroke(); px.setLineDash([]);
    [["P", BLUE], ["R", OR]].forEach(([k, c]) => { px.beginPath(); px.arc(X(t), Y(m[k]), 6, 0, 7); px.fillStyle = c; px.fill(); });
    hand(px, "precision", X(.9), Y(metr(cmAt(.9)).P) + 22, BLUE, 20, "right");
    hand(px, "recall", X(.12), Y(metr(cmAt(.12)).R) + 24, "#B45309", 20, "left");
  }
  function isi() {
    const t = +$("#tS").value / 100; $("#tO").textContent = fmt(t, 2);
    const c = cmAt(t), m = metr(c);
    $("#cm").innerHTML = cmHTML(c);
    $("#prOut").innerHTML = `<div><b class="bl">${pct(m.P, 0)}</b><span>precision = ${c.tp} ÷ ${c.tp + c.fp}</span></div><div><b class="or">${pct(m.R, 0)}</b><span>recall = ${c.tp} ÷ ${c.tp + c.fn}</span></div><div><b>${fmt(m.F, 2)}</b><span>F1</span></div><div><b class="gr">${pct(m.A, 0)}</b><span>akurasi</span></div>`;
    drawHist(); drawPR();
  }
  $("#tS").addEventListener("input", isi);

  /* Demo: skenario dengan prevalensi dan biaya berbeda, dihitung analitis untuk 10.000 postingan */
  function erf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
  const above = (t, m) => 0.5 * (1 - erf((t - m) / (SD * Math.SQRT2)));
  const PRE = {
    anak: { prev: 0.02, cFP: 1, cFN: 100, desc: "Konten berbahaya bagi anak: jarang (2%), tetapi satu yang lolos sangat merugikan. Salah lolos dianggap 100× lebih buruk dari salah hapus." },
    spam: { prev: 0.10, cFP: 5, cFN: 1, desc: "Spam ringan: cukup sering (10%), tapi menghapus postingan jujur lebih menyebalkan. Salah hapus dianggap 5× lebih buruk." },
    hoaks: { prev: 0.05, cFP: 3, cFN: 3, desc: "Hoaks politik: 5% postingan. Salah hapus dianggap sensor, salah lolos menyebarkan kebohongan. Keduanya sama berat." }
  };
  let pre = "anak";
  const N = 10000;
  function counts(t, p) { const nV = N * p.prev, nA = N - nV; const tp = nV * above(t, MB), fp = nA * above(t, MA); return { tp, fp, fn: nV - tp, tn: nA - fp }; }
  const cost = (t, p) => { const c = counts(t, p); return c.fp * p.cFP + c.fn * p.cFN; };
  function bestT(p) { let b = 0.5, bc = Infinity; for (let t = 0.05; t <= 0.95; t += 0.01) { const c = cost(t, p); if (c < bc) { bc = c; b = t; } } return b; }
  const dc = $("#dC"), dx = dc.getContext("2d");
  function drawDemo(t, bt) {
    const w = dc.width, h = dc.height;
    dx.clearRect(0, 0, w, h);
    const { X } = axes(dx, { w, h, L: 20, R: 20, T: 40, B: 50, x0: 0, x1: 1, y0: 0, y1: 1, xt: [0, .25, .5, .75, 1], xf: v => "skor " + fmt(v, 2) });
    dx.fillStyle = "rgba(19,49,92,.05)"; dx.fillRect(X(t), 40, X(1) - X(t), h - 90);
    D.forEach(d => {
      const cx = X(d.s), H2 = h - 112, cy = d.y ? 50 + d.j * H2 * 0.38 : 50 + H2 * 0.45 + d.j * H2 * 0.55, del = d.s >= t;
      dx.beginPath(); dx.arc(cx, cy, 4.5, 0, 7);
      const col = d.y ? OR : BLUE;
      if (del) { dx.fillStyle = col; dx.fill(); } else { dx.strokeStyle = col; dx.lineWidth = 1.6; dx.stroke(); }
    });
    dx.strokeStyle = "#13315C"; dx.lineWidth = 2.5; dx.setLineDash([7, 6]); dx.beginPath(); dx.moveTo(X(t), 30); dx.lineTo(X(t), h - 50); dx.stroke(); dx.setLineDash([]);
    dx.strokeStyle = "#047857"; dx.lineWidth = 2; dx.beginPath(); dx.moveTo(X(bt), h - 58); dx.lineTo(X(bt), h - 44); dx.stroke();
    hand(dx, "dihapus (isi penuh) →", clamp(X(t) + 8, 0, w - 170), 26, "#13315C", 18, "left");
    hand(dx, "● biru aman  ● oranye melanggar (contoh 400)", 20, h - 4, "#6B7280", 16, "left");
  }
  function demo() {
    const p = PRE[pre], t = +$("#dt").value / 100, bt = bestT(p);
    $("#dtO").textContent = fmt(t, 2); $("#dDesc").textContent = p.desc;
    const c = counts(t, p), P = c.tp / Math.max(1e-9, c.tp + c.fp), R = c.tp / (c.tp + c.fn), A = (c.tp + c.tn) / N;
    $("#dFP").textContent = fmt(Math.round(c.fp)); $("#dFN").textContent = fmt(Math.round(c.fn));
    $("#dP").textContent = pct(P, 0); $("#dR").textContent = pct(R, 0); $("#dA").textContent = pct(A, 1);
    const ratio = cost(t, p) / cost(bt, p), v = $("#dv");
    if (ratio < 1.1) { v.className = "verdict hm"; $("#dvn").textContent = "Pas"; $("#dvt").textContent = `Ambang ${fmt(t, 2)} mendekati keseimbangan terbaik untuk skenario ini (sekitar ${fmt(bt, 2)}, tanda hijau).`; }
    else { v.className = "verdict sp"; $("#dvn").textContent = t > bt ? "Longgar" : "Ketat"; $("#dvt").textContent = t > bt ? `Terlalu banyak pelanggaran lolos untuk skenario ini. Coba turunkan ambang ke sekitar ${fmt(bt, 2)}.` : `Terlalu banyak postingan jujur terhapus untuk skenario ini. Coba naikkan ambang ke sekitar ${fmt(bt, 2)}.`; }
    drawDemo(t, bt);
  }
  $$("#dPre button").forEach(b => b.addEventListener("click", () => { $$("#dPre button").forEach(x => x.classList.toggle("on", x === b)); pre = b.dataset.p; demo(); }));
  $("#dt").addEventListener("input", demo);
  fontsReady(() => { isi(); demo(); });
})();
