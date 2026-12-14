/* StatVille · Topik 19: KDE peta banjir. Simulasi. */
(function () {
  "use strict";
  const { $, fmt, gauss, fontsReady } = SV;
  const c = $("#dC"), x = c.getContext("2d"), S = 20, G = 52; let showPts = true;
  const base = [];
  [[[5, 14], 1.2, 120], [[15, 17], 1.8, 90], [[12, 6], .6, 45]].forEach(([p, s, n]) => { for (let i = 0; i < n; i++) base.push([p[0] + s * gauss(), p[1] + s * gauss()]); });
  for (let i = 0; i < 40; i++) base.push([Math.random() * S, Math.random() * S]);
  let mine = [];
  function draw() {
    const bw = +$("#b").value / 10; $("#bO").textContent = fmt(bw, 1) + " km";
    const P = base.concat(mine), w = c.width, cs = w / G, d = new Float32Array(G * G);
    for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) {
      const X = (gx + .5) / G * S, Y = S - (gy + .5) / G * S; let s = 0;
      for (const [px, py] of P) { const dx = (X - px) / bw, dy = (Y - py) / bw, r = dx * dx + dy * dy; if (r < 16) s += Math.exp(-r / 2); }
      d[gy * G + gx] = s;
    }
    const srt = Array.from(d).sort((a, b) => a - b), q9 = srt[Math.floor(.9 * srt.length)], q7 = srt[Math.floor(.7 * srt.length)];
    let peaks = 0;
    for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) {
      const v = d[gy * G + gx]; x.fillStyle = v >= q9 ? "#F87171" : v >= q7 ? "#FDE68A" : "#ECFDF5"; x.fillRect(gx * cs, gy * cs, cs + .5, cs + .5);
      if (gx > 0 && gy > 0 && gx < G - 1 && gy < G - 1 && v > d[gy * G + gx - 1] && v > d[gy * G + gx + 1] && v > d[(gy - 1) * G + gx] && v > d[(gy + 1) * G + gx] && v > q7) peaks++;
    }
    if (showPts) { P.forEach(([px, py], i) => { x.fillStyle = i >= base.length ? "#2563EB" : "rgba(31,41,55,.7)"; x.beginPath(); x.arc(px / S * w, (S - py) / S * w, i >= base.length ? 4 : 1.8, 0, 7); x.fill(); }); }
    $("#dK").innerHTML = `<div><b>${P.length}</b><span>laporan</span></div><div><b class="or">${peaks}</b><span>puncak (pusat zona)</span></div><div><b class="bl">${mine.length}</b><span>laporanmu</span></div>`;
  }
  c.addEventListener("click", e => { const r = c.getBoundingClientRect(); mine.push([(e.clientX - r.left) / r.width * S, S - (e.clientY - r.top) / r.height * S]); draw(); });
  $("#b").addEventListener("input", draw); $("#clr").addEventListener("click", () => { mine = []; draw(); });
  $("#pts").addEventListener("click", () => { showPts = !showPts; draw(); });
  fontsReady(draw);
})();
