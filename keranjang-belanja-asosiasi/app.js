/* StatVille · Topik 13: aturan asosiasi. Data ilustrasi. */
(function () {
  "use strict";
  const { $, fmt, hand, fontsReady } = SV;
  const N = 1000, c = $("#dC"), x = c.getContext("2d");
  function draw() {
    let a = +$("#a").value, b = +$("#b").value, ab = +$("#ab").value;
    ab = Math.min(ab, a, b); $("#ab").value = ab;
    $("#aO").textContent = a; $("#bO").textContent = b; $("#abO").textContent = ab;
    const sA = a / N, sB = b / N, sAB = ab / N, conf = sAB / sA, lift = conf / sB;
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    // kotak 1000 keranjang = grid 40x25
    const cols = 40, rows = 25, cw = (w - 40) / cols, ch = (h - 60) / rows;
    for (let i = 0; i < N; i++) {
      const r = Math.floor(i / cols), k = i % cols;
      let col = "#EEF1F5";
      if (i < ab) col = "#2563EB"; else if (i < a) col = "#13315C"; else if (i < a + (b - ab)) col = "#8DA9C4";
      x.fillStyle = col; x.fillRect(20 + k * cw + 1, 14 + r * ch + 1, cw - 2, ch - 2);
    }
    hand(x, "■ A dan B", 20, h - 16, "#2563EB", 19); hand(x, "■ hanya A", 150, h - 16, "#13315C", 19); hand(x, "■ hanya B", 270, h - 16, "#8DA9C4", 19); hand(x, "■ lainnya", 390, h - 16, "#9CA3AF", 19);
    $("#dK").innerHTML = `<div><b>${fmt(sAB, 2)}</b><span>support(A, B)</span></div><div><b class="bl">${fmt(conf * 100, 0)}%</b><span>confidence A → B</span></div><div><b class="${lift > 1.2 ? "gr" : lift < 1 ? "or" : ""}">${fmt(lift, 2)}</b><span>lift</span></div>`;
    const v = $("#dv");
    if (sAB < 0.01) { v.className = "verdict sp"; $("#dvn").textContent = "?"; $("#dvt").innerHTML = "Pasangan ini terlalu jarang (support < 1%). Lift-nya belum bisa dipercaya."; }
    else if (lift > 1.2) { v.className = "verdict hm"; $("#dvn").textContent = "✓"; $("#dvt").innerHTML = `Tawarkan B ke pembeli A: mereka membeli B <b>${fmt(lift, 1)}×</b> lebih sering dari rata-rata.`; }
    else if (lift < 1) { v.className = "verdict sp"; $("#dvn").textContent = "✗"; $("#dvt").innerHTML = "Lift di bawah 1: pembeli A justru lebih jarang membeli B. Jangan dipasangkan."; }
    else { v.className = "verdict sp"; $("#dvn").textContent = "≈"; $("#dvt").innerHTML = "Lift dekat 1: hampir seperti kebetulan. Tidak istimewa."; }
  }
  ["a", "b", "ab"].forEach(id => $("#" + id).addEventListener("input", draw));
  fontsReady(draw);
})();
