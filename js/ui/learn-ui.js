/* Öğrenme modu: profil, ders, sınıf, konu, soru ve "zorlandığın konular" ekranları. */
(function () {
  var HO = window.HO, $ = HO.$, esc = HO.esc, A = HO.Adaptive;
  var DEMO = "Jüri gösterimi";
  var L = { view: "profile", profile: null, subject: null, grade: null, topic: null, q: null, answered: false };
  var progress = null;

  function profiles() { return HO.store.get("yb.profiles", []); }
  function saveProgress() { HO.store.set("yb.p." + L.profile, progress); }
  function loadProgress(name) { return HO.store.get("yb.p." + name, null) || A.emptyProgress(); }

  // Jüri için örnek geçmiş: bazı alt başlıklarda zorlanmış bir öğrenci
  function demoProgress() {
    var p = A.emptyProgress();
    var patterns = [[0, 0, 1, 0, 0], [1, 1, 1, 1, 1], [0, 1, 0], [1, 1, 0, 1], [1, 0, 1, 1, 1]];
    Object.keys(HO.CURRICULUM).forEach(function (s) {
      var subs = [];
      (HO.CURRICULUM[s][9] || []).forEach(function (u) { u.topics.forEach(function (t) { subs = subs.concat(t.subtopics); }); });
      subs.slice(0, 5).forEach(function (st, k) {
        var qs = HO.LEARN_QUESTIONS.filter(function (q) { return q.subtopic === st.id; });
        if (qs.length) patterns[k].forEach(function (ok, i) { A.record(p, qs[i % qs.length], !!ok); });
      });
    });
    p.retry = []; p.recent = [];
    return p;
  }

  function choose(name) {
    name = (name || "").trim();
    if (!name) return;
    var ps = profiles();
    if (ps.indexOf(name) < 0) {
      ps.push(name); HO.store.set("yb.profiles", ps);
      if (name === DEMO) HO.store.set("yb.p." + DEMO, demoProgress());
    }
    L.profile = name; progress = loadProgress(name);
    go("subject");
  }

  function units() { return (HO.CURRICULUM[L.subject] || {})[L.grade] || []; }
  function topicsAll() { var t = []; units().forEach(function (u) { t = t.concat(u.topics); }); return t; }
  function pool() {
    return HO.LEARN_QUESTIONS.filter(function (q) {
      return q.subject === L.subject && q.grade === L.grade && (L.topic === "all" || q.topic === L.topic);
    });
  }
  function subtopicsOf(topicId) {
    var out = [];
    topicsAll().forEach(function (t) { if (topicId === "all" || t.id === topicId) out = out.concat(t.subtopics); });
    return out;
  }

  function crumbs() {
    var c = ['<button data-v="profile">' + esc(L.profile || "Profil") + '</button>'];
    if (L.subject) c.push('<button data-v="subject">' + HO.SUBJECTS[L.subject] + ' · ' + L.grade + '. sınıf</button>');
    if (L.topic && L.view === "quiz") {
      var t = L.topic === "all" ? "Karışık" : topicsAll().find(function (x) { return x.id === L.topic; }).name;
      c.push('<button data-v="topics">' + esc(t) + '</button>');
    }
    return '<nav class="crumbs" aria-label="Konum">' + c.join('<span>›</span>') + '</nav>';
  }

  function bars(list) {
    return '<ul class="bars">' + list.map(function (r) {
      var cls = r.status === "zorlanıyorsun" ? "bad" : r.status === "gelişiyor" ? "mid" : r.status === "iyi" ? "good" : "none";
      return '<li class="' + cls + '"><div class="row"><span>' + esc(r.name) + '</span><b>' + (r.pct === null ? "–" : "%" + r.pct) + '</b></div>' +
        '<div class="bar"><i style="width:' + (r.pct || 0) + '%"></i></div><small>' + r.status + (r.total ? " · " + r.total + " soru" : "") + '</small></li>';
    }).join("") + '</ul>';
  }

  /* ---------- GÖRÜNÜMLER ---------- */
  var views = {
    profile: function () {
      var ps = profiles();
      return '<h2>Öğrenme modu</h2><p class="lead">Kimin çalıştığını seç. İlerlemen bu bilgisayarda, senin adınla saklanır.</p>' +
        '<div class="profiles">' + ps.map(function (n) { return '<button class="prof" data-p="' + esc(n) + '">' + esc(n) + '</button>'; }).join("") +
        (ps.indexOf(DEMO) < 0 ? '<button class="prof demo" data-p="' + DEMO + '">' + DEMO + '<small>Örnek bir geçmişle dolu gelir</small></button>' : '') + '</div>' +
        '<form class="newprof" id="newProf"><label for="profName">Yeni öğrenci</label><input id="profName" maxlength="20" placeholder="Adın" autocomplete="off"><button class="primary">Başla</button></form>';
    },
    subject: function () {
      var grades = [9, 10, 11, 12];
      return crumbs() + '<h2>Ne çalışmak istiyorsun?</h2>' +
        '<div class="subjects">' + Object.keys(HO.SUBJECTS).map(function (s) {
          return '<button class="subj ' + s + (L.subject === s ? " on" : "") + '" data-s="' + s + '"><b>' + HO.SUBJECTS[s] + '</b></button>';
        }).join("") + '</div>' +
        (L.subject ? '<h3>Kaçıncı sınıfsın?</h3><div class="chips">' + grades.map(function (g) {
          var has = (HO.CURRICULUM[L.subject] || {})[g];
          return '<button data-g="' + g + '"' + (has ? "" : " disabled") + '>' + g + '. sınıf' + (has ? "" : "<small>yakında</small>") + '</button>';
        }).join("") + '</div>' : "") +
        '<div class="actions"><button class="ghost" data-v="report">Zorlandığın konular</button></div>';
    },
    topics: function () {
      var tops = topicsAll();
      return crumbs() + '<h2>Konu seç</h2>' +
        (HO.SAMPLE[L.subject] ? '<p class="hint">Örnek içerik: Konular MEB kitabına göre güncellenecek.</p>' : '<p class="hint">Konular ve sorular MEB ' + L.grade + '. sınıf ders kitabına göre hazırlandı.</p>') +
        units().map(function (u) {
          return '<h3>' + esc(u.name) + '</h3><div class="topics">' + u.topics.map(function (t) {
            var rep = A.report(progress, t.subtopics), done = rep.filter(function (r) { return r.total; });
            var pct = done.length ? Math.round(done.reduce(function (a, r) { return a + r.pct; }, 0) / done.length) : null;
            return '<button class="topic" data-t="' + t.id + '"><b>' + esc(t.name) + '</b><small>' +
              t.subtopics.map(function (s) { return esc(s.name); }).join(" · ") + '</small>' +
              '<span class="pct">' + (pct === null ? "Başlanmadı" : "Başarı %" + pct) + '</span></button>';
          }).join("") + '</div>';
        }).join("") +
        (tops.length > 1 ? '<div class="actions"><button class="primary" data-t="all">Tüm konulardan karışık çalış</button></div>' : '');
    },
    quiz: function () {
      var q = L.q;
      if (!q) return crumbs() + '<p>Bu konuda henüz soru yok.</p>';
      var r = q.region && HO.regionById(q.region);
      var d = HO.DIFFS.find(function (x) { return x.id === q.difficulty; });
      return crumbs() + '<div class="quiz-grid"><div class="card learn-card">' +
        '<div class="card-head"><span>' + esc(subName(q.subtopic)) + '</span><span>' + d.name + '</span></div>' +
        '<p class="q">' + esc(q.q) + '</p><div class="opts">' + q.options.map(function (o, i) {
          return '<button class="opt" data-i="' + i + '"><span class="L">' + HO.LETTERS[i] + '</span><span>' + esc(o) + '</span></button>';
        }).join("") + '</div><div id="learnFoot"></div></div>' +
        '<aside>' + (r ? '<div class="mini"><small>Bu soru ' + esc(r.name) + ' bölgesiyle ilgili</small>' + HO.renderMap({ mini: true, highlight: r.id }) + '</div>' : '') +
        '<h3>Bu konudaki durumun</h3>' + bars(A.report(progress, subtopicsOf(L.topic))) + '</aside></div>';
    },
    report: function () {
      var html = crumbs() + '<h2>Zorlandığın konular</h2><p class="lead">Kırmızı başlıklardan daha sık soru gelir. Başarın arttıkça o başlık seyrekleşir.</p>';
      var any = false;
      Object.keys(HO.CURRICULUM).forEach(function (s) {
        Object.keys(HO.CURRICULUM[s]).forEach(function (g) {
          var subs = [];
          HO.CURRICULUM[s][g].forEach(function (u) { u.topics.forEach(function (t) { subs = subs.concat(t.subtopics); }); });
          var rep = A.report(progress, subs).filter(function (r) { return r.total; })
            .sort(function (a, b) { return a.pct - b.pct; });
          if (!rep.length) return;
          any = true;
          html += '<h3>' + HO.SUBJECTS[s] + ' · ' + g + '. sınıf</h3>' + bars(rep);
        });
      });
      if (!any) html += '<p class="hint">Henüz soru çözmedin. Bir konu seçip başla, durumun burada görünecek.</p>';
      return html + '<div class="actions"><button class="ghost" id="resetProg">İlerlememi sıfırla</button></div>';
    }
  };

  function subName(id) {
    var n = id;
    Object.keys(HO.CURRICULUM).forEach(function (s) { Object.keys(HO.CURRICULUM[s]).forEach(function (g) {
      HO.CURRICULUM[s][g].forEach(function (u) { u.topics.forEach(function (t) { t.subtopics.forEach(function (st) { if (st.id === id) n = st.name; }); }); });
    }); });
    return n;
  }

  function render() { $("learnBody").innerHTML = views[L.view](); }
  function snap() { return { s: "learn", v: L.view, subject: L.subject, grade: L.grade, topic: L.topic }; }
  // Görünüm değiştir ve tarayıcı geçmişine ekle (geri tuşu bir önceki adıma döner)
  function go(view) { L.view = view; render(); HO.nav.push(snap()); }
  HO.onPop("learn", function (st) {
    if (!st.v || !L.profile) { HO.onShowLearn(); return; }
    L.subject = st.subject; L.grade = st.grade; L.topic = st.topic;
    if (st.v === "quiz") { L.q = A.next(progress, pool()); L.answered = false; }
    L.view = st.v; render();
  });

  function nextQuestion() {
    L.q = A.next(progress, pool()); L.answered = false;
    if (L.view === "quiz") render(); else go("quiz");   // sonraki soru geçmişe eklenmez
  }

  $("learnBody").addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.dataset.p) { choose(t.dataset.p); return; }
    if (t.dataset.v) {
      if (t.dataset.v === "profile") { L.subject = null; L.topic = null; }
      if (t.dataset.v === "report" && !L.profile) return;
      go(t.dataset.v); return;
    }
    if (t.dataset.s) { L.subject = t.dataset.s; render(); HO.nav.replace(snap()); return; }
    if (t.dataset.g) { L.grade = +t.dataset.g; go("topics"); return; }
    if (t.dataset.t) { L.topic = t.dataset.t; nextQuestion(); return; }
    if (t.classList.contains("opt") && !L.answered) {
      L.answered = true;
      var q = L.q, choice = +t.dataset.i, ok = choice === q.answer;
      A.record(progress, q, ok); saveProgress();
      document.querySelectorAll("#learnBody .opt").forEach(function (b) {
        var i = +b.dataset.i; b.disabled = true;
        if (i === q.answer) b.classList.add("right"); else if (i === choice) b.classList.add("wrong");
      });
      $("learnFoot").innerHTML = '<div class="fb ' + (ok ? "ok" : "no") + '"><b>' + (ok ? "Doğru!" : "Yanlış. Doğru cevap: " + HO.LETTERS[q.answer]) + '</b><p>' + esc(q.explain) + '</p>' +
        (q.page ? '<p class="hint">Ders kitabı, sayfa ' + (+q.page) + '</p>' : '') +
        (ok ? "" : '<p class="hint">Bu soruyu birkaç soru sonra tekrar soracağım.</p>') + '</div>' +
        '<div class="actions"><button class="primary" id="nextQ">Sonraki soru</button><button class="ghost" data-v="report">Durumumu gör</button></div>';
      var aside = document.querySelector("#learnBody .quiz-grid aside .bars");
      if (aside) aside.outerHTML = bars(A.report(progress, subtopicsOf(L.topic)));
      $("nextQ").focus();
      return;
    }
    if (t.id === "nextQ") { nextQuestion(); return; }
    if (t.id === "resetProg" && HO.confirmTwice(t, "Bütün ilerlemen silinecek. Emin misin?")) {
      progress = L.profile === DEMO ? demoProgress() : A.emptyProgress(); saveProgress(); render();
    }
  });
  $("learnBody").addEventListener("submit", function (e) {
    if (e.target.id === "newProf") { e.preventDefault(); choose($("profName").value); }
  });

  HO.onShowLearn = function () {
    if (!L.profile) L.view = "profile";
    else if (L.view === "quiz" && L.answered) L.view = "topics";
    render();
    HO.nav.replace(snap());
  };
  HO.onShow("learn", HO.onShowLearn);
})();
