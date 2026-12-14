/* StatVille · Topik 12: model difusi. Simulasi sederhana dengan noise Gauss sungguhan. */
(function () {
  "use strict";
  const { $, fmt, hand, fontsReady, clamp } = SV;
  const S = 64, LEN = S * S * 3;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function noise(seed) { const r = rng(seed * 7919 + 1), a = new Float32Array(LEN); for (let i = 0; i < LEN; i++) a[i] = Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r()); return a; }
  const abar = t => { const f = x => Math.cos((x + 0.008) / 1.008 * Math.PI / 2) ** 2; return clamp(f(t) / f(0), 0, 1); };

  /* gambar prosedural */
  const oc = document.createElement("canvas"); oc.width = oc.height = S; const o = oc.getContext("2d");
  const lin = (y0, y1, c0, c1) => { const g = o.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
  const ell = (x, y, rx, ry, col, rot = 0) => { o.beginPath(); o.ellipse(x, y, rx, ry, rot, 0, 7); o.fillStyle = col; o.fill(); };
  const tri = (p, col) => { o.beginPath(); o.moveTo(p[0], p[1]); o.lineTo(p[2], p[3]); o.lineTo(p[4], p[5]); o.closePath(); o.fillStyle = col; o.fill(); };
  const DRAW = {
    kucing(r) { o.fillStyle = lin(0, 64, "#0B1D3A", "#24427A"); o.fillRect(0, 0, S, S); ell(45 + r() * 10, 12 + r() * 6, 7.5, 7.5, "#FDE68A"); o.fillStyle = "#1F2937"; o.fillRect(0, 52, S, 12); const cx = 13 + r() * 12; ell(cx, 46, 11, 8, "#F59E0B"); ell(cx + 9, 35, 6.5, 6.5, "#F59E0B"); tri([cx + 4, 31, cx + 6, 24, cx + 9, 30], "#F59E0B"); tri([cx + 10, 30, cx + 13, 24, cx + 15, 32], "#F59E0B"); o.strokeStyle = "#F59E0B"; o.lineWidth = 3; o.beginPath(); o.moveTo(cx - 10, 46); o.quadraticCurveTo(cx - 20, 40, cx - 16, 30); o.stroke(); },
    rumah(r) { o.fillStyle = lin(0, 50, "#93C5FD", "#E0F2FE"); o.fillRect(0, 0, S, S); ell(8 + r() * 10, 10, 5, 5, "#FDE047"); ell(32, 66, 52, 24, "#16A34A"); const hx = 16 + r() * 16, hy = 30 + r() * 4; o.fillStyle = "#F9FAFB"; o.fillRect(hx, hy, 22, 15); tri([hx - 3, hy, hx + 11, hy - 12, hx + 25, hy], "#DC2626"); o.fillStyle = "#92400E"; o.fillRect(hx + 9, hy + 6, 5, 9); o.fillStyle = "#60A5FA"; o.fillRect(hx + 3, hy + 4, 4, 4); },
    pohon(r) { o.fillStyle = lin(0, 42, "#F97316", "#FBCFE8"); o.fillRect(0, 0, S, S); ell(14 + r() * 26, 37, 7, 7, "#FDE047"); o.fillStyle = "#1D4ED8"; o.fillRect(0, 40, S, 10); o.fillStyle = "#FCD34D"; o.fillRect(0, 50, S, 14); const tx = 38 + r() * 12, top = 30 + r() * 8; o.strokeStyle = "#78350F"; o.lineWidth = 3; o.beginPath(); o.moveTo(tx, 58); o.quadraticCurveTo(tx + 4, 40, top, 20); o.stroke(); for (let k = 0; k < 5; k++) ell(top + Math.cos(k * 1.3) * 7, 20 + Math.sin(k * 1.3) * 3, 9, 2.6, "#15803D", k * 1.3); },
    balon(r) { o.fillStyle = lin(0, 64, "#3B82F6", "#DBEAFE"); o.fillRect(0, 0, S, S); ell(10 + r() * 8, 50, 10, 4, "#FFFFFF"); ell(48 + r() * 8, 14, 9, 3.5, "#FFFFFF"); const bx = 22 + r() * 20, by = 24 + r() * 4; ell(bx, by, 13, 15, "#DC2626"); ell(bx, by, 6, 15, "#FACC15"); o.strokeStyle = "#78350F"; o.lineWidth = 1; o.beginPath(); o.moveTo(bx - 9, by + 11); o.lineTo(bx - 3, by + 22); o.moveTo(bx + 9, by + 11); o.lineTo(bx + 3, by + 22); o.stroke(); o.fillStyle = "#92400E"; o.fillRect(bx - 4, by + 21, 8, 6); }
  };
  function makeImg(kind, seed) { DRAW[kind](rng(seed * 31 + kind.length)); const d = o.getImageData(0, 0, S, S).data, a = new Float32Array(LEN); for (let i = 0, j = 0; i < d.length; i += 4) { a[j++] = d[i] / 127.5 - 1; a[j++] = d[i + 1] / 127.5 - 1; a[j++] = d[i + 2] / 127.5 - 1; } return a; }
  function blur(a, rad) {
    if (!rad) return a;
    const pass = (src, horiz) => { const out = new Float32Array(LEN); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (let c = 0; c < 3; c++) { let s = 0, n = 0; for (let k = -rad; k <= rad; k++) { const xx = horiz ? x + k : x, yy = horiz ? y : y + k; if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue; s += src[(yy * S + xx) * 3 + c]; n++; } out[(y * S + x) * 3 + c] = s / n; } return out; };
    return pass(pass(a, true), false);
  }
  const pc = document.createElement("canvas"); pc.width = pc.height = S; const pctx = pc.getContext("2d"), ID = pctx.createImageData(S, S);
  function drawArr(ctx, a, x, y, size, smooth = true) {
    for (let i = 0, j = 0; j < LEN; i += 4) { ID.data[i] = clamp((a[j++] + 1) * 127.5, 0, 255); ID.data[i + 1] = clamp((a[j++] + 1) * 127.5, 0, 255); ID.data[i + 2] = clamp((a[j++] + 1) * 127.5, 0, 255); ID.data[i + 3] = 255; }
    pctx.putImageData(ID, 0, 0); ctx.imageSmoothingEnabled = smooth; ctx.drawImage(pc, x, y, size, size); ctx.imageSmoothingEnabled = true;
  }
  const mixArr = (a, ka, b, kb) => { const r = new Float32Array(LEN); for (let i = 0; i < LEN; i++) r[i] = ka * a[i] + kb * b[i]; return r; };

  /* model "terlatih" pura-pura: tebakan x0 makin tajam saat noise makin sedikit */
  function prepare(kind, seed) {
    const tgt = makeImg(kind, seed), levels = [0, 1, 2, 4, 7].map(r => blur(tgt, r));
    const big = blur(tgt, 12), mean = [0, 1, 2].map(c => { let s = 0; for (let i = c; i < LEN; i += 3) s += tgt[i]; return s / (S * S); });
    const unc = new Float32Array(LEN); for (let i = 0; i < LEN; i++) unc[i] = 0.4 * big[i] + 0.6 * mean[i % 3] * 0.5;
    return { tgt, levels, unc };
  }
  function x0hat(P, a, w) {
    const lv = P.levels[Math.min(4, Math.floor((1 - a) * 5))], m = 1 - Math.exp(-w / 2.5), boost = w > 8 ? 1 + (w - 8) * 0.14 : 1, r = new Float32Array(LEN);
    for (let i = 0; i < LEN; i++) r[i] = clamp((P.unc[i] + m * (lv[i] - P.unc[i])) * boost, -1, 1);
    return r;
  }
  function reverse(P, eps0, steps, w) {
    const frames = []; let x = Float32Array.from(eps0);
    frames.push(x);
    for (let i = steps; i >= 1; i--) {
      const a = abar(i / steps), ap = abar((i - 1) / steps), xh = x0hat(P, a, w), nx = new Float32Array(LEN), sa = Math.sqrt(a), sb = Math.sqrt(Math.max(1e-6, 1 - a));
      for (let k = 0; k < LEN; k++) { const eh = (x[k] - sa * xh[k]) / sb; nx[k] = Math.sqrt(ap) * xh[k] + Math.sqrt(1 - ap) * eh; }
      x = nx; frames.push(x);
    }
    return frames;
  }

  /* 01 gambar = angka */
  let K1 = "kucing", IMG = makeImg(K1, 1), EPS = noise(1);
  function step1() {
    const cv = $("#imgC"), x = cv.getContext("2d");
    drawArr(x, IMG, 0, 0, 320, false);
    const px = 24, py = 44; x.strokeStyle = "#fff"; x.lineWidth = 3; x.strokeRect(px * 5, py * 5, 20, 20); x.strokeStyle = "#13315C"; x.lineWidth = 1.5; x.strokeRect(px * 5, py * 5, 20, 20);
    const lines = [];
    for (let yy = py; yy < py + 4; yy++) { const row = []; for (let xx = px; xx < px + 4; xx++) { const j = (yy * S + xx) * 3; row.push([0, 1, 2].map(c => String(Math.round((IMG[j + c] + 1) * 127.5)).padStart(3, " ")).join(",")); } lines.push(row.join("  ")); }
    $("#pixTxt").textContent = "Angka R,G,B di kotak kecil\n(4×4 piksel):\n\n" + lines.join("\n") + "\n\n…dan 12.240 angka lainnya.";
  }
  $("#pSel").addEventListener("change", e => { K1 = e.target.value; IMG = makeImg(K1, 1); step1(); step2(); revInit(); });

  /* 02 proses maju */
  function step2() {
    const t = +$("#fT").value / 100, a = abar(t), sa = Math.sqrt(a), sb = Math.sqrt(1 - a), cv = $("#fwdC"), x = cv.getContext("2d");
    $("#fTO").textContent = Math.round(t * 1000) + " / 1000";
    x.clearRect(0, 0, cv.width, cv.height);
    drawArr(x, IMG, 10, 60, 140); drawArr(x, EPS, 240, 60, 140); drawArr(x, mixArr(IMG, sa, EPS, sb), 480, 15, 220);
    hand(x, "× " + fmt(sa, 2) + "  +", 158, 138, "#13315C", 24, "left");
    hand(x, "× " + fmt(sb, 2) + "  =", 388, 138, "#13315C", 24, "left");
    hand(x, "gambar asli x₀", 80, 226, "#6B7280", 18, "center"); hand(x, "noise ε", 310, 226, "#6B7280", 18, "center"); hand(x, "x_t", 590, 248, "#2563EB", 20, "center");
  }
  $("#fT").addEventListener("input", step2);

  /* 04 proses mundur */
  let revFrames = null, revTimer = null;
  function revInit() { revFrames = reverse(prepare(K1, 1), noise(5), 25, 7); drawRev(revFrames.length - 1); }
  function drawRev(upto) {
    const cv = $("#revC"), x = cv.getContext("2d"), n = 6, sz = 100, gap = (cv.width - n * sz) / (n - 1);
    x.clearRect(0, 0, cv.width, cv.height);
    for (let k = 0; k < n; k++) {
      const fi = Math.round(k / (n - 1) * (revFrames.length - 1)), X0 = k * (sz + gap);
      if (fi <= upto) drawArr(x, revFrames[fi], X0, 20, sz); else { x.strokeStyle = "#D1D5DB"; x.setLineDash([4, 4]); x.strokeRect(X0 + 1, 21, sz - 2, sz - 2); x.setLineDash([]); }
      hand(x, "langkah " + fi, X0 + sz / 2, 145, fi <= upto ? "#13315C" : "#9CA3AF", 18, "center");
      if (k < n - 1) hand(x, "→", X0 + sz + gap / 2, 76, "#6B7280", 22, "center");
    }
  }
  $("#revRun").addEventListener("click", () => { if (revTimer) clearInterval(revTimer); let i = 0; drawRev(0); revTimer = setInterval(() => { i++; drawRev(i); if (i >= revFrames.length - 1) { clearInterval(revTimer); revTimer = null; } }, 90); });

  /* Demo */
  let seed = 42, anim = null;
  const dC = $("#dC"), dx = dC.getContext("2d");
  function labels() { $("#dStO").textContent = $("#dSt").value; $("#dGdO").textContent = fmt(+$("#dGd").value / 10, 1); $("#dSd").textContent = seed; }
  function drawStrip(frames, upto) {
    const cv = $("#dStrip"), x = cv.getContext("2d"), n = 5, sz = 80, gap = (cv.width - n * sz) / (n - 1);
    x.clearRect(0, 0, cv.width, cv.height);
    for (let k = 0; k < n; k++) { const fi = Math.round(k / (n - 1) * (frames.length - 1)); if (fi <= upto) drawArr(x, frames[fi], k * (sz + gap), 4, sz); else { x.strokeStyle = "#D1D5DB"; x.setLineDash([4, 4]); x.strokeRect(k * (sz + gap) + 1, 5, sz - 2, sz - 2); x.setLineDash([]); } }
  }
  function generate() {
    if (anim) clearInterval(anim);
    labels();
    const steps = +$("#dSt").value, w = +$("#dGd").value / 10, frames = reverse(prepare($("#dPr").value, seed), noise(seed), steps, w);
    let i = 0; const dt = Math.max(40, Math.min(160, 2200 / steps));
    const show = () => { drawArr(dx, frames[i], 0, 0, dC.width); drawStrip(frames, i); $("#dNow").textContent = i + " / " + steps; };
    show();
    anim = setInterval(() => { i++; show(); if (i >= frames.length - 1) { clearInterval(anim); anim = null; $("#dStat").textContent = note(steps, w); } }, dt);
    $("#dStat").textContent = "Menghapus noise…";
  }
  function note(steps, w) {
    if (w < 1.5) return "Arahan teks hampir nol: model tidak tahu harus menggambar apa, hasilnya gumpalan warna samar.";
    if (w > 10) return "Arahan teks terlalu kuat: gambar patuh, tapi warnanya berlebihan dan kontrasnya kaku.";
    if (steps < 8) return "Langkahnya sedikit: cepat, tapi detail halus belum sempat muncul. Coba tambah langkah.";
    return "Selesai. Coba seed baru untuk variasi lain dari perintah yang sama, atau ubah w dan jumlah langkah.";
  }
  $("#dGo").addEventListener("click", generate);
  $("#dSeed").addEventListener("click", () => { seed = 1 + Math.floor(Math.random() * 9999); generate(); });
  ["dSt", "dGd"].forEach(id => $("#" + id).addEventListener("input", labels));
  $("#dPr").addEventListener("change", generate);

  fontsReady(() => { step1(); step2(); if (!revFrames) revInit(); else drawRev(revFrames.length - 1); labels(); if (!anim) { const fr = reverse(prepare($("#dPr").value, seed), noise(seed), +$("#dSt").value, +$("#dGd").value / 10); drawArr(dx, fr[0], 0, 0, dC.width); drawStrip(fr, 0); $("#dNow").textContent = "0 / " + $("#dSt").value; $("#dStat").textContent = "Ini noise murni dari seed " + seed + ". Tekan \"Buat gambar\"."; } });
})();
