/* StatVille · Topik 09: clustering K-means. Data lagu fiktif. */
(function () {
  "use strict";
  const { $, fmt, axes, hand, fontsReady, clamp } = SV;
  let seed = 9;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const g = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd());
  const BASE = [[0.22, 0.28, 24], [0.8, 0.8, 24], [0.82, 0.3, 20], [0.34, 0.72, 22]];
  const P = [];
  BASE.forEach(([e, d, n]) => { for (let i = 0; i < n; i++) P.push({ e: clamp(e + 0.085 * g(), 0.02, 0.98), d: clamp(d + 0.085 * g(), 0.02, 0.98), c: -1 }); });
  const COL = ["#2563EB", "#F59E0B", "#047857", "#DB2777", "#7C3AED", "#0891B2"];
  const d2 = (a, b) => (a.e - b.e) ** 2 + (a.d - b.d) ** 2;
  function initC(k) { return Array.from({ length: k }, () => ({ e: 0.1 + 0.8 * rnd(), d: 0.1 + 0.8 * rnd() })); }
  function assign(pts, C) { let ch = 0; pts.forEach(p => { let b = 0, bd = Infinity; C.forEach((c, i) => { const v = d2(p, c); if (v < bd) { bd = v; b = i; } }); if (p.c !== b) ch++; p.c = b; }); return ch; }
  function update(pts, C) { let mv = 0; C.forEach((c, i) => { const m = pts.filter(p => p.c === i); if (!m.length) return; const ne = m.reduce((s, p) => s + p.e, 0) / m.length, nd = m.reduce((s, p) => s + p.d, 0) / m.length; mv += Math.hypot(ne - c.e, nd - c.d); c.e = ne; c.d = nd; }); return mv; }
  const inertia = (pts, C) => pts.reduce((s, p) => s + (p.c >= 0 ? d2(p, C[p.c]) : 0), 0);
  function drawField(cv, pts, C, opt = {}) {
    const x = cv.getContext("2d"), w = cv.width, h = cv.height;
    x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 46, R: 16, T: 16, B: 40, x0: 0, x1: 1, y0: 0, y1: 1, yt: [0, .5, 1], yf: v => fmt(v, 1), xt: [0, .25, .5, .75, 1], xf: v => fmt(v, 2) });
    hand(x, "energi →", w - 18, h - 4, "#6B7280", 18, "right");
    x.save(); x.translate(14, 60); x.rotate(-Math.PI / 2); hand(x, "danceability →", -10, 0, "#6B7280", 18, "right"); x.restore();
    if (opt.lines) pts.forEach(p => { if (p.c < 0) return; x.strokeStyle = COL[p.c] + "40"; x.lineWidth = 1; x.beginPath(); x.moveTo(X(p.e), Y(p.d)); x.lineTo(X(C[p.c].e), Y(C[p.c].d)); x.stroke(); });
    pts.forEach(p => { x.beginPath(); x.arc(X(p.e), Y(p.d), p.isNew ? 8 : 5, 0, 7); x.fillStyle = p.c >= 0 ? COL[p.c] : "#9CA3AF"; x.globalAlpha = p.c >= 0 ? .85 : .7; x.fill(); x.globalAlpha = 1; if (p.isNew) { x.strokeStyle = "#13315C"; x.lineWidth = 2; x.stroke(); } });
    C.forEach((c, i) => { const cx = X(c.e), cy = Y(c.d); x.lineWidth = 4; x.strokeStyle = "#fff"; x.beginPath(); x.moveTo(cx - 10, cy - 10); x.lineTo(cx + 10, cy + 10); x.moveTo(cx + 10, cy - 10); x.lineTo(cx - 10, cy + 10); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = COL[i]; x.stroke(); if (opt.names) { x.font = "700 20px Caveat, cursive"; x.textAlign = "center"; x.lineWidth = 5; x.strokeStyle = "rgba(255,255,255,.9)"; x.strokeText(opt.names[i], cx, cy - 18); hand(x, opt.names[i], cx, cy - 18, COL[i], 20, "center"); } });
    return { X, Y };
  }

  /* Isi: K = 3 langkah demi langkah */
  const kC = $("#kC");
  let Pi = P.map(p => ({ e: p.e, d: p.d, c: -1 })), Ci = [], phase = 0, round = 0;
  function newIsi() { seed = 3 + Math.floor(Math.random() * 1000); Pi.forEach(p => p.c = -1); Ci = initC(3); phase = 0; round = 0; drawIsi("Tiga pusat (tanda ×) ditaruh acak. Tekan \"Tetapkan kelompok\"."); }
  function drawIsi(msg) { drawField(kC, Pi, Ci, { lines: phase === 1 }); $("#kTxt").textContent = msg; }
  $("#kAsg").addEventListener("click", () => { const ch = assign(Pi, Ci); phase = 1; drawIsi(ch ? `Putaran ${round + 1}: ${ch} lagu pindah kelompok. Garis tipis menunjukkan pusat terdekat tiap lagu. Sekarang tekan "Geser pusat".` : "Tidak ada lagu yang pindah. Kelompok sudah stabil, algoritma selesai."); });
  $("#kUpd").addEventListener("click", () => { if (Pi[0].c < 0) { assign(Pi, Ci); } const mv = update(Pi, Ci); round++; phase = 0; drawIsi(mv > 0.002 ? `Putaran ${round}: pusat bergeser ke rata-rata anggotanya (total geser ${fmt(mv, 3)}). Ulangi "Tetapkan kelompok".` : `Putaran ${round}: pusat hampir tidak bergerak. Kelompok stabil.`); });
  $("#kNew").addEventListener("click", newIsi);

  /* Metode siku */
  function kmeansFull(pts, k, runs = 6) {
    let best = Infinity;
    for (let r = 0; r < runs; r++) { const q = pts.map(p => ({ e: p.e, d: p.d, c: -1 })); const C = initC(k); for (let it = 0; it < 40; it++) { const ch = assign(q, C); update(q, C); if (!ch && it) break; } best = Math.min(best, inertia(q, C)); }
    return best;
  }
  let elbow = null;
  function drawElbow() {
    if (!elbow) { seed = 99; elbow = [1, 2, 3, 4, 5, 6, 7, 8].map(k => kmeansFull(P, k)); }
    const cv = $("#eC"), x = cv.getContext("2d"), w = cv.width, h = cv.height, mx = elbow[0];
    x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 50, R: 20, T: 20, B: 30, x0: 0.6, x1: 8.4, y0: 0, y1: mx * 1.05, yt: [0, mx / 2, mx].map(v => +v.toFixed(1)), yf: v => fmt(v, 1), xt: [1, 2, 3, 4, 5, 6, 7, 8], xf: v => "K=" + v });
    x.beginPath(); elbow.forEach((v, i) => { i ? x.lineTo(X(i + 1), Y(v)) : x.moveTo(X(i + 1), Y(v)); }); x.strokeStyle = "#2563EB"; x.lineWidth = 2.5; x.stroke();
    elbow.forEach((v, i) => { x.beginPath(); x.arc(X(i + 1), Y(v), i === 3 ? 8 : 5, 0, 7); x.fillStyle = i === 3 ? "#F59E0B" : "#2563EB"; x.fill(); });
    hand(x, "siku: K = 4", X(4) + 14, Y(elbow[3]) - 14, "#B45309", 22, "left");
  }

  /* Demo */
  const dC = $("#dC");
  let Pd = P.map(p => ({ e: p.e, d: p.d, c: -1 })), Cd = [], it = 0, timer = null, sy = 1;
  function nameOf(c) {
    const hiE = c.e > 0.55, hiD = c.d > 0.55, mid = Math.abs(c.e - 0.5) < 0.12 && Math.abs(c.d - 0.5) < 0.12;
    if (mid) return "Campur aduk";
    return hiE ? (hiD ? "Pesta 🎉" : "Olahraga 🏃") : (hiD ? "Santai groove 🌴" : "Galau malam 🌙");
  }
  function names() { const seen = {}; return Cd.map(c => { const n = nameOf(c); seen[n] = (seen[n] || 0) + 1; return seen[n] > 1 ? n + " " + seen[n] : n; }); }
  function resetD() { if (timer) { clearInterval(timer); timer = null; } sy += 17; seed = sy; const k = +$("#dk").value; $("#dkO").textContent = k; Pd.forEach(p => p.c = -1); Cd = initC(k); it = 0; renderD(); }
  function stepD() { const ch = assign(Pd, Cd); update(Pd, Cd); it++; renderD(); return ch; }
  function renderD() {
    const done = Pd[0].c >= 0, nm = done ? names() : null;
    drawField(dC, Pd, Cd, { names: nm });
    $("#dIt").textContent = it; $("#dIn").textContent = done ? fmt(inertia(Pd, Cd), 2) : "–";
    $("#dList").innerHTML = done ? Cd.map((c, i) => { const n = Pd.filter(p => p.c === i).length; return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);width:100%"><i style="width:14px;height:14px;border-radius:50%;background:${COL[i]};flex:none"></i><b style="flex:1">${nm[i]}</b><span class="small mute">${n} lagu · energi ${fmt(c.e, 2)} · dance ${fmt(c.d, 2)}</span></div>`; }).join("") : `<p class="small mute">Pusat masih acak. Tekan "Jalankan K-means".</p>`;
  }
  $("#dk").addEventListener("input", () => { Pd = Pd.filter(p => !p.isNew); resetD(); });
  $("#dRst").addEventListener("click", resetD);
  $("#dStep").addEventListener("click", () => { if (timer) return; stepD(); });
  $("#dRun").addEventListener("click", () => { if (timer) return; timer = setInterval(() => { const ch = stepD(); if ((!ch && it > 1) || it > 30) { clearInterval(timer); timer = null; } }, 450); });
  dC.addEventListener("click", ev => {
    const r = dC.getBoundingClientRect(), sx = dC.width / r.width, px = (ev.clientX - r.left) * sx, py = (ev.clientY - r.top) * (dC.height / r.height);
    const e = (px - 46) / (dC.width - 62), d = 1 - (py - 16) / (dC.height - 56);
    if (e < 0 || e > 1 || d < 0 || d > 1) return;
    Pd.forEach(p => p.isNew = false);
    const np = { e, d, c: -1, isNew: true }; Pd.push(np);
    if (Pd[0].c >= 0) { let b = 0, bd = Infinity; Cd.forEach((c, i) => { const v = d2(np, c); if (v < bd) { bd = v; b = i; } }); np.c = b; }
    renderD();
  });

  fontsReady(() => { if (!Ci.length) newIsi(); else drawIsi($("#kTxt").textContent); drawElbow(); if (!Cd.length) resetD(); else renderD(); });
})();
