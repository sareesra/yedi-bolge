/* Ortak yardımcılar: ekran geçişi, kaçış, bildirim, kayıt. */
(function () {
  var HO = window.HO;
  HO.GAME_CARDS = HO.GAME_CARDS || [];

  HO.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  HO.$ = function (id) { return document.getElementById(id); };
  HO.LETTERS = ["A", "B", "C", "D", "E"];

  /* Ekran geçişi ve geri tuşu.
   * Her geçiş tarayıcı geçmişine bir kayıt ekler, böylece tarayıcının geri tuşu
   * siteden çıkmak yerine bir önceki ekrana döner. Öğrenme modu kendi adımlarını
   * (profil, ders, konu, soru, rapor) da bu geçmişe ekler (HO.nav.push). */
  var hooks = {}, popHooks = {};
  HO.onShow = function (id, fn) { hooks[id] = fn; };
  HO.onPop = function (id, fn) { popHooks[id] = fn; };

  var trail = [], hist = true;   // trail: geçmiş kullanılamazsa (ör. bazı gömülü sayfalar) kendi yığınımız
  HO.nav = {
    push: function (st) {
      trail.push(st);
      if (hist) try { history.pushState(st, ""); } catch (e) { hist = false; }
    },
    replace: function (st) {
      trail[trail.length - 1] = st;
      if (hist) try { history.replaceState(st, ""); } catch (e) { hist = false; }
    },
    back: function () {
      if (trail.length < 2) { HO.show("home"); return; }
      if (hist) { history.back(); return; }
      trail.pop(); apply(trail[trail.length - 1]);
    }
  };
  function apply(st) {
    display(st.s);
    if (popHooks[st.s]) popHooks[st.s](st); else if (hooks[st.s]) hooks[st.s]();
  }
  window.addEventListener("popstate", function (e) {
    // Soru kartı açıkken geri tuşu kartı kapatmasın: oyuncu cevap vermeli
    if (document.querySelector("dialog[open]")) {
      try { history.pushState(trail[trail.length - 1], ""); } catch (x) {}
      HO.toast("Önce kartı cevapla.");
      return;
    }
    var st = e.state && e.state.s ? e.state : { s: "home" };
    // trail'i tarayıcının durumuyla eşitle
    var i = -1;
    for (var k = trail.length - 1; k >= 0; k--) if (JSON.stringify(trail[k]) === JSON.stringify(st)) { i = k; break; }
    if (i >= 0) trail.length = i + 1; else trail = [st];
    apply(st);
  });

  function display(id) {
    document.querySelectorAll(".screen").forEach(function (s) { s.classList.toggle("on", s.id === id); });
    document.querySelectorAll(".top nav button").forEach(function (b) {
      var g = b.dataset.go;
      b.classList.toggle("on", g === id || (g === "setup" && (id === "board" || id === "winner" || id === "online")));
    });
    var back = HO.$("backBtn"); if (back) back.hidden = id === "home";
    window.scrollTo(0, 0);
  }
  /* opts.replace: geçmişe yeni kayıt ekleme, sonuncuyu değiştir (yönlendirmeler için) */
  HO.show = function (id, opts) {
    opts = opts || {};
    var cur = trail[trail.length - 1];
    if (opts.replace || (cur && cur.s === id)) HO.nav.replace({ s: id }); else HO.nav.push({ s: id });
    display(id);
    if (hooks[id]) hooks[id]();
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]");
    if (b) HO.show(b.dataset.go);
    if (e.target.closest("#backBtn")) HO.nav.back();
  });
  trail.push({ s: "home" });
  try { history.replaceState({ s: "home" }, ""); } catch (e) { hist = false; }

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
