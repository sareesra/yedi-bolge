(function () {
  var A = HO.Adaptive;
  function q(id, sub, diff) { return { id: id, subtopic: sub, difficulty: diff, options: ["a", "b", "c", "d", "e"], answer: 0 }; }
  var QS = [];
  ["s1", "s2"].forEach(function (s) {
    ["kolay", "orta", "zor"].forEach(function (d) {
      for (var i = 0; i < 4; i++) QS.push(q(s + d + i, s, d));
    });
  });

  test("yeni alt başlığın ağırlığı yanlışlarla artar, doğrularla azalır", function () {
    var fresh = A.weight(undefined);
    var bad = A.weight({ c: 0, w: 4, level: 0, streak: 0, last: [0, 0, 0, 0] });
    var good = A.weight({ c: 4, w: 0, level: 2, streak: 0, last: [1, 1, 1, 1] });
    ok(bad > fresh, "yanlış ağırlığı artırır");
    ok(good < fresh, "doğru ağırlığı azaltır");
  });

  test("son 5'in 4'ü doğruysa ağırlık 0.4 (öğrenildi)", function () {
    eq(A.weight({ c: 5, w: 3, level: 2, streak: 0, last: [1, 0, 1, 1, 1] }), 0.4);
  });

  test("ilk soru orta zorlukta gelir", function () {
    var p = A.emptyProgress();
    eq(A.next(p, QS, function () { return 0; }).difficulty, "orta");
  });

  test("iki doğru zorluğu artırır, bir yanlış düşürür", function () {
    var p = A.emptyProgress();
    A.record(p, QS[4], true); A.record(p, QS[5], true); // s1 orta x2
    eq(p.stats.s1.level, 2);
    A.record(p, QS[8], false);
    eq(p.stats.s1.level, 1);
    A.record(p, QS[6], false);
    eq(p.stats.s1.level, 0);
    A.record(p, QS[0], false);
    eq(p.stats.s1.level, 0);
  });

  test("zorlanılan alt başlık daha sık seçilir", function () {
    var p = A.emptyProgress();
    for (var i = 0; i < 6; i++) A.record(p, QS[i % 4], false); // s1'de 6 yanlış
    for (i = 0; i < 6; i++) A.record(p, QS[12 + (i % 4)], true); // s2'de 6 doğru
    p.retry = [];
    var n = 0, seed = 1;
    function rng() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (i = 0; i < 400; i++) if (A.next(p, QS, rng).subtopic === "s1") n++;
    ok(n > 300, "s1 seçilme sayısı: " + n);
  });

  test("yanlış yapılan soru 3 soru sonra tekrar sorulur", function () {
    var p = A.emptyProgress(), r0 = function () { return 0; };
    var wrong = QS[4];
    A.record(p, wrong, false);
    A.record(p, QS[13], true); A.record(p, QS[14], true);
    A.record(p, QS[15], true);
    eq(A.next(p, QS, r0).id, wrong.id);
  });

  test("son 8 soru hemen tekrar gelmez", function () {
    var p = A.emptyProgress(), r0 = function () { return 0; };
    var seen = {};
    for (var i = 0; i < 4; i++) {
      var n = A.next(p, QS.filter(function (x) { return x.subtopic === "s1"; }), r0);
      ok(!seen[n.id], "tekrar: " + n.id); seen[n.id] = true;
      A.record(p, n, true); p.stats.s1.level = 1; p.stats.s1.streak = 0;
    }
  });

  test("rapor yüzde ve durum verir", function () {
    var p = A.emptyProgress();
    A.record(p, QS[0], false); A.record(p, QS[1], false); A.record(p, QS[2], true);
    var r = A.report(p, [{ id: "s1", name: "Bir" }, { id: "s2", name: "İki" }]);
    eq(r[0].pct, 33); eq(r[0].status, "zorlanıyorsun"); eq(r[0].total, 3);
    eq(r[1].total, 0); eq(r[1].status, "az çözüldü");
  });
})();
