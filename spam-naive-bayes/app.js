/* StatVille · Topik 02: Naive Bayes untuk filter spam. Data latih ilustrasi. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = (x, d = 0) => x.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (x, d = 0) => fmt(x * 100, d) + "%";
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- KaTeX ---------- */
  window.addEventListener("load", () => {
    if (window.renderMathInElement) renderMathInElement(document.body, { delimiters: [{ left: "\\[", right: "\\]", display: true }], throwOnError: false });
  });

  /* ---------- reveal, sketsa, nav ---------- */
  $$(".band .card, .band h3, .step, .stat").forEach(el => el.classList.add("rv"));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { threshold: 0.18 });
  $$(".rv, .sk.draw").forEach(el => io.observe(el));
  const navLinks = $$("nav.top a[data-nav]");
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach(a => { const s = $(a.getAttribute("href")); if (s) navIO.observe(s); });

  /* ---------- data latih ---------- */
  const SPAM = [
    "Selamat anda menang hadiah undian Rp100 juta klik link ini",
    "Promo gratis pulsa klik sekarang juga waktu terbatas",
    "Akun anda diblokir segera verifikasi klik link berikut",
    "Dapatkan pinjaman cepat tanpa jaminan cair hari ini",
    "Anda terpilih menang hadiah mobil transfer biaya admin sekarang",
    "Gratis ongkir promo diskon 90 persen klik sekarang"
  ];
  const HAM = [
    "Besok rapat tim jam sembilan di ruang meeting",
    "Terlampir laporan keuangan bulan ini mohon dicek",
    "Halo apa kabar besok jadi makan siang bareng",
    "Jadwal kuliah statistika dipindah ke hari kamis",
    "Mohon kirim revisi laporan sebelum jam lima",
    "Terima kasih atas bantuan anda kemarin di rapat"
  ];
  const tok = s => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

  $("#corpus").innerHTML =
    `<div class="sp"><h4>Spam (6)</h4><ul>${SPAM.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>` +
    `<div class="hm"><h4>Bukan spam (6)</h4><ul>${HAM.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>`;

  const cS = {}, cH = {};
  let nS = 0, nH = 0;
  SPAM.forEach(m => tok(m).forEach(w => { cS[w] = (cS[w] || 0) + 1; nS++; }));
  HAM.forEach(m => tok(m).forEach(w => { cH[w] = (cH[w] || 0) + 1; nH++; }));
  const V = new Set([...Object.keys(cS), ...Object.keys(cH)]);
  const vs = V.size;
  const pWS = w => ((cS[w] || 0) + 1) / (nS + vs);
  const pWH = w => ((cH[w] || 0) + 1) / (nH + vs);
  const llr = w => Math.log(pWS(w) / pWH(w));

  /* ---------- tabel langkah 2 ---------- */
  const words = [...V].filter(w => (cS[w] || 0) + (cH[w] || 0) >= 2).sort((a, b) => Math.abs(llr(b)) - Math.abs(llr(a))).slice(0, 10);
  $("#wordTbl").innerHTML = `<thead><tr><th>Kata</th><th class="r">Muncul di spam</th><th class="r">Muncul di biasa</th><th class="r">P(kata | spam)</th><th class="r">P(kata | biasa)</th><th>Condong ke</th></tr></thead><tbody>` +
    words.map(w => { const s = llr(w) > 0; return `<tr><td class="mono">${w}</td><td class="r">${cS[w] || 0}</td><td class="r">${cH[w] || 0}</td><td class="r">${fmt(pWS(w), 3)}</td><td class="r">${fmt(pWH(w), 3)}</td><td class="${s ? "s" : "h"}">${s ? "spam" : "biasa"} (${fmt(Math.exp(Math.abs(llr(w))), 1)}×)</td></tr>`; }).join("") +
    `</tbody><caption class="small mute" style="caption-side:bottom;text-align:left;padding-top:8px">Total kata di spam = ${nS}, di email biasa = ${nH}, |V| = ${vs} kata berbeda.</caption>`;

  /* ---------- demo ---------- */
  const PRESETS = [
    ["🎁 Hadiah", "Selamat! Anda terpilih menang hadiah undian, klik link ini sekarang juga."],
    ["📅 Rapat", "Halo, besok rapat tim jam sembilan. Mohon kirim laporan sebelum rapat ya."],
    ["💸 Pinjol", "Butuh dana cepat? Pinjaman tanpa jaminan, cair hari ini, klik link berikut."],
    ["🤔 Campuran", "Terima kasih atas laporan kemarin. Oh ya, ada promo gratis ongkir di kantin."],
    ["🕵️ Trik spammer", "Selamat anda m3nang h4diah, kl1k sekarang."]
  ];
  $("#presets").innerHTML = PRESETS.map((p, i) => `<button type="button" data-i="${i}">${p[0]}</button>`).join("");
  $("#presets").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $("#mail").value = PRESETS[+b.dataset.i][1]; run(); });

  function run() {
    const prior = $("#pr").value / 100, th = $("#th").value / 100;
    $("#prO").textContent = pct(prior); $("#thO").textContent = pct(th);
    const ts = tok($("#mail").value);
    $("#toks").innerHTML = ts.map(w => {
      if (!V.has(w)) return `<span class="tok u" title="belum pernah dilihat: diabaikan">${esc(w)}</span>`;
      const l = llr(w);
      return `<span class="tok ${l > 0.05 ? "s" : l < -0.05 ? "h" : ""}">${esc(w)}</span>`;
    }).join("") || `<span class="small mute">Ketik sesuatu…</span>`;
    // kata yang dikenal, masing-masing dihitung sekali per kemunculan
    const known = ts.filter(w => V.has(w));
    let score = Math.log(prior / (1 - prior));
    const contrib = {};
    known.forEach(w => { const l = llr(w); score += l; contrib[w] = (contrib[w] || 0) + l; });
    const p = 1 / (1 + Math.exp(-score));
    const list = Object.entries(contrib).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 9);
    const mx = Math.max(1, ...list.map(x => Math.abs(x[1])));
    $("#lrList").innerHTML = list.map(([w, l]) =>
      `<div class="lr"><span class="w">${esc(w)}</span><span class="l">${l < 0 ? `<i style="width:${Math.abs(l) / mx * 100}%"></i>` : ""}</span><span class="r">${l > 0 ? `<i style="width:${l / mx * 100}%"></i>` : ""}</span><span class="v">${l > 0 ? "+" : ""}${fmt(l, 2)}</span></div>`
    ).join("") + `<div class="lr"><span class="w mute">prior</span><span></span><span></span><span class="v">${fmt(Math.log(prior / (1 - prior)), 2)}</span></div>` || "";
    $("#pMark").style.left = `calc(${p * 100}% - 2px)`;
    $("#thMark").style.left = `calc(${th * 100}% - 1px)`;
    $("#pOut").textContent = pct(p, p > 0.995 || p < 0.005 ? 1 : 0);
    const isSpam = p >= th;
    const v = $("#verdict");
    v.className = "verdict " + (isSpam ? "sp" : "hm");
    const unk = ts.length - known.length;
    $("#vTxt").innerHTML = (isSpam ? `<b>Masuk folder spam.</b> Peluang spam melewati ambang ${pct(th)}.` : `<b>Masuk kotak masuk.</b> Peluang spam di bawah ambang ${pct(th)}.`) +
      (unk ? `<br><span class="small mute">${unk} kata belum pernah dilihat model, jadi diabaikan.</span>` : "");
  }
  ["#mail", "#pr", "#th"].forEach(s => $(s).addEventListener("input", run));
  run();
})();
