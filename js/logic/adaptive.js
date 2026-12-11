/* Öğrenme modunun uyum kuralları (yapay zekâsız).
 * Her alt başlık için doğru/yanlış sayısı ve bir zorluk seviyesi tutulur.
 * Yanlış oranı yüksek alt başlıklar daha sık seçilir. */
(function () {
  var HO = window.HO = window.HO || {};
  var LEVELS = ["kolay", "orta", "zor"];
  var RECENT = 8, RETRY_AFTER = 3;

  function emptyProgress() { return { stats: {}, recent: [], retry: [], count: 0 }; }

  function stat(p, sub) {
    return p.stats[sub] || (p.stats[sub] = { c: 0, w: 0, level: 1, streak: 0, last: [] });
  }

  function weight(s) {
    if (!s) return 1 + 4 * 1 / 2;
    var total = s.c + s.w;
    var lastOk = s.last.filter(function (x) { return x; }).length;
    if (total >= 5 && s.last.length >= 5 && lastOk >= 4) return 0.4;
    return 1 + 4 * (s.w + 1) / (total + 2);
  }

  function record(p, q, correct) {
    var s = stat(p, q.subtopic);
    if (correct) {
      s.c++; s.streak++;
      if (s.streak >= 2) { s.level = Math.min(2, s.level + 1); s.streak = 0; }
      p.retry = p.retry.filter(function (r) { return r.id !== q.id; });
    } else {
      s.w++; s.streak = 0; s.level = Math.max(0, s.level - 1);
      if (!p.retry.some(function (r) { return r.id === q.id; })) p.retry.push({ id: q.id, due: p.count + 1 + RETRY_AFTER });
    }
    s.last.push(correct ? 1 : 0);
    if (s.last.length > 5) s.last.shift();
    p.recent.push(q.id);
    if (p.recent.length > RECENT) p.recent.shift();
    p.count++;
    return p;
  }

  function next(p, questions, rng) {
    rng = rng || Math.random;
    if (!questions.length) return null;
    var byId = {};
    questions.forEach(function (q) { byId[q.id] = q; });

    // 1) Vadesi gelen tekrar sorusu
    for (var i = 0; i < p.retry.length; i++) {
      var r = p.retry[i];
      if (r.due <= p.count && byId[r.id]) { p.retry.splice(i, 1); return byId[r.id]; }
    }

    // 2) Alt başlığı ağırlıklı rastgele seç
    var subs = [];
    questions.forEach(function (q) { if (subs.indexOf(q.subtopic) < 0) subs.push(q.subtopic); });
    var ws = subs.map(function (s) { return weight(p.stats[s]); });
    var sum = ws.reduce(function (a, b) { return a + b; }, 0), x = rng() * sum, sub = subs[subs.length - 1];
    for (i = 0; i < subs.length; i++) { x -= ws[i]; if (x < 0) { sub = subs[i]; break; } }

    // 3) Seviyeye en yakın zorlukta, yakında sorulmamış soru
    var level = p.stats[sub] ? p.stats[sub].level : 1;
    var inSub = questions.filter(function (q) { return q.subtopic === sub; });
    var fresh = inSub.filter(function (q) { return p.recent.indexOf(q.id) < 0; });
    var src = fresh.length ? fresh : inSub;
    var order = [level, level - 1, level + 1, level - 2, level + 2].filter(function (l) { return l >= 0 && l <= 2; });
    for (i = 0; i < order.length; i++) {
      var c = src.filter(function (q) { return q.difficulty === LEVELS[order[i]]; });
      if (c.length) return c[Math.floor(rng() * c.length)];
    }
    return src[Math.floor(rng() * src.length)];
  }

  function report(p, subtopics) {
    return subtopics.map(function (st) {
      var s = p.stats[st.id], total = s ? s.c + s.w : 0;
      var pct = total ? Math.round(s.c / total * 100) : null;
      var status = total < 3 ? "az çözüldü" : pct < 50 ? "zorlanıyorsun" : pct < 80 ? "gelişiyor" : "iyi";
      return { id: st.id, name: st.name, pct: pct, total: total, status: status };
    });
  }

  HO.Adaptive = { emptyProgress: emptyProgress, record: record, next: next, report: report, weight: weight, LEVELS: LEVELS };
})();
