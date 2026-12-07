/* Sunucusuz demo: formlar kaydedilmez, kullanıcıya bilgi verilir. */
(function () {
  var t;
  function bildir(m) {
    var el = document.querySelector(".demo-toast");
    if (!el) { el = document.createElement("div"); el.className = "demo-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = m; el.style.display = "block"; clearTimeout(t); t = setTimeout(function () { el.style.display = "none"; }, 3200);
  }
  document.addEventListener("submit", function (e) {
    var f = e.target;
    e.preventDefault(); e.stopImmediatePropagation();
    if (f.hasAttribute("data-demo-cikis")) { location.href = f.getAttribute("action"); return; }
    bildir("Demo sürüm: bu işlem kaydedilmez. Gerçek uygulamada çalışır.");
  }, true);
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href$='demo-yok.html']");
    if (a) { e.preventDefault(); bildir("Bu sayfa demoya eklenmedi. Gerçek uygulamada açılır."); }
  }, true);
})();
