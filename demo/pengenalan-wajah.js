/* StatVille · Topik 06: CNN dan embedding wajah. Ilustrasi. */
(function () {
  "use strict";
  const { $, $$, fmt, gauss, hand, fontsReady } = SV;
  const S = 12;
  const FACE = [
    "............",
    "...######...",
    "..#......#..",
    ".#........#.",
    ".#..#..#..#.",
    ".#........#.",
    ".#...##...#.",
    ".#........#.",
    ".#..#..#..#.",
    "..#..##..#..",
    "...######...",
    "............"];
  let G = [];
  const setFace = () => { G = FACE.map(r => r.split("").map(ch => ch === "#" ? 1 : 0)); };
  setFace();
  const pix = $("#pix");
  pix.style.gridTemplateColumns = `repeat(${S},1fr)`;
  pix.innerHTML = Array.from({ length: S * S }, (_, i) => `<i data-i="${i}"></i>`).join("");
  const cells = $$("#pix i");
  let painting = false, paintVal = 1;
  function paint(i) { G[Math.floor(i / S)][i % S] = paintVal; render(); }
  pix.addEventListener("pointerdown", e => { const t = e.target.closest("i"); if (!t) return; const i = +t.dataset.i; painting = true; paintVal = G[Math.floor(i / S)][i % S] ? 0 : 1; paint(i); });
  pix.addEventListener("pointerover", e => { if (!painting) return; const t = e.target.closest("i"); if (t) paint(+t.dataset.i); });
  window.addEventListener("pointerup", () => painting = false);
  $("#pixClear").addEventListener("click", () => { G = G.map(r => r.map(() => 0)); render(); });
  $("#pixFace").addEventListener("click", () => { setFace(); render(); });

  const K = { v: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], h: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], b: [[1, 1, 1], [1, 1, 1], [1, 1, 1]].map(r => r.map(x => x / 9)) };
  function conv(k) {
    const o = [];
    for (let r = 0; r < S; r++) {
      o.push([]);
      for (let c = 0; c < S; c++) {
        let s = 0;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const rr = r + a, cc = c + b; if (rr >= 0 && rr < S && cc >= 0 && cc < S) s += G[rr][cc] * k[a + 1][b + 1]; }
        o[r].push(s);
      }
    }
    return o;
  }
  const cv = $("#convC"), x = cv.getContext("2d");
  function render() {
    cells.forEach((el, i) => { el.style.background = G[Math.floor(i / S)][i % S] ? "#13315C" : "#fff"; });
    $("#pixNum").textContent = G.slice(0, 6).map(r => r.slice(0, 6).map(v => v.toFixed(0)).join("  ")).join("\n");
    const key = $("#fSel").value, k = K[key];
    $("#fK").textContent = key === "b" ? "filter = semua 1/9" : "filter = " + k.map(r => "[" + r.join(" ") + "]").join(" ");
    const o = conv(k), mx = Math.max(1e-9, ...o.flat().map(Math.abs));
    const w = cv.width, h = cv.height, sz = 200 / S, ox1 = 30, ox2 = 330, oy = 20;
    x.clearRect(0, 0, w, h);
    for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) {
      x.fillStyle = G[r][c] ? "#13315C" : "#fff"; x.fillRect(ox1 + c * sz, oy + r * sz, sz - 1, sz - 1);
      const v = o[r][c] / mx;
      x.fillStyle = key === "b" ? `rgba(19,49,92,${Math.abs(v)})` : v >= 0 ? `rgba(37,99,235,${v})` : `rgba(245,158,11,${-v})`;
      x.fillRect(ox2 + c * sz, oy + r * sz, sz - 1, sz - 1);
    }
    x.strokeStyle = "#D1D5DB"; x.lineWidth = 1; x.strokeRect(ox1, oy, 200, 200); x.strokeRect(ox2, oy, 200, 200);
    x.strokeStyle = "#3A3A3A"; x.lineWidth = 2; x.beginPath(); x.moveTo(250, 120); x.lineTo(310, 120); x.moveTo(300, 110); x.lineTo(312, 120); x.lineTo(300, 130); x.stroke();
    hand(x, "gambar", ox1 + 100, 248, "#3A3A3A", 19, "center");
    hand(x, key === "b" ? "hasil blur" : "biru = +, oranye = −", ox2 + 100, 248, "#2563EB", 19, "center");
  }
  $("#fSel").addEventListener("change", render);
  fontsReady(render);

  /* ---------- demo embedding ---------- */
  const ec = $("#embC"), ex = ec.getContext("2d");
  const ME = { x: 200, y: 200 };
  let pts = [];
  function reset() {
    pts = [];
    for (let i = 0; i < 7; i++) pts.push({ x: ME.x + gauss() * 9, y: ME.y + gauss() * 9, me: 1 });
    [[420, 110], [400, 320], [120, 340], [460, 220], [110, 90]].forEach(([cx, cy]) => { for (let i = 0; i < 6; i++) pts.push({ x: cx + gauss() * 14, y: cy + gauss() * 14, me: 0 }); });
    for (let i = 0; i < 4; i++) pts.push({ x: 305 + gauss() * 12, y: 140 + gauss() * 12, me: 0 });
    draw();
  }
  function draw() {
    const th = +$("#th").value; $("#thO").textContent = fmt(th / 100, 2);
    const R = th * 4, w = ec.width, h = ec.height;
    ex.clearRect(0, 0, w, h);
    ex.fillStyle = "rgba(37,99,235,.08)"; ex.strokeStyle = "#2563EB"; ex.lineWidth = 2; ex.setLineDash([6, 5]);
    ex.beginPath(); ex.arc(ME.x, ME.y, R, 0, 7); ex.fill(); ex.stroke(); ex.setLineDash([]);
    let fa = 0, fr = 0, nMe = 0, nOt = 0;
    pts.forEach(p => {
      const inside = Math.hypot(p.x - ME.x, p.y - ME.y) < R;
      if (p.me) { nMe++; if (!inside) fr++; } else { nOt++; if (inside) fa++; }
      ex.beginPath(); ex.arc(p.x, p.y, p.me ? 6 : 5, 0, 7);
      ex.fillStyle = p.me ? "#2563EB" : (inside ? "#F59E0B" : "#9CA3AF"); ex.fill();
      if (p.me && !inside) { ex.strokeStyle = "#DC2626"; ex.lineWidth = 2; ex.stroke(); }
    });
    ex.fillStyle = "#13315C"; ex.beginPath(); ex.arc(ME.x, ME.y, 9, 0, 7); ex.fill(); ex.strokeStyle = "#fff"; ex.lineWidth = 3; ex.stroke();
    hand(ex, "wajah terdaftar", ME.x, ME.y - 16, "#13315C", 18, "center");
    $("#far").textContent = `${fa} dari ${nOt}`; $("#frr").textContent = `${fr} dari ${nMe}`;
    $("#eNote").innerHTML = th < 14 ? "Ambang sangat ketat: aman, tetapi kamu sendiri sering ditolak (misalnya saat cahaya redup)." :
      th > 35 ? "Ambang longgar: nyaman, tetapi orang lain (terutama yang mirip) mulai bisa membuka HP-mu." :
      "Ambang seimbang. Coba tambahkan foto gelap atau saudara kembar dan lihat apa yang terjadi.";
  }
  $("#th").addEventListener("input", draw);
  $$("[data-add]").forEach(b => b.addEventListener("click", () => {
    const t = b.dataset.add;
    if (t === "normal") pts.push({ x: ME.x + gauss() * 9, y: ME.y + gauss() * 9, me: 1 });
    if (t === "gelap") pts.push({ x: ME.x + 45 + gauss() * 20, y: ME.y + 30 + gauss() * 20, me: 1 });
    if (t === "kembar") pts.push({ x: ME.x + 28 + gauss() * 8, y: ME.y - 22 + gauss() * 8, me: 0 });
    draw();
  }));
  $("#eReset").addEventListener("click", reset);
  reset();
  fontsReady(draw);
})();
