/* StatVille · Topik 18: HMM + Viterbi untuk fase tidur. Simulasi. */
(function () {
  "use strict";
  const { $, fmt, hand, fontsReady } = SV;
  const c = $("#dC"), x = c.getContext("2d");
  const A0 = [[.80, .20, .00], [.05, .85, .10], [.00, .15, .85]];
  const B = [[.05, .20, .75], [.25, .65, .10], [.90, .09, .01]];
  const pick = p => { let r = Math.random(), s = 0; for (let i = 0; i < p.length; i++) { s += p[i]; if (r < s) return i; } return p.length - 1; };
  let asli = [], obs = [];
  function night() { asli = []; obs = []; let s = 0; for (let t = 0; t < 96; t++) { asli.push(s); obs.push(pick(B[s])); s = pick(A0[s]); } draw(); }
  function viterbi(stay) {
    const A = [[stay, 1 - stay, 1e-9], [(1 - stay) / 3, stay, 2 * (1 - stay) / 3], [1e-9, 1 - stay, stay]];
    const L = v => Math.log(v + 1e-12);
    let V = [L(.9) + L(B[0][obs[0]]), L(.1) + L(B[1][obs[0]]), L(1e-9) + L(B[2][obs[0]])]; const bk = [];
    for (let t = 1; t < 96; t++) {
      const nv = [], b = [];
      for (let j = 0; j < 3; j++) { let best = -Infinity, bi = 0; for (let i = 0; i < 3; i++) { const v = V[i] + L(A[i][j]); if (v > best) { best = v; bi = i; } } nv.push(best + L(B[j][obs[t]])); b.push(bi); }
      V = nv; bk.push(b);
    }
    let s = V.indexOf(Math.max(...V)); const out = [s];
    for (let t = bk.length - 1; t >= 0; t--) { s = bk[t][s]; out.push(s); }
    return out.reverse();
  }
  const COL = ["#F59E0B", "#8DA9C4", "#13315C"], NM = ["bangun", "ringan", "nyenyak"];
  function draw() {
    const stay = +$("#s").value / 100; $("#sO").textContent = $("#s").value + "%";
    const tb = viterbi(stay), w = c.width, h = c.height; x.clearRect(0, 0, w, h);
    const L = 110, cw = (w - L - 20) / 96;
    hand(x, "gerakan", 10, 62, "#3A3A3A", 22); hand(x, "fase asli", 10, 150, "#3A3A3A", 22); hand(x, "tebakan", 10, 238, "#2563EB", 22);
    obs.forEach((o, t) => { x.fillStyle = "#6B7280"; const hh = [6, 26, 52][o]; x.fillRect(L + t * cw + 1, 70 - hh, cw - 2, hh); });
    const band = (arr, y0) => arr.forEach((s, t) => { x.fillStyle = COL[s]; x.fillRect(L + t * cw, y0 + (2 - s) * 0 , cw + .5, 44); });
    band(asli, 116); band(tb, 204);
    let ok = 0; tb.forEach((s, t) => { if (s === asli[t]) ok++; else { x.fillStyle = "#fff"; x.fillRect(L + t * cw + cw / 2 - 1.5, 252, 3, 8); x.fillStyle = "#DC2626"; x.fillRect(L + t * cw + cw / 2 - 1.5, 252, 3, 8); } });
    ["22.30", "00.30", "02.30", "04.30", "06.30"].forEach((s, i) => hand(x, s, L + i * 24 * cw, 290, "#6B7280", 18, "center"));
    NM.forEach((n, i) => { x.fillStyle = COL[i]; x.fillRect(w - 330 + i * 110, 84, 14, 14); hand(x, n, w - 312 + i * 110, 97, "#3A3A3A", 18); });
    let al = 95; for (let t = 90; t < 96; t++) if (tb[t] !== 2) { al = t; break; }
    const mnt = 22 * 60 + 30 + al * 5; const jam = `${String(Math.floor(mnt / 60) % 24).padStart(2, "0")}.${String(mnt % 60).padStart(2, "0")}`;
    $("#dK").innerHTML = `<div><b class="bl">${fmt(ok / 96 * 100, 0)}%</b><span>tebakan tepat</span></div><div><b>${tb.filter(s => s === 2).length * 5} mnt</b><span>nyenyak (tebakan), asli ${asli.filter(s => s === 2).length * 5} mnt</span></div><div><b class="gr">${jam}</b><span>alarm (${NM[tb[al]]})</span></div>`;
  }
  $("#s").addEventListener("input", draw); $("#go").addEventListener("click", night);
  fontsReady(night);
})();
