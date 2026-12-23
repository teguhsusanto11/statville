/* StatVille · Topik 84: teori antrean di hari biasa dan hari war. Simulasi. */
(function () {
  "use strict";
  const { $, fmt, geser, kv, axes, hand, rng, seg, clamp } = SV, c = $("#dC"), x = c.getContext("2d"), w = c.width, h = c.height;
  let war = false;
  const jalan = geser({ d: v => v + " orang per menit", l: v => v + " orang per menit", o: v => fmt(v) + " ribu", t: v => fmt(v) + " ribu", p: v => fmt(v) }, v => {
    x.clearRect(0, 0, w, h); ["d", "l"].forEach(i => $("#" + i).closest("label").hidden = war); ["o", "t", "p"].forEach(i => $("#" + i).closest("label").hidden = !war);
    if (!war) {
      const u = rng(84), Q = []; let q = 0, t = 0, luas = 0; while (t < 240) { const a = v.d + (q ? v.l : 0), dt = -Math.log(1 - u()) / a; luas += q * Math.min(dt, 240 - t); t += dt; Q.push([t, q]); q += u() < v.d / a ? 1 : -1; }
      const ym = Math.max(10, ...Q.map(z => z[1])) * 1.1, { X, Y } = axes(x, { w, h, L: 46, R: 14, T: 18, B: 42, x0: 0, x1: 240, y0: 0, y1: ym, xt: [0, 60, 120, 180, 240], yt: [0, .25, .5, .75, 1].map(z => Math.round(ym * z)) });
      x.strokeStyle = "#2563EB"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X(0), Y(0)); Q.forEach(z => x.lineTo(X(Math.min(z[0], 240)), Y(z[1]))); x.stroke(); hand(x, "orang di dalam antrean", 54, 34, "#6B7280", 20); hand(x, "menit", w - 14, h - 5, "#6B7280", 17, "right");
      const pas = v.d < v.l; kv([[fmt(v.d / v.l * 100) + "%", "kesibukan loket, " + v.d + " ÷ " + v.l, v.d / v.l > .9 ? "or" : "gr"], [pas ? fmt(60 / (v.l - v.d)) + " detik" : "tidak terhingga", pas ? "lama di sistem menurut rumus, 1 ÷ (" + v.l + " − " + v.d + ") menit" : "yang datang tidak pernah habis terlayani", "bl"], [fmt(luas / 240, 1) + " orang", "rata-rata isi antrean di simulasi 4 jam ini"]]);
    } else {
      const O = v.o * 1e3, dapat = Math.min(O, v.t * 1e3 / 2.55), giliran = v.p / 1500, ujung = O / 1500, { X, Y } = axes(x, { w, h, L: 52, R: 14, T: 18, B: 42, x0: 0, x1: ujung, y0: 0, y1: v.o, xt: [0, .25, .5, .75, 1].map(z => Math.round(ujung * z)), yt: [0, .25, .5, .75, 1].map(z => Math.round(v.o * z)) }), hb = dapat / 1500;
      x.fillStyle = "rgba(15,118,110,.12)"; x.fillRect(X(0), 18, X(hb) - X(0), h - 60); x.strokeStyle = "#3A3A3A"; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X(0), Y(v.o)); x.lineTo(X(ujung), Y(0)); x.stroke(); const g = Math.min(giliran, ujung); x.strokeStyle = "#F59E0B"; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(X(g), 18); x.lineTo(X(g), h - 42); x.stroke(); x.setLineDash([]);
      hand(x, "ribuan orang yang masih antre", w - 18, 34, "#6B7280", 20, "right"); hand(x, "tiket masih ada", X(0) + 6, h - 52, "#0F766E", 20); hand(x, "giliranmu", X(g) + (g > ujung * .8 ? -6 : 6), 80, "#B45309", 21, g > ujung * .8 ? "right" : "left"); hand(x, "menit", w - 14, h - 5, "#6B7280", 17, "right");
      const ada = v.p <= dapat; kv([[v.p > O ? "tidak ada" : "menit ke-" + fmt(giliran), v.p > O ? "nomor ini melebihi jumlah orang" : "giliranmu, " + fmt(v.p) + " ÷ 1.500", "bl"], [ada ? "dapat" : "sudah habis", "tiket habis di menit ke-" + fmt(hb), ada ? "gr" : "or"], [fmt(dapat / O * 100) + "%", "peluang dapat kalau nomormu diundi"]]);
    }
  });
  seg("#jk", v => { war = v === "w"; jalan(); });
})();
