/* StatVille · Topik 10: regresi linear untuk ETA. Data perjalanan fiktif. */
(function () {
  "use strict";
  const { $, $$, fmt, pct, axes, hand, fontsReady, clamp } = SV;
  let seed = 10;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const g = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd());
  const TRUE = { a: 4, b: 2.6, r: 9, h: 6, sd: 3 };
  const sim = (km, r, h, rn = g) => Math.max(3, TRUE.a + TRUE.b * km + TRUE.r * r + TRUE.h * h + TRUE.sd * rn());
  const D = [];
  for (let i = 0; i < 60; i++) { const km = 1.5 + 22 * rnd(), r = rnd() < 0.35 ? 1 : 0, h = rnd() < 0.25 ? 1 : 0; D.push({ x: km, r, h, y: sim(km, r, h) }); }
  const n = D.length, mx = D.reduce((s, d) => s + d.x, 0) / n, my = D.reduce((s, d) => s + d.y, 0) / n;
  const bOLS = D.reduce((s, d) => s + (d.x - mx) * (d.y - my), 0) / D.reduce((s, d) => s + (d.x - mx) ** 2, 0), aOLS = my - bOLS * mx;
  const sse = (a, b) => D.reduce((s, d) => s + (d.y - a - b * d.x) ** 2, 0);
  const SST = D.reduce((s, d) => s + (d.y - my) ** 2, 0);
  /* regresi berganda: persamaan normal */
  function solve(A, y) { const m = A.length, M = A.map((r, i) => [...r, y[i]]); for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < m; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= m; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[m] / r[i]); }
  const feats = d => [1, d.x, d.r, d.h];
  const XtX = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => D.reduce((s, d) => s + feats(d)[i] * feats(d)[j], 0)));
  const Xty = [0, 1, 2, 3].map(i => D.reduce((s, d) => s + feats(d)[i] * d.y, 0));
  const W = solve(XtX, Xty);
  const pred = (km, r, h) => W[0] + W[1] * km + W[2] * r + W[3] * h;
  const SSEm = D.reduce((s, d) => s + (d.y - pred(d.x, d.r, d.h)) ** 2, 0);
  const R2 = 1 - SSEm / SST, RMSE = Math.sqrt(SSEm / n), R2s = 1 - sse(aOLS, bOLS) / SST, RMSEs = Math.sqrt(sse(aOLS, bOLS) / n);

  const rC = $("#rC");
  let fitAnim = null;
  function frame(x, w, h, o = {}) { return axes(x, Object.assign({ w, h, L: 50, R: 16, T: 16, B: 40, x0: 0, x1: 25, y0: 0, y1: 90, yt: [0, 30, 60, 90], yf: v => v + "'", xt: [0, 5, 10, 15, 20, 25], xf: v => v + " km" }, o)); }
  function drawR() {
    const a = +$("#ra").value, b = +$("#rb").value / 10, x = rC.getContext("2d"), w = rC.width, h = rC.height;
    $("#raO").textContent = fmt(a, 0); $("#rbO").textContent = fmt(b, 1);
    x.clearRect(0, 0, w, h);
    const { X, Y } = frame(x, w, h);
    D.forEach(d => { const yh = a + b * d.x; x.strokeStyle = "rgba(245,158,11,.75)"; x.setLineDash([4, 3]); x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(d.x), Y(clamp(d.y, 0, 90))); x.lineTo(X(d.x), Y(clamp(yh, 0, 90))); x.stroke(); x.setLineDash([]); });
    D.forEach(d => { x.beginPath(); x.arc(X(d.x), Y(d.y), 5, 0, 7); x.fillStyle = "#8DA9C4"; x.fill(); x.strokeStyle = "#13315C"; x.lineWidth = 1; x.stroke(); });
    x.save(); x.beginPath(); x.rect(50, 16, w - 66, h - 56); x.clip();
    x.strokeStyle = "#2563EB"; x.lineWidth = 3; x.beginPath(); x.moveTo(X(0), Y(a)); x.lineTo(X(25), Y(a + 25 * b)); x.stroke(); x.restore();
    hand(x, "jarak →", w - 18, h - 2, "#6B7280", 18, "right");
    hand(x, `ŷ = ${fmt(a, 1)} + ${fmt(b, 2)}x`, X(2), 36, "#2563EB", 22, "left");
    const s = sse(a, b), best = sse(aOLS, bOLS);
    $("#rSse").innerHTML = `<div><b class="or">${fmt(s, 0)}</b><span>jumlah kuadrat galat (Σe²)</span></div><div><b class="gr">${fmt(best, 0)}</b><span>nilai terkecil yang mungkin</span></div><div><b class="bl">${s <= best * 1.03 ? "Pas!" : "×" + fmt(s / best, 1)}</b><span>dibanding garis terbaik</span></div>`;
  }
  ["ra", "rb"].forEach(id => $("#" + id).addEventListener("input", () => { if (fitAnim) { cancelAnimationFrame(fitAnim); fitAnim = null; } $("#rTxt").textContent = ""; drawR(); }));
  $("#rFit").addEventListener("click", () => {
    const a0 = +$("#ra").value, b0 = +$("#rb").value, a1 = Math.round(aOLS), b1 = Math.round(bOLS * 10), t0 = performance.now();
    const go = t => { const k = Math.min(1, (t - t0) / 700), e = 1 - (1 - k) ** 3; $("#ra").value = Math.round(a0 + (a1 - a0) * e); $("#rb").value = Math.round(b0 + (b1 - b0) * e); drawR(); if (k < 1) fitAnim = requestAnimationFrame(go); else { fitAnim = null; $("#rTxt").textContent = `Rumus memberi a = ${fmt(aOLS, 2)} menit dan b = ${fmt(bOLS, 2)} menit per km. Artinya: tiap tambahan 1 km menambah sekitar ${fmt(bOLS, 1)} menit. Slider dibulatkan ke angka terdekat.`; } };
    fitAnim = requestAnimationFrame(go);
  });
  $("#mOut").innerHTML = `<div><b>${fmt(W[0], 1)}'</b><span>a · waktu awal</span></div><div><b class="bl">${fmt(W[1], 2)}'</b><span>b₁ · per km</span></div><div><b class="or">+${fmt(W[2], 1)}'</b><span>b₂ · jika jam sibuk</span></div><div><b class="gr">+${fmt(W[3], 1)}'</b><span>b₃ · jika hujan</span></div>`;
  $("#qOut").innerHTML = `<div><b>${pct(R2s, 0)} → <i style="color:var(--blue);font-style:normal">${pct(R2, 0)}</i></b><span>R²: jarak saja → dengan sibuk &amp; hujan</span></div><div><b>${fmt(RMSEs, 1)}' → <i style="color:var(--blue);font-style:normal">${fmt(RMSE, 1)}'</i></b><span>RMSE (menit)</span></div>`;

  /* Demo */
  const dC = $("#dC");
  let cond = { r: 0, h: 0 }, trips = [], hit = 0, miss = 0;
  const COLS = { "00": "#8DA9C4", "10": "#F59E0B", "01": "#2563EB", "11": "#7C3AED" };
  function drawD() {
    const km = +$("#dd").value / 10, x = dC.getContext("2d"), w = dC.width, h = dC.height;
    x.clearRect(0, 0, w, h);
    const { X, Y } = frame(x, w, h, { y1: 100, yt: [0, 25, 50, 75, 100] });
    const lo = (k) => pred(k, cond.r, cond.h) - 2 * RMSE, hi = k => pred(k, cond.r, cond.h) + 2 * RMSE;
    x.beginPath(); x.moveTo(X(0), Y(hi(0))); x.lineTo(X(25), Y(hi(25))); x.lineTo(X(25), Y(lo(25))); x.lineTo(X(0), Y(Math.max(0, lo(0)))); x.closePath(); x.fillStyle = "rgba(37,99,235,.10)"; x.fill();
    D.forEach(d => { const on = d.r === cond.r && d.h === cond.h; x.globalAlpha = on ? 1 : 0.25; x.beginPath(); x.arc(X(d.x), Y(d.y), on ? 5 : 4, 0, 7); x.fillStyle = COLS["" + d.r + d.h]; x.fill(); }); x.globalAlpha = 1;
    x.strokeStyle = "#2563EB"; x.lineWidth = 3; x.beginPath(); x.moveTo(X(0), Y(pred(0, cond.r, cond.h))); x.lineTo(X(25), Y(pred(25, cond.r, cond.h))); x.stroke();
    const e = pred(km, cond.r, cond.h);
    x.strokeStyle = "#13315C"; x.lineWidth = 1.5; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(X(km), Y(0)); x.lineTo(X(km), Y(e)); x.stroke(); x.setLineDash([]);
    x.lineWidth = 3; x.strokeStyle = "#13315C"; x.beginPath(); x.moveTo(X(km), Y(e - 2 * RMSE)); x.lineTo(X(km), Y(e + 2 * RMSE)); x.stroke();
    trips.forEach((t, i) => { x.beginPath(); x.arc(X(t.km), Y(Math.min(99, t.y)), i === trips.length - 1 ? 8 : 5, 0, 7); x.fillStyle = t.ok ? "#047857" : "#DC2626"; x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 2; x.stroke(); });
    x.beginPath(); x.arc(X(km), Y(e), 7, 0, 7); x.fillStyle = "#fff"; x.fill(); x.lineWidth = 3; x.strokeStyle = "#2563EB"; x.stroke();
    hand(x, "jarak →", w - 18, h - 2, "#6B7280", 18, "right");
    hand(x, "pita = rentang ±2 RMSE", 60, 34, "#2563EB", 19, "left");
  }
  function demo() {
    const km = +$("#dd").value / 10, e = pred(km, cond.r, cond.h);
    $("#ddO").textContent = fmt(km, 1) + " km";
    $("#dEta").textContent = Math.round(e) + " mnt";
    $("#dRange").textContent = `Rentang wajar: ${Math.max(1, Math.round(e - 2 * RMSE))}–${Math.round(e + 2 * RMSE)} menit (±2 RMSE)`;
    $("#dHit").textContent = hit; $("#dMiss").textContent = miss;
    drawD();
  }
  const segBind = (id, key) => $$(`#${id} button`).forEach(b => b.addEventListener("click", () => { $$(`#${id} button`).forEach(o => o.classList.toggle("on", o === b)); cond[key] = +b.dataset.v; demo(); }));
  segBind("dRush", "r"); segBind("dRain", "h");
  $("#dd").addEventListener("input", demo);
  $("#dGo").addEventListener("click", () => {
    const km = +$("#dd").value / 10, e = pred(km, cond.r, cond.h), y = sim(km, cond.r, cond.h, () => { const u = Math.max(1e-9, Math.random()), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); });
    const ok = Math.abs(y - e) <= 2 * RMSE; ok ? hit++ : miss++;
    trips.push({ km, y, ok });
    $("#dLog").textContent = `Perjalanan nyata: ${fmt(y, 0)} menit (tebakan ${Math.round(e)}). Selisih ${y >= e ? "+" : "−"}${fmt(Math.abs(y - e), 1)} menit, ${ok ? "masih dalam rentang." : "di luar rentang!"} Ulangi beberapa kali: sekitar 95% seharusnya masuk rentang.`;
    demo();
  });
  $("#dClr").addEventListener("click", () => { trips = []; hit = miss = 0; $("#dLog").textContent = ""; demo(); });
  fontsReady(() => { drawR(); demo(); });
})();
