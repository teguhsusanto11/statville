/* StatVille · Topik 26: saran teman dengan Jaccard. Graf fiktif. */
(function () {
  "use strict";
  const { $, fmt, hand, fontsReady } = SV;
  const N = [["Dita", 80, 90, 0], ["Raka", 170, 60, 0], ["Sari", 120, 180, 0], ["Bimo", 40, 200, 0], ["Lala", 200, 150, 0],
    ["Yoga", 330, 70, 1], ["Nina", 420, 110, 1], ["Ardi", 380, 190, 1], ["Tiara", 470, 200, 1],
    ["Fajar", 250, 330, 2], ["Wulan", 350, 380, 2], ["Hendra", 150, 360, 2], ["Mega", 270, 250, 2]];
  const E = [[0, 1], [0, 2], [1, 2], [1, 4], [2, 3], [2, 4], [3, 0], [4, 12], [5, 6], [5, 7], [6, 7], [6, 8], [7, 8], [1, 5], [4, 7], [9, 10], [9, 11], [10, 12], [11, 12], [9, 12], [7, 12], [3, 11], [10, 7]];
  const nb = N.map(() => new Set()); E.forEach(([a, b]) => { nb[a].add(b); nb[b].add(a); });
  const COL = ["#F59E0B", "#2563EB", "#047857"], c = $("#dC"), x = c.getContext("2d"); let me = 0;
  function score(a) {
    return N.map((_, b) => b).filter(b => b !== a && !nb[a].has(b)).map(b => { const inter = [...nb[a]].filter(v => nb[b].has(v)).length, uni = new Set([...nb[a], ...nb[b]]).size; return { b, inter, j: uni ? inter / uni : 0 }; }).sort((p, q) => q.j - p.j || q.inter - p.inter);
  }
  function draw() {
    const sc = score(me), top = sc.filter(s => s.j > 0).slice(0, 3), w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    x.lineWidth = 1.6; E.forEach(([a, b]) => { const on = a === me || b === me; x.strokeStyle = on ? "#13315C" : "#D1D5DB"; x.lineWidth = on ? 2.6 : 1.6; x.beginPath(); x.moveTo(N[a][1], N[a][2]); x.lineTo(N[b][1], N[b][2]); x.stroke(); });
    x.setLineDash([8, 6]); x.strokeStyle = "#2563EB"; x.lineWidth = 3; top.forEach(s => { x.beginPath(); x.moveTo(N[me][1], N[me][2]); x.lineTo(N[s.b][1], N[s.b][2]); x.stroke(); }); x.setLineDash([]);
    N.forEach(([nm, px, py, g], i) => { x.fillStyle = "#fff"; x.strokeStyle = COL[g]; x.lineWidth = i === me ? 5 : 3; x.beginPath(); x.arc(px, py, i === me ? 17 : 13, 0, 7); x.fill(); x.stroke(); hand(x, nm, px, py - 20, i === me ? "#13315C" : "#3A3A3A", i === me ? 22 : 18, "center"); });
    $("#who").textContent = "Akun: " + N[me][0] + " (" + nb[me].size + " teman)";
    $("#tb").innerHTML = `<tr><th>saran</th><th class="r">teman bersama</th><th class="r">Jaccard</th></tr>` + sc.slice(0, 5).map((s, i) => `<tr${i < 3 && s.j > 0 ? ' class="new"' : ""}><td><b>${N[s.b][0]}</b></td><td class="r">${s.inter}</td><td class="r">${fmt(s.j, 2)}</td></tr>`).join("");
  }
  c.addEventListener("click", e => { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * c.width, py = (e.clientY - r.top) / r.height * c.height; let best = -1, bd = 900; N.forEach((n, i) => { const d = (n[1] - px) ** 2 + (n[2] - py) ** 2; if (d < bd) { bd = d; best = i; } }); if (best >= 0) { me = best; draw(); } });
  fontsReady(draw);
})();
