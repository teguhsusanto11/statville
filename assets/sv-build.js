/* StatVille · tombol salin kode di halaman "cara membuatnya" */
(function () {
  "use strict";
  document.querySelectorAll(".codebox .copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.closest(".codebox").querySelector("pre").innerText;
      var done = function () { b.textContent = "Tersalin ✓"; b.classList.add("ok"); setTimeout(function () { b.textContent = "Salin"; b.classList.remove("ok"); }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {});
      else { var r = document.createRange(); r.selectNodeContents(b.closest(".codebox").querySelector("pre")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand("copy"); s.removeAllRanges(); done(); }
    });
  });
})();
