/* StatVille · Topik 40: peluang gol tiap tembakan. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, kv, hand, fontsReady, seg } = SV, c = $("#dC"), x = c.getContext("2d"), s = 13;
  const xg = (d, y) => { const j = Math.hypot(d, y); let a = Math.atan2(7.32 * d, d * d + y * y - 13.4) * 180 / Math.PI; if (a < 0) a += 180; return 1 / (1 + Math.exp(1.6 + .09 * j - .035 * a)); };
  const awal = () => [...[7, 9, 11, 12, 10, 14, 16, 8, 13, 18, 15, 12].map((d, i) => ["A", d, [1, 4, -2, 5, -6, 0, 3, -7, 1, -2, 5, -8][i]]), ...[24, 28, 11, 30, 13].map((d, i) => ["B", d, [3, -6, 2, 0, -5][i]])];
  let S = awal(), tim = "A";
  const sebar = p => p.reduce((q, z) => { const r = new Array(q.length + 1).fill(0); q.forEach((w, i) => { r[i] += w * (1 - z); r[i + 1] += w * z; }); return r; }, [1]);
  function draw() {
    x.clearRect(0, 0, c.width, c.height); x.strokeStyle = "#8DA9C4"; x.lineWidth = 2; const X = y => 280 + y * s, Y = d => 14 + d * s * .92;
    x.strokeRect(X(-20.16), Y(0), 40.32 * s, 16.5 * s * .92); x.strokeRect(X(-9.16), Y(0), 18.32 * s, 5.5 * s * .92); x.fillStyle = "#13315C"; x.fillRect(X(-3.66), 6, 7.32 * s, 8);
    S.forEach(([t, d, y]) => { const p = xg(d, y); x.fillStyle = t === "A" ? "rgba(37,99,235,.75)" : "rgba(245,158,11,.85)"; x.beginPath(); x.arc(X(y), Y(d), 5 + 22 * p, 0, 7); x.fill(); hand(x, fmt(p, 2), X(y) + 10 + 16 * p, Y(d) + 5, "#3A3A3A", 17); });
    const a = S.filter(q => q[0] === "A").map(q => xg(q[1], q[2])), b = S.filter(q => q[0] === "B").map(q => xg(q[1], q[2])), pa = sebar(a), pb = sebar(b), J = q => q.reduce((m, z) => m + z, 0); let w = 0, r = 0;
    pa.forEach((p, i) => pb.forEach((q, j) => { if (i > j) w += p * q; if (i === j) r += p * q; }));
    kv([[fmt(J(a), 2), "xG tim A (" + a.length + " tembakan)", "bl"], [fmt(J(b), 2), "xG tim B (" + b.length + " tembakan)", "or"], [fmt(w * 100) + "%", "peluang A menang"], [fmt(r * 100) + "%", "peluang seri"], [fmt((1 - w - r) * 100) + "%", "peluang B menang"]]);
  }
  c.addEventListener("click", e => { const r = c.getBoundingClientRect(), k = c.width / r.width, d = ((e.clientY - r.top) * k - 14) / s / .92, y = ((e.clientX - r.left) * k - 280) / s; if (d > .5 && d < 33) { S.push([tim, d, y]); draw(); } });
  seg("#tm", v => { tim = v; }); $("#ks").addEventListener("click", () => { S = []; draw(); }); $("#ul").addEventListener("click", () => { S = awal(); draw(); }); fontsReady(draw);
})();
