/* StatVille · Topik 01: collaborative filtering dengan cosine similarity. Data ilustrasi. */
(function () {
  "use strict";
  const { $, $$, fmt } = SV;
  const ITEMS = ["🐱 Kucing", "⚽ Bola", "🍳 Masak", "🎵 Musik", "💻 Tekno", "✈️ Travel"];
  const AWAL = [5, 0, 3, 0, 1, null]; // null = belum pernah kamu lihat
  const you = AWAL.slice();
  const USERS = [
    { n: "Rina", v: [4, 0, 4, 1, 0, 5] },
    { n: "Budi", v: [0, 5, 0, 3, 4, 1] },
    { n: "Sari", v: [5, 1, 2, 0, 2, 2] },
    { n: "Dika", v: [1, 4, 1, 5, 0, 0] }
  ];
  const cos = (a, b) => { let d = 0, na = 0, nb = 0; a.forEach((x, i) => { if (x == null) return; d += x * b[i]; na += x * x; nb += b[i] * b[i]; }); return na && nb ? d / Math.sqrt(na * nb) : 0; };
  function draw() {
    const sims = USERS.map(u => cos(you, u.v));
    const best = sims.indexOf(Math.max(...sims));
    let h = `<thead><tr><th>Pengguna</th>${ITEMS.map(x => `<th>${x}</th>`).join("")}<th>Kemiripan denganmu</th></tr></thead><tbody>`;
    h += `<tr class="you"><td>Kamu</td>${you.map((x, i) => `<td>${x == null ? "?" : `<button data-i="${i}" aria-label="Minat ${ITEMS[i]}: ${x}">${x}</button>`}</td>`).join("")}<td>–</td></tr>`;
    USERS.forEach((u, j) => { h += `<tr class="${j === best ? "best" : ""}"><td>${u.n}</td>${u.v.map((x, i) => `<td class="${you[i] == null && j === best ? "unseen" : ""}">${x}</td>`).join("")}<td><span class="simbar" style="width:${Math.max(2, sims[j] * 60)}px"></span>${fmt(sims[j], 2)}</td></tr>`; });
    $("#cfTbl").innerHTML = h + "</tbody>";
    const ui = you.indexOf(null); let num = 0, den = 0;
    USERS.forEach((u, j) => { num += sims[j] * u.v[ui]; den += Math.abs(sims[j]); });
    const pred = den ? num / den : 0;
    $("#cfRec").innerHTML = den ? `Orang yang paling mirip denganmu adalah <b>${USERS[best].n}</b> (kemiripan ${fmt(sims[best], 2)}). Tebakan minatmu pada <b>${ITEMS[ui]}</b>: <b>${fmt(pred, 1)} dari 5</b>, jadi ${pred >= 2.5 ? "video travel <b>masuk ke feed-mu</b> ✅" : "video travel <b>belum dimasukkan</b> ke feed-mu"}.` : "Kamu belum menonton apa pun, jadi kemiripan belum bisa dihitung. Platform biasanya menampilkan konten populer dulu.";
    $$("#cfTbl .you button").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.i; you[i] = (you[i] + 1) % 6; draw(); $(`#cfTbl .you button[data-i="${i}"]`).focus(); }));
  }
  $("#cfReset").addEventListener("click", () => { AWAL.forEach((x, i) => { you[i] = x; }); draw(); });
  draw();
})();
