/* Çevrimiçi oda kuralları. Odayı kuran cihaz (host) bu durumu tutar;
 * oyunculardan gelen her mesaj act() ile işlenir ve herkese view() gönderilir.
 * Ağa ve ekrana dokunmaz; HO.Game kurallarını kullanır.
 * Oyuncu mesajlarına güvenilmez: sırası olmayanın hamlesi yok sayılır. */
(function () {
  var HO = window.HO = window.HO || {};
  var MAX = 7, MIN = 2;

  function create(hostName) {
    return {
      phase: "lobby",                    // lobby | play | over
      members: [{ id: "host", name: clean(hostName) || "Oyuncu 1", pawn: null, online: true, host: true }],
      settings: { target: 100, timer: 45 },
      game: null,
      order: [],                         // oyun sırası: members id'leri
      region: null,                      // sıradaki oyuncunun seçtiği bölge
      card: null,                        // açık kart (tam hâli, cevap dahil: sadece hostta)
      result: null,                      // son cevabın sonucu
      deadline: 0,
      seq: 0                             // her değişiklikte artar
    };
  }

  function clean(s) { return String(s || "").replace(/\s+/g, " ").trim().slice(0, 18); }
  function member(room, id) { return room.members.find(function (m) { return m.id === id; }); }
  function err(msg) { return { error: msg }; }
  function changed(room) { room.seq++; return { ok: true }; }

  /* Odaya katıl. Aynı adla bağlantısı kopmuş biri varsa onun yerine geçer (yeniden bağlanma). */
  function join(room, id, name) {
    name = clean(name);
    if (!name) return err("Adını yaz.");
    var back = room.members.find(function (m) { return !m.online && m.name.toLocaleLowerCase("tr") === name.toLocaleLowerCase("tr"); });
    if (back) {
      var k = room.order.indexOf(back.id); if (k >= 0) room.order[k] = id;   // sıradaki yeri de yeni bağlantıya geçsin
      back.id = id; back.online = true; return changed(room);
    }
    if (room.phase !== "lobby") return err("Oyun başladı, artık yeni oyuncu katılamaz.");
    if (room.members.some(function (m) { return m.name.toLocaleLowerCase("tr") === name.toLocaleLowerCase("tr"); })) return err("Bu ad odada var, başka bir ad yaz.");
    if (room.members.length >= MAX) return err("Oda dolu (en fazla " + MAX + " oyuncu).");
    room.members.push({ id: id, name: name, pawn: null, online: true });
    return changed(room);
  }

  function leave(room, id) {
    var m = member(room, id); if (!m) return { ok: false };
    if (room.phase === "lobby") room.members.splice(room.members.indexOf(m), 1);
    else m.online = false;
    return changed(room);
  }

  function current(room) { return room.game ? room.order[room.game.turn] : null; }

  function start(room, now) {
    if (room.phase !== "lobby") return err("Oyun zaten başladı.");
    var ms = room.members;
    if (ms.length < MIN) return err("En az " + MIN + " oyuncu gerekiyor, şu an " + ms.length + " kişi var.");
    var noPawn = ms.find(function (m) { return !m.pawn; });
    if (noPawn) return err(noPawn.name + " henüz piyon seçmedi.");
    room.game = HO.Game.create({ players: ms.map(function (m) { return { name: m.name, pawn: m.pawn }; }), target: room.settings.target, timer: room.settings.timer });
    room.order = ms.map(function (m) { return m.id; });
    room.phase = "play"; room.region = null; room.card = null; room.result = null;
    return changed(room);
  }

  /* Bir oyuncunun hamlesi. msg.t: pawn | settings | start | region | diff | answer | next | skip */
  function act(room, id, msg, now, rng) {
    var m = member(room, id); if (!m || !msg) return err("Bilinmeyen oyuncu.");
    now = now || Date.now();
    switch (msg.t) {
      case "pawn":
        if (room.phase !== "lobby") return err("Oyun başladı.");
        if (msg.pawn === null) { m.pawn = null; return changed(room); }
        if (!HO.pawnById(msg.pawn)) return err("Böyle bir piyon yok.");
        if (room.members.some(function (o) { return o !== m && o.pawn === msg.pawn; })) return err("Bu piyonu başkası seçti.");
        m.pawn = msg.pawn; return changed(room);
      case "settings":
        if (!m.host || room.phase !== "lobby") return err("Ayarları sadece odayı kuran değiştirir.");
        if ([60, 100, 150, 200].indexOf(+msg.target) >= 0) room.settings.target = +msg.target;
        if (msg.timer !== undefined) room.settings.timer = msg.timer ? 45 : 0;
        return changed(room);
      case "start":
        if (!m.host) return err("Oyunu odayı kuran başlatır.");
        return start(room, now);
    }
    if (room.phase !== "play") return err("Oyun şu an oynanmıyor.");
    var mine = current(room) === id;
    switch (msg.t) {
      case "region":
        if (!mine || room.card) return err("Sıra sende değil.");
        if (!HO.regionById(msg.region)) return err("Böyle bir bölge yok.");
        room.region = msg.region; return changed(room);
      case "diff":
        if (!mine || room.card || !room.region) return err("Önce bölge seç.");
        var c = HO.Game.drawCard(room.game, HO.GAME_CARDS, room.region, msg.d, rng);
        if (!c) return err("Bu zorlukta kart kalmadı.");
        room.card = c; room.result = null;
        room.deadline = room.game.timer ? now + room.game.timer * 1000 : 0;
        return changed(room);
      case "answer":
        if (!mine || !room.card || room.result) return err("Şu an cevap verilemez.");
        var i = +msg.i;
        if (!(i >= 0 && i <= 4)) return err("Geçersiz şık.");
        return finish(room, i);
      case "next":
        // cevaptan sonra sıra zaten bir sonrakine geçtiği için: cevaplayan, sıradaki ya da host devam ettirebilir
        if (!room.result || !(mine || m.host || room.order[room.result.player] === id)) return err("Devam edilemez.");
        return next(room);
      case "skip":
        if (!m.host) return err("Sırayı sadece odayı kuran atlayabilir.");
        if (room.card && !room.result) return finish(room, -1);
        if (room.result) return next(room);
        room.game.turn = (room.game.turn + 1) % room.order.length; room.region = null;
        return changed(room);
    }
    return err("Bilinmeyen hamle.");
  }

  function finish(room, choice) {
    var c = room.card, res = HO.Game.answer(room.game, c, choice, HO.GAME_CARDS);
    if (!res) return err("Bu kart zaten cevaplandı.");
    room.result = { choice: choice, answer: c.answer, correct: res.correct, points: res.points, explain: c.explain || "",
      ownerChanged: res.ownerChanged, winner: res.winner, player: res.player };
    room.deadline = 0;
    return changed(room);
  }

  function next(room) {
    room.card = null; room.result = null; room.region = null;
    if (room.game.over) room.phase = "over";
    return changed(room);
  }

  /* Süre dolduysa cevapsız say. Host her saniye çağırır; bir şey değiştiyse true. */
  function tick(room, now) {
    if (room.phase === "play" && room.card && !room.result && room.deadline && now >= room.deadline) { finish(room, -1); return true; }
    return false;
  }

  /* Herkese gönderilen görünüm. Kartın doğru cevabı ancak cevaplandıktan sonra eklenir. */
  function view(room, now) {
    var g = room.game, c = room.card;
    return {
      seq: room.seq, phase: room.phase, settings: room.settings,
      members: room.members.map(function (m) { return { id: m.id, name: m.name, pawn: m.pawn, online: m.online, host: !!m.host }; }),
      order: room.order,
      game: g && { turn: g.turn, target: g.target, timer: g.timer, owners: g.owners, winner: g.winner, winners: g.winners, outOfCards: g.outOfCards,
        players: g.players.map(function (p) { return { name: p.name, pawn: p.pawn, score: p.score }; }),
        left: HO.REGIONS.reduce(function (o, r) {
          o[r.id] = HO.DIFFS.map(function (d) { return HO.Game.remaining(g, HO.GAME_CARDS, r.id, d.id); }); return o;
        }, {}) },
      region: room.region,
      card: c && { id: c.id, region: c.region, subject: c.subject, difficulty: c.difficulty, q: c.q, options: c.options, place: c.place, il: c.il },
      result: room.result,
      timeLeft: room.deadline ? Math.max(0, Math.round((room.deadline - (now || Date.now())) / 1000)) : 0
    };
  }

  HO.Room = { create: create, join: join, leave: leave, act: act, tick: tick, view: view, current: current, MIN: MIN, MAX: MAX };
})();
