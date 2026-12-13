/* StatVille · interaksi halaman. Semua data ilustrasi. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = (x, d = 0) => x.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (x, d = 0) => fmt(x * 100, d) + "%";
  const sig = z => 1 / (1 + Math.exp(-z));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // seeded random for reproducible demos
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* ---------- KaTeX ---------- */
  window.addEventListener("load", () => {
    if (window.renderMathInElement) {
      renderMathInElement(document.body, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false });
    }
  });

  /* ---------- reveal + sketch drawing + nav ---------- */
  $$(".band .card, .band h3, .step, .stat").forEach(el => el.classList.add("rv"));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); }
  }), { threshold: 0.18 });
  $$(".rv, .sk.draw").forEach(el => io.observe(el));

  const navLinks = $$("nav.top a[data-nav]");
  const secs = navLinks.map(a => $(a.getAttribute("href")));
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach(s => s && navIO.observe(s));

  /* ---------- stat counters ---------- */
  const cIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, d = +(el.dataset.dec || 0), suf = el.dataset.suf || "";
    cIO.unobserve(el);
    if (reduce) return;
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1400), v = end * (1 - Math.pow(1 - k, 3)); el.textContent = fmt(v, d) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.5 });
  $$("[data-count]").forEach(el => cIO.observe(el));

  /* ---------- 1. descriptive stats ---------- */
  const CATS = [
    { k: "Kucing", ic: "🐱", base: 0.85, like: 0.55 },
    { k: "Sepak bola", ic: "⚽", base: 0.45, like: 0.2 },
    { k: "Masak", ic: "🍳", base: 0.6, like: 0.3 },
    { k: "Musik", ic: "🎵", base: 0.5, like: 0.25 },
    { k: "Teknologi", ic: "💻", base: 0.35, like: 0.1 }
  ];
  const log = [];
  function addLog(n) {
    for (let i = 0; i < n; i++) {
      const r0 = rnd(), c = r0 < 0.4 ? CATS[0] : CATS[1 + Math.floor(rnd() * 4)];
      const w = Math.max(0.05, Math.min(0.98, c.base + (rnd() - 0.5) * 0.4));
      log.push({ c, w, l: rnd() < c.like * (0.4 + 0.6 * w) });
    }
  }
  function drawDesc(newCount) {
    const tb = $("#logTbl tbody");
    const last = log.slice(-8);
    tb.innerHTML = last.map((r, i) => `<tr class="${i >= last.length - newCount ? "new" : ""}"><td>${log.length - last.length + i + 1}</td><td>${r.c.ic} ${r.c.k}</td><td class="r">${pct(r.w)}</td><td class="r">${r.l ? "♥" : "–"}</td></tr>`).join("");
    const agg = CATS.map(c => {
      const rows = log.filter(r => r.c === c);
      const n = rows.length;
      return { c, n, mean: n ? rows.reduce((s, r) => s + r.w, 0) / n : 0, p: n ? rows.filter(r => r.l).length / n : 0 };
    }).sort((a, b) => b.mean - a.mean);
    $("#descBars").innerHTML = agg.map((a, i) => `<div class="hbar ${i === 0 ? "top" : ""}"><span>${a.c.ic} ${a.c.k}</span><span class="t"><i style="width:${a.mean * 100}%"></i></span><span>${pct(a.mean)}</span></div>`).join("");
    const t = agg[0];
    $("#descNote").innerHTML = `Dari <b>${log.length}</b> tontonan, minat tertinggi: <b>${t.c.k}</b> (rata-rata ${pct(t.mean)} durasi, ${pct(t.p)} di-like, n = ${t.n}).`;
  }
  addLog(14); drawDesc(0);
  $("#logMore").addEventListener("click", () => { addLog(5); drawDesc(5); });

  /* ---------- 2. Bayes ---------- */
  const bayes = () => {
    const p = $("#bP").value / 100, l = $("#bL").value / 100, f = $("#bF").value / 100;
    const post = (l * p) / (l * p + f * (1 - p));
    $("#bPo").textContent = pct(p); $("#bLo").textContent = pct(l); $("#bFo").textContent = pct(f);
    $("#bRes").textContent = pct(post, 1);
    $("#bTxt").innerHTML = `Naik dari <b>${pct(p)}</b> menjadi <b>${pct(post, 1)}</b>, ${fmt(post / p, 1)}× lipat hanya dari satu tontonan.`;
    const a = Math.round(post * 100);
    $("#bGrid").innerHTML = Array.from({ length: 100 }, (_, i) => `<i class="${i < a ? "a" : ""}"></i>`).join("");
  };
  ["#bP", "#bL", "#bF"].forEach(s => $(s).addEventListener("input", bayes)); bayes();

  /* ---------- 3. collaborative filtering ---------- */
  const ITEMS = ["🐱 Kucing", "⚽ Bola", "🍳 Masak", "🎵 Musik", "💻 Tekno", "✈️ Travel"];
  const you = [5, 0, 3, 0, 1, null]; // null = belum dilihat
  const USERS = [
    { n: "Rina", v: [4, 0, 4, 1, 0, 5] },
    { n: "Budi", v: [0, 5, 0, 3, 4, 1] },
    { n: "Sari", v: [5, 1, 2, 0, 2, 2] },
    { n: "Dika", v: [1, 4, 1, 5, 0, 0] }
  ];
  const cos = (a, b) => {
    let d = 0, na = 0, nb = 0;
    a.forEach((x, i) => { if (x == null) return; d += x * b[i]; na += x * x; nb += b[i] * b[i]; });
    return na && nb ? d / Math.sqrt(na * nb) : 0;
  };
  function drawCF() {
    const sims = USERS.map(u => cos(you, u.v));
    const order = sims.map((s, i) => i).sort((a, b) => sims[b] - sims[a]);
    const best = order[0];
    let h = `<thead><tr><th>Pengguna</th>${ITEMS.map(x => `<th>${x}</th>`).join("")}<th>Kemiripan</th></tr></thead><tbody>`;
    h += `<tr class="you"><td>Kamu</td>${you.map((x, i) => `<td>${x == null ? "?" : `<button data-i="${i}" aria-label="Minat ${ITEMS[i]}: ${x}">${x}</button>`}</td>`).join("")}<td>–</td></tr>`;
    USERS.forEach((u, j) => {
      h += `<tr class="${j === best ? "best" : ""}"><td>${u.n}</td>${u.v.map((x, i) => `<td class="${you[i] == null && j === best ? "unseen" : ""}">${x}</td>`).join("")}<td><span class="simbar" style="width:${Math.max(2, sims[j] * 60)}px"></span>${fmt(sims[j], 2)}</td></tr>`;
    });
    $("#cfTbl").innerHTML = h + "</tbody>";
    // predicted score for unseen item: similarity-weighted average
    const ui = you.indexOf(null);
    let num = 0, den = 0; USERS.forEach((u, j) => { num += sims[j] * u.v[ui]; den += Math.abs(sims[j]); });
    const pred = den ? num / den : 0;
    $("#cfRec").innerHTML = `Tetangga terdekatmu adalah <b>${USERS[best].n}</b> (cos θ = ${fmt(sims[best], 2)}). Prediksi minatmu pada <b>${ITEMS[ui]}</b> (rata-rata berbobot kemiripan): <b>${fmt(pred, 1)} / 5</b>, sehingga ${pred >= 2.5 ? "konten ini <b>direkomendasikan</b> ✅" : "konten ini <b>belum direkomendasikan</b>"}.`;
    $$("#cfTbl .you button").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.i; you[i] = (you[i] + 1) % 6; drawCF(); $(`#cfTbl .you button[data-i="${i}"]`).focus(); }));
  }
  drawCF();

  /* ---------- 4. logistic regression ---------- */
  const W = { b: -4, w1: 5.5, w2: 2, w3: 1.2 };
  const sc = $("#sigC"), sx = sc.getContext("2d");
  function drawSig() {
    const x1 = $("#x1").value / 100, x2 = $("#x2").value / 100, x3 = $("#x3").value / 100;
    $("#x1o").textContent = fmt(x1, 2); $("#x2o").textContent = fmt(x2, 2); $("#x3o").textContent = fmt(x3, 2);
    const z = W.b + W.w1 * x1 + W.w2 * x2 + W.w3 * x3, p = sig(z);
    $("#zTxt").textContent = `z = ${W.b} + ${W.w1}(${fmt(x1, 2)}) + ${W.w2}(${fmt(x2, 2)}) + ${W.w3}(${fmt(x3, 2)}) = ${fmt(z, 2)}`;
    $("#pRes").textContent = pct(p, 1);
    const w = sc.width, h = sc.height, L = 40, R = 16, T = 18, B = 34;
    const X = v => L + (v + 6) / 12 * (w - L - R), Y = v => T + (1 - v) * (h - T - B);
    sx.clearRect(0, 0, w, h);
    sx.font = "12px Inter"; sx.fillStyle = "#6B7280"; sx.strokeStyle = "#E5E7EB"; sx.lineWidth = 1;
    [0, 0.5, 1].forEach(v => { sx.beginPath(); sx.moveTo(L, Y(v)); sx.lineTo(w - R, Y(v)); sx.stroke(); sx.fillText(pct(v), 4, Y(v) + 4); });
    [-6, -3, 0, 3, 6].forEach(v => sx.fillText(v, X(v) - 4, h - 12));
    sx.fillText("z →", w - R - 26, h - 26);
    // pencil-ish curve: draw twice with jitter
    sx.strokeStyle = "#3A3A3A"; sx.lineCap = "round";
    for (let pass = 0; pass < 2; pass++) {
      sx.lineWidth = pass ? 1 : 2.2; sx.globalAlpha = pass ? .45 : .9;
      sx.beginPath();
      for (let v = -6; v <= 6.01; v += 0.1) { const j = pass ? (Math.sin(v * 7) * 1.2) : 0; const px = X(v), py = Y(sig(v)) + j; v === -6 ? sx.moveTo(px, py) : sx.lineTo(px, py); }
      sx.stroke();
    }
    sx.globalAlpha = 1;
    const zc = Math.max(-6, Math.min(6, z));
    sx.setLineDash([4, 4]); sx.strokeStyle = "#2563EB"; sx.lineWidth = 1.5;
    sx.beginPath(); sx.moveTo(X(zc), Y(0)); sx.lineTo(X(zc), Y(p)); sx.lineTo(L, Y(p)); sx.stroke(); sx.setLineDash([]);
    sx.fillStyle = "#2563EB"; sx.beginPath(); sx.arc(X(zc), Y(sig(zc)), 8, 0, 7); sx.fill();
    sx.strokeStyle = "#fff"; sx.lineWidth = 2.5; sx.stroke();
  }
  ["#x1", "#x2", "#x3"].forEach(s => $(s).addEventListener("input", drawSig)); drawSig();

  /* ---------- 5. embedding map ---------- */
  const EMB = [];
  const clusters = [
    { ic: "🐱", n: "Kucing lucu", x: .2, y: .25 }, { ic: "🐶", n: "Anjing pintar", x: .3, y: .32 },
    { ic: "⚽", n: "Highlight bola", x: .78, y: .2 }, { ic: "🏀", n: "Basket NBA", x: .7, y: .3 },
    { ic: "🍳", n: "Resep 5 menit", x: .22, y: .75 }, { ic: "🍜", n: "Kuliner jalanan", x: .34, y: .68 },
    { ic: "💻", n: "Review gadget", x: .78, y: .72 }, { ic: "🤖", n: "Berita AI", x: .68, y: .8 },
    { ic: "🎵", n: "Cover lagu", x: .5, y: .5 }
  ];
  clusters.forEach(c => { for (let i = 0; i < 3; i++) EMB.push({ ic: c.ic, n: c.n + " #" + (i + 1), x: c.x + (rnd() - .5) * .14, y: c.y + (rnd() - .5) * .14 }); });
  let me = { x: .42, y: .4 };
  const ec = $("#embC"), ex = ec.getContext("2d");
  function drawEmb() {
    const w = ec.width, h = ec.height;
    ex.clearRect(0, 0, w, h);
    const d = EMB.map(e => ({ e, d: Math.hypot(e.x - me.x, e.y - me.y) })).sort((a, b) => a.d - b.d);
    const near = d.slice(0, 3);
    ex.font = "26px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif"; ex.textAlign = "center"; ex.textBaseline = "middle";
    ex.strokeStyle = "#2563EB"; ex.lineWidth = 1.6; ex.setLineDash([5, 5]);
    near.forEach(n => { ex.beginPath(); ex.moveTo(me.x * w, me.y * h); ex.lineTo(n.e.x * w, n.e.y * h); ex.stroke(); });
    ex.setLineDash([]);
    EMB.forEach(e => {
      const isN = near.some(n => n.e === e);
      ex.globalAlpha = isN ? 1 : .8;
      if (isN) { ex.fillStyle = "rgba(37,99,235,.14)"; ex.beginPath(); ex.arc(e.x * w, e.y * h, 18, 0, 7); ex.fill(); }
      ex.fillText(e.ic, e.x * w, e.y * h + 1);
    });
    ex.globalAlpha = 1;
    ex.fillStyle = "#13315C"; ex.beginPath(); ex.arc(me.x * w, me.y * h, 10, 0, 7); ex.fill();
    ex.strokeStyle = "#fff"; ex.lineWidth = 3; ex.stroke();
    ex.font = "700 20px Caveat, cursive"; ex.fillStyle = "#13315C"; ex.fillText("kamu", me.x * w, me.y * h - 22);
    $("#embList").innerHTML = near.map(n => `<li>${n.e.ic} ${n.e.n} <span class="d">jarak ${fmt(n.d, 3)}</span></li>`).join("");
  }
  ec.addEventListener("click", ev => {
    const r = ec.getBoundingClientRect();
    me = { x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height };
    drawEmb();
  });
  document.fonts && document.fonts.ready.then(drawEmb);
  drawEmb();

  /* ---------- 6. A/B test ---------- */
  const normCdf = x => { // Abramowitz-Stegun
    const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  };
  const binom = (n, p) => { // normal approximation draw
    const u = Math.max(1e-9, Math.random()), v = Math.random();
    const zz = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return Math.max(0, Math.min(n, Math.round(n * p + zz * Math.sqrt(n * p * (1 - p)))));
  };
  const abLbl = () => { $("#abNo").textContent = fmt(+$("#abN").value); $("#abUo").textContent = "+" + $("#abU").value + "%"; };
  ["#abN", "#abU"].forEach(s => $(s).addEventListener("input", abLbl)); abLbl();
  $("#abRun").addEventListener("click", () => {
    const n = +$("#abN").value, pA = 0.08, pB = pA * (1 + $("#abU").value / 100);
    const xA = binom(n, pA), xB = binom(n, pB);
    const a = xA / n, b = xB / n, pp = (xA + xB) / (2 * n);
    const se = Math.sqrt(pp * (1 - pp) * (2 / n));
    const z = se ? (b - a) / se : 0, pv = 2 * (1 - normCdf(Math.abs(z)));
    const seD = Math.sqrt(a * (1 - a) / n + b * (1 - b) / n);
    const lo = (b - a) - 1.96 * seD, hi = (b - a) + 1.96 * seD;
    $("#abA").textContent = pct(a, 2); $("#abB").textContent = pct(b, 2);
    $("#abAb").style.width = Math.min(100, a * 800) + "%"; $("#abBb").style.width = Math.min(100, b * 800) + "%";
    $("#abP").textContent = "p = " + (pv < 0.001 ? "< 0,001" : fmt(pv, 3));
    $("#abV").innerHTML = `z = ${fmt(z, 2)} · selang kepercayaan 95% selisih: ${fmt(lo * 100, 2)} s.d. ${fmt(hi * 100, 2)} poin persen<br>` +
      (pv < 0.05 && b > a ? `<span class="yes">Signifikan: algoritma B dirilis ✅</span>` : `<span class="no">Belum signifikan: B belum terbukti lebih baik</span>`);
  });

  /* ---------- DEMO feed ---------- */
  const POSTS = [
    ["🐱", "Kucing kaget lihat timun", 0, .9, .6], ["🐱", "Kucing oren mencuri ayam goreng", 0, .7, .9], ["🐶", "Anjing menjemput majikan", 0, .5, .4],
    ["⚽", "Gol salto menit terakhir", 1, .95, .8], ["⚽", "Analisis taktik timnas", 1, .4, .5],
    ["🍳", "Nasi goreng 5 menit", 2, .7, .7], ["🍜", "Mi pedas level 10", 2, .8, .3],
    ["🎵", "Cover akustik lagu viral", 3, .6, .95], ["🎵", "Belajar gitar 3 kunci", 3, .3, .5],
    ["💻", "Review HP 2 jutaan", 4, .6, .7], ["🤖", "Cara kerja ChatGPT", 4, .5, .85], ["📊", "Statistika itu seru!", 4, .35, .6]
  ];
  const INT = [80, 20, 40, 30, 10];
  const sl = $("#intSl");
  sl.innerHTML = CATS.map((c, i) => `<label>${c.ic} ${c.k} <output id="io${i}">${INT[i]}%</output><input type="range" min="0" max="100" value="${INT[i]}" data-i="${i}"></label>`).join("");
  const feed = $("#feed");
  const lis = POSTS.map((p, i) => { const li = document.createElement("li"); li.dataset.i = i; li.innerHTML = `<span class="ic">${p[0]}</span><span><div class="tt">${p[1]}</div><div class="ct">${CATS[p[2]].k}</div></span><span class="pp"></span>`; feed.appendChild(li); return li; });
  function rank() {
    const explore = $("#explore").checked;
    const sc = POSTS.map((p, i) => {
      const z = -3 + 5.5 * (INT[p[2]] / 100) + 1.6 * p[3] + 1 * p[4];
      return { i, p: sig(z) };
    });
    let order = sc.slice().sort((a, b) => b.p - a.p);
    const exSet = new Set();
    if (explore) { // swap in lowest-scored items at positions 4 and 9 (≈20%)
      const low = order.slice(-2);
      order = order.slice(0, -2);
      [3, 8].forEach((pos, k) => { order.splice(pos, 0, low[k]); exSet.add(low[k].i); });
    }
    // FLIP animation
    const first = lis.map(li => li.getBoundingClientRect().top);
    order.forEach(o => feed.appendChild(lis[o.i]));
    lis.forEach((li, i) => {
      li.querySelector(".pp").textContent = pct(sc[i].p);
      li.classList.toggle("ex", exSet.has(i));
      if (reduce) return;
      const dy = first[i] - li.getBoundingClientRect().top;
      if (dy) { li.style.transition = "none"; li.style.transform = `translateY(${dy}px)`; requestAnimationFrame(() => { li.style.transition = ""; li.style.transform = ""; }); }
    });
  }
  sl.addEventListener("input", e => { const i = +e.target.dataset.i; INT[i] = +e.target.value; $("#io" + i).textContent = INT[i] + "%"; rank(); });
  $("#explore").addEventListener("change", rank);
  rank();
})();
