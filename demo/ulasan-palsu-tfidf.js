/* StatVille · Topik 33: menandai ulasan kembar. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d"), u = rng(33), D = [];
  for (let i = 0; i < 240; i++) D.push({ g: i, u: u(), t: u() * 720, p: 0 });            // ulasan biasa, kalimatnya sendiri-sendiri
  for (let i = 0; i < 40; i++) D.push({ g: "a", u: .5 + u() * .1, t: u() * 720, p: 0 });  // pembeli asli yang menulis "barang bagus"
  for (let i = 0; i < 60; i++) D.push({ g: "a", u: u(), t: 400 + u() * 3, p: 1 });        // ulasan pesanan
  const mirip = (a, b) => a.g === b.g ? 1 - .55 * Math.abs(a.u - b.u) : .1;
  geser({ s: v => v + "%", w: v => v >= 720 ? "tidak dibatasi" : v + " jam", m: v => v + " kembaran" }, v => {
    D.forEach(a => { a.k = 0; D.forEach(b => { if (a !== b && Math.abs(a.t - b.t) <= v.w && mirip(a, b) * 100 >= v.s) a.k++; }); a.f = a.k >= v.m; });
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const { X, Y } = axes(x, { w, h, L: 40, R: 14, T: 40, B: 34, x0: 0, x1: 30, y0: 0, y1: 100, xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, 25, 50, 75, 100] });
    x.strokeStyle = "#6B7280"; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(X(0), Y(v.m)); x.lineTo(X(30), Y(v.m)); x.stroke(); x.setLineDash([]);
    D.forEach(a => { x.fillStyle = a.p ? "#F59E0B" : a.f ? "#2563EB" : "#C3CFDD"; x.beginPath(); x.arc(X(a.t / 24), Y(a.k), a.p || a.f ? 4.5 : 3, 0, 7); x.fill(); });
    hand(x, "● pesanan", 50, 26, "#D97706", 20); hand(x, "● asli tapi tertandai", 160, 26, "#2563EB", 20); hand(x, "● asli", 350, 26, "#8DA9C4", 20); hand(x, "hari", w - 40, h - 4, "#6B7280", 18);
    const F = D.filter(a => a.f), b = F.filter(a => a.p).length;
    kv([[b + " / 60", "ulasan pesanan tertangkap", "bl"], [F.length - b, "pembeli asli ikut tertuduh", F.length - b ? "or" : "gr"]]);
  });
})();
