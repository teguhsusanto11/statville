/* StatVille · Topik 11: uji A/B dan p-value. Angka ilustrasi. */
(function () {
  "use strict";
  const { $, fmt, pct, axes, hand, fontsReady, clamp } = SV;
  let seed = 11;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const g = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd());
  const binom = (n, p) => clamp(Math.round(n * p + Math.sqrt(n * p * (1 - p)) * g()), 0, n);
  function erf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  function test(xA, nA, xB, nB) { const pA = xA / nA, pB = xB / nB, pp = (xA + xB) / (nA + nB), se = Math.sqrt(pp * (1 - pp) * (1 / nA + 1 / nB)), z = se ? (pB - pA) / se : 0, p = 2 * (1 - Phi(Math.abs(z))), seU = Math.sqrt(pA * (1 - pA) / nA + pB * (1 - pB) / nB); return { pA, pB, d: pB - pA, z, p, lo: pB - pA - 1.96 * seU, hi: pB - pA + 1.96 * seU }; }
  const fp = p => p < 0.001 ? "< 0,001" : fmt(p, 3);
  const BASE = 0.30, N = 2000;

  /* 02 eksperimen */
  let E = null, nullD = null;
  function runE() { E = test(binom(N, BASE), N, binom(N, BASE + 0.02), N); drawE(); drawNull(); pOut(); }
  function drawE() {
    const cv = $("#eC"), x = cv.getContext("2d"), w = cv.width, h = cv.height;
    x.clearRect(0, 0, w, h);
    const bar = (y, p, col, lab) => { const L = 110, W = w - L - 90; x.fillStyle = "#F3F4F6"; x.fillRect(L, y, W, 44); x.fillStyle = col; x.fillRect(L, y, W * p / 0.5, 44); x.font = "700 15px Inter"; x.fillStyle = "#13315C"; x.textAlign = "right"; x.fillText(lab, L - 12, y + 28); x.textAlign = "left"; x.font = "800 22px 'Inter Tight'"; x.fillStyle = col; x.fillText(pct(p, 1), L + W * p / 0.5 + 10, y + 30); };
    bar(36, E.pA, "#8DA9C4", "A · lama"); bar(110, E.pB, "#2563EB", "B · baru");
    hand(x, "skala 0–50%", w - 16, h - 8, "#6B7280", 16, "right");
    $("#eOut").innerHTML = `<div><b>${pct(E.pA, 1)}</b><span>A: menonton sampai habis</span></div><div><b class="bl">${pct(E.pB, 1)}</b><span>B: menonton sampai habis</span></div><div><b class="or">${E.d >= 0 ? "+" : ""}${fmt(E.d * 100, 1)} poin</b><span>selisih B − A</span></div>`;
  }
  /* 03 sebaran nol */
  function drawNull() {
    if (!nullD) { const s0 = seed; seed = 1234; nullD = Array.from({ length: 1000 }, () => (binom(N, BASE) - binom(N, BASE)) / N); seed = s0; }
    const cv = $("#nC"), x = cv.getContext("2d"), w = cv.width, h = cv.height, R = 0.05, nb = 40, bins = Array(nb).fill(0);
    nullD.forEach(d => { const k = Math.floor((d + R) / (2 * R) * nb); if (k >= 0 && k < nb) bins[k]++; });
    const obs = Math.abs(E.d), ext = nullD.filter(d => Math.abs(d) >= obs - 1e-12).length;
    x.clearRect(0, 0, w, h);
    const mxB = Math.max(...bins);
    const { X, Y } = axes(x, { w, h, L: 30, R: 16, T: 30, B: 30, x0: -R, x1: R, y0: 0, y1: mxB * 1.1, xt: [-.04, -.02, 0, .02, .04], xf: v => (v > 0 ? "+" : "") + fmt(v * 100, 0) + " poin" });
    const bw = (X(R) - X(-R)) / nb;
    bins.forEach((c, k) => { const lo = -R + k * 2 * R / nb, mid = lo + R / nb; x.fillStyle = Math.abs(mid) >= obs ? "rgba(245,158,11,.8)" : "rgba(141,169,196,.75)"; x.fillRect(X(lo) + 1, Y(c), bw - 2, Y(0) - Y(c)); });
    [E.d, -E.d].forEach((v, i) => { x.strokeStyle = "#B45309"; x.lineWidth = i ? 1.5 : 3; x.setLineDash(i ? [5, 5] : []); x.beginPath(); x.moveTo(X(v), 22); x.lineTo(X(v), Y(0)); x.stroke(); }); x.setLineDash([]);
    hand(x, "teramati", X(E.d) + (E.d >= 0 ? 6 : -6), 22, "#B45309", 19, E.d >= 0 ? "left" : "right");
    hand(x, "selisih karena kebetulan saja", X(0), Y(mxB * 0.45), "#13315C", 19, "center");
    $("#nC").dataset.ext = ext;
  }
  function pOut() {
    const ext = +$("#nC").dataset.ext, sig = E.p < 0.05;
    $("#pOut").innerHTML = `<div><b>${fmt(E.z, 2)}</b><span>z</span></div><div><b class="${sig ? "gr" : "or"}">${fp(E.p)}</b><span>p-value (rumus)</span></div><div><b>${fmt(ext / 10, 1)}%</b><span>simulasi: ${ext} dari 1.000 seekstrem ini</span></div><div><b class="${sig ? "gr" : "or"}">${sig ? "Tolak H₀" : "Belum bisa"}</b><span>${sig ? "selisih kemungkinan nyata" : "bisa jadi kebetulan"}</span></div>`;
  }
  $("#eRun").addEventListener("click", () => { seed = Math.floor(Math.random() * 1e6); runE(); });

  /* 05 uji A/A */
  function drawAA(res) {
    const cv = $("#aaC"), x = cv.getContext("2d"), w = cv.width, h = cv.height;
    x.clearRect(0, 0, w, h);
    const cols = 25, cs = Math.min((w - 20) / cols, (h - 20) / 4);
    for (let i = 0; i < 100; i++) { const cx = 10 + (i % cols) * cs + cs / 2, cy = 10 + Math.floor(i / cols) * cs + cs / 2; x.beginPath(); x.arc(cx, cy, cs * 0.36, 0, 7); if (!res) { x.strokeStyle = "#D1D5DB"; x.lineWidth = 1.5; x.stroke(); } else { x.fillStyle = res[i] < 0.05 ? "#F59E0B" : "#8DA9C4"; x.fill(); } }
    if (res) { const k = res.filter(p => p < 0.05).length; $("#aaOut").innerHTML = `<b>${k} dari 100</b> uji A/A tampak "signifikan" (oranye), padahal kedua versi identik. Ulangi: angkanya berkisar di sekitar 5.`; }
  }
  $("#aaRun").addEventListener("click", () => { seed = Math.floor(Math.random() * 1e6); drawAA(Array.from({ length: 100 }, () => test(binom(N, BASE), N, binom(N, BASE), N).p)); });

  /* Demo */
  const nOf = v => { const raw = 100 * Math.pow(10, v / 100 * 3); const m = Math.pow(10, Math.floor(Math.log10(raw)) - 1); return Math.round(raw / m) * m; };
  let runs = [];
  function params() { const n = nOf(+$("#dn").value), e = +$("#de").value / 1000; $("#dnO").textContent = fmt(n); $("#deO").textContent = "+" + fmt(e * 100, 1) + " poin"; return { n, e }; }
  function one(n, e) { return test(binom(n, BASE), n, binom(n, BASE + e), n); }
  function drawD() {
    const { e } = params(), cv = $("#dC"), x = cv.getContext("2d"), w = cv.width, h = cv.height;
    x.clearRect(0, 0, w, h);
    const span = Math.max(0.03, ...runs.map(r => Math.max(Math.abs(r.lo), Math.abs(r.hi)))) * 1.1;
    const show = runs.slice(-20), rowH = (h - 80) / 20;
    const { X } = axes(x, { w, h, L: 20, R: 20, T: 40, B: 34, x0: -span, x1: span, y0: 0, y1: 1, xt: [-span * .66, -span * .33, 0, span * .33, span * .66].map(v => +v.toFixed(4)), xf: v => (v > 0 ? "+" : "") + fmt(v * 100, 1) });
    x.strokeStyle = "#9CA3AF"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(0), 30); x.lineTo(X(0), h - 34); x.stroke();
    x.strokeStyle = "#047857"; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(X(e), 30); x.lineTo(X(e), h - 34); x.stroke(); x.setLineDash([]);
    hand(x, "tanpa efek", X(0) - 6, 24, "#6B7280", 17, "right"); hand(x, "efek sebenarnya", X(e) + 6, 24, "#047857", 17, "left");
    show.forEach((r, i) => { const y = 46 + i * rowH, sig = r.p < 0.05, col = sig ? "#2563EB" : "#F59E0B"; x.strokeStyle = col; x.lineWidth = 2.5; x.beginPath(); x.moveTo(X(clamp(r.lo, -span, span)), y); x.lineTo(X(clamp(r.hi, -span, span)), y); x.stroke(); x.beginPath(); x.arc(X(r.d), y, 4.5, 0, 7); x.fillStyle = col; x.fill(); });
    if (!show.length) hand(x, "setiap garis = 1 uji: selisih B − A dan rentang 95%", w / 2, h / 2, "#6B7280", 19, "center");
    hand(x, "selisih B − A (poin persen) →", w - 18, h - 2, "#6B7280", 16, "right");
  }
  function verdict(r) {
    $("#dA").textContent = pct(r.pA, 1); $("#dB").textContent = pct(r.pB, 1); $("#dP").textContent = fp(r.p);
    const v = $("#dv"), { e } = params();
    if (r.p < 0.05 && r.d > 0) { v.className = "verdict hm"; $("#dvn").textContent = "Rilis"; $("#dvt").textContent = `p = ${fp(r.p)} < 0,05. Selisih +${fmt(r.d * 100, 1)} poin dianggap nyata.${e === 0 ? " Tapi efek sebenarnya nol: ini positif palsu!" : ""}`; }
    else if (r.p < 0.05) { v.className = "verdict sp"; $("#dvn").textContent = "Batal"; $("#dvt").textContent = `p = ${fp(r.p)}, tapi B justru lebih buruk.${e > 0 ? " Padahal efek sebenarnya positif: kebetulan yang menyesatkan." : ""}`; }
    else { v.className = "verdict sp"; $("#dvn").textContent = "Belum"; $("#dvt").textContent = `p = ${fp(r.p)} ≥ 0,05. Selisih ini bisa jadi kebetulan.${e > 0 ? " Fitur B sebenarnya lebih baik, tapi sampelnya belum cukup untuk membuktikannya." : ""}`; }
  }
  $("#dRun").addEventListener("click", () => { seed = Math.floor(Math.random() * 1e6); const { n, e } = params(), r = one(n, e); runs.push(r); verdict(r); drawD(); });
  $("#dRun100").addEventListener("click", () => {
    seed = Math.floor(Math.random() * 1e6); const { n, e } = params(), rs = Array.from({ length: 100 }, () => one(n, e)); runs.push(...rs);
    const k = rs.filter(r => r.p < 0.05 && r.d > 0).length; verdict(rs[rs.length - 1]);
    $("#dPow").innerHTML = e > 0 ? `<b>${k} dari 100</b> uji berhasil mendeteksi efek +${fmt(e * 100, 1)} poin dengan ${fmt(n)} pengguna per kelompok. Persentase ini disebut <b>power</b>. Tambah pengguna untuk menaikkannya.` : `Efek sebenarnya nol, tapi <b>${k} dari 100</b> uji tetap menyatakan B menang. Itulah positif palsu.`;
    drawD();
  });
  ["dn", "de"].forEach(id => $("#" + id).addEventListener("input", () => { runs = []; $("#dPow").textContent = ""; $("#dv").className = "verdict"; $("#dvn").textContent = "–"; $("#dvt").textContent = "Pengaturan berubah. Jalankan uji lagi."; ["dA", "dB", "dP"].forEach(i => $("#" + i).textContent = "–"); drawD(); }));

  runE();
  fontsReady(() => { drawE(); drawNull(); pOut(); drawAA(null); drawD(); });
})();
