(function () {
  function checkQuestion(q, where) {
    ok(typeof q.q === "string" && q.q.length > 5, where + ": soru metni yok");
    ok(Array.isArray(q.options) && q.options.length === 5, where + ": 5 şık olmalı");
    ok(q.answer >= 0 && q.answer <= 4 && Math.floor(q.answer) === q.answer, where + ": cevap 0-4 olmalı");
    ok(["kolay", "orta", "zor"].indexOf(q.difficulty) >= 0, where + ": zorluk");
    ok(new Set(q.options).size === 5, where + ": şıklar farklı olmalı");
  }

  test("oyun kartları: her bölge ve zorlukta en az 6 kart, şekil doğru, id benzersiz", function () {
    var C = HO.GAME_CARDS || [], ids = {};
    C.forEach(function (c) {
      checkQuestion(c, c.id);
      ok(HO.regionById(c.region), c.id + ": bölge");
      ok(HO.SUBJECTS[c.subject], c.id + ": ders");
      ok(!ids[c.id], "tekrarlanan id " + c.id); ids[c.id] = 1;
      ok(Array.isArray(c.il), c.id + ": il listesi yok");
      c.il.forEach(function (n) {
        var i = HO.MAP.provinces.indexOf(n);
        ok(i >= 0, c.id + ": bilinmeyen il " + n);
        ok(HO.MAP.cells.some(function (x) { return x.p === i && x.r === c.region; }), c.id + ": " + n + " bu bölgede değil");
      });
      ok(!c.il.length || c.place, c.id + ": yer adı yok");
    });
    HO.REGIONS.forEach(function (r) {
      HO.DIFFS.forEach(function (d) {
        var n = C.filter(function (c) { return c.region === r.id && c.difficulty === d.id; }).length;
        ok(n >= 6, r.id + "/" + d.id + ": " + n + " kart");
      });
    });
  });

  test("MEB kitabından gelen her alt başlıkta en az 6 soru ve kitap sayfası var", function () {
    Object.keys(HO.CURRICULUM).forEach(function (s) {
      if (HO.SAMPLE[s]) return;
      Object.keys(HO.CURRICULUM[s]).forEach(function (g) {
        ok(HO.CURRICULUM[s][g].length > 0, s + " " + g + ": ünite yok");
        HO.CURRICULUM[s][g].forEach(function (u) { u.topics.forEach(function (t) { t.subtopics.forEach(function (st) {
          var qs = HO.LEARN_QUESTIONS.filter(function (q) { return q.subtopic === st.id; });
          ok(qs.length >= 6, st.id + ": " + qs.length + " soru");
          qs.forEach(function (q) { ok(q.page > 0, q.id + ": sayfa yok"); });
        }); }); });
      });
    });
  });

  test("öğrenme soruları: şekil doğru, alt başlıklar müfredatta var", function () {
    var subs = {};
    Object.keys(HO.CURRICULUM).forEach(function (s) {
      Object.keys(HO.CURRICULUM[s]).forEach(function (g) {
        HO.CURRICULUM[s][g].forEach(function (u) { u.topics.forEach(function (t) { t.subtopics.forEach(function (st) { subs[st.id] = t.id; }); }); });
      });
    });
    var ids = {};
    HO.LEARN_QUESTIONS.forEach(function (q) {
      checkQuestion(q, q.id);
      ok(subs[q.subtopic] === q.topic, q.id + ": alt başlık/konu eşleşmiyor");
      ok(!q.region || HO.regionById(q.region), q.id + ": bölge");
      ok(!ids[q.id], "tekrarlanan id " + q.id); ids[q.id] = 1;
    });
  });
})();
