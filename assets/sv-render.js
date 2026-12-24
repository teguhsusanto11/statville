/* StatVille · template halaman topik.
   Satu template untuk semua topik: isi diambil dari data/topik/<slug>.json.
   Halaman:  topik/?t=<slug>  (bagian 01–06, cara kerjanya)
             buat/?t=<slug>   (bagian 07, cara membuatnya)
   Template susunan halaman dipilih lewat kolom "template" di file data (bawaan: "standar").
   Untuk menambah susunan baru: tambahkan fungsi di TEMPLATES.kerja / TEMPLATES.buat. */
(function () {
  "use strict";
  const ROOT = "../";
  const app = document.getElementById("app");
  const mode = document.body.dataset.mode;           // "kerja" atau "buat"
  const slug = new URLSearchParams(location.search).get("t") || "";
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const map = (a, f) => (a || []).map(f).join("");
  const pad = n => String(n).padStart(2, "0");

  function loadScript(src) {
    return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  }
  async function getJSON(u) { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw new Error(u + " " + r.status); return r.json(); }
  async function getText(u) { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw new Error(u + " " + r.status); return r.text(); }

  /* ---------- bagian bersama ---------- */
  function nav(d, links) {
    const k = `?t=${encodeURIComponent(d.slug)}`;
    return `<nav class="top" aria-label="Navigasi bagian">
  <a href="${ROOT}" class="brand" aria-label="StatVille, ke beranda"><img src="${ROOT}assets/statville-logo.svg" alt="StatVille" height="34"></a>
  <a href="${ROOT}${d.template === "metode" ? "metode/" : "#topik"}" class="home-link">← Semua ${d.template === "metode" ? "metode" : "topik"}</a>
  <div class="part-sw" role="group" aria-label="Bagian topik"><a href="${ROOT}topik/${k}"${mode === "kerja" ? ' class="on" aria-current="page"' : ""}>Cara kerjanya</a><a href="${ROOT}buat/${k}"${mode === "buat" ? ' class="on" aria-current="page"' : ""}>Cara membuatnya</a></div>
  ${map(links, ([h, t]) => `<a href="#${h}" data-nav>${t}</a>`)}
</nav>`;
  }
  const chapter = (id, no, cls, eyebrow, h2, lead) => `<section class="chapter ${cls}" id="${id}">
  <span class="k" aria-hidden="true">${no}</span>
  <p class="eyebrow">${eyebrow}</p>
  <h2>${h2}</h2>${lead ? `\n  <p class="lead">${lead}</p>` : ""}
</section>`;
  function footer(d) {
    return `<footer><div class="wrap foot">
  <img src="${ROOT}assets/statville-logo-dark.svg" alt="StatVille" height="40">
  <div><p><b>StatVille</b> · Statistika dan AI, dijelaskan dengan coretan pensil. <a href="${ROOT}${d.template === "metode" ? "metode/" : ""}">← Kembali ke semua ${d.template === "metode" ? "metode" : "topik"}</a></p>
  <p class="small">${d.sumber || ""}</p></div>
</div></footer>`;
  }
  function tetangga(daftar, d) {
    const saya = daftar.find(x => x.slug === d.slug) || {};
    daftar = daftar.filter(x => x.menu === saya.menu);                     // topik biasa dan menu Metode punya urutan sendiri
    const i = daftar.findIndex(x => x.slug === d.slug);
    if (i < 0) return "";
    const nx = daftar[(i + 1) % daftar.length], pv = daftar[(i - 1 + daftar.length) % daftar.length];
    const p = mode === "buat" ? "buat" : "topik";
    return `<section class="band xlink"><div class="wrap g2">
  <a class="card xcard" href="${ROOT}${p}/?t=${pv.slug}"><p class="eyebrow">← Topik ${pad(pv.no)}</p><h3>${E(pv.judul)}</h3></a>
  <a class="card xcard" href="${ROOT}${p}/?t=${nx.slug}"><p class="eyebrow">Topik ${pad(nx.no)} →</p><h3>${E(nx.judul)}</h3></a>
</div></section>`;
  }

  /* ---------- penyorot kode Python sederhana ---------- */
  const KW = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
  const BI = new Set("print range len sum min max abs round sorted enumerate zip list dict set tuple int float str open map filter any all isinstance".split(" "));
  function hl(code) {
    const re = /(#[^\n]*)|([rbfRBF]{0,2}("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(\b\d+(?:\.\d+)?(?:e-?\d+)?\b)|([A-Za-z_]\w*)/g;
    let out = "", last = 0, m, prevDef = false;
    while ((m = re.exec(code))) {
      out += E(code.slice(last, m.index)); last = re.lastIndex;
      if (m[1]) out += `<span class="c1">${E(m[1])}</span>`;
      else if (m[2]) out += `<span class="s">${E(m[2])}</span>`;
      else if (m[4]) out += `<span class="mi">${E(m[4])}</span>`;
      else if (m[5]) {
        const w = m[5];
        if (prevDef) { out += `<span class="nf">${w}</span>`; prevDef = false; continue; }
        if (KW.has(w)) { out += `<span class="k">${w}</span>`; prevDef = w === "def" || w === "class"; }
        else if (BI.has(w)) out += `<span class="nb">${w}</span>`;
        else out += w;
      }
    }
    return out + E(code.slice(last));
  }
  function codebox(code, name, copy = true, cls = "code") {
    const bar = (name || copy) ? `<div class="cb-bar">${name ? `<span class="fn">${E(name)}</span>` : "<span></span>"}${copy ? '<button class="copy" type="button">Salin</button>' : ""}</div>` : "";
    return `<div class="codebox">${bar}<pre class="${cls}"><code>${cls === "code" ? hl(code) : E(code)}</code></pre></div>`;
  }
  function pecahKode(src) {
    const L = src.replace(/\r/g, "").split("\n"); const steps = []; let head = [], cur = null;
    L.forEach(l => {
      const m = l.match(/^# %% (\d+) (.*)$/);
      if (m) { cur = { judul: m[2], baris: [] }; steps.push(cur); }
      else if (cur) cur.baris.push(l); else head.push(l);
    });
    const imp = head.filter(l => l.trim() && !/^# StatVille/.test(l));
    const bersih = src.split("\n").filter(l => !/^# %% /.test(l));
    const mods = new Set();
    imp.forEach(l => l.split(";").forEach(p => {
      p = p.trim(); let m;
      if ((m = p.match(/^import (.+)$/))) m[1].split(",").forEach(x => mods.add(x.trim().split(/[ .]/)[0]));
      else if ((m = p.match(/^from (\S+) import/))) mods.add(m[1].split(".")[0]);
    }));
    ["random", "math", "itertools", "collections", "re", "os", "json", "time", "string", "difflib", "heapq"].forEach(x => mods.delete(x));
    const nb = bersih.filter(l => l.trim() && !l.trim().startsWith("#")).length;
    return { imports: imp.join("\n"), steps: steps.map(s => ({ judul: s.judul, kode: s.baris.join("\n").replace(/^\n+|\n+$/g, "") })), full: bersih.join("\n").replace(/^\n+|\n+$/g, ""), mods: [...mods], nb };
  }
  const PIP = { sklearn: "scikit-learn", cv2: "opencv-python", PIL: "pillow" };

  /* ---------- TEMPLATE ---------- */
  const TEMPLATES = { kerja: {}, buat: {} };

  /* eksperimen, kesimpulan, dan ajakan membuat: sama untuk semua susunan */
  function bagianAkhir(d, daftar, no) {
    const k = d.kerja, b = d.buat || {}, ek = k.eksperimen, ks = k.kesimpulan;
    return `<section class="band demo" id="eksperimen"><div class="wrap">
  <p class="eyebrow">${no[0]} — Eksperimen: mencoba dan menemukan</p>
  <h2>${ek.h2}</h2>
  <p class="lead">${ek.lead}</p>
  ${ek.demo}
  <h3 class="mt">Tebak dulu, coba, lalu buka penjelasannya</h3>
  <div class="g2 eksp">
${map(ek.coba, ([c, t, j], i) => `    <div class="card"><p class="eyebrow">Eksperimen ${i + 1}</p><p><b>Coba:</b> ${c}</p><p class="tb"><b>Tebak:</b> ${t}</p>
      <details><summary>Lihat yang terjadi dan artinya</summary>${j}</details></div>\n`)}  </div>
  <div class="card refleksi"><p class="eyebrow">Kembali ke dunia nyata</p>${ek.refleksi}</div>
</div></section>

${chapter("kesimpulan", no[1], "ch4", no[1] + " — Kesimpulan dan aplikasi", ks.h2 || "Yang perlu kamu ingat", "")}
<section class="band"><div class="wrap">
  <div class="g2 assume ingat">
${map(ks.ingat, ([j, p], i) => `    <div class="card"><span class="an">${i + 1}</span><h3>${j}</h3><p>${p}</p></div>\n`)}  </div>
  <h3 class="mt">Dipakai di bidang lain</h3>
  <div class="g3">
${map(ks.aplikasi, ([j, p]) => `    <div class="card"><h3>${j}</h3><p>${p}</p></div>\n`)}  </div>
  <h3 class="mt">${ks.lakukan_judul || "Yang bisa kamu lakukan"}</h3>
  <ol class="tips">
${map(ks.lakukan, t => `    <li>${t}</li>\n`)}  </ol>
</div></section>

<section class="band part-cta" id="cara-membuatnya"><div class="wrap">
  <p class="eyebrow">${no[2]} — Cara membuatnya</p>
  <h2>Sudah paham cara kerjanya? Sekarang bangun sendiri dengan Python.</h2>
  <div class="g2">
    <div class="card"><h3>Yang akan kamu bangun</h3><div class="flowchips">${(b.alur || []).map(a => `<span>${E(a)}</span>`).join("<i>→</i>")}</div><p>${b.ringkas || ""}</p></div>
    <div class="card"><h3>Isinya</h3><ol class="mini"><li><b>Implementasi dengan Python</b>: ${map(b.alat, ([a]) => `<code>${E(a)}</code> `)}</li><li><b>Dataset dan asumsi</b>: ${b.data_singkat || "data simulasi yang bisa kamu buat ulang"}</li><li><b>Kode</b> langkah demi langkah, lengkap dengan keluarannya</li><li><b>Hasil dan interpretasinya</b></li></ol>
    <a class="btn pri" href="${ROOT}buat/?t=${d.slug}">Buka cara membuatnya →</a></div>
  </div>
</div></section>
${tetangga(daftar, d)}
${footer(d)}`;
  }

  TEMPLATES.kerja.standar = function (d, daftar) {
    const k = d.kerja;
    const JALUR = [["hook", "Hook", "fenomena yang pernah kamu alami"], ["konteks", "Konteks", "pertanyaan yang sebenarnya"], ["intuisi", "Intuisi", "memahami tanpa rumus"], ["statistika", "Bahasa statistika", "memberi nama dan angka"], ["eksperimen", "Eksperimen", "mencoba dan menemukan"], ["kesimpulan", "Kesimpulan", "dan aplikasinya"], ["cara-membuatnya", "Cara membuatnya", "versi Python"]];
    const h = k.hook, ko = k.konteks, it = k.intuisi, st = k.statistika;
    return `${nav(d, [["hook", "Hook"], ["konteks", "Konteks"], ["intuisi", "Intuisi"], ["statistika", "Statistika"], ["eksperimen", "Eksperimen"], ["kesimpulan", "Kesimpulan"], ["cara-membuatnya", "Membuat"]])}
<header class="hero" id="hook">
  <div class="hero-txt">
    <p class="eyebrow">01 — Hook · Topik ${pad(d.no)} · Dari ${E(d.bidang.toLowerCase())}</p>
    <h1>${h.h1}</h1>
    <div class="sub">${h.cerita}</div>
    <a class="btn pri" href="#konteks">Cari tahu kenapa ↓</a>
  </div>
  <figure class="hero-fig" aria-label="${E(h.hero_alt)}"><svg viewBox="0 0 560 420" class="sk draw">${h.hero_svg}</svg></figure>
</header>
<section class="stats" aria-label="Angka pemantik">
${map(h.stats, ([n, l, s]) => `  <div class="stat"><div class="n">${n}</div><div class="l">${l}</div><div class="src">${s}</div></div>\n`)}</section>
<nav class="jalur j7" aria-label="Jalur belajar halaman ini">
${map(JALUR, ([a, t, s], i) => `  <a href="#${a}"><span class="n">${pad(i + 1)}</span><b>${t}</b><small>${s}</small></a>\n`)}</nav>

${chapter("konteks", "02", "ch2", "02 — Konteks: pertanyaan yang sebenarnya", ko.h2, ko.lead)}
<section class="band"><div class="wrap g2">
  <div>${ko.isi}</div>
  <div class="card paper"><h3>Pertanyaan yang akan kita jawab</h3><p class="small mute">Klik untuk melompat ke jawabannya.</p><ul class="qlist">
${map(ko.pertanyaan, ([q, a]) => `    <li><a href="#${a}">${q}</a></li>\n`)}  </ul></div>
</div></section>

${chapter("intuisi", "03", "ch3", "03 — Intuisi: memahami tanpa rumus", it.h2, it.lead)}
<section class="band"><div class="wrap">
${map(it.langkah, (s, i) => `  <article class="step" id="t${i + 1}">
    <aside><div class="nm">${pad(i + 1)}</div><div class="tg stat-t">Intuisi</div><div class="ds">${s.label || ""}</div></aside>
    <div><h3>${s.judul}</h3>${s.isi}${s.tanya ? `<div class="tanya"><p class="q">${s.tanya[0].charAt(0).toUpperCase() + s.tanya[0].slice(1)}</p><p>${s.tanya[1]}</p></div>` : ""}</div>
  </article>\n`)}  <div class="card perlu" id="perlu"><p class="eyebrow">Kenapa metode ini diperlukan?</p>${it.perlu}</div>
</div></section>

<section class="band konsep" id="statistika"><div class="wrap">
  <p class="eyebrow">04 — Bahasa statistika: memberi nama dan angka</p>
  <h2>${st.h2}</h2>
  <p class="lead">${st.lead}</p>
  <div class="scroll"><table class="libs istilah"><tr><th>Yang tadi kita sebut</th><th>Nama resminya</th><th>Simbol</th></tr>
${map(st.istilah, ([a, n, s]) => `    <tr><td>${a}</td><td><b>${n}</b></td><td class="mono">${s}</td></tr>\n`)}  </table></div>
${map(st.ilustrasi, il => `  <figure class="card paper ilus"><h3>${il.judul}</h3>${il.html}${il.ket ? `<figcaption class="small mute">${il.ket}</figcaption>` : ""}</figure>\n`)}
${map(st.rumus, ([j, eq, baca], i) => `  <article class="step rumus" id="r${i + 1}">
    <aside><div class="nm">${String.fromCharCode(65 + i)}</div><div class="tg ml-t">Rumus</div></aside>
    <div><h3>${j}</h3><div class="eq">${eq}</div>${baca}</div>
  </article>\n`)}
  <h3 class="mt" id="asumsi">Asumsi dan keterbatasan</h3>
  <div class="g2 assume">
${map(st.asumsi, ([j, t], i) => `    <div class="card"><span class="an">${i + 1}</span><h3>${j}</h3><p>${t}</p></div>\n`)}  </div>
</div></section>

${bagianAkhir(d, daftar, ["05", "06", "07"])}`;
  };

  /* Susunan untuk menu "Metode": metode dasar -> masalahnya -> metode pengembangan.
     Setiap langkah berisi cerita (isi), lalu kotak "Dalam metodenya" (metode: nama, rumus, baca). */
  const langkahMetode = (a, awal, tag, cls) => map(a, (s, i) => `  <article class="step" id="${awal}${i + 1}">
    <aside><div class="nm">${pad(i + 1)}</div><div class="tg ${s.tag ? "mas-t" : cls}">${s.tag || tag}</div><div class="ds">${s.label || ""}</div></aside>
    <div><h3>${s.judul}</h3>${s.isi}${s.gambar ? `<figure class="card paper ilus">${s.gambar}${s.ket ? `<figcaption class="small mute">${s.ket}</figcaption>` : ""}</figure>` : ""}${s.metode ? `<div class="dlm"><p class="eyebrow">Dalam metodenya: ${s.metode.nama}</p>${s.metode.rumus ? `<div class="eq">${s.metode.rumus}</div>` : ""}${s.metode.baca}</div>` : ""}</div>
  </article>\n`);
  TEMPLATES.kerja.metode = function (d, daftar) {
    const k = d.kerja, h = k.hook, ko = k.konteks, da = k.dasar, ma = k.masalah, pe = k.pengembangan;
    const JALUR = [["hook", "Hook", "kejadian yang pernah kamu alami"], ["konteks", "Konteks", "pertanyaan yang sebenarnya"], ["dasar", "Metode dasar", da.nama], ["masalah", "Masalahnya", "di mana metode dasar gagal"], ["pengembangan", "Metode pengembangan", pe.nama], ["eksperimen", "Eksperimen", "mencoba dan menemukan"], ["kesimpulan", "Kesimpulan", "dan aplikasinya"], ["cara-membuatnya", "Cara membuatnya", "versi Python"]];
    return `${nav(d, [["hook", "Hook"], ["konteks", "Konteks"], ["dasar", "Dasar"], ["masalah", "Masalah"], ["pengembangan", "Pengembangan"], ["eksperimen", "Eksperimen"], ["kesimpulan", "Kesimpulan"], ["cara-membuatnya", "Membuat"]])}
<header class="hero" id="hook">
  <div class="hero-txt">
    <p class="eyebrow">01 — Hook · Topik ${pad(d.no)} · ${E(d.konsep)}</p>
    <h1>${h.h1}</h1>
    <div class="sub">${h.cerita}</div>
    <a class="btn pri" href="#konteks">Cari tahu kenapa ↓</a>
  </div>
  <figure class="hero-fig" aria-label="${E(h.hero_alt)}"><svg viewBox="0 0 560 420" class="sk draw">${h.hero_svg}</svg></figure>
</header>
<section class="stats" aria-label="Angka pemantik">
${map(h.stats, ([n, l, s]) => `  <div class="stat"><div class="n">${n}</div><div class="l">${l}</div><div class="src">${s}</div></div>\n`)}</section>
<nav class="jalur j8" aria-label="Jalur belajar halaman ini">
${map(JALUR, ([a, t, s], i) => `  <a href="#${a}"><span class="n">${pad(i + 1)}</span><b>${t}</b><small>${s}</small></a>\n`)}</nav>

${chapter("konteks", "02", "ch2", "02 — Konteks: pertanyaan yang sebenarnya", ko.h2, ko.lead)}
<section class="band"><div class="wrap">
  <div class="g2"><div>${ko.isi}</div>
  <div class="card paper"><h3>Pertanyaan yang akan kita jawab</h3><p class="small mute">Klik untuk melompat ke jawabannya.</p><ul class="qlist">
${map(ko.pertanyaan, ([q, a]) => `    <li><a href="#${a}">${q}</a></li>\n`)}  </ul></div></div>
  <h3 class="mt">${ko.peta.judul}</h3><p>${ko.peta.lead}</p>
  <div class="scroll"><table class="libs peta"><tr><th>Tahap</th><th>Yang kita lakukan pada masalahnya</th><th>Namanya di dalam metode</th></tr>
${map(ko.peta.baris, ([t, a, n, c]) => `    <tr class="${c}"><td><b>${t}</b></td><td>${a}</td><td>${n}</td></tr>\n`)}  </table></div>
</div></section>

${chapter("dasar", "03", "ch3", "03 — Metode dasar: " + da.nama, da.h2, da.lead)}
<section class="band"><div class="wrap">
${langkahMetode(da.langkah, "d", "Metode dasar", "stat-t")}</div></section>

${chapter("masalah", "04", "ch5", "04 — Masalahnya: di mana metode dasar gagal", ma.h2, ma.lead)}
<section class="band"><div class="wrap">
${langkahMetode(ma.langkah, "m", "Masalah", "mas-t")}  <div class="card perlu" id="perlu"><p class="eyebrow">Yang harus diperbaiki</p>${ma.perlu}</div>
</div></section>

${chapter("pengembangan", "05", "ch3", "05 — Metode pengembangan: " + pe.nama, pe.h2, pe.lead)}
<section class="band"><div class="wrap">
${langkahMetode(pe.langkah, "p", "Pengembangan", "ml-t")}
  <h3 class="mt" id="banding">${pe.banding.judul}</h3>
  <div class="scroll"><table class="libs peta"><tr>${map(pe.banding.kepala, x => `<th>${x}</th>`)}</tr>
${map(pe.banding.baris, r => `    <tr>${map(r, (x, i) => `<td>${i ? x : `<b>${x}</b>`}</td>`)}</tr>\n`)}  </table></div>
  <h3 class="mt" id="asumsi">Asumsi dan keterbatasan</h3>
  <div class="g2 assume">
${map(pe.asumsi, ([j, t], i) => `    <div class="card"><span class="an">${i + 1}</span><h3>${j}</h3><p>${t}</p></div>\n`)}  </div>
</div></section>

${bagianAkhir(d, daftar, ["06", "07", "08"])}`;
  };

  TEMPLATES.buat.standar = function (d, daftar, kode) {
    const b = d.buat, p = pecahKode(kode), nb = d.template === "metode" ? "08" : "07";
    const file = b.file, n = p.steps.length;
    const install = b.install || "pip install " + p.mods.map(m => PIP[m] || m).join(" ");
    const L = b.langkah || [];
    return `${nav(d, [["hook", "Hook"], ["rencana", "Rencana"], ["persiapan", "Dataset"], ["langkah", "Kode"], ["hasil", "Hasil"], ["kode", "Kode lengkap"]])}
<header class="hero" id="hook">
  <div class="hero-txt">
    <p class="eyebrow">${nb} — Cara membuatnya · Topik ${pad(d.no)} · Dari ${E(d.bidang.toLowerCase())}</p>
    <h1>${b.h1}</h1>
    <p class="sub">${b.sub}</p>
    <div class="btns"><a class="btn pri" href="#langkah">Mulai membangun ↓</a><a class="btn" href="${ROOT}topik/?t=${d.slug}">← Bagian 01–${nb === "08" ? "07" : "06"}: cara kerjanya</a></div>
  </div>
  <figure class="hero-fig"><div class="codebox"><div class="cb-bar"><span class="fn">terminal</span></div><pre class="shell"><code>$ python ${E(file)}\n${E((b.keluaran_penuh || "").split("\n").slice(-6).join("\n"))}</code></pre></div></figure>
</header>
<section class="stats" aria-label="Ringkasan proyek">
  <div class="stat"><div class="n">${p.nb}</div><div class="l">baris kode Python (tanpa komentar)</div><div class="src">${n} langkah</div></div>
  <div class="stat"><div class="n">${p.mods.length}</div><div class="l">pustaka: ${p.mods.join(", ")}</div><div class="src">semua gratis, dipasang dengan pip</div></div>
  <div class="stat"><div class="n">${b.waktu || "–"} dtk</div><div class="l">waktu jalan di laptop biasa</div><div class="src">diukur saat kode diuji</div></div>
</section>

${chapter("rencana", nb + "·1", "ch2", "Implementasi dengan Python", "Yang akan kita bangun", b.rencana)}
<section class="band"><div class="wrap g2">
  <div class="card"><h3>Alurnya</h3><div class="flowchips">${(b.alur || []).map(a => `<span>${E(a)}</span>`).join("<i>→</i>")}</div>
    <p class="small">Belum paham kenapa alur ini bekerja? <a href="${ROOT}topik/?t=${d.slug}">Baca cara kerjanya →</a></p></div>
  <div class="card paper"><h3>Versi sederhana, bukan versi pabrik</h3><p>${b.sederhana}</p></div>
</div></section>

${chapter("persiapan", nb + "·2", "ch3", "Dataset dan asumsi", "Siapkan alat dan datanya", "")}
<section class="band"><div class="wrap g2">
  <div>
    <h3>1. Pasang pustaka</h3><p>Butuh Python 3.9 atau lebih baru. Jalankan di terminal:</p>
    ${codebox(install, "terminal", true, "shell")}
    <div class="scroll"><table class="libs"><tr><th>Pustaka</th><th>Dipakai untuk</th></tr>${map(b.alat, ([a, g]) => `<tr><td class="mono">${E(a)}</td><td>${E(g)}</td></tr>`)}</table></div>
  </div>
  <div>
    <h3>2. Datanya</h3><p>${b.data}</p>
    <h3 class="mt-s">3. Asumsi yang kita pakai</h3>
    <ol class="mini">${map(b.asumsi, ([j, t]) => `<li><b>${E(j)}</b> ${E(t)}</li>`)}</ol>
    <h3 class="mt-s">4. Impor pustaka</h3><p>Buat file <code>${E(file)}</code> dan mulai dengan baris ini:</p>
    ${codebox(p.imports, file)}
  </div>
</div></section>

${chapter("langkah", nb + "·3", "ch4", "Kode", "Langkah demi langkah", "Salin setiap blok secara berurutan ke file yang sama. Setiap langkah disertai keluarannya dan cara membacanya.")}
<section class="band"><div class="wrap">
${map(p.steps, (s, i) => { const l = L[i] || {}; return `  <article class="step">
    <aside><div class="nm">${pad(i + 1)}</div><div class="tg ${l.tag === "ml" ? "ml-t" : "stat-t"}">${l.tag === "ml" ? "Machine learning" : "Statistika"}</div><div class="ds">Langkah ${i + 1} dari ${n}</div></aside>
    <div><h3>${E(l.judul || s.judul)}</h3>${l.isi || ""}
      ${codebox(s.kode)}
      ${l.keluaran ? codebox(l.keluaran, "keluaran langkah ini", false, "out") : ""}
      ${l.baca || ""}</div>
  </article>\n`; })}</div></section>

${chapter("hasil", nb + "·4", "ch5", "Hasil dan interpretasi", "Jalankan, dan inilah keluarannya", "")}
<section class="band"><div class="wrap g2">
  <div>${codebox("python " + file, "terminal", false, "shell")}${codebox(b.keluaran_penuh || "", "keluaran", false, "out")}<p class="mute small">Keluaran asli dari menjalankan kode di halaman ini.</p></div>
  <div class="card"><h3>Cara membacanya</h3>${b.hasil}</div>
</div>${b.grafik ? `<div class="wrap"><figure class="card grafik"><img src="${ROOT}${b.grafik}" alt="Grafik keluaran kode topik ${pad(d.no)}" loading="lazy"><figcaption class="small mute">Grafik yang disimpan oleh kode, dari keluaran yang sama.</figcaption></figure></div>` : ""}</section>

<section class="band demo" id="kode"><div class="wrap">
  <p class="eyebrow">Kode lengkap</p><h2>Semua langkah dalam satu file</h2>
  <p class="lead">Salin, atau <a href="${ROOT}kode/${E(file)}" download>unduh ${E(file)}</a>, lalu jalankan dengan <code>python ${E(file)}</code>.</p>
  ${codebox(p.full, file)}
</div></section>
${tetangga(daftar, d)}
${footer(d)}`;
  };

  /* ---------- jalankan ---------- */
  function salinKode() {
    document.querySelectorAll(".codebox .copy").forEach(b => b.addEventListener("click", () => {
      const t = b.closest(".codebox").querySelector("pre").innerText;
      const done = () => { b.textContent = "Tersalin ✓"; b.classList.add("ok"); setTimeout(() => { b.textContent = "Salin"; b.classList.remove("ok"); }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, () => {});
    }));
  }
  function katex() {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css"; document.head.appendChild(css);
    loadScript("https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js")
      .then(() => loadScript("https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"))
      .then(() => renderMathInElement(app, { delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false }))
      .catch(() => {});
  }
  function gagal(msg) {
    app.innerHTML = `<section class="band"><div class="wrap"><h2>Topik tidak ditemukan</h2><p>${E(msg)}</p><p><a class="btn pri" href="${ROOT}#topik">← Kembali ke semua topik</a></p></div></section>`;
  }

  (async function () {
    if (!/^[a-z0-9-]+$/.test(slug)) return gagal("Alamat halaman tidak lengkap.");
    let daftar, d;
    try { [daftar, d] = await Promise.all([getJSON(ROOT + "data/topik.json"), getJSON(`${ROOT}data/topik/${slug}.json`)]); }
    catch (e) { return gagal("Topik \"" + slug + "\" belum ada."); }
    d.slug = slug;
    const tpl = (TEMPLATES[mode] || {})[d.template || "standar"] || TEMPLATES[mode].standar;
    let kode = "";
    if (mode === "buat") { try { kode = await getText(`${ROOT}kode/${d.buat.file}`); } catch (e) { kode = ""; } }
    document.title = (mode === "buat" ? "Cara membuatnya: " : "") + d.title + " · StatVille";
    const md = document.querySelector('meta[name="description"]'); if (md) md.content = d.desc || "";
    app.innerHTML = tpl(d, daftar, kode);
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 50); }
    salinKode(); katex();
    await loadScript(ROOT + "assets/sv-common.js");
    if (mode === "kerja" && d.demo !== false) {
      try { await loadScript(`${ROOT}demo/${slug}.js`); } catch (e) { console.warn("demo tidak ditemukan", e); }
    }
  })();
})();
