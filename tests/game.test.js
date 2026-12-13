(function () {
  var G = HO.Game;
  function card(id, region, difficulty) {
    return { id: id, region: region, difficulty: difficulty, subject: "tarih", q: "?", options: ["a", "b", "c", "d", "e"], answer: 2 };
  }
  var CARDS = [card("m1", "marmara", "kolay"), card("m2", "marmara", "kolay"), card("e1", "ege", "zor"), card("e2", "ege", "orta")];
  function players(n) {
    var ids = ["zeybek", "yoruk", "seymen", "kalpakli", "salvarli", "karadenizli", "kilickalkan"];
    var out = [];
    for (var i = 0; i < n; i++) out.push({ name: "O" + i, pawn: ids[i] });
    return out;
  }
  var rng0 = function () { return 0; };

  test("puanlar: kolay 10, orta 15, zor 20", function () {
    eq(G.points("kolay"), 10); eq(G.points("orta"), 15); eq(G.points("zor"), 20);
  });

  test("oyun 2-7 oyuncu ister", function () {
    throws(function () { G.create({ players: players(1) }); });
    throws(function () { G.create({ players: players(7).concat([{ name: "x", pawn: "sekizinci" }]) }); });
    eq(G.create({ players: players(2) }).players.length, 2);
    eq(G.create({ players: players(4) }).players.length, 4);
    eq(G.create({ players: players(7) }).players.length, 7);
  });

  test("aynı piyon iki oyuncuya verilemez", function () {
    var ps = players(4); ps[1].pawn = ps[0].pawn;
    throws(function () { G.create({ players: ps }); });
  });

  test("boş isim 'Oyuncu N' olur, varsayılan hedef 100 ve süre 45", function () {
    var ps = players(4); ps[2].name = "  ";
    var s = G.create({ players: ps });
    eq(s.players[2].name, "Oyuncu 3"); eq(s.target, 100); eq(s.timer, 45);
  });

  test("aynı kart bir oyunda iki kez çıkmaz, deste bitince null", function () {
    var s = G.create({ players: players(4) });
    var a = G.drawCard(s, CARDS, "marmara", "kolay", rng0);
    G.answer(s, a, 0);
    var b = G.drawCard(s, CARDS, "marmara", "kolay", rng0);
    ok(a.id !== b.id, "farklı kart");
    G.answer(s, b, 0);
    eq(G.remaining(s, CARDS, "marmara", "kolay"), 0);
    eq(G.drawCard(s, CARDS, "marmara", "kolay", rng0), null);
  });

  test("doğru cevap puan ve bölge puanı verir, sıra geçer", function () {
    var s = G.create({ players: players(4) });
    var c = G.drawCard(s, CARDS, "ege", "zor", rng0);
    var r = G.answer(s, c, 2);
    eq(r.correct, true); eq(r.points, 20);
    eq(s.players[0].score, 20); eq(s.players[0].regions.ege, 20);
    eq(s.owners.ege, 0); eq(s.turn, 1);
  });

  test("yanlış cevap ve süre bitimi (choice -1) puan vermez", function () {
    var s = G.create({ players: players(4) });
    var r = G.answer(s, G.drawCard(s, CARDS, "ege", "zor", rng0), 0);
    eq(r.correct, false); eq(r.points, 0); eq(s.players[0].score, 0); eq(s.owners.ege, undefined);
    r = G.answer(s, G.drawCard(s, CARDS, "ege", "orta", rng0), -1);
    eq(r.correct, false); eq(s.turn, 2);
  });

  test("bölgeyi ancak daha fazla puanla alır, eşitlikte sahip kalır", function () {
    var s = G.create({ players: players(4) });
    var cs = [card("a", "ege", "orta"), card("b", "ege", "orta"), card("c", "ege", "zor")];
    G.answer(s, cs[0], 2);            // O0: ege 15
    var r = G.answer(s, cs[1], 2);    // O1: ege 15 (eşit)
    eq(r.ownerChanged, false); eq(s.owners.ege, 0);
    s.turn = 1;
    r = G.answer(s, cs[2], 2);        // O1: ege 35
    eq(r.ownerChanged, true); eq(s.owners.ege, 1);
  });

  test("aynı kart iki kez cevaplanamaz (süre ve tıklama aynı anda)", function () {
    var s = G.create({ players: players(4) });
    var c = G.drawCard(s, CARDS, "ege", "zor", rng0);
    G.answer(s, c, 2);
    var r = G.answer(s, c, 2);
    eq(r, null); eq(s.players[0].score, 20); eq(s.turn, 1);
  });

  test("hedefe ulaşan kazanır, oyun biter", function () {
    var s = G.create({ players: players(4), target: 30 });
    var cs = [];
    for (var i = 0; i < 9; i++) cs.push(card("z" + i, "ege", "zor"));
    var r;
    for (i = 0; i < 5; i++) r = G.answer(s, cs[i], 2); // O0 20, O1 20, O2 20, O3 20, O0 40
    eq(r.winner, 0); eq(s.over, true);
    eq(G.answer(s, cs[6], 2), null);
  });

  test("kartlar bitince en çok puanı olan kazanır", function () {
    var s = G.create({ players: players(2), target: 100 });
    var cs = [card("k1", "ege", "kolay"), card("k2", "ege", "zor")];
    var r = G.answer(s, cs[0], 2, cs);
    eq(r.winner, null); eq(s.over, false);
    r = G.answer(s, cs[1], 2, cs);
    eq(r.winner, 1); eq(s.over, true); eq(s.outOfCards, true); eq(s.winners.length, 1);
  });

  test("kartlar bitince eşitlik: çok bölgesi olan kazanır, o da eşitse beraberlik", function () {
    var cs = [card("e1", "ege", "kolay"), card("e2", "akdeniz", "zor"), card("e3", "marmara", "kolay")];
    var s = G.create({ players: players(2), target: 100 });
    cs.forEach(function (c) { G.answer(s, c, 2, cs); }); // O0: 10+10, 2 bölge; O1: 20, 1 bölge
    eq(s.winner, 0); eq(s.winners.length, 1);
    var s2 = G.create({ players: players(2), target: 100 }), c2 = [cs[0], cs[2]];
    c2.forEach(function (c) { G.answer(s2, c, 2, c2); }); // 10-10, birer bölge
    eq(s2.over, true); eq(s2.winners.length, 2);
  });

  test("son kartla hedefe ulaşan, kart bitişiyle değil hedefle kazanır", function () {
    var s = G.create({ players: players(2), target: 20 }), cs = [card("h1", "ege", "zor")];
    G.answer(s, cs[0], 2, cs);
    eq(s.winner, 0); eq(s.outOfCards, false);
  });
})();
