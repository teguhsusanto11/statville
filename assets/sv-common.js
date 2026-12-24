/* StatVille · utilitas bersama untuk halaman topik */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = (x, d = 0) => x.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (x, d = 1) => fmt(x * 100, d) + "%";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const gauss = () => { const u = Math.max(1e-9, Math.random()), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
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
  /* kanvas: sumbu sederhana */
  function axes(x, o) {
    const { w, h, L, R, T, B, x0, x1, y0, y1, xt, yt, xf, yf } = o;
    const X = v => L + (v - x0) / (x1 - x0) * (w - L - R), Y = v => h - B - (v - y0) / (y1 - y0) * (h - T - B);
    x.strokeStyle = "#E5E7EB"; x.lineWidth = 1; x.font = "12px Inter"; x.fillStyle = "#6B7280";
    (yt || []).forEach(v => { x.beginPath(); x.moveTo(L, Y(v)); x.lineTo(w - R, Y(v)); x.stroke(); x.textAlign = "right"; x.fillText(yf ? yf(v) : v, L - 6, Y(v) + 4); });
    (xt || []).forEach(v => { x.textAlign = "center"; x.fillText(xf ? xf(v) : v, X(v), h - B + 18); });
    x.strokeStyle = "#3A3A3A"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(L, h - B); x.lineTo(w - R, h - B); x.stroke();
    return { X, Y };
  }
  const hand = (x, t, px, py, col = "#3A3A3A", size = 18, align = "left") => { x.font = `700 ${size}px Caveat, cursive`; x.fillStyle = col; x.textAlign = align; x.fillText(t, px, py); };
  const fontsReady = fn => { fn(); if (document.fonts) document.fonts.ready.then(fn); };
  /* angka acak berbenih: hasil demo sama setiap kali halaman dibuka */
  function rng(seed) {
    let a = seed >>> 0;
    const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    u.n = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
    u.i = n => Math.floor(u() * n);
    return u;
  }
  /* hubungkan penggeser: {id: v => teks}; nilai terbaru dikirim ke gambar(v) */
  function geser(def, gambar) {
    const ids = Object.keys(def);
    const jalan = () => { const v = {}; ids.forEach(i => { v[i] = +$("#" + i).value; $("#" + i + "O").textContent = def[i](v[i]); }); gambar(v); };
    ids.forEach(i => $("#" + i).addEventListener("input", jalan));
    fontsReady(jalan); return jalan;
  }
  /* kotak angka: [[nilai, keterangan, warna]] */
  const kv = (isi, el = "#dK") => { $(el).innerHTML = isi.map(([n, t, c]) => `<div><b class="${c || ""}">${n}</b><span>${t}</span></div>`).join(""); };
  /* tombol pilihan .seg; memanggil fn(nilai) */
  function seg(el, fn) { $$(el + " button").forEach(b => b.addEventListener("click", () => { $$(el + " button").forEach(x => x.classList.toggle("on", x === b)); fn(b.dataset.v); })); }
  /* kanvas: titik, garis dari daftar koordinat, dan batang */
  const titik = (x, px, py, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
  const lin = (x, P, col, tebal = 2, putus = []) => { x.strokeStyle = col; x.lineWidth = tebal; x.setLineDash(putus); x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.setLineDash([]); };
  const kotak = (x, a, b, l, t, col) => { x.fillStyle = col; x.fillRect(a, b, l, t); };
  window.SV = { $, $$, fmt, pct, esc, gauss, clamp, axes, hand, fontsReady, rng, geser, kv, seg, titik, lin, kotak };
})();
