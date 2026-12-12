/* Oyun modunun kuralları. Ekrana dokunmaz, sadece durumu değiştirir. */
(function () {
  var HO = window.HO = window.HO || {};
  var POINTS = { kolay: 10, orta: 15, zor: 20 };

  function create(opts) {
    var ps = opts.players || [];
    if (ps.length < 2 || ps.length > 6) throw new Error("Oyun 2 ile 6 oyuncu arasında oynanır.");
    var seen = {};
    ps.forEach(function (p) {
      if (!p.pawn) throw new Error("Her oyuncu bir piyon seçmeli.");
      if (seen[p.pawn]) throw new Error("Bir piyonu sadece bir oyuncu seçebilir.");
      seen[p.pawn] = true;
    });
    return {
      players: ps.map(function (p, i) {
        var name = (p.name || "").trim() || "Oyuncu " + (i + 1);
        return { name: name, pawn: p.pawn, score: 0, regions: {} };
      }),
      target: opts.target || 100,
      timer: opts.timer === undefined ? 45 : opts.timer,
      turn: 0,
      used: {},      // kart id -> true
      owners: {},    // bölge id -> oyuncu sırası
      over: false,
      winner: null,
      log: []
    };
  }

  function pool(state, cards, region, diff) {
    return cards.filter(function (c) { return c.region === region && c.difficulty === diff && !state.used[c.id]; });
  }

  function drawCard(state, cards, region, diff, rng) {
    var p = pool(state, cards, region, diff);
    if (!p.length) return null;
    return p[Math.floor((rng || Math.random)() * p.length)];
  }

  function remaining(state, cards, region, diff) { return pool(state, cards, region, diff).length; }

  /* choice: 0-4, süre biterse -1. Aynı kart ikinci kez gelirse null döner. */
  function answer(state, card, choice) {
    if (state.over || state.used[card.id]) return null;
    state.used[card.id] = true;
    var i = state.turn, p = state.players[i];
    var correct = choice === card.answer;
    var pts = correct ? POINTS[card.difficulty] : 0;
    var ownerChanged = false, winner = null;
    if (correct) {
      p.score += pts;
      p.regions[card.region] = (p.regions[card.region] || 0) + pts;
      var cur = state.owners[card.region];
      var best = cur === undefined ? 0 : state.players[cur].regions[card.region] || 0;
      if (cur !== i && p.regions[card.region] > best) { state.owners[card.region] = i; ownerChanged = true; }
      if (p.score >= state.target) { state.over = true; state.winner = winner = i; }
    }
    state.log.push({ player: i, card: card.id, correct: correct, points: pts });
    if (!state.over) state.turn = (i + 1) % state.players.length;
    return { correct: correct, points: pts, ownerChanged: ownerChanged, winner: winner, player: i };
  }

  HO.Game = { create: create, drawCard: drawCard, remaining: remaining, answer: answer, points: function (d) { return POINTS[d]; } };
})();
