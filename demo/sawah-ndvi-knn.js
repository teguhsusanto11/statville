/* StatVille · Topik 35: peta fase sawah dari NDVI dan k tetangga terdekat. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, hand, rng, seg } = SV, c = $("#dC"), x = c.getContext("2d"), u = rng(35), G = 48, F = ["baru tanam", "tumbuh", "hijau penuh", "siap panen"], W = ["#C9B79C", "#8DA9C4", "#2563EB", "#F59E0B"];
  const kini = [.27, .57, .83, .31], dulu = [.10, .28, .69, .80], pet = Array.from({ length: 64 }, () => u.i(4)), P = [];
  for (let i = 0; i < G * G; i++) { const y = pet[Math.floor(Math.floor(i / G) / 6) * 8 + Math.floor((i % G) / 6)]; P.push({ y, a: kini[y] + u.n() * .08, b: dulu[y] + u.n() * .08, r: u() }); }
  const urut = P.map((_, i) => i).sort((i, j) => P[i].r - P[j].r); let dua = true;
  const jalan = geser({ k: v => v, n: v => v + " piksel" }, v => {
    const L = urut.slice(0, v.n).map(i => P[i]), k = Math.min(v.k, v.n); let ok = 0, sp = 0, ss = 0;
    x.clearRect(0, 0, c.width, c.height); const s = 262 / G;
    P.forEach((p, i) => {
      const d = L.map(q => [(p.a - q.a) ** 2 + (dua ? (p.b - q.b) ** 2 : 0), q.y]).sort((a, b) => a[0] - b[0]), h = [0, 0, 0, 0];
      for (let j = 0; j < k; j++) h[d[j][1]]++;
      const t = h.indexOf(Math.max(...h)); if (t === p.y) ok++; if (p.y === 3) { sp++; if (t !== 3) ss++; }
      const X = (i % G) * s, Y = Math.floor(i / G) * s; x.fillStyle = W[t]; x.fillRect(8 + X, 40 + Y, s + .5, s + .5); x.fillStyle = W[p.y]; x.fillRect(290 + X, 40 + Y, s + .5, s + .5);
    });
    hand(x, "peta tebakan", 139, 28, "#3A3A3A", 22, "center"); hand(x, "keadaan asli", 421, 28, "#3A3A3A", 22, "center"); F.forEach((f, i) => hand(x, "■ " + f, 14 + i * 136, 330, W[i], 20));
    kv([[fmt(ok / P.length * 100) + "%", "piksel ditebak benar", "bl"], [fmt(ss / sp * 100) + "%", "sawah siap panen yang salah tebak", "or"]]);
  });
  seg("#ft", v => { dua = v === "2"; jalan(); });
})();
