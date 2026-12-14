/* StatVille · Topik 22: pohon keputusan aktivitas (aturan dari bagian 2). */
(function () {
  "use strict";
  const { $, fmt } = SV;
  function run() {
    const v = +$("#v").value / 100, h = +$("#h").value; $("#vO").textContent = fmt(v, 2); $("#hO").textContent = h;
    let path = ["n0"], edges = [], lab;
    if (v <= .11) { path.push("nD"); edges.push("e1"); lab = ["🪑", "duduk", "variasi sangat kecil: tangan hampir tidak bergerak."]; }
    else { path.push("n1"); edges.push("e2");
      if (v > .44) { path.push("nL"); edges.push("e4"); lab = ["🏃", "lari", "ayunan tangan kuat."]; }
      else { path.push("n2"); edges.push("e3");
        if (h <= 108) { path.push("nJ"); edges.push("e5"); lab = ["🚶", "jalan", "ayunan sedang dan detak jantung belum tinggi."]; }
        else { path.push("nS"); edges.push("e6"); lab = ["🚴", "sepeda", "ayunan sedang tetapi jantung berdetak kencang."]; } } }
    document.querySelectorAll("#tree .tree-n").forEach(g => { const on = path.includes(g.id); g.querySelector("rect").setAttribute("stroke", on ? "#2563EB" : "#9CA3AF"); g.querySelector("rect").setAttribute("stroke-width", on ? 3.5 : 2); g.querySelector("rect").setAttribute("fill", on ? "#EFF6FF" : "#fff"); });
    ["e1", "e2", "e3", "e4", "e5", "e6"].forEach(e => { const p = document.getElementById(e); p.style.stroke = edges.includes(e) ? "#2563EB" : ""; p.style.strokeWidth = edges.includes(e) ? 4 : ""; });
    $("#dvn").textContent = lab[0]; $("#dvt").innerHTML = `Tebakan: <b>${lab[1]}</b>, karena ${lab[2]}`;
  }
  ["v", "h"].forEach(id => $("#" + id).addEventListener("input", run)); run();
})();
