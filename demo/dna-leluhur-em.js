/* StatVille · Topik 38: menebak porsi leluhur dengan EM. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d"), MS = [50, 200, 1000, 5000]; let benih = 1;
  const jalan = geser({ a: v => v + "%", m: v => fmt(MS[v]) }, v => {
    const u = rng(benih), M = MS[v.m], q0 = [v.a / 100, (100 - v.a) * .75 / 100, (100 - v.a) * .25 / 100], C = [];
    for (let i = 0; i < M; i++) { const d = .1 + u() * .8, f = [0, 0, 0].map(() => SV.clamp(d + .2 * u.n(), .02, .98)); for (let s = 0; s < 2; s++) { const r = u(), k = r < q0[0] ? 0 : r < q0[0] + q0[1] ? 1 : 2, g = u() < f[k]; C.push(f.map(z => g ? z : 1 - z)); } }
    let q = [1 / 3, 1 / 3, 1 / 3]; for (let t = 0; t < 150; t++) { const s = [0, 0, 0]; for (const p of C) { const z = q[0] * p[0] + q[1] * p[1] + q[2] * p[2]; for (let k = 0; k < 3; k++) s[k] += q[k] * p[k] / z; } q = s.map(z => z / C.length); }
    x.clearRect(0, 0, c.width, c.height); const W = ["#2563EB", "#8DA9C4", "#13315C"];
    [["sebenarnya", q0, 60], ["tebakan", q, 180]].forEach(([n, r, y]) => { hand(x, n, 20, y - 10, "#3A3A3A", 24); let X = 20; r.forEach((z, k) => { x.fillStyle = W[k]; x.fillRect(X, y, z * 520, 60); if (z > .07) hand(x, "ABC"[k] + " " + fmt(z * 100) + "%", X + z * 260, y + 38, k === 1 ? "#13315C" : "#fff", 22, "center"); X += z * 520; }); });
    kv([[fmt(q[0] * 100) + "%", "tebakan porsi A (sebenarnya " + v.a + "%)", "bl"], [fmt(q.reduce((s, z, k) => s + Math.abs(z - q0[k]), 0) / 3 * 100, 1), "rata-rata meleset (poin persen)", "or"]]);
  });
  $("#ob").addEventListener("click", () => { benih++; jalan(); });
})();
