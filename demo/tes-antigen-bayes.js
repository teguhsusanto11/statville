/* StatVille · Topik 31: 1.000 orang dan hasil tesnya. Simulasi, bukan data nyata. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, hand } = SV, c = $("#dC"), x = c.getContext("2d");
  geser({ p: v => fmt(v / 10, 1) + "%", s: v => v + "%", q: v => fmt(v / 10, 1) + "%" }, v => {
    const P = v.p / 1000, S = v.s / 100, Q = v.q / 1000, N = 1000;
    const sakit = Math.round(N * P), benar = Math.round(sakit * S), palsu = Math.round((N - sakit) * (1 - Q));
    x.clearRect(0, 0, c.width, c.height);
    for (let i = 0; i < N; i++) {
      const X = 14 + (i % 40) * 13.6, Y = 14 + Math.floor(i / 40) * 11.6;
      const col = i < benar ? "#2563EB" : i < sakit ? "#13315C" : i < sakit + palsu ? "#F59E0B" : "#DCE3EC";
      x.fillStyle = col; x.beginPath(); x.arc(X, Y, i < sakit + palsu ? 5 : 3.6, 0, 7); x.fill();
    }
    [["#2563EB", "sakit, positif"], ["#13315C", "sakit, tidak terdeteksi"], ["#F59E0B", "sehat, tapi positif"], ["#8DA9C4", "sehat, negatif"]].forEach(([w, t], i) => hand(x, "● " + t, 12 + (i % 2) * 270, 322 + (i >> 1) * 24, w, 20));
    const a = P * S, b = (1 - P) * (1 - Q), ppv = a / (a + b);
    kv([[fmt(ppv * 100, 0) + "%", "benar sakit bila hasilnya positif", ppv >= .5 ? "bl" : "or"], [benar + palsu, "orang positif dari 1.000"], [palsu, "di antaranya sebenarnya sehat", "or"], [sakit - benar, "orang sakit yang lolos"]]);
  });
})();
