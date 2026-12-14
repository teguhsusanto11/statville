/* StatVille · Topik 03: rata-rata Bayes untuk rating. Data ilustrasi. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = (x, d = 0) => x.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* ---------- data produk: jumlah ulasan bintang 1..5 ---------- */
  const BASE = [
    { id: "A", n: "Earbuds Kilat", d: [0, 0, 0, 1, 7] },
    { id: "B", n: "Earbuds Mantap", d: [80, 60, 160, 600, 2300] },
    { id: "C", n: "Earbuds Baru", d: [0, 0, 0, 0, 2] },
    { id: "D", n: "Earbuds Prima", d: [5, 5, 15, 60, 365] },
    { id: "E", n: "Earbuds Hemat", d: [1, 1, 3, 7, 13] },
    { id: "F", n: "Earbuds Sejuta", d: [80, 70, 150, 300, 500] }
  ];
  let P = BASE.map(p => ({ ...p, d: p.d.slice() }));
  const cnt = d => d.reduce((a, b) => a + b, 0);
  const sum = d => d.reduce((a, b, i) => a + b * (i + 1), 0);
  const mean = d => sum(d) / cnt(d);
  const sd = d => { const m = mean(d), n = cnt(d); return Math.sqrt(d.reduce((a, b, i) => a + b * (i + 1 - m) ** 2, 0) / Math.max(1, n - 1)); };
  const bayes = (d, C, m) => (C * m + sum(d)) / (C + cnt(d));
  const stars = r => "★★★★★".slice(0, Math.round(r)) + "☆☆☆☆☆".slice(0, 5 - Math.round(r));

  /* ---------- konteks: dua produk ---------- */
  const A = BASE[0], B = BASE[1];
  const card = p => {
    const n = cnt(p.d), mx = Math.max(...p.d);
    return `<div class="card pc"><h4>${p.n}</h4><div class="big">${fmt(mean(p.d), 1)}<small>dari ${fmt(n)} ulasan</small></div><div class="stars">${stars(mean(p.d))}</div>
      <div class="dist">${[5, 4, 3, 2, 1].map(s => `<div class="row"><span>${s}★</span><span class="t"><i style="width:${p.d[s - 1] / mx * 100}%"></i></span><span>${fmt(p.d[s - 1])}</span></div>`).join("")}</div></div>`;
  };
  $("#prod2").innerHTML = card(A) + card(B);
  const a1 = (sum(A.d) + 1) / (cnt(A.d) + 1), b1 = (sum(B.d) + 1) / (cnt(B.d) + 1);
  $("#oneReview").innerHTML = `Jika satu pembeli kecewa memberi bintang 1: <b>${A.n}</b> turun dari ${fmt(mean(A.d), 2)} ke <b>${fmt(a1, 2)}</b>, sedangkan <b>${B.n}</b> hanya bergeser dari ${fmt(mean(B.d), 3)} ke <b>${fmt(b1, 3)}</b>.`;

  /* ---------- langkah 2: simulasi ---------- */
  const TRUE = [0.04, 0.04, 0.08, 0.24, 0.60];
  const draw = () => { let u = Math.random(), c = 0; for (let i = 0; i < 5; i++) { c += TRUE[i]; if (u < c) return i + 1; } return 5; };
  const nFrom = v => Math.max(1, Math.round(Math.pow(10, v / 100 * 3.3)));
  const sc = $("#simC"), sx = sc.getContext("2d");
  function sim() {
    const n = nFrom(+$("#nS").value);
    $("#nO").textContent = fmt(n);
    const R = 300, means = [];
    for (let r = 0; r < R; r++) { let s = 0; for (let i = 0; i < n; i++) s += draw(); means.push(s / n); }
    const w = sc.width, h = sc.height, L = 30, Rm = 20, B0 = h - 34, lo = 2.5, hi = 5;
    const X = v => L + (v - lo) / (hi - lo) * (w - L - Rm);
    sx.clearRect(0, 0, w, h);
    sx.font = "12px Inter"; sx.fillStyle = "#6B7280"; sx.textAlign = "center";
    sx.strokeStyle = "#3A3A3A"; sx.lineWidth = 1.5; sx.beginPath(); sx.moveTo(L, B0); sx.lineTo(w - Rm, B0); sx.stroke();
    for (let v = 2.5; v <= 5.001; v += 0.5) { sx.fillText(fmt(v, 1), X(v), h - 12); sx.beginPath(); sx.moveTo(X(v), B0); sx.lineTo(X(v), B0 + 5); sx.stroke(); }
    const bins = {}, bw = 0.05, cnts = {};
    means.forEach(m => { const b = Math.round(Math.min(hi, Math.max(lo, m)) / bw); cnts[b] = (cnts[b] || 0) + 1; });
    const maxC = Math.max(...Object.values(cnts)), room = B0 - 44;
    const step = Math.min(7, room / maxC), r = Math.max(1.2, Math.min(3.2, step / 2 - 0.3));
    means.forEach(m => {
      const b = Math.round(Math.min(hi, Math.max(lo, m)) / bw);
      bins[b] = (bins[b] || 0) + 1;
      const k = bins[b], y = B0 - 4 - (k - 1) * step;
      sx.fillStyle = m >= 4.8 ? "#F59E0B" : "#13315C";
      sx.beginPath(); sx.arc(X(b * bw), y, r, 0, 7); sx.fill();
    });
    sx.strokeStyle = "#2563EB"; sx.setLineDash([5, 4]); sx.lineWidth = 2;
    sx.beginPath(); sx.moveTo(X(4.32), 8); sx.lineTo(X(4.32), B0); sx.stroke(); sx.setLineDash([]);
    sx.fillStyle = "#2563EB"; sx.font = "700 18px Caveat, cursive"; sx.textAlign = "left"; sx.fillText("kualitas asli 4,3", X(4.32) + 6, 24);
    const lo2 = Math.min(...means), hi2 = Math.max(...means), p48 = means.filter(m => m >= 4.8).length / R;
    $("#sLo").textContent = fmt(lo2, 2); $("#sHi").textContent = fmt(hi2, 2); $("#sP").textContent = fmt(p48 * 100, 0) + "%";
  }
  $("#nS").addEventListener("input", sim); $("#reSim").addEventListener("click", sim); sim();
  if (document.fonts) document.fonts.ready.then(() => { sim(); drawCI(); });

  /* ---------- langkah 3: rentang wajar ---------- */
  function drawCI() {
    const c = $("#ciC"), x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height); const w = c.width, h = c.height, L = 150, Rm = 24, lo = 3.5, hi = 5;
    const X = v => L + (v - lo) / (hi - lo) * (w - L - Rm);
    x.font = "12px Inter"; x.fillStyle = "#6B7280"; x.textAlign = "center";
    for (let v = 3.5; v <= 5.001; v += 0.25) { x.fillText(fmt(v, 2), X(v), h - 10); x.strokeStyle = "#E5E7EB"; x.beginPath(); x.moveTo(X(v), 14); x.lineTo(X(v), h - 26); x.stroke(); }
    const rows = [[A, 50, "#F59E0B"], [B, 105, "#13315C"]], txt = [];
    rows.forEach(([p, y, col]) => {
      const m = mean(p.d), se = sd(p.d) / Math.sqrt(cnt(p.d)), a = m - 2 * se, b = Math.min(5, m + 2 * se);
      x.textAlign = "left"; x.fillStyle = "#13315C"; x.font = "600 14px Inter"; x.fillText(p.n, 10, y + 5);
      x.strokeStyle = col; x.lineWidth = 3; x.lineCap = "round";
      x.beginPath(); x.moveTo(X(Math.max(lo, a)), y); x.lineTo(X(b), y); x.stroke();
      x.beginPath(); x.moveTo(X(Math.max(lo, a)), y - 8); x.lineTo(X(Math.max(lo, a)), y + 8); x.moveTo(X(b), y - 8); x.lineTo(X(b), y + 8); x.stroke();
      x.fillStyle = col; x.beginPath(); x.arc(X(m), y, 7, 0, 7); x.fill();
      txt.push(`<b>${p.n}</b>: ${fmt(m, 2)}, SE = ${fmt(se, 3)}, rentang wajar ${fmt(Math.max(1, a), 2)}–${fmt(b, 2)}`);
    });
    $("#ciTxt").innerHTML = txt.join(" · ") + ". Rentang Earbuds Kilat jauh lebih lebar dan mencakup nilai di bawah 4,6.";
  }
  drawCI();

  /* ---------- langkah 5: contoh hitung ---------- */
  const C0 = 30, m0 = 4.2;
  $("#calcTxt").innerHTML = `Dengan m = 4,2 dan C = 30:<br>${A.n}: (30×4,2 + ${sum(A.d)}) / (30 + ${cnt(A.d)}) = <b>${fmt(bayes(A.d, C0, m0), 2)}</b><br>${B.n}: (30×4,2 + ${fmt(sum(B.d))}) / (30 + ${fmt(cnt(B.d))}) = <b>${fmt(bayes(B.d, C0, m0), 2)}</b><br>→ Earbuds Mantap kini lebih tinggi.`;

  /* ---------- demo ---------- */
  let mode = "raw";
  const rank = $("#rank");
  const hd = document.createElement("li"); hd.className = "hd"; hd.innerHTML = `<span>#</span><span>Produk</span><span style="text-align:right">Rating biasa</span><span style="text-align:right">Rating Bayes</span>`;
  rank.appendChild(hd);
  const lis = {};
  P.forEach(p => { const li = document.createElement("li"); li.dataset.id = p.id; rank.appendChild(li); lis[p.id] = li; });
  $("#pSel").innerHTML = P.map(p => `<option value="${p.id}">${p.n}</option>`).join("");
  let last = null, firstRender = true;
  function render() {
    const C = +$("#cS").value, m = $("#mS").value / 10;
    $("#cO").textContent = fmt(C); $("#mO").textContent = fmt(m, 1);
    const rows = P.map(p => ({ p, raw: mean(p.d), bay: bayes(p.d, C, m), n: cnt(p.d) }));
    rows.sort((a, b) => (mode === "raw" ? b.raw - a.raw || b.n - a.n : b.bay - a.bay));
    const first = {}; P.forEach(p => first[p.id] = lis[p.id].getBoundingClientRect().top);
    rows.forEach((r, i) => {
      const li = lis[r.p.id];
      li.innerHTML = `<span class="pos">${i + 1}</span><span class="nm">${r.p.n}<small>${fmt(r.n)} ulasan</small></span><span class="v ${mode === "raw" ? "act" : "dim"}">${fmt(r.raw, 2)}</span><span class="v ${mode === "bayes" ? "act" : "dim"}">${fmt(r.bay, 2)}</span>`;
      rank.appendChild(li);
    });
    if (!reduce && !firstRender) P.forEach(p => {
      const li = lis[p.id], dy = first[p.id] - li.getBoundingClientRect().top;
      if (dy) { li.style.transition = "none"; li.style.transform = `translateY(${dy}px)`; requestAnimationFrame(() => { li.style.transition = ""; li.style.transform = ""; }); }
    });
    firstRender = false;
    if (last) {
      const p = P.find(q => q.id === last.id);
      $("#demoNote").innerHTML = `Satu ulasan ★${last.s} untuk <b>${p.n}</b>: rating biasa berubah ${fmt(last.raw0, 2)} → ${fmt(mean(p.d), 2)}, rating Bayes ${fmt(last.bay0, 2)} → ${fmt(bayes(p.d, C, m), 2)}.`;
    } else $("#demoNote").textContent = mode === "raw" ? "Produk dengan 2 ulasan bintang 5 langsung juara. Adilkah?" : "Produk dengan sedikit ulasan kini tertarik ke rata-rata kategori.";
  }
  $$(".seg button").forEach(b => b.addEventListener("click", () => { mode = b.dataset.m; $$(".seg button").forEach(x => x.classList.toggle("on", x === b)); last = null; render(); }));
  ["#cS", "#mS"].forEach(s => $(s).addEventListener("input", () => { last = null; render(); }));
  $$("[data-add]").forEach(b => b.addEventListener("click", () => {
    const p = P.find(q => q.id === $("#pSel").value), s = +b.dataset.add, C = +$("#cS").value, m = $("#mS").value / 10;
    last = { id: p.id, s, raw0: mean(p.d), bay0: bayes(p.d, C, m) };
    p.d[s - 1]++; render();
  }));
  $("#reset").addEventListener("click", () => { P.forEach((p, i) => p.d = BASE[i].d.slice()); last = null; render(); });
  render();
})();
