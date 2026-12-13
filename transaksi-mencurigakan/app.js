/* StatVille · Topik 07: z-score dan deteksi transaksi janggal. Data ilustrasi. */
(function () {
  "use strict";
  const { $, fmt, axes, hand, fontsReady, clamp } = SV;
  /* RNG berbenih agar riwayat selalu sama */
  let seed = 7;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const g = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, rnd()))) * Math.cos(2 * Math.PI * rnd());
  const H = [];
  for (let i = 0; i < 40; i++) {
    const nom = Math.round(clamp(Math.exp(Math.log(70) + 0.5 * g()), 12, 320));
    const jam = (Math.round(13 + 3.6 * g()) + 24) % 24;
    H.push({ nom, jam, loc: 0, user: false });
  }
  const rp = v => v >= 1000 ? "Rp" + fmt(v / 1000, v % 1000 ? 1 : 0) + " jt" : "Rp" + fmt(v) + " rb";
  const hdist = (a, b) => { const d = Math.abs(a - b) % 24; return Math.min(d, 24 - d); };
  function stats() {
    const base = H.filter(t => !t.user);
    const n = base.length, m = base.reduce((s, t) => s + t.nom, 0) / n;
    const sd = Math.sqrt(base.reduce((s, t) => s + (t.nom - m) ** 2, 0) / (n - 1));
    const sj = Math.sqrt(base.reduce((s, t) => s + hdist(t.jam, 13) ** 2, 0) / (n - 1));
    return { n, m, sd, sj };
  }
  const ST = stats();

  /* 01 riwayat: batang per transaksi */
  const hc = $("#histC"), hx = hc.getContext("2d");
  function drawHist() {
    const w = hc.width, h = hc.height;
    hx.clearRect(0, 0, w, h);
    const { X, Y } = axes(hx, { w, h, L: 52, R: 14, T: 16, B: 30, x0: 0, x1: 40, y0: 0, y1: 350, yt: [0, 100, 200, 300], yf: v => v + " rb", xt: [] });
    const bw = (w - 66) / 40;
    H.slice(0, 40).forEach((t, i) => { hx.fillStyle = "#8DA9C4"; hx.fillRect(X(i) + 2, Y(t.nom), bw - 4, Y(0) - Y(t.nom)); });
    hx.strokeStyle = "#2563EB"; hx.lineWidth = 2; hx.setLineDash([6, 5]);
    hx.beginPath(); hx.moveTo(X(0), Y(ST.m)); hx.lineTo(X(40), Y(ST.m)); hx.stroke(); hx.setLineDash([]);
    hand(hx, "rata-rata ≈ " + rp(Math.round(ST.m)), X(40) - 4, Y(ST.m) - 8, "#2563EB", 20, "right");
    hand(hx, "40 transaksi terakhir →", 56, h - 8, "#6B7280", 18);
  }
  $("#msOut").innerHTML = `<div><b>${rp(Math.round(ST.m))}</b><span>rata-rata (x̄)</span></div><div><b class="bl">${rp(Math.round(ST.sd))}</b><span>simpangan baku (s)</span></div><div><b class="gr">${ST.n}</b><span>jumlah transaksi (n)</span></div>`;

  /* 03 z-score */
  function zCalc() {
    const v = Math.max(0, +$("#zIn").value || 0), z = (v - ST.m) / ST.sd;
    const lab = Math.abs(z) < 2 ? "wajar" : Math.abs(z) < 3 ? "agak jarang" : "sangat janggal";
    $("#zOut").innerHTML = `<div><b class="${Math.abs(z) >= 3 ? "or" : "bl"}">z = ${fmt(z, 1)}</b><span>(${fmt(v)} − ${fmt(ST.m, 0)}) ÷ ${fmt(ST.sd, 0)}</span></div><div><b class="${Math.abs(z) >= 3 ? "or" : "gr"}">${lab}</b><span>${fmt(Math.abs(z), 1)} simpangan baku dari rata-rata</span></div>`;
  }
  $("#zIn").addEventListener("input", zCalc);

  /* 04 kurva normal */
  const bc = $("#bellC"), bx = bc.getContext("2d");
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  function erf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
  function drawBell() {
    const thr = +$("#bS").value / 10; $("#bO").textContent = fmt(thr, 1);
    const w = bc.width, h = bc.height;
    bx.clearRect(0, 0, w, h);
    const { X, Y } = axes(bx, { w, h, L: 20, R: 20, T: 20, B: 30, x0: -4.5, x1: 4.5, y0: 0, y1: 0.42, xt: [-4, -3, -2, -1, 0, 1, 2, 3, 4], xf: v => "z=" + v });
    const fill = (a, b, col) => { bx.beginPath(); bx.moveTo(X(a), Y(0)); for (let z = a; z <= b + 1e-9; z += 0.02) bx.lineTo(X(z), Y(phi(z))); bx.lineTo(X(b), Y(0)); bx.closePath(); bx.fillStyle = col; bx.fill(); };
    fill(-thr, thr, "rgba(37,99,235,.14)");
    fill(-4.5, -thr, "rgba(245,158,11,.55)"); fill(thr, 4.5, "rgba(245,158,11,.55)");
    bx.beginPath(); for (let z = -4.5; z <= 4.5; z += 0.02) { z === -4.5 ? bx.moveTo(X(z), Y(phi(z))) : bx.lineTo(X(z), Y(phi(z))); } bx.strokeStyle = "#13315C"; bx.lineWidth = 2.2; bx.stroke();
    const tail = 1 - erf(thr / Math.SQRT2);
    hand(bx, "wajar", X(0), Y(0.12), "#13315C", 24, "center");
    hand(bx, "janggal", X(Math.min(thr + 0.4, 4)), Y(0.1), "#B45309", 20, "center");
    $("#bTxt").textContent = `Dengan ambang |z| > ${fmt(thr, 1)}, kira-kira ${fmt(tail * 100, tail < 0.01 ? 2 : 1)}% transaksi wajar ikut tertandai (≈ ${fmt(tail * 1000, 1)} dari setiap 1.000 transaksi). Ambang rendah = lebih banyak alarm palsu, ambang tinggi = penipuan lebih mudah lolos.`;
  }
  $("#bS").addEventListener("input", drawBell);

  /* Demo */
  const dc = $("#dC"), dx = dc.getContext("2d");
  const LY = v => Math.log10(v);
  let cur = null;
  function score() {
    const nom = +$("#dn").value, jam = +$("#dj").value, loc = +$("#dl").value, thr = +$("#dt").value / 10;
    const z1 = Math.abs((nom - ST.m) / ST.sd), z2 = hdist(jam, 13) / ST.sj;
    return { nom, jam, loc, thr, z1, z2, sc: z1 + z2 + loc };
  }
  function drawDemo() {
    const w = dc.width, h = dc.height;
    dx.clearRect(0, 0, w, h);
    const { X, Y } = axes(dx, { w, h, L: 58, R: 26, T: 18, B: 34, x0: 0, x1: 23, y0: 1, y1: 4, yt: [1, 2, 3, 4], yf: v => rp(10 ** v), xt: [0, 4, 8, 12, 16, 20, 23], xf: v => String(v).padStart(2, "0") + ".00" });
    /* zona wajar */
    const yTop = LY(Math.max(11, ST.m + 2 * ST.sd));
    dx.fillStyle = "rgba(37,99,235,.08)"; dx.fillRect(X(13 - 2 * ST.sj), Y(yTop), X(13 + 2 * ST.sj) - X(13 - 2 * ST.sj), Y(1) - Y(yTop));
    hand(dx, "zona kebiasaan", X(13), Y(yTop) - 6, "#2563EB", 18, "center");
    H.forEach(t => { dx.beginPath(); dx.arc(X(t.jam), Y(LY(t.nom)), t.user ? 6 : 4.5, 0, 7); dx.fillStyle = t.user ? (t.flag ? "#F59E0B" : "#2563EB") : "#8DA9C4"; dx.fill(); });
    if (cur) {
      const px = X(cur.jam), py = Y(LY(cur.nom)), bad = cur.sc >= cur.thr;
      dx.beginPath(); dx.arc(px, py, 10, 0, 7); dx.fillStyle = bad ? "#F59E0B" : "#2563EB"; dx.fill();
      dx.lineWidth = 2; dx.strokeStyle = "#13315C"; dx.stroke();
      hand(dx, "transaksi baru" + (cur.loc ? (cur.loc === 3 ? " · luar negeri" : " · kota lain") : ""), clamp(px, 90, w - 90), py < 50 ? py + 30 : py - 16, "#13315C", 19, "center");
    }
  }
  function demo() {
    cur = score();
    $("#dnO").textContent = rp(cur.nom); $("#djO").textContent = String(cur.jam).padStart(2, "0") + ".00"; $("#dtO").textContent = fmt(cur.thr, 1);
    $("#dz1").textContent = fmt(cur.z1, 1); $("#dz2").textContent = fmt(cur.z2, 1); $("#dsc").textContent = fmt(cur.sc, 1);
    const v = $("#dv");
    if (cur.sc < cur.thr) { v.className = "verdict hm"; $("#dvn").textContent = "Lolos"; $("#dvt").textContent = `Skor ${fmt(cur.sc, 1)} di bawah ambang ${fmt(cur.thr, 1)}. Transaksi diproses seperti biasa.`; }
    else if (cur.sc < cur.thr + 2) { v.className = "verdict sp"; $("#dvn").textContent = "OTP"; $("#dvt").textContent = `Skor ${fmt(cur.sc, 1)} melewati ambang. Sistem meminta verifikasi (OTP atau konfirmasi di aplikasi) sebelum diproses.`; }
    else { v.className = "verdict sp"; $("#dvn").textContent = "Blokir"; $("#dvt").textContent = `Skor ${fmt(cur.sc, 1)} jauh di atas ambang. Transaksi ditahan dan nasabah dihubungi.`; }
    drawDemo();
  }
  ["dn", "dj", "dl", "dt"].forEach(id => $("#" + id).addEventListener("input", demo));
  $("#dAdd").addEventListener("click", () => { const s = score(); H.push({ nom: s.nom, jam: s.jam, loc: s.loc, user: true, flag: s.sc >= s.thr }); demo(); });

  zCalc();
  fontsReady(() => { drawHist(); drawBell(); demo(); });
})();
