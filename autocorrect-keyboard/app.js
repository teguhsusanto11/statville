/* StatVille · Topik 21: autocorrect mini (jarak edit + frekuensi + tombol). Ilustrasi. */
(function () {
  "use strict";
  const { $, fmt, esc } = SV;
  const teks = `besok aku ke kampus pagi. kamu besok ada kelas? besok kita makan bareng ya. aku sudah sampai rumah. rumah kamu dekat pasar kan. jangan lupa bawa buku. nanti malam aku telepon. sudah makan belum? aku lagi di jalan, bentar lagi sampai. terima kasih ya sudah bantu. sama sama. kapan kita main lagi? minggu depan bisa. aku suka banget lagu itu. besok pagi hujan katanya. bawa payung kalau keluar. kamu lagi apa? aku lagi baca buku. buku apa? buku tentang statistika dan data. besok jangan telat. sampai ketemu besok. bosok itu nama desa di peta. makan siang di kantin. makan malam bareng keluarga. selamat pagi semua. tolong kirim pesan nanti. kerja kelompok minggu ini.`;
  const F = {}; (teks.match(/[a-z]+/g) || []).forEach(w => F[w] = (F[w] || 0) + 1);
  const tot = Object.values(F).reduce((a, b) => a + b, 0);
  const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"], pos = {}; rows.forEach((r, i) => [...r].forEach((ch, j) => pos[ch] = [i, j]));
  const near = (a, b) => pos[a] && pos[b] && Math.abs(pos[a][0] - pos[b][0]) <= 1 && Math.abs(pos[a][1] - pos[b][1]) <= 1;
  function dist(a, b) { // Damerau-Levenshtein (tukar bersebelahan)
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1; d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  const bobot = (s, w) => { if (s.length !== w.length) return 1; const df = [...s].map((c, i) => [c, w[i]]).filter(([p, q]) => p !== q); return df.length === 1 && near(df[0][0], df[0][1]) ? 3 : 1; };
  function run() {
    const s = ($("#w").value || "").toLowerCase().replace(/[^a-z]/g, "");
    if (!s) { $("#tb").innerHTML = ""; $("#dvn").textContent = "–"; $("#dvt").textContent = "Ketik sebuah kata."; return; }
    if (F[s]) { $("#dvn").textContent = "✓"; $("#dvt").innerHTML = `<b>${esc(s)}</b> ada di kamus (dipakai ${F[s]} kali), tidak perlu dibetulkan.`; $("#tb").innerHTML = ""; return; }
    let cand = Object.keys(F).map(w => ({ w, d: dist(s, w) })).filter(o => o.d <= 2);
    const d1 = cand.filter(o => o.d === 1); if (d1.length) cand = d1;
    cand.forEach(o => { o.p = F[o.w] / tot; o.k = bobot(s, o.w); o.s = o.p * o.k; });
    cand.sort((a, b) => b.s - a.s);
    if (!cand.length) { $("#dvn").textContent = "?"; $("#dvt").innerHTML = "Tidak ada kata di kamus dengan jarak edit ≤ 2. Kata dibiarkan."; $("#tb").innerHTML = ""; return; }
    $("#dvn").textContent = "→"; $("#dvt").innerHTML = `<b>${esc(s)}</b> dibetulkan menjadi <b>${cand[0].w}</b>.`;
    $("#tb").innerHTML = `<tr><th>kata</th><th class="r">jarak</th><th class="r">P(kata)</th><th class="r">bobot tombol</th><th class="r">skor</th></tr>` + cand.slice(0, 5).map((o, i) => `<tr${i ? "" : ' class="new"'}><td><b>${o.w}</b></td><td class="r">${o.d}</td><td class="r">${fmt(o.p * 1000, 1)}‰</td><td class="r">${o.k}×</td><td class="r">${fmt(o.s * 1000, 1)}</td></tr>`).join("");
  }
  ["bsok", "kamy", "makn", "rumsh", "trima", "bkuu"].forEach(w => { const b = document.createElement("button"); b.className = "chip"; b.textContent = w; b.onclick = () => { $("#w").value = w; run(); }; $("#ex").appendChild(b); });
  $("#w").addEventListener("input", run); run();
})();
