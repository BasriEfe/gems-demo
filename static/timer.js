/* Interval timer: hazırlık → (çalışma + dinlenme) × tur → set arası × set. Düdük + sesli anons. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var ayar = { hazirlik: 10, calisma: 20, dinlenme: 10, tur: 8, set: 1, setarasi: 60 };
  var adim = { hazirlik: 5, calisma: 5, dinlenme: 5, tur: 1, set: 1, setarasi: 15 };
  var sinir = { hazirlik: [0, 120], calisma: [5, 600], dinlenme: [0, 600], tur: [1, 50], set: [1, 20], setarasi: [0, 600] };
  var hazir = {
    tabata: { ad: "Klasik Tabata", calisma: 20, dinlenme: 10, tur: 8, set: 1 },
    "40-20": { ad: "40 / 20", calisma: 40, dinlenme: 20, tur: 8, set: 1 },
    "30-30": { ad: "30 / 30", calisma: 30, dinlenme: 30, tur: 10, set: 1 },
    "45-15": { ad: "45 / 15", calisma: 45, dinlenme: 15, tur: 8, set: 1 },
    emom: { ad: "EMOM 10 dk", calisma: 60, dinlenme: 0, tur: 10, set: 1 },
    devre: { ad: "Devre 3×6", calisma: 40, dinlenme: 20, tur: 6, set: 3, setarasi: 90 }
  };
  function sure(s) { var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x; }
  function goster() {
    Object.keys(ayar).forEach(function (k) {
      var o = document.querySelector("output[data-k=" + k + "]");
      if (o) o.textContent = (k === "tur" || k === "set") ? ayar[k] : sure(ayar[k]);
    });
    var top = ayar.hazirlik + ayar.set * (ayar.tur * (ayar.calisma + ayar.dinlenme)) + (ayar.set - 1) * ayar.setarasi;
    $("#toplam").textContent = sure(top);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-art]"); if (!b) return;
    var k = b.dataset.art, y = +b.dataset.yon;
    ayar[k] = Math.min(sinir[k][1], Math.max(sinir[k][0], ayar[k] + y * adim[k])); goster();
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-hazir]"); if (!b) return;
    var h = hazir[b.dataset.hazir]; Object.keys(h).forEach(function (k) { if (k !== "ad") ayar[k] = h[k]; });
    if (!h.setarasi) ayar.setarasi = 60;
    $("#antrenman-adi").textContent = h.ad;
    document.querySelectorAll("[data-hazir]").forEach(function (x) { x.classList.toggle("on", x === b); });
    goster();
  });

  var ses = null;
  function dudu(f, ms) {
    try {
      ses = ses || new (window.AudioContext || window.webkitAudioContext)();
      var o = ses.createOscillator(), g = ses.createGain();
      o.frequency.value = f; o.type = "square"; g.gain.value = 0.08;
      o.connect(g); g.connect(ses.destination); o.start(); o.stop(ses.currentTime + ms / 1000);
    } catch (x) {}
  }
  function soyle(m) {
    try { if (!window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(m); u.lang = "tr-TR"; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (x) {}
  }
  var plan = [], i = 0, kalan = 0, tik = null, duraklat = false;
  function planla() {
    plan = [];
    if (ayar.hazirlik) plan.push({ f: "hazirlik", ad: "Hazırlık", s: ayar.hazirlik });
    for (var s = 1; s <= ayar.set; s++) {
      for (var t = 1; t <= ayar.tur; t++) {
        plan.push({ f: "calisma", ad: "Çalış", s: ayar.calisma, t: t, set: s });
        if (ayar.dinlenme && !(t === ayar.tur && s === ayar.set)) plan.push({ f: "dinlenme", ad: "Dinlen", s: ayar.dinlenme, t: t, set: s });
      }
      if (s < ayar.set && ayar.setarasi) plan.push({ f: "setarasi", ad: "Set arası", s: ayar.setarasi, set: s });
    }
  }
  function faz() {
    var p = plan[i];
    if (!p) { bitir(true); return; }
    kalan = p.s;
    var yuz = $("#yuz"); yuz.className = "timer-face " + p.f;
    $("#faz").textContent = p.ad;
    $("#tur").textContent = p.t ? "Tur " + p.t + "/" + ayar.tur : "";
    $("#set").textContent = p.set ? "Set " + p.set + "/" + ayar.set : "";
    $("#sayac").textContent = kalan;
    dudu(p.f === "calisma" ? 1200 : 700, 350);
    soyle(p.ad);
  }
  function saniye() {
    if (duraklat) return;
    kalan--;
    if (kalan <= 3 && kalan > 0) dudu(900, 120);
    if (kalan <= 0) { i++; faz(); return; }
    $("#sayac").textContent = kalan;
  }
  function bitir(tamam) {
    clearInterval(tik); tik = null;
    $("#yuz").className = "timer-face bitti"; $("#faz").textContent = tamam ? "Bitti! Harika iş" : "Durduruldu";
    $("#sayac").textContent = "0"; if (tamam) { dudu(1400, 700); soyle("Antrenman bitti, harika iş"); }
    $("#calisiyor").classList.add("hidden"); $("#ayarlar").classList.remove("hidden");
    try { wl && wl.release(); } catch (x) {}
  }
  var wl = null;
  $("#basla").addEventListener("click", function () {
    planla(); i = 0; duraklat = false;
    $("#ayarlar").classList.add("hidden"); $("#calisiyor").classList.remove("hidden");
    try { navigator.wakeLock && navigator.wakeLock.request("screen").then(function (w) { wl = w; }).catch(function () {}); } catch (x) {}
    faz(); tik = setInterval(saniye, 1000);
  });
  $("#duraklat").addEventListener("click", function () { duraklat = !duraklat; this.textContent = duraklat ? "▶ Devam" : "❚❚ Duraklat"; });
  $("#bitir").addEventListener("click", function () { bitir(false); });
  $("#atla").addEventListener("click", function () { i++; faz(); });
  goster();
})();
