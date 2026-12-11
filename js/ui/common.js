/* Ortak yardımcılar: ekran geçişi, kaçış, bildirim, kayıt. */
(function () {
  var HO = window.HO;
  HO.GAME_CARDS = HO.GAME_CARDS || [];

  HO.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  HO.$ = function (id) { return document.getElementById(id); };
  HO.LETTERS = ["A", "B", "C", "D", "E"];

  var hooks = {};
  HO.onShow = function (id, fn) { hooks[id] = fn; };
  HO.show = function (id) {
    document.querySelectorAll(".screen").forEach(function (s) { s.classList.toggle("on", s.id === id); });
    document.querySelectorAll(".top nav button").forEach(function (b) {
      var g = b.dataset.go;
      b.classList.toggle("on", g === id || (g === "setup" && (id === "board" || id === "winner")));
    });
    if (hooks[id]) hooks[id]();
    window.scrollTo(0, 0);
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]");
    if (b) HO.show(b.dataset.go);
  });

  // confirm() yerine: ilk basışta düğme "Emin misin?" olur, ikinci basış onaylar
  HO.confirmTwice = function (btn, ask) {
    if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.label; return true; }
    btn.dataset.label = btn.textContent; btn.dataset.armed = "1"; btn.textContent = ask;
    setTimeout(function () { if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.label; } }, 4000);
    return false;
  };

  var tt;
  HO.toast = function (msg) {
    var t = HO.$("toast");
    t.textContent = msg; t.classList.add("on");
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 2600);
  };

  // localStorage kapalıysa (gizli mod) bellekte çalış
  var mem = {};
  HO.store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }
      catch (e) { return k in mem ? mem[k] : d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; }
    }
  };

  HO.pawnImg = function (pawnId, cls) {
    var p = HO.pawnById(pawnId);
    return '<span class="pawn ' + (cls || "") + '" title="' + HO.esc(p.name) + '">' + p.svg + '</span>';
  };

  document.addEventListener("DOMContentLoaded", function () {
    var owners = {};
    HO.PAWNS.forEach(function (p) { owners[p.region] = p.id; });
    HO.$("homeMap").innerHTML = HO.renderMap({ owners: owners });
    var samples = Object.keys(HO.SAMPLE).filter(function (k) { return HO.SAMPLE[k]; }).map(function (k) { return HO.SUBJECTS[k].toLocaleLowerCase("tr"); });
    if (samples.length) HO.$("sampleNote").textContent = "Not: Öğrenme modunda " + samples.join(" ve ") + " konuları şimdilik örnek içeriktir. MEB kitaplarına göre güncellenecektir.";
    else HO.$("sampleNote").hidden = true;
  });
})();
