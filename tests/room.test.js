(function () {
  var R = HO.Room;
  var PAWNS = ["zeybek", "yoruk", "seymen", "kalpakli", "salvarli", "karadenizli", "kilickalkan"];
  function lobby(n) {
    var room = R.create("Ev Sahibi");
    for (var i = 1; i < n; i++) R.join(room, "p" + i, "Oyuncu" + i);
    room.members.forEach(function (m, i) { R.act(room, m.id, { t: "pawn", pawn: PAWNS[i] }); });
    return room;
  }
  function started(n) { var r = lobby(n); R.act(r, "host", { t: "settings", timer: false }); eq(R.act(r, "host", { t: "start" }).ok, true); return r; }
  var rng0 = function () { return 0; };

  test("oda: katılma, aynı ad ve 7 kişi sınırı", function () {
    var r = R.create("Sare");
    ok(R.join(r, "a", "Mihrimah").ok);
    ok(R.join(r, "b", "mihrimah").error, "aynı ad kabul edilmemeli");
    ok(R.join(r, "c", "  ").error, "boş ad kabul edilmemeli");
    for (var i = 0; i < 5; i++) R.join(r, "x" + i, "O" + i);
    eq(r.members.length, 7);
    ok(R.join(r, "y", "Fazla").error, "8. kişi girmemeli");
  });

  test("oda: aynı piyonu iki kişi seçemez, oyunu sadece host başlatır", function () {
    var r = R.create("Sare"); R.join(r, "a", "Ali");
    ok(R.act(r, "host", { t: "pawn", pawn: "zeybek" }).ok);
    ok(R.act(r, "a", { t: "pawn", pawn: "zeybek" }).error);
    ok(R.act(r, "a", { t: "start" }).error);
    ok(R.act(r, "host", { t: "start" }).error, "piyonsuz oyuncu varken başlamamalı");
    var tek = lobby(1);
    ok(R.act(tek, "host", { t: "start" }).error, "tek kişiyle başlamamalı");
  });

  test("oda: 2 kişiyle oynanır, sıra ikisi arasında döner", function () {
    var r = started(2);
    ["host", "p1", "host"].forEach(function (who) {
      eq(R.current(r), who);
      ok(R.act(r, who, { t: "region", region: "ege" }).ok);
      ok(R.act(r, who, { t: "diff", d: "kolay" }, 0, rng0).ok);
      ok(R.act(r, who, { t: "answer", i: 0 }).ok);
      ok(R.act(r, who, { t: "next" }).ok);
    });
  });

  test("oda: 7 kişiyle başlar, tur yedinciden sonra başa döner", function () {
    var r = started(7);
    for (var i = 0; i < 7; i++) {
      eq(R.current(r), i ? "p" + i : "host");
      R.act(r, "host", { t: "skip" });
    }
    eq(R.current(r), "host");
  });

  test("oda: sırası olmayan oynayamaz, cevap kartı açılmadan gönderilmez", function () {
    var r = started(4);
    eq(R.current(r), "host");
    ok(R.act(r, "p1", { t: "region", region: "ege" }).error);
    ok(R.act(r, "host", { t: "answer", i: 0 }).error);
    ok(R.act(r, "host", { t: "region", region: "ege" }).ok);
    ok(R.act(r, "host", { t: "diff", d: "kolay" }, 0, rng0).ok);
    ok(r.card, "kart açılmalı");
  });

  test("oda: herkese giden görünümde cevap, cevaplanana kadar yok", function () {
    var r = started(4);
    R.act(r, "host", { t: "region", region: "marmara" }); R.act(r, "host", { t: "diff", d: "orta" }, 0, rng0);
    var v = R.view(r);
    eq(v.card.answer, undefined); eq(v.result, null);
    ok(JSON.stringify(v).indexOf('"answer"') < 0, "görünümde answer alanı olmamalı");
    R.act(r, "host", { t: "answer", i: r.card.answer });
    v = R.view(r);
    eq(v.result.correct, true); eq(v.result.points, 15); eq(v.game.players[0].score, 15);
  });

  test("oda: cevaptan sonra sıra geçer, cevaplayan devam ettirir", function () {
    var r = started(4);
    R.act(r, "host", { t: "region", region: "ege" }); R.act(r, "host", { t: "diff", d: "kolay" }, 0, rng0);
    R.act(r, "host", { t: "answer", i: (r.card.answer + 1) % 5 });
    eq(R.current(r), "p1");
    ok(R.act(r, "p2", { t: "next" }).error, "başkası devam ettirmemeli");
    ok(R.act(r, "host", { t: "next" }).ok);
    eq(r.card, null); eq(r.region, null);
  });

  test("oda: süre dolunca cevapsız sayılır", function () {
    var r = lobby(4); R.act(r, "host", { t: "start" });
    R.act(r, "host", { t: "region", region: "ege" }); R.act(r, "host", { t: "diff", d: "zor" }, 1000, rng0);
    eq(R.view(r, 1000).timeLeft, 45);
    eq(R.tick(r, 30000), false);
    eq(R.tick(r, 46000), true);
    eq(r.result.choice, -1); eq(r.result.correct, false);
  });

  test("oda: bağlantısı kopan aynı adla geri döner, host sırasını atlayabilir", function () {
    var r = started(4);
    R.leave(r, "host");
    var m = r.members[0]; eq(m.online, false);
    ok(R.join(r, "yeni", "ev sahibi").ok); eq(m.id, "yeni"); eq(m.online, true);
    eq(R.current(r), "yeni", "geri dönen oyuncu sırasını kaybetmemeli");
    ok(R.act(r, "yeni", { t: "region", region: "ege" }).ok);
    ok(R.join(r, "z", "Yabancı").error, "oyun başladıktan sonra yeni kişi girmemeli");
    var r2 = started(4);
    R.act(r2, "host", { t: "skip" }); eq(R.current(r2), "p1");
    ok(R.act(r2, "p1", { t: "skip" }).error);
  });

  test("oda: hedefe ulaşınca oyun biter", function () {
    var r = lobby(4); R.act(r, "host", { t: "settings", target: 60, timer: false }); R.act(r, "host", { t: "start" });
    var guard = 0;
    while (r.phase === "play" && guard++ < 200) {
      var id = R.current(r);
      var reg = HO.REGIONS[guard % 7].id;
      R.act(r, id, { t: "region", region: reg });
      if (!R.act(r, id, { t: "diff", d: "zor" }, 0, rng0).ok) { R.act(r, "host", { t: "skip" }); continue; }
      R.act(r, id, { t: "answer", i: id === "host" ? r.card.answer : (r.card.answer + 1) % 5 });
      R.act(r, "host", { t: "next" });
    }
    eq(r.phase, "over"); eq(r.game.winner, 0);
  });

  test("oda: bütün kartlar biterse oyun takılmaz, kazanan belli olur", function () {
    var r = lobby(7); R.act(r, "host", { t: "settings", target: 200, timer: false }); R.act(r, "host", { t: "start" });
    var n = 0;
    HO.REGIONS.forEach(function (reg) { HO.DIFFS.forEach(function (d) {
      while (HO.Game.remaining(r.game, HO.GAME_CARDS, reg.id, d.id)) {
        var id = R.current(r);
        R.act(r, id, { t: "region", region: reg.id }); R.act(r, id, { t: "diff", d: d.id }, 0, rng0);
        R.act(r, id, { t: "answer", i: id === "p3" && n < 30 ? r.card.answer : (r.card.answer + 1) % 5 });
        R.act(r, "host", { t: "next" }); n++;
      }
    }); });
    eq(n, HO.GAME_CARDS.length); eq(r.phase, "over"); eq(r.game.winner, 3); eq(R.view(r).game.outOfCards, true);
  });
})();
