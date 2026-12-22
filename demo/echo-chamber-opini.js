/* StatVille · Topik 43: opini yang saling mendekat. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng } = SV, c = $("#dC"), x = c.getContext("2d"), u = rng(43), N = 300, A = Array.from({ length: N }, () => u()).sort((a, b) => a - b);
  geser({ t: v => fmt(v / 100, 2), f: v => v >= 300 ? "semua orang" : v + " termirip" }, v => {
    const e = v.t / 100; let o = A.slice(); const J = [o];
    for (let d = 0; d < 40; d++) { o = o.map((z, i) => { let a = i, b = i, s = z, n = 1; while (n <= v.f) { const l = a > 0 ? z - o[a - 1] : 9, r = b < N - 1 ? o[b + 1] - z : 9; if (Math.min(l, r) > e) break; if (l <= r) s += o[--a]; else s += o[++b]; n++; } return s / n; }); o.sort((a, b) => a - b); J.push(o); }
    const K = [[o[0]]]; for (let i = 1; i < N; i++) o[i] - o[i - 1] > .02 ? K.push([o[i]]) : K[K.length - 1].push(o[i]); const B = K.filter(k => k.length >= 6);
    const w = c.width, h = c.height; x.clearRect(0, 0, w, h); const { X, Y } = axes(x, { w, h, L: 86, R: 30, T: 14, B: 34, x0: 0, x1: 20, y0: 0, y1: 1, xt: [0, 5, 10, 15, 20], xf: z => "hari " + z, yt: [0, .5, 1], yf: z => ["menolak", "netral", "mendukung"][z * 2] });
    x.strokeStyle = "rgba(37,99,235,.35)"; x.lineWidth = 1; for (let i = 0; i < N; i += 3) { x.beginPath(); for (let d = 0; d <= 20; d++) d ? x.lineTo(X(d), Y(J[d][i])) : x.moveTo(X(0), Y(J[0][i])); x.stroke(); }
    kv([[B.length, "kubu yang terbentuk", B.length > 1 ? "or" : "gr"], [fmt(Math.max(...K.map(k => k.length)) / N * 100) + "%", "orang di kubu terbesar", "bl"]]);
  });
})();
