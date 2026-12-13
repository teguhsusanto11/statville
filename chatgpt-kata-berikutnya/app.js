/* StatVille · Topik 05: prediksi kata berikutnya. Semua model di sini ilustrasi. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = (x, d = 0) => x.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (x, d = 1) => fmt(x * 100, d) + "%";
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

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

  const bars = (el, items, opts = {}) => {
    const mx = Math.max(...items.map(x => x[1]), 1e-9);
    el.innerHTML = items.map(([w, p], i) => {
      const tag = opts.click ? "button" : "div";
      return `<${tag} class="pr ${i === 0 ? "top" : ""}" ${opts.click ? `type="button" data-w="${esc(w)}"` : ""}><span class="w">${esc(w === "." ? "· (selesai)" : w)}</span><span class="t"><i style="width:${p / mx * 100}%"></i></span><span>${pct(p)}</span></${tag}>`;
    }).join("");
  };
  const temper = (items, T) => { const q = items.map(([w, p]) => [w, Math.pow(p, 1 / T)]); const s = q.reduce((a, b) => a + b[1], 0); return q.map(([w, v]) => [w, v / s]); };
  const pick = items => { let u = Math.random(), c = 0; for (const [w, p] of items) { c += p; if (u < c) return w; } return items[items.length - 1][0]; };

  /* ---------- 1. tokenisasi (ilustrasi) ---------- */
  const PRE = ["mem", "men", "meng", "me", "di", "ber", "ke", "pe", "ter"], SUF = ["kan", "nya", "an", "lah", "i"];
  function tokenize(s) {
    const out = [];
    (s.match(/[A-Za-zÀ-ÿ]+|[0-9]+|[^\sA-Za-z0-9]/g) || []).forEach(w => {
      if (!/^[A-Za-z]+$/.test(w) || w.length <= 6) { out.push(w); return; }
      let core = w, pre = "", suf = "";
      for (const p of PRE) if (core.toLowerCase().startsWith(p) && core.length - p.length >= 4) { pre = core.slice(0, p.length); core = core.slice(p.length); break; }
      for (const x of SUF) if (core.toLowerCase().endsWith(x) && core.length - x.length >= 4) { suf = core.slice(-x.length); core = core.slice(0, -x.length); break; }
      if (core.length > 10) { out.push(pre + core.slice(0, 5)); out.push(core.slice(5)); } else { if (pre) out.push(pre); out.push(core); }
      if (suf) out.push(suf);
    });
    return out;
  }
  function tok() {
    const t = tokenize($("#tokIn").value), words = ($("#tokIn").value.match(/\S+/g) || []).length;
    $("#tokOut").innerHTML = t.map((x, i) => `<span class="tok c${i % 3}">${esc(x)}</span>`).join("");
    $("#tokTxt").textContent = `${words} kata → ${t.length} token. Pemecahan ini ilustrasi; tokenizer asli mempelajari potongannya dari data (misalnya metode BPE).`;
  }
  $("#tokIn").addEventListener("input", tok); tok();

  /* ---------- korpus ---------- */
  const CORPUS = `saya suka minum kopi di pagi hari .
saya suka minum teh manis .
saya suka minum kopi sambil membaca berita .
aku suka minum susu sebelum tidur .
dia suka minum teh hangat di sore hari .
saya suka belajar statistika .
saya suka belajar hal baru setiap hari .
aku suka belajar bahasa inggris .
kami suka belajar bersama di perpustakaan .
mahasiswa itu belajar statistika dengan semangat .
mahasiswa itu belajar data setiap malam .
dia belajar data dan kecerdasan buatan .
kecerdasan buatan belajar dari data .
model itu belajar dari data yang sangat banyak .
model bahasa menebak kata berikutnya .
model bahasa belajar dari banyak kalimat .
data yang bersih membuat model lebih akurat .
data yang banyak membuat model lebih pintar .
statistika membantu kita memahami data .
statistika membantu kita membuat keputusan .
hari ini saya pergi ke kampus .
hari ini saya pergi ke pasar bersama ibu .
hari ini cuaca sangat cerah .
besok saya pergi ke kantor naik kereta .
besok kami pergi ke pantai .
kami pergi ke kampus naik motor .
dia pergi ke kantor setiap pagi .
saya ingin belajar kecerdasan buatan .
saya ingin minum kopi susu .
aku ingin pergi ke pantai bersama teman .
selamat pagi apa kabar hari ini .
selamat pagi semua semoga harimu menyenangkan .
terima kasih atas bantuan kamu .
terima kasih sudah membaca sampai akhir .
kopi di kafe itu sangat enak .
teh manis di warung itu sangat murah .
ibu membuat teh hangat di pagi hari .
kecerdasan buatan membantu kita bekerja lebih cepat .
saya membaca berita tentang kecerdasan buatan .
dia membaca buku statistika di perpustakaan .`.split("\n").map(l => l.trim().split(" "));
  const bi = {}, tri = {};
  const inc = (o, k, w) => { (o[k] = o[k] || {})[w] = (o[k][w] || 0) + 1; };
  CORPUS.forEach(s => { s.forEach((w, i) => { if (i > 0) inc(bi, s[i - 1], w); if (i > 1) inc(tri, s[i - 2] + " " + s[i - 1], w); }); });
  const norm = o => { const t = Object.values(o).reduce((a, b) => a + b, 0); return Object.entries(o).map(([w, c]) => [w, c / t]).sort((a, b) => b[1] - a[1]); };

  /* ---------- 2. bigram ---------- */
  const BW = ["minum", "suka", "belajar", "pergi", "data", "kecerdasan"];
  $("#bgSel").innerHTML = BW.map(w => `<option>${w}</option>`).join("");
  function bg() {
    const w = $("#bgSel").value, o = bi[w], tot = Object.values(o).reduce((a, b) => a + b, 0);
    bars($("#bgOut"), norm(o).slice(0, 6));
    $("#bgTxt").textContent = `Kata "${w}" muncul ${tot} kali di 40 kalimat contoh AI mini. Peluang = jumlah pasangan ÷ ${tot}.`;
  }
  $("#bgSel").addEventListener("change", bg); bg();

  /* ---------- 3. konteks ---------- */
  const CTX = [
    [["yang", .38], ["mematikan", .31], ["sangat", .14], [".", .10], ["ular", .05], ["datang", .002]],
    [["datang", .34], ["membantu", .22], ["ikut", .18], ["pulang", .12], ["mengerjakan", .10], ["mematikan", .001]]
  ];
  const showCtx = i => bars($("#ctxOut"), CTX[i]);
  $$("#isi ~ .band .seg button").forEach(b => b.addEventListener("click", () => { $$("#isi ~ .band .seg button").forEach(x => x.classList.toggle("on", x === b)); showCtx(+b.dataset.c); }));
  showCtx(0);

  /* ---------- 4. softmax ---------- */
  const Z = [["kopi", 3.3], ["teh", 2.91], ["susu", 1.96], ["air", 1.45], ["jus", 1.0], ["bensin", -2.0]];
  const softmax = T => { const e = Z.map(([w, z]) => [w, Math.exp(z / T)]); const s = e.reduce((a, b) => a + b[1], 0); return e.map(([w, v]) => [w, v / s]); };
  const sm1 = softmax(1);
  $("#smTbl").innerHTML = `<thead><tr><th>Token</th>${Z.map(z => `<th class="r">${z[0]}</th>`).join("")}</tr></thead><tbody><tr><td>Skor (z)</td>${Z.map(z => `<td class="r">${fmt(z[1], 2)}</td>`).join("")}</tr><tr><td>e<sup>z</sup></td>${Z.map(z => `<td class="r">${fmt(Math.exp(z[1]), 2)}</td>`).join("")}</tr><tr><td><b>Peluang</b></td>${sm1.map(p => `<td class="r"><b>${pct(p[1])}</b></td>`).join("")}</tr></tbody>`;

  /* ---------- 5. temperature ---------- */
  function temp() {
    const T = $("#tS").value / 100; $("#tO").textContent = fmt(T, 1);
    bars($("#tOut"), softmax(T));
  }
  $("#tS").addEventListener("input", () => { temp(); $("#picks").innerHTML = ""; });
  $("#pick20").addEventListener("click", () => {
    const P = softmax($("#tS").value / 100);
    $("#picks").innerHTML = Array.from({ length: 20 }, () => `<span>${pick(P)}</span>`).join("");
  });
  temp();

  /* ---------- DEMO: AI mini (trigram + bigram) ---------- */
  const STARTS = ["saya", "aku", "dia", "kami", "hari", "besok", "model", "data", "statistika", "kecerdasan", "selamat", "mahasiswa"];
  $("#gStart").innerHTML = STARTS.map(w => `<option>${w}</option>`).join("");
  let words = [], fresh = -1;
  function nextDist() {
    const a = words[words.length - 2], b = words[words.length - 1];
    const t = a ? tri[a + " " + b] : null, bb = bi[b];
    if (!bb) return [];
    const m = {};
    norm(bb).forEach(([w, p]) => m[w] = (m[w] || 0) + (t ? 0.3 : 1) * p);
    if (t) norm(t).forEach(([w, p]) => m[w] = (m[w] || 0) + 0.7 * p);
    return Object.entries(m).sort((x, y) => y[1] - x[1]);
  }
  function renderGen() {
    $("#gtO").textContent = fmt($("#gt").value / 100, 1);
    const done = words[words.length - 1] === ".";
    $("#gen").innerHTML = words.map((w, i) => w === "." ? "." : `${i ? " " : ""}<span class="${i === fresh ? "new" : ""}">${esc(i === 0 ? w[0].toUpperCase() + w.slice(1) : w)}</span>`).join("");
    if (done) { $("#gProbs").innerHTML = `<p class="small">Kalimat selesai. Klik "Mulai ulang" untuk mencoba lagi.</p>`; $("#gCtx").textContent = ""; return; }
    const d = temper(nextDist(), $("#gt").value / 100).slice(0, 6);
    bars($("#gProbs"), d, { click: true });
    const a = words[words.length - 2], b = words[words.length - 1];
    $("#gCtx").textContent = a && tri[a + " " + b] ? `Konteks: "${a} ${b}" (dua kata terakhir), dicampur peluang setelah "${b}".` : `Konteks: kata terakhir "${b}".`;
  }
  function add(w) { words.push(w); fresh = words.length - 1; renderGen(); }
  $("#gProbs").addEventListener("click", e => { const b = e.target.closest("button.pr"); if (b) add(b.dataset.w); });
  $("#gStep").addEventListener("click", () => { if (words[words.length - 1] === ".") return; const d = temper(nextDist(), $("#gt").value / 100); if (d.length) add(pick(d)); });
  $("#gAuto").addEventListener("click", () => {
    let k = 0; const go = () => { if (k++ >= 8 || words[words.length - 1] === ".") return; const d = temper(nextDist(), $("#gt").value / 100); if (!d.length) return; add(pick(d)); setTimeout(go, 350); }; go();
  });
  const reset = () => { words = [$("#gStart").value]; fresh = -1; renderGen(); };
  $("#gReset").addEventListener("click", reset); $("#gStart").addEventListener("change", reset);
  $("#gt").addEventListener("input", renderGen);
  reset();
})();
