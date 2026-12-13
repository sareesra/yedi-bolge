/* Oyun modu ekranları: kurulum, tahta, soru kartı, kazanan. */
(function () {
  var HO = window.HO, $ = HO.$, esc = HO.esc;
  var setup = { n: 4, rows: [], active: 0 };
  var state = null, region = null, timerId = null, current = null;

  /* ---------- KURULUM ---------- */
  function resetRows() {
    while (setup.rows.length < setup.n) setup.rows.push({ name: "", pawn: null });
    setup.rows.length = setup.n;
    if (setup.active >= setup.n) setup.active = 0;
  }

  function renderSetup() {
    resetRows();
    document.querySelectorAll("#countChips button").forEach(function (b) { b.classList.toggle("on", +b.dataset.n === setup.n); });
    $("playerRows").innerHTML = setup.rows.map(function (r, i) {
      return '<li class="' + (i === setup.active ? "active" : "") + '" data-i="' + i + '">' +
        '<button class="slot" data-i="' + i + '" aria-label="' + (i + 1) + '. oyuncunun piyonunu seç">' +
        (r.pawn ? HO.pawnImg(r.pawn, "sm") : '<span class="empty">?</span>') + '</button>' +
        '<input id="pname' + i + '" data-i="' + i + '" maxlength="18" placeholder="Oyuncu ' + (i + 1) + '" value="' + esc(r.name) + '" aria-label="' + (i + 1) + '. oyuncunun adı">' +
        '</li>';
    }).join("");
    var taken = {};
    setup.rows.forEach(function (r, i) { if (r.pawn) taken[r.pawn] = i; });
    $("pawnPick").innerHTML = HO.PAWNS.map(function (p) {
      var who = taken[p.id];
      var reg = HO.regionById(p.region);
      return '<button class="pawn-card' + (who !== undefined ? " taken" : "") + '" data-pawn="' + p.id + '" style="--c:' + reg.color + '"' +
        (who !== undefined && who !== setup.active ? " disabled" : "") + '>' + p.svg +
        '<b>' + esc(p.name) + '</b><small>' + esc(reg.name) + '</small>' +
        (who !== undefined ? '<em>' + esc(setup.rows[who].name || "Oyuncu " + (who + 1)) + '</em>' : "") + '</button>';
    }).join("");
    $("setupErr").textContent = "";
  }

  $("countChips").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    setup.n = +b.dataset.n; renderSetup();
  });
  $("playerRows").addEventListener("click", function (e) {
    var li = e.target.closest("li"); if (!li) return;
    if (setup.active !== +li.dataset.i) {
      setup.active = +li.dataset.i;
      var focusInput = e.target.tagName === "INPUT";
      renderSetup();
      if (focusInput) $("pname" + setup.active).focus();
    }
  });
  $("playerRows").addEventListener("input", function (e) {
    if (e.target.dataset.i === undefined) return;
    setup.rows[+e.target.dataset.i].name = e.target.value;
    document.querySelectorAll("#pawnPick em").forEach(function (em) { // piyon etiketlerindeki adları güncelle
      var i = setup.rows.findIndex(function (r) { return r.pawn === em.parentNode.dataset.pawn; });
      if (i >= 0) em.textContent = setup.rows[i].name || "Oyuncu " + (i + 1);
    });
  });
  $("pawnPick").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-pawn]"); if (!b || b.disabled) return;
    var row = setup.rows[setup.active];
    row.pawn = row.pawn === b.dataset.pawn ? null : b.dataset.pawn;
    if (row.pawn) { // sıradaki piyonsuz oyuncuya geç
      for (var k = 1; k <= setup.n; k++) {
        var j = (setup.active + k) % setup.n;
        if (!setup.rows[j].pawn) { setup.active = j; break; }
      }
    }
    renderSetup();
  });

  $("startGame").addEventListener("click", function () {
    var missing = setup.rows.findIndex(function (r) { return !r.pawn; });
    if (missing >= 0) { $("setupErr").textContent = (setup.rows[missing].name || "Oyuncu " + (missing + 1)) + " henüz piyon seçmedi."; return; }
    try {
      state = HO.Game.create({ players: setup.rows, target: +$("target").value, timer: $("timerOn").checked ? 45 : 0 });
    } catch (err) { $("setupErr").textContent = err.message; return; }
    region = null;
    HO.show("board", { replace: true });
  });

  HO.onShow("setup", function () {
    if (state && !state.over && state.log.length) { HO.show("board", { replace: true }); return; }
    renderSetup();
  });

  /* ---------- TAHTA ---------- */
  function owners() {
    var o = {};
    Object.keys(state.owners).forEach(function (r) { o[r] = state.players[state.owners[r]].pawn; });
    return o;
  }

  function renderBoard() {
    var p = state.players[state.turn];
    $("turnBar").innerHTML = HO.pawnImg(p.pawn, "sm") + '<div><small>Sıra</small><b>' + esc(p.name) + '</b></div>' +
      '<div class="goal"><small>Hedef</small><b>' + state.target + ' puan</b></div>';
    $("boardMap").innerHTML = HO.renderMap({ owners: owners(), highlight: region });
    var max = state.target;
    $("scoreList").innerHTML = state.players.map(function (pl, i) {
      var regs = HO.REGIONS.filter(function (r) { return state.owners[r.id] === i; }).map(function (r) { return r.name; });
      return '<li class="' + (i === state.turn ? "now" : "") + '">' + HO.pawnImg(pl.pawn, "xs") +
        '<div class="sc"><div class="row"><b>' + esc(pl.name) + '</b><span>' + pl.score + '</span></div>' +
        '<div class="bar"><i style="width:' + Math.min(100, pl.score / max * 100) + '%;background:' + HO.pawnById(pl.pawn).color + '"></i></div>' +
        (regs.length ? '<small>' + esc(regs.join(", ")) + '</small>' : '') + '</div></li>';
    }).join("");
    renderPick();
  }

  function renderPick() {
    if (!region) { $("regionPick").innerHTML = '<p class="hint">' + esc(state.players[state.turn].name) + ', haritadan bir bölge seç.</p>'; return; }
    var r = HO.regionById(region);
    $("regionPick").innerHTML = '<h3 style="--c:' + r.color + '"><span class="dot"></span>' + esc(r.name) + ' Bölgesi</h3>' +
      '<p class="hint">Zorluk seç:</p><div class="diffs">' +
      HO.DIFFS.map(function (d) {
        var left = HO.Game.remaining(state, HO.GAME_CARDS, region, d.id);
        return '<button class="diff ' + d.id + '" data-d="' + d.id + '"' + (left ? "" : " disabled") + '><b>' + d.name + '</b><span>' + d.points + ' puan</span><small>' + (left ? left + " kart" : "kart kalmadı") + '</small></button>';
      }).join("") + '</div>';
  }

  function pickRegion(id) { region = id; renderBoard(); }
  $("boardMap").addEventListener("click", function (e) {
    var g = e.target.closest(".region, .owner"); if (g) pickRegion(g.dataset.region);
  });
  $("boardMap").addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("region")) { e.preventDefault(); pickRegion(e.target.dataset.region); }
  });
  $("regionPick").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-d]"); if (!b || b.disabled) return;
    var c = HO.Game.drawCard(state, HO.GAME_CARDS, region, b.dataset.d);
    if (c) openCard(c);
  });
  $("quitGame").addEventListener("click", function () {
    if (HO.confirmTwice($("quitGame"), "Puanlar silinecek. Emin misin?")) { state = null; HO.show("home"); }
  });
  HO.onShow("board", function () { if (!state) { HO.show("setup", { replace: true }); return; } renderBoard(); });

  /* ---------- SORU KARTI ---------- */
  function openCard(c) {
    current = c;
    var r = HO.regionById(c.region), d = HO.DIFFS.find(function (x) { return x.id === c.difficulty; });
    var p = state.players[state.turn];
    $("cardBox").style.setProperty("--c", r.color);
    $("cardBox").innerHTML =
      '<div class="card-head"><span>' + esc(r.name) + '</span><span>' + esc(HO.SUBJECTS[c.subject]) + '</span><span>' + d.name + ' · ' + d.points + ' puan</span></div>' +
      '<div class="card-map">' + HO.renderMap({ mini: true, highlight: c.region, places: c.il }) +
        '<div><small>' + esc(r.name) + ' Bölgesi</small><b>' + esc(c.place || "Bölgenin geneli") + '</b></div></div>' +
      '<div class="card-who">' + HO.pawnImg(p.pawn, "xs") + '<b>' + esc(p.name) + '</b></div>' +
      (state.timer ? '<div class="timer"><i id="tbar"></i><span id="tnum">' + state.timer + '</span></div>' : '') +
      '<p class="q" id="cardQ">' + esc(c.q) + '</p>' +
      '<div class="opts">' + c.options.map(function (o, i) {
        return '<button class="opt" data-i="' + i + '"><span class="L">' + HO.LETTERS[i] + '</span><span>' + esc(o) + '</span></button>';
      }).join("") + '</div><div id="cardFoot"></div>';
    var dlg = $("cardDlg");
    if (!dlg.open) dlg.showModal();
    if (state.timer) startTimer();
  }

  function startTimer() {
    var t0 = Date.now(), total = state.timer * 1000;
    clearInterval(timerId);
    timerId = setInterval(function () {
      var left = Math.max(0, total - (Date.now() - t0));
      var bar = $("tbar"), num = $("tnum");
      if (bar) bar.style.width = (left / total * 100) + "%";
      if (num) num.textContent = Math.ceil(left / 1000);
      if (left <= 0) finish(-1);
    }, 200);
  }

  function finish(choice) {
    clearInterval(timerId);
    if (!current) return;
    var c = current, res = HO.Game.answer(state, c, choice, HO.GAME_CARDS);
    current = null;
    if (!res) return;
    document.querySelectorAll("#cardBox .opt").forEach(function (b) {
      var i = +b.dataset.i; b.disabled = true;
      if (i === c.answer) b.classList.add("right");
      else if (i === choice) b.classList.add("wrong");
    });
    var p = state.players[res.player], r = HO.regionById(c.region);
    var head = choice === -1 ? "Süre doldu." : res.correct ? "Doğru! +" + res.points + " puan" : "Yanlış.";
    var extra = res.ownerChanged ? '<p class="own">' + HO.pawnImg(p.pawn, "xs") + esc(p.name) + ' artık ' + esc(r.name) + ' bölgesinin sahibi!</p>' : "";
    $("cardFoot").innerHTML = '<div class="fb ' + (res.correct ? "ok" : "no") + '"><b>' + head + '</b>' +
      (c.explain ? '<p>' + esc(c.explain) + '</p>' : '') + extra + '</div>' +
      '<button class="primary" id="cardNext">' + (res.winner !== null ? "Kazananı gör" : "Devam") + '</button>';
    $("cardNext").focus();
  }

  $("cardBox").addEventListener("click", function (e) {
    var o = e.target.closest(".opt");
    if (o && !o.disabled) { finish(+o.dataset.i); return; }
    if (e.target.id === "cardNext") {
      $("cardDlg").close();
      region = null;
      if (state.over) HO.show("winner", { replace: true }); else renderBoard();
    }
  });
  $("cardDlg").addEventListener("cancel", function (e) { e.preventDefault(); }); // Esc ile kart kapanmasın

  /* ---------- KAZANAN ---------- */
  HO.winText = function (g) { // g: oyun durumu ya da çevrimiçi görünümdeki game
    var w = g.players[g.winner], ws = (g.winners || []).map(function (i) { return esc(g.players[i].name); });
    var title = ws.length > 1 ? ws.slice(0, -1).join(", ") + " ve " + ws[ws.length - 1] + " berabere kazandı!" : esc(w.name) + " kazandı!";
    return '<h2>' + title + '</h2><p class="lead">' + (g.outOfCards ? "Kartlar bitti. En yüksek puan: " + w.score + "." : w.score + " puanla hedefe ilk ulaşan oldu.") + '</p>';
  };
  HO.onShow("winner", function () {
    if (!state || !state.over) { HO.show("setup", { replace: true }); return; }
    var w = state.players[state.winner];
    var rank = state.players.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { return b.p.score - a.p.score; });
    $("winBox").innerHTML = '<div class="win-pawn">' + HO.pawnImg(w.pawn, "xl") + '</div>' +
      '<div>' + HO.winText(state) +
      '<ol class="scores final">' + rank.map(function (x) {
        return '<li>' + HO.pawnImg(x.p.pawn, "xs") + '<div class="sc"><div class="row"><b>' + esc(x.p.name) + '</b><span>' + x.p.score + '</span></div></div></li>';
      }).join("") + '</ol>' +
      '<div class="actions"><button class="primary" id="again">Aynı oyuncularla yeniden oyna</button><button class="ghost" data-go="home">Ana sayfa</button></div></div>' +
      '<div class="win-map">' + HO.renderMap({ owners: owners() }) + '</div>';
  });
  document.addEventListener("click", function (e) {
    if (e.target.id === "again") {
      state = HO.Game.create({ players: state.players.map(function (p) { return { name: p.name, pawn: p.pawn }; }), target: state.target, timer: state.timer });
      region = null; HO.show("board", { replace: true });
    }
  });
})();
