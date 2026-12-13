/* StatVille · Topik 04: sampling acak dan margin of error. Semua data fiktif. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = (x, d = 0) => x.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (x, d = 1) => fmt(x * 100, d) + "%";

  window.addEventListener("load", () => {
    if (window.renderMathInElement) renderMathInElement(document.body, { delimiters: [{ left: "\\[", right: "\\]", display: true }], throwOnError: false });
  });
  $$(".band .card, .band h3, .step, .stat").forEach(el => el.classList.add("rv"));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { threshold: 0.18 });
  $$(".rv, .sk.draw").forEach(el => io.observe(el));
  const navLinks = $$("nav.top a[data-nav]");
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach(a => { const s = $(a.getAttribute("href")); if (s) navIO.observe(s); });

  /* ---------- negara mini ---------- */
  const COLS = 100, ROWS = 50, N = COLS * ROWS;
  const gauss = () => { const u = Math.max(1e-9, Math.random()), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  let T = [], TRUE = 0;
  function makeCountry(baseKota) {
    const centers = [[15, 12], [62, 30], [85, 10], [35, 40]];
    const dist = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = Math.min(...centers.map(([x, y]) => Math.hypot(c - x, (r - y) * 1.4))) + Math.random() * 6;
      dist.push(d);
    }
    const cut = dist.slice().sort((a, b) => a - b)[Math.floor(N * 0.4)];
    T = dist.map((d, i) => {
      const kota = d < cut, v = 180 + Math.floor(Math.random() * 121);
      const s = Math.min(0.95, Math.max(0.05, (kota ? baseKota : baseKota + 0.11) + gauss() * 0.08));
      return { i, kota, v, a: Math.round(v * s) };
    });
    TRUE = T.reduce((s, t) => s + t.a, 0) / T.reduce((s, t) => s + t.v, 0);
  }
  makeCountry(0.47);

  function sample(n, method) {
    const pool = method === "kota" ? T.filter(t => t.kota) : T;
    const k = Math.min(n, pool.length), idx = pool.map((_, i) => i);
    for (let i = 0; i < k; i++) { const j = i + Math.floor(Math.random() * (idx.length - i)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx.slice(0, k).map(i => pool[i]);
  }
  function estimate(S) {
    const A = S.reduce((s, t) => s + t.a, 0), V = S.reduce((s, t) => s + t.v, 0), n = S.length, p = A / V, vbar = V / n;
    const s2 = S.reduce((s, t) => s + (t.a - p * t.v) ** 2, 0) / Math.max(1, n - 1);
    const se = Math.sqrt(s2 / n) / vbar * Math.sqrt(Math.max(0, 1 - n / N));
    return { p, moe: 1.96 * se, n };
  }

  function drawMap(c, S) {
    const x = c.getContext("2d"), w = c.width, h = c.height, cw = w / COLS, ch = h / ROWS;
    x.clearRect(0, 0, w, h);
    T.forEach(t => { x.fillStyle = t.kota ? "#9CA3AF" : "#E5E7EB"; x.fillRect((t.i % COLS) * cw + .5, Math.floor(t.i / COLS) * ch + .5, cw - 1, ch - 1); });
    x.fillStyle = "#2563EB";
    (S || []).forEach(t => { const cx = (t.i % COLS) * cw + cw / 2, cy = Math.floor(t.i / COLS) * ch + ch / 2; x.beginPath(); x.arc(cx, cy, Math.max(1.6, Math.min(4, cw * .5)), 0, 7); x.fill(); });
  }

  /* ---------- langkah 1 & 2 ---------- */
  function step1() {
    const S = sample(100, "acak");
    drawMap($("#popC"), S);
    $("#popTxt").textContent = `100 dari ${fmt(N)} TPS terpilih (2%). ${S.filter(t => t.kota).length} di kota, ${S.filter(t => !t.kota).length} di desa.`;
    $("#pHat").textContent = pct(estimate(S).p);
  }
  $("#popDraw").addEventListener("click", step1);

  /* ---------- langkah 3: teorema limit pusat ---------- */
  const cc = $("#cltC"), cx = cc.getContext("2d");
  function clt() {
    const n = +$("#nS").value; $("#nO").textContent = fmt(n);
    const ps = []; let moe = 0;
    for (let r = 0; r < 500; r++) { const e = estimate(sample(n, "acak")); ps.push(e.p); moe += e.moe; }
    moe /= 500;
    const w = cc.width, h = cc.height, L = 30, R = 20, B0 = h - 34, lo = TRUE - 0.12, hi = TRUE + 0.12;
    const X = v => L + (v - lo) / (hi - lo) * (w - L - R);
    cx.clearRect(0, 0, w, h);
    const bw = 0.0025, bins = {};
    ps.forEach(p => { const b = Math.round(p / bw); bins[b] = (bins[b] || 0) + 1; });
    const mx = Math.max(...Object.values(bins));
    cx.fillStyle = "#13315C";
    Object.entries(bins).forEach(([b, k]) => { const v = b * bw, bh = k / mx * (B0 - 40); cx.fillRect(X(v - bw / 2) + .5, B0 - bh, Math.max(1, X(v + bw / 2) - X(v - bw / 2) - 1), bh); });
    cx.strokeStyle = "#3A3A3A"; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(L, B0); cx.lineTo(w - R, B0); cx.stroke();
    cx.font = "12px Inter"; cx.fillStyle = "#6B7280"; cx.textAlign = "center";
    for (let v = Math.ceil(lo * 50) / 50; v <= hi; v += 0.02) cx.fillText(pct(v, 0), X(v), h - 12);
    cx.strokeStyle = "#2563EB"; cx.lineWidth = 2; cx.setLineDash([5, 4]);
    cx.beginPath(); cx.moveTo(X(TRUE), 10); cx.lineTo(X(TRUE), B0); cx.stroke();
    cx.strokeStyle = "#F59E0B"; [TRUE - moe, TRUE + moe].forEach(v => { cx.beginPath(); cx.moveTo(X(v), 26); cx.lineTo(X(v), B0); cx.stroke(); });
    cx.setLineDash([]);
    cx.font = "700 18px Caveat, cursive"; cx.textAlign = "left"; cx.fillStyle = "#2563EB"; cx.fillText("hasil asli", X(TRUE) + 6, 22);
    cx.fillStyle = "#B45309"; cx.fillText("± MoE", X(TRUE + moe) + 6, 40);
    const inside = ps.filter(p => Math.abs(p - TRUE) <= moe).length / ps.length;
    $("#cltTxt").innerHTML = `Dengan ${fmt(n)} TPS per sampel, margin of error ≈ <b>±${fmt(moe * 100, 2)} poin</b>, dan <b>${pct(inside, 0)}</b> dari 500 perkiraan jatuh dalam rentang itu (target teori: 95%).`;
  }
  $("#nS").addEventListener("input", () => { $("#nO").textContent = fmt(+$("#nS").value); });
  $("#nS").addEventListener("change", clt);
  $("#cltRun").addEventListener("click", clt);

  /* ---------- langkah 4: tabel ---------- */
  const NS = [100, 400, 1000, 2000, 4000, 8000];
  $("#moeTbl").innerHTML = `<thead><tr><th>Ukuran sampel (n)</th>${NS.map(n => `<th class="r">${fmt(n)}</th>`).join("")}</tr></thead><tbody><tr><td>Margin of error 95%</td>${NS.map(n => `<td class="r">±${fmt(196 * Math.sqrt(0.25 / n), 1)}</td>`).join("")}</tr></tbody>`;

  /* ---------- demo ---------- */
  let method = "acak", last = null, revealed = false, runs = 0, hits = 0;
  const dci = $("#dCI"), dx = dci.getContext("2d");
  $("#dn").addEventListener("input", () => $("#dnO").textContent = fmt(+$("#dn").value));
  $("#dnO").textContent = fmt(+$("#dn").value);
  $$(".seg button").forEach(b => b.addEventListener("click", () => { method = b.dataset.m; $$(".seg button").forEach(x => x.classList.toggle("on", x === b)); }));
  function drawCI() {
    const w = dci.width, h = dci.height, L = 20, R = 20, lo = 0.40, hi = 0.66, y = 56;
    const X = v => L + (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * (w - L - R);
    dx.clearRect(0, 0, w, h);
    dx.font = "14px Inter"; dx.fillStyle = "#6B7280"; dx.textAlign = "center";
    for (let v = 0.40; v <= 0.6601; v += 0.05) { dx.fillText(pct(v, 0), X(v), h - 8); }
    dx.strokeStyle = "#D1D5DB"; dx.lineWidth = 1; dx.beginPath(); dx.moveTo(L, h - 24); dx.lineTo(w - R, h - 24); dx.stroke();
    dx.strokeStyle = "#3A3A3A"; dx.setLineDash([3, 3]); dx.beginPath(); dx.moveTo(X(0.5), 10); dx.lineTo(X(0.5), h - 24); dx.stroke(); dx.setLineDash([]);
    dx.fillStyle = "#3A3A3A"; dx.font = "700 19px Caveat, cursive"; dx.fillText("50%", X(0.5), 12);
    if (last) {
      dx.strokeStyle = "#13315C"; dx.lineWidth = 4; dx.lineCap = "round";
      dx.beginPath(); dx.moveTo(X(last.p - last.moe), y); dx.lineTo(X(last.p + last.moe), y); dx.stroke();
      dx.fillStyle = "#13315C"; dx.beginPath(); dx.arc(X(last.p), y, 7, 0, 7); dx.fill();
    }
    if (revealed) {
      dx.strokeStyle = "#2563EB"; dx.lineWidth = 2.5; dx.beginPath(); dx.moveTo(X(TRUE), 22); dx.lineTo(X(TRUE), h - 24); dx.stroke();
      dx.fillStyle = "#2563EB"; dx.font = "700 19px Caveat, cursive"; dx.textAlign = "left"; dx.fillText("asli " + pct(TRUE), X(TRUE) + 5, 32);
    }
  }
  function verdict() {
    if (!last) return;
    const lo = last.p - last.moe, hi = last.p + last.moe;
    let t = lo > 0.5 ? `Seluruh rentang di atas 50%: <b>A diperkirakan unggul.</b>` : hi < 0.5 ? `Seluruh rentang di bawah 50%: <b>B diperkirakan unggul.</b>` : `Rentang memotong 50%: <b>terlalu ketat untuk disimpulkan.</b>`;
    if (revealed) {
      const ok = Math.abs(TRUE - last.p) <= last.moe;
      t += `<br>Hasil asli ${pct(TRUE)}. Rentangmu ${ok ? "<b>mencakup</b> hasil asli ✅" : "<b>tidak mencakup</b> hasil asli ❌"}${!ok && last.method === "kota" ? " — sampelnya bias karena hanya kota." : ""}`;
    }
    $("#dVerdict").innerHTML = t;
  }
  $("#dRun").addEventListener("click", () => {
    const S = sample(+$("#dn").value, method), e = estimate(S);
    last = { ...e, method }; revealed = false;
    drawMap($("#dMap"), S);
    $("#dEst").textContent = pct(e.p);
    $("#dMoe").innerHTML = `± ${fmt(e.moe * 100, 2)} poin (95%) · rentang ${pct(e.p - e.moe)}–${pct(e.p + e.moe)} · ${fmt(e.n)} TPS ${method === "kota" ? "kota saja" : "acak"}`;
    runs++; if (Math.abs(TRUE - e.p) <= e.moe) hits++;
    $("#dHist").textContent = `Dari ${runs} kali percobaan di negara ini, ${hits} rentang mencakup hasil asli.`;
    drawCI(); verdict();
  });
  $("#dReveal").addEventListener("click", () => { revealed = true; drawCI(); verdict(); });
  $("#dNew").addEventListener("click", () => {
    makeCountry(0.40 + Math.random() * 0.12); last = null; revealed = false; runs = 0; hits = 0;
    drawMap($("#dMap"), []); $("#dEst").textContent = "–"; $("#dMoe").textContent = ""; $("#dHist").textContent = "";
    $("#dVerdict").textContent = "Negara baru dibuat. Hasil aslinya dirahasiakan. Ambil sampel!";
    drawCI(); step1(); clt();
  });

  step1(); clt(); drawMap($("#dMap"), []); drawCI();
  if (document.fonts) document.fonts.ready.then(() => { clt(); drawCI(); });
})();
