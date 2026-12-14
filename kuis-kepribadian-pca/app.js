/* StatVille · Topik 24: kuis mini, skor = jawaban dibobot loading. Ilustrasi. */
(function () {
  "use strict";
  const { $, fmt, hand, fontsReady } = SV;
  const Q = [["Mudah ngobrol dengan orang baru", 0, 1], ["Diam saja di grup chat", 0, -1], ["Tugas selesai sebelum tenggat", 1, 1], ["Sering lupa janji", 1, -1], ["Overthinking sebelum tidur", 2, 1], ["Tetap tenang saat ditekan", 2, -1]];
  const S = ["ekstroversi", "keteraturan", "kecemasan"], ans = Q.map(() => 3);
  const qz = $("#quiz");
  Q.forEach(([t], i) => {
    const d = document.createElement("div"); d.className = "q";
    d.innerHTML = `<span>${t}</span><div class="opts">${[1, 2, 3, 4, 5].map(v => `<button type="button" data-v="${v}" class="${v === 3 ? "on" : ""}" aria-label="${v}">${v}</button>`).join("")}</div>`;
    d.querySelectorAll("button").forEach(b => b.onclick = () => { ans[i] = +b.dataset.v; d.querySelectorAll("button").forEach(z => z.classList.toggle("on", z === b)); draw(); });
    qz.appendChild(d);
  });
  const c = $("#dC"), x = c.getContext("2d");
  function draw() {
    const sc = [0, 0, 0]; Q.forEach(([, k, a], i) => sc[k] += a * (ans[i] - 3) * .7);
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const mid = w / 2 + 40, u = (w - mid - 30) / 2.8;
    x.strokeStyle = "#9CA3AF"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(mid, 20); x.lineTo(mid, h - 30); x.stroke();
    S.forEach((s, i) => {
      const y = 40 + i * 80, v = sc[i];
      hand(x, s, 20, y + 26, "#13315C", 24);
      x.fillStyle = v >= 0 ? "#2563EB" : "#8DA9C4"; x.fillRect(Math.min(mid, mid + v * u), y + 6, Math.abs(v * u), 30);
      hand(x, (v > 0 ? "+" : "") + fmt(v, 1), mid + v * u + (v >= 0 ? 8 : -8), y + 28, "#3A3A3A", 20, v >= 0 ? "left" : "right");
    });
    hand(x, "rendah ←  0  → tinggi", mid, h - 8, "#6B7280", 18, "center");
  }
  fontsReady(draw);
})();
