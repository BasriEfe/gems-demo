/* Gems Fitness — ortak istemci kodu. Satır içi olay işleyicisi (onclick vb.) yoktur; CSP ile uyumludur. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  // ---------- tema
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-tema-degistir]");
    if (!b) return;
    var h = document.documentElement;
    h.dataset.tema = h.dataset.tema === "koyu" ? "acik" : "koyu";
    try { localStorage.setItem("tema", h.dataset.tema); } catch (x) {}
  });

  // ---------- sayfa içi onay penceresi (data-onay="...")
  (function () {
    var d = $("#onay-kutu"), bekleyen = null, gonderen = null;
    document.addEventListener("submit", function (e) {
      var f = e.target, m = f.getAttribute("data-onay");
      if (!m) return;
      if (f.dataset.onaylandi) { delete f.dataset.onaylandi; return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (!d || !d.showModal) { if (window.confirm(m)) { f.dataset.onaylandi = 1; f.requestSubmit ? f.requestSubmit(e.submitter) : f.submit(); } return; }
      bekleyen = f; gonderen = e.submitter || null; $("p", d).textContent = m; d.showModal();
    }, true);
    if (d) d.addEventListener("close", function () {
      var f = bekleyen; bekleyen = null;
      if (f && d.returnValue === "evet") { f.dataset.onaylandi = 1; f.requestSubmit ? f.requestSubmit(gonderen && gonderen.form === f ? gonderen : undefined) : f.submit(); }
    });
  })();

  // ---------- yükleniyor ekranı
  (function () {
    var y = $("#yukleniyor"), t = null, g = null;
    if (!y) return;
    function ac() { clearTimeout(t); t = setTimeout(function () { y.classList.add("acik"); }, 250); clearTimeout(g); g = setTimeout(kapat, 15000); }
    function kapat() { clearTimeout(t); clearTimeout(g); y.classList.remove("acik"); }
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var h = a.getAttribute("href") || "";
      if (a.target || a.hasAttribute("download") || h.charAt(0) === "#" || /format=|\.xlsx|\/excel\/|^https?:|^mailto:|^tel:/.test(h)) return;
      ac();
    });
    document.addEventListener("submit", function (e) { setTimeout(function () { if (!e.defaultPrevented && !e.target.hasAttribute("data-yukleme-yok") && e.target.method !== "get") ac(); }, 0); });
    window.addEventListener("pageshow", kapat);
  })();

  // ---------- hızlı tutar butonları
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-tutar]");
    if (!b) return;
    var i = document.getElementById(b.dataset.hedef);
    if (i) { i.value = b.dataset.tutar; i.dispatchEvent(new Event("input")); }
  });

  // ---------- satır tıklama
  document.addEventListener("click", function (e) {
    var tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a,button,form,input")) location.href = tr.dataset.href;
  });

  // ---------- kopyala
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-kopyala]");
    if (!b) return;
    var metin = b.getAttribute("data-kopyala");
    if (navigator.clipboard) navigator.clipboard.writeText(metin).then(function () { b.textContent = "Kopyalandı ✓"; });
  });

  // ---------- ödeme yöntemi: işlem no alanı
  document.addEventListener("change", function (e) {
    var r = e.target;
    if (r.name !== "yontem" || !r.form) return;
    var a = $(".islem-alani", r.form);
    if (!a) return;
    var kart = r.value === "kart" || r.value === "nfc";
    a.classList.toggle("hidden", !kart);
    var n = $("[name=islem_no]", a); if (n) n.required = r.value === "nfc";
  });

  // ---------- foto önizleme
  $$(".foto-slot input").forEach(function (i) {
    i.addEventListener("change", function () {
      var s = i.closest(".foto-slot"), img = $("img", s);
      if (i.files[0]) { img.src = URL.createObjectURL(i.files[0]); s.classList.add("dolu"); }
      else { s.classList.remove("dolu"); }
    });
  });
  // profil foto: seçince gönder
  $$("[data-oto-gonder-dosya]").forEach(function (i) { i.addEventListener("change", function () { if (i.files[0]) i.form.submit(); }); });
  // otomatik gönderilen form (QR okutma onayı)
  $$("form[data-oto-gonder]").forEach(function (f) { setTimeout(function () { f.submit(); }, 350); });
  // select değişince formu gönder
  $$("[data-degisince-gonder]").forEach(function (s) { s.addEventListener("change", function () { s.form.submit(); }); });

  // ---------- program: satır ekle
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-satir-ekle]");
    if (!b) return;
    var tb = $("#hareketler"), son = tb.lastElementChild, yeni = son.cloneNode(true);
    $$("input", yeni).forEach(function (i) { if (i.name !== "gun" || b.dataset.satirEkle === "gun") i.value = ""; });
    tb.appendChild(yeni);
    var ilk = $("input[name=" + (b.dataset.satirEkle === "gun" ? "gun" : "hareket") + "]", yeni); if (ilk) ilk.focus();
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-satir-sil]");
    if (!b) return;
    var tb = $("#hareketler"); if (tb.children.length > 1) b.closest("tr").remove();
  });

  // ---------- çalışma saatleri: pazartesiyi kopyala
  var kop = $("#kopyala");
  if (kop) kop.addEventListener("click", function () {
    for (var g = 1; g < 5; g++) for (var j = 1; j < 3; j++) ["bas", "bit"].forEach(function (t) {
      $("[name=" + t + "_" + g + "_" + j + "]").value = $("[name=" + t + "_0_" + j + "]").value;
    });
  });

  // ---------- yenilenen QR (kapı ekranı / üye kartı)
  $$("[data-qr-kaynak]").forEach(function (kutu) {
    var url = kutu.dataset.qrKaynak, kalanEl = document.getElementById(kutu.dataset.kalan || "kalan"), kalan = 0;
    function yenile() {
      fetch(url, { credentials: "same-origin", headers: { "Accept": "application/json" } })
        .then(function (r) { if (!r.ok) throw r; return r.json(); })
        .then(function (j) { kutu.innerHTML = j.svg; kalan = j.kalan; })
        .catch(function () { kutu.textContent = "Bağlantı yok, yeniden deneniyor…"; kalan = 5; });
    }
    yenile();
    setInterval(function () { kalan--; if (kalan <= 0) { yenile(); kalan = 99; } if (kalanEl) kalanEl.textContent = Math.max(kalan, 0); }, 1000);
    try { navigator.wakeLock && navigator.wakeLock.request("screen").catch(function () {}); } catch (x) {}
  });

  // ---------- kamera ile QR okuma (jsQR)
  var tv = $("#tarayici-video");
  if (tv && window.jsQR) {
    var canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { willReadFrequently: true });
    var durum = $("#tarayici-durum"), mod = tv.dataset.mod, son = "", sonZaman = 0;
    navigator.mediaDevices && navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then(function (s) { tv.srcObject = s; tv.setAttribute("playsinline", ""); tv.play(); requestAnimationFrame(tick); })
      .catch(function () { durum.textContent = "Kameraya izin verilmedi. Tarayıcı ayarlarından kamera iznini açın."; });
    function tick() {
      if (tv.readyState === tv.HAVE_ENOUGH_DATA) {
        canvas.width = tv.videoWidth; canvas.height = tv.videoHeight;
        ctx.drawImage(tv, 0, 0, canvas.width, canvas.height);
        var k = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: "dontInvert" });
        if (k && k.data && (k.data !== son || Date.now() - sonZaman > 4000)) { son = k.data; sonZaman = Date.now(); bulundu(k.data); }
      }
      requestAnimationFrame(tick);
    }
    function bulundu(veri) {
      if (navigator.vibrate) navigator.vibrate(60);
      if (mod === "uye") {
        // Sadece bu sitenin /y/ veya /d/ bağlantılarına gidilir (başka siteye yönlendirme yok)
        try {
          var u = new URL(veri);
          if (u.origin === location.origin && /^\/(y|d)\/[A-Za-z0-9._\-]+$/.test(u.pathname)) { location.href = u.pathname; return; }
        } catch (x) {}
        durum.textContent = "Bu QR Gems Fitness'a ait değil.";
      } else {
        var f = $("#tara-form");
        $("[name=kod]", f).value = veri;
        var fd = new FormData(f);
        durum.textContent = "Kontrol ediliyor…";
        fetch(f.action, { method: "POST", body: fd, credentials: "same-origin", headers: { "Accept": "application/json" } })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            var s = $("#tara-sonuc");
            s.className = "banner " + (j.ok ? (j.uyelik_ok ? "ok" : "warn") : "bad");
            s.querySelector(".m").textContent = j.ok
              ? j.ad + " · " + (j.tur === "giris" ? "GİRİŞ" : "ÇIKIŞ") + (j.yeni ? "" : " (az önce kaydedildi)") + " · " + j.uyelik + " · " + j.kalan_ders + " PT dersi"
              : j.mesaj;
            s.classList.remove("hidden");
            durum.textContent = "Sıradaki kartı okutun";
          })
          .catch(function () { durum.textContent = "Bağlantı hatası"; });
      }
    }
  }

  // ---------- çerez bandı (sadece zorunlu çerezler; bilgi ve onay kaydı yerel olarak tutulur)
  var band = $("#cerez-band");
  if (band) {
    var tamam = false;
    try { tamam = localStorage.getItem("cerez-bilgi") === "1"; } catch (x) {}
    if (!tamam) band.classList.remove("hidden");
    var b = $("[data-cerez-tamam]", band);
    if (b) b.addEventListener("click", function () { try { localStorage.setItem("cerez-bilgi", "1"); } catch (x) {} band.classList.add("hidden"); });
  }

  // ---------- PWA: service worker + ana ekrana ekle
  if ("serviceWorker" in navigator) Promise.resolve().catch(function () {});
  var kurBtn = $("#kur-btn"), kurOlay = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); kurOlay = e; if (kurBtn) kurBtn.classList.remove("hidden"); });
  if (kurBtn) kurBtn.addEventListener("click", function () { if (kurOlay) { kurOlay.prompt(); kurOlay = null; kurBtn.classList.add("hidden"); } });
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone;
  var iosIpucu = $("#ios-ipucu"); if (iosIpucu && ios) iosIpucu.classList.remove("hidden");
})();
