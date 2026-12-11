/* Çevrimiçi oyun ekranları: oda kur / katıl, lobi, oyun, kazanan.
 * Her oyuncu kendi cihazında. Ekran her zaman hosttan gelen son görünümden (view) çizilir. */
(function () {
  var HO = window.HO, $ = HO.$, esc = HO.esc;
  var O = { screen: "menu", net: null, v: null, me: null, msg: "", code: "", deadline: 0 };
  var tId = null;

  function body(html) { $("onlineBody").innerHTML = html; }
  function render() {
    body(views[O.screen]()); afterRender();
    // Oyun türü seçimi sadece menüde görünsün (odadayken yer kaplamasın)
    var sw = document.querySelector("#online .modeswitch"); if (sw) sw.hidden = O.screen !== "menu";
  }
  function myIndex() { return O.v && O.v.order ? O.v.order.indexOf(O.me) : -1; }
  function myMember() { return O.v && O.v.members.find(function (m) { return m.id === O.me; }); }
  function isHost() { return O.net && O.net.role === "host"; }
  function currentId() { return O.v && O.v.game ? O.v.order[O.v.game.turn] : null; }
  function inviteLink(code) { return location.origin + location.pathname + "?oda=" + code; }

  function owners(v) {
    var o = {};
    Object.keys(v.game.owners).forEach(function (r) { o[r] = v.game.players[v.game.owners[r]].pawn; });
    return o;
  }
  function scores(v) {
    var g = v.game;
    return '<ol class="scores">' + g.players.map(function (p, i) {
      var m = v.members.find(function (x) { return x.id === v.order[i]; }) || {};
      var regs = HO.REGIONS.filter(function (r) { return g.owners[r.id] === i; }).map(function (r) { return r.name; });
      return '<li class="' + (i === g.turn && v.phase === "play" ? "now" : "") + (m.online === false ? " off" : "") + '">' + HO.pawnImg(p.pawn, "xs") +
        '<div class="sc"><div class="row"><b>' + esc(p.name) + (v.order[i] === O.me ? " (sen)" : "") + (m.online === false ? ' <small>bağlantı koptu</small>' : '') + '</b><span>' + p.score + '</span></div>' +
        '<div class="bar"><i style="width:' + Math.min(100, p.score / g.target * 100) + '%;background:' + HO.pawnById(p.pawn).color + '"></i></div>' +
        (regs.length ? '<small>' + esc(regs.join(", ")) + '</small>' : '') + '</div></li>';
    }).join("") + '</ol>';
  }

  /* ---------- GÖRÜNÜMLER ---------- */
  var views = {
    menu: function () {
      var name = HO.store.get("yb.onlineName", "");
      return '<h2>Çevrimiçi oyun</h2>' +
        '<p class="lead">Herkes kendi telefonundan ya da bilgisayarından oynar. Biri oda kurar, diğerleri 4 harfli kodla katılır. 4–6 oyuncu gerekir.</p>' +
        '<form class="online-form" id="onlineForm">' +
          '<label for="oName">Adın</label><input id="oName" maxlength="18" autocomplete="off" value="' + esc(name) + '" placeholder="Adın">' +
          '<div class="online-choices">' +
            '<div class="choice"><h3>Oda kur</h3><p class="hint">Oyunu sen yönetirsin. Sayfan oyun bitene kadar açık kalmalı.</p><button type="button" class="primary" id="oHost">Oda kur</button></div>' +
            '<div class="choice"><h3>Odaya katıl</h3><label for="oCode">Oda kodu</label><input id="oCode" class="code-in" maxlength="4" autocomplete="off" autocapitalize="characters" value="' + esc(O.code) + '" placeholder="KTRB"><button type="submit" class="primary" id="oJoin">Katıl</button></div>' +
          '</div>' +
        '</form>' +
        '<p class="err" role="alert">' + esc(O.msg) + '</p>' +
        '<p class="hint">Not: Çevrimiçi mod için internet gerekir. Bazı okul ağları cihazlar arası bağlantıyı engelleyebilir; olmazsa telefonun mobil verisiyle dene ya da “Aynı ekranda” oyna.</p>' +
        '<div class="actions"><button class="ghost" data-go="setup">Aynı ekranda oyna</button></div>';
    },
    connecting: function () {
      return '<h2>Bağlanılıyor…</h2><p class="lead">' + (isHost() ? "Oda kuruluyor." : "Odaya bağlanılıyor: " + esc(O.code)) + '</p>' +
        '<div class="actions"><button class="ghost" id="oLeave">Vazgeç</button></div>';
    },
    lobby: function () {
      var v = O.v, me = myMember(), code = O.net.code;
      var taken = {};
      v.members.forEach(function (m) { if (m.pawn) taken[m.pawn] = m; });
      var n = v.members.length;
      return '<div class="lobby-head"><div><small>Oda kodu</small><b class="room-code">' + esc(code || "…") + '</b></div>' +
        (code ? '<div class="invite"><small>Davet linki</small><code id="oLink">' + esc(inviteLink(code)) + '</code><button class="ghost" id="oCopy">Linki kopyala</button></div>' : '') + '</div>' +
        '<div class="setup-grid"><div>' +
          '<h3>Oyuncular (' + n + '/' + HO.Room.MAX + ')</h3>' +
          '<ol class="players lobby-list">' + v.members.map(function (m) {
            return '<li class="' + (m.id === O.me ? "active" : "") + '"><span class="slot">' + (m.pawn ? HO.pawnImg(m.pawn, "sm") : '<span class="empty">?</span>') + '</span>' +
              '<b>' + esc(m.name) + '</b>' + (m.host ? ' <small class="tag">oda sahibi</small>' : '') + (m.id === O.me ? ' <small class="tag">sen</small>' : '') + '</li>';
          }).join("") + '</ol>' +
          (n < HO.Room.MIN ? '<p class="hint">Başlamak için en az ' + HO.Room.MIN + ' oyuncu gerekiyor. Kodu ya da linki arkadaşlarına gönder.</p>' : '') +
          '<h3>Ayarlar</h3>' +
          (isHost() ? '<div class="settings"><label for="oTarget">Hedef puan</label><select id="oTarget">' + [60, 100, 150, 200].map(function (t) {
              return '<option' + (t === v.settings.target ? " selected" : "") + '>' + t + '</option>'; }).join("") + '</select>' +
              '<label for="oTimer">Süre sınırı (45 sn)</label><input type="checkbox" id="oTimer"' + (v.settings.timer ? " checked" : "") + '></div>'
            : '<p class="hint">Hedef ' + v.settings.target + ' puan · ' + (v.settings.timer ? "45 saniye süre" : "süre sınırı yok") + '</p>') +
        '</div><div>' +
          '<h3>Piyonunu seç</h3>' +
          '<div class="pawns">' + HO.PAWNS.map(function (p) {
            var who = taken[p.id], reg = HO.regionById(p.region), mine = who && who.id === O.me;
            return '<button class="pawn-card' + (who ? " taken" : "") + '" data-opawn="' + p.id + '" style="--c:' + reg.color + '"' + (who && !mine ? " disabled" : "") + '>' + p.svg +
              '<b>' + esc(p.name) + '</b><small>' + esc(reg.name) + '</small>' + (who ? '<em>' + esc(who.name) + '</em>' : '') + '</button>';
          }).join("") + '</div>' +
        '</div></div>' +
        '<div class="actions">' + (isHost() ? '<button class="primary" id="oStart">Oyunu başlat</button>' : '<p class="hint">' + (me && me.pawn ? "Oda sahibinin oyunu başlatmasını bekle." : "Bir piyon seç.") + '</p>') +
        '<button class="ghost" id="oLeave">Odadan çık</button></div>';
    },
    play: function () {
      var v = O.v, g = v.game, cur = currentId(), mine = cur === O.me;
      var curP = g.players[g.turn];
      var turn = '<div class="turn">' + HO.pawnImg(curP.pawn, "sm") + '<div><small>Sıra</small><b>' + esc(curP.name) + (mine ? " (sen)" : "") + '</b></div>' +
        '<div class="goal"><small>Hedef</small><b>' + g.target + ' puan</b></div><div class="goal"><small>Oda</small><b>' + esc(O.net.code || "") + '</b></div></div>';
      var main;
      if (v.card) main = card(v);
      else main = '<div class="board-map" id="oMap">' + HO.renderMap({ owners: owners(v), highlight: v.region }) + '</div>';
      var side = '';
      if (!v.card) {
        if (mine && !v.region) side = '<div class="pick"><p class="hint"><b>Sıra sende!</b> Haritadan bir bölge seç.</p></div>';
        else if (mine) {
          var r = HO.regionById(v.region), left = g.left[v.region];
          side = '<div class="pick"><h3 style="--c:' + r.color + '"><span class="dot"></span>' + esc(r.name) + ' Bölgesi</h3><p class="hint">Zorluk seç ya da haritadan başka bölge seç:</p><div class="diffs">' +
            HO.DIFFS.map(function (d, i) {
              return '<button class="diff ' + d.id + '" data-od="' + d.id + '"' + (left[i] ? "" : " disabled") + '><b>' + d.name + '</b><span>' + d.points + ' puan</span><small>' + (left[i] ? left[i] + " kart" : "kart kalmadı") + '</small></button>';
            }).join("") + '</div></div>';
        } else side = '<div class="pick"><p class="hint">' + esc(curP.name) + (v.region ? ", " + esc(HO.regionById(v.region).name) + " bölgesinden zorluk seçiyor." : " bölge seçiyor.") + '</p></div>';
      }
      var curM = v.members.find(function (m) { return m.id === cur; });
      return turn + '<div class="board-grid"><div>' + main + '</div><aside>' + side + scores(v) +
        (isHost() && curM && !curM.online ? '<p class="hint">' + esc(curM.name) + ' bağlı değil.</p><button class="ghost" id="oSkip">Sırasını atla</button>' : '') +
        '<button class="ghost" id="oLeave">' + (isHost() ? "Odayı kapat" : "Odadan çık") + '</button></aside></div>';
    },
    over: function () {
      var v = O.v, g = v.game, w = g.players[g.winner];
      var rank = g.players.map(function (p) { return p; }).sort(function (a, b) { return b.score - a.score; });
      return '<div class="win"><div class="win-pawn">' + HO.pawnImg(w.pawn, "xl") + '</div>' +
        '<div><h2>' + esc(w.name) + ' kazandı!</h2><p class="lead">' + w.score + ' puanla hedefe ilk ulaşan oldu.</p>' +
        '<ol class="scores final">' + rank.map(function (p) {
          return '<li>' + HO.pawnImg(p.pawn, "xs") + '<div class="sc"><div class="row"><b>' + esc(p.name) + '</b><span>' + p.score + '</span></div></div></li>';
        }).join("") + '</ol>' +
        '<div class="actions"><button class="primary" id="oLeave">Odadan çık</button></div></div>' +
        '<div class="win-map">' + HO.renderMap({ owners: owners(v) }) + '</div></div>';
    },
    closed: function () {
      return '<h2>Oyun bitti</h2><p class="lead">' + esc(O.msg) + '</p>' +
        '<div class="actions">' + (O.code && !isHost() ? '<button class="primary" id="oRejoin">Tekrar bağlan</button>' : '') +
        '<button class="ghost" id="oMenu">Çevrimiçi menüye dön</button></div>';
    }
  };

  function card(v) {
    var c = v.card, res = v.result, g = v.game;
    var r = HO.regionById(c.region), d = HO.DIFFS.find(function (x) { return x.id === c.difficulty; });
    var who = res ? g.players[res.player] : g.players[g.turn];
    var answerer = res ? v.order[res.player] : currentId();
    var canAnswer = !res && answerer === O.me;
    var foot = '';
    if (res) {
      var head = res.choice === -1 ? "Süre doldu." : res.correct ? "Doğru! +" + res.points + " puan" : "Yanlış. Doğru cevap: " + HO.LETTERS[res.answer];
      foot = '<div class="fb ' + (res.correct ? "ok" : "no") + '"><b>' + esc(who.name) + ": " + head + '</b>' + (res.explain ? '<p>' + esc(res.explain) + '</p>' : '') +
        (res.ownerChanged ? '<p class="own">' + HO.pawnImg(who.pawn, "xs") + esc(who.name) + ' artık ' + esc(r.name) + ' bölgesinin sahibi!</p>' : '') + '</div>' +
        (answerer === O.me || isHost() || currentId() === O.me ? '<button class="primary" id="oNext">' + (res.winner !== null ? "Kazananı gör" : "Devam") + '</button>' : '<p class="hint">Devam edilmesi bekleniyor…</p>');
    } else if (!canAnswer) foot = '<p class="hint">' + esc(who.name) + ' cevaplıyor…</p>';
    return '<div class="card online-card" style="--c:' + r.color + '">' +
      '<div class="card-head"><span>' + esc(r.name) + '</span><span>' + esc(HO.SUBJECTS[c.subject]) + '</span><span>' + d.name + ' · ' + d.points + ' puan</span></div>' +
      '<div class="card-map">' + HO.renderMap({ mini: true, highlight: c.region, places: c.il }) +
        '<div><small>' + esc(r.name) + ' Bölgesi</small><b>' + esc(c.place || "Bölgenin geneli") + '</b></div></div>' +
      '<div class="card-who">' + HO.pawnImg(who.pawn, "xs") + '<b>' + esc(who.name) + '</b></div>' +
      (g.timer && !res ? '<div class="timer"><i id="otbar"></i><span id="otnum">' + v.timeLeft + '</span></div>' : '') +
      '<p class="q">' + esc(c.q) + '</p>' +
      '<div class="opts">' + c.options.map(function (o, i) {
        var cls = res ? (i === res.answer ? " right" : i === res.choice ? " wrong" : "") : "";
        return '<button class="opt' + cls + '" data-oi="' + i + '"' + (canAnswer ? "" : " disabled") + '><span class="L">' + HO.LETTERS[i] + '</span><span>' + esc(o) + '</span></button>';
      }).join("") + '</div><div class="card-foot">' + foot + '</div></div>';
  }

  function afterRender() {
    clearInterval(tId);
    if (O.screen === "play" && O.v.card && !O.v.result && O.v.game.timer) {
      var total = O.v.game.timer * 1000;
      tId = setInterval(function () {
        var left = Math.max(0, O.deadline - Date.now());
        var bar = $("otbar"), num = $("otnum");
        if (bar) bar.style.width = (left / total * 100) + "%";
        if (num) num.textContent = Math.ceil(left / 1000);
      }, 250);
    }
  }

  /* ---------- BAĞLANTI ---------- */
  function onView(v, me) {
    var prev = O.v;
    O.v = v; O.me = me;
    O.deadline = Date.now() + v.timeLeft * 1000;
    O.screen = v.phase === "lobby" ? "lobby" : v.phase === "over" ? "over" : "play";
    if (!document.getElementById("online").classList.contains("on")) return;
    // Lobide ayar seçerken ekran yeniden çizilince odak kaybolmasın
    var focused = document.activeElement && document.activeElement.id;
    render();
    if (focused && $(focused)) $(focused).focus();
    if (prev && prev.game && v.game && currentId() === O.me && prev.order[prev.game.turn] !== O.me && v.phase === "play") HO.toast("Sıra sende!");
  }
  function fail(msg) { if (O.net) O.net.close(); O.net = null; O.screen = "menu"; O.msg = msg; render(); }
  function closedBy(msg) { O.msg = msg; O.screen = "closed"; render(); }

  function start(asHost) {
    var name = ($("oName").value || "").trim();
    if (!name) { O.msg = "Önce adını yaz."; render(); $("oName").focus(); return; }
    HO.store.set("yb.onlineName", name);
    O.msg = ""; O.v = null;
    if (asHost) O.net = HO.Online.host(name, onView, fail);
    else {
      O.code = HO.Online.cleanCode($("oCode").value);
      if (O.code.length !== 4) { O.msg = "Oda kodu 4 harf olmalı."; render(); return; }
      O.net = HO.Online.join(O.code, name, onView, fail, closedBy);
    }
    O.screen = "connecting"; render();
  }
  function leave() {
    if (O.net) O.net.close();
    O.net = null; O.v = null; O.screen = "menu"; O.msg = "";
    HO.show("home");
  }

  /* ---------- OLAYLAR ---------- */
  $("onlineBody").addEventListener("click", function (e) {
    var t = e.target.closest("button, .region, .owner"); if (!t) return;
    var net = O.net;
    if (t.id === "oHost") return start(true);
    if (t.id === "oLeave") {
      if (O.screen === "play" && !HO.confirmTwice(t, isHost() ? "Oyun herkes için biter. Emin misin?" : "Emin misin?")) return;
      return leave();
    }
    if (t.id === "oMenu") { O.screen = "menu"; O.msg = ""; O.net = null; render(); return; }
    if (t.id === "oRejoin") { $("onlineBody").innerHTML = ""; O.screen = "menu"; render(); $("oCode").value = O.code; return start(false); }
    if (t.id === "oCopy") {
      var link = inviteLink(net.code);
      try { navigator.clipboard.writeText(link).then(function () { HO.toast("Link kopyalandı."); }, function () { HO.toast(link); }); }
      catch (x) { HO.toast(link); }
      return;
    }
    if (!net) return;
    if (t.dataset.opawn) { var me = myMember(); net.send({ t: "pawn", pawn: me && me.pawn === t.dataset.opawn ? null : t.dataset.opawn }); return; }
    if (t.id === "oStart") return net.send({ t: "start" });
    if (t.id === "oSkip") return net.send({ t: "skip" });
    if (t.id === "oNext") return net.send({ t: "next" });
    if (t.dataset.od) return net.send({ t: "diff", d: t.dataset.od });
    if (t.dataset.oi !== undefined && !t.disabled) return net.send({ t: "answer", i: +t.dataset.oi });
    if (t.dataset.region && O.screen === "play" && currentId() === O.me && !O.v.card) return net.send({ t: "region", region: t.dataset.region });
  });
  $("onlineBody").addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("region") && O.net && currentId() === O.me) {
      e.preventDefault(); O.net.send({ t: "region", region: e.target.dataset.region });
    }
  });
  $("onlineBody").addEventListener("change", function (e) {
    if (!O.net || !isHost()) return;
    if (e.target.id === "oTarget") O.net.send({ t: "settings", target: +e.target.value });
    if (e.target.id === "oTimer") O.net.send({ t: "settings", timer: e.target.checked });
  });
  $("onlineBody").addEventListener("submit", function (e) { if (e.target.id === "onlineForm") { e.preventDefault(); start(false); } });
  $("onlineBody").addEventListener("input", function (e) { if (e.target.id === "oCode") e.target.value = HO.Online.cleanCode(e.target.value); });

  HO.onShow("online", render);

  // Davet linkiyle gelindiyse (…?oda=KTRB) doğrudan katılma ekranını aç
  document.addEventListener("DOMContentLoaded", function () {
    var code = new URLSearchParams(location.search).get("oda");
    if (code) { O.code = HO.Online.cleanCode(code); HO.show("online"); var n = $("oName"); if (n) n.focus(); }
  });
})();
