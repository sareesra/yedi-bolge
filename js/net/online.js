/* Çevrimiçi bağlantı: PeerJS ile tarayıcılar birbirine doğrudan bağlanır.
 * Odayı kuran cihaz (host) HO.Room durumunu tutar, oyunculardan gelen hamleleri
 * işler ve her değişiklikte herkese görünümü gönderir. Oyuncular sadece hamle yollar.
 * PeerJS yalnızca çevrimiçi mod açılınca yüklenir; site internetsiz de çalışır.
 * Ücretsiz PeerJS sunucusu yalnızca tanışmayı sağlar, oyun verisi cihazlar arasında gider. */
(function () {
  var HO = window.HO;
  var LIB = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
  var PREFIX = "yedibolge-oda-";
  var LETTERS = "ABCDEFGHJKMNPRSTUVYZ";   // karışabilecek harfler (I, L, O, Q...) yok

  var loading = null;
  function loadLib() {
    if (window.Peer) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (ok, fail) {
      var s = document.createElement("script");
      s.src = LIB; s.async = true;
      s.onload = function () { window.Peer ? ok() : fail(new Error("Bağlantı kütüphanesi açılamadı.")); };
      s.onerror = function () { loading = null; fail(new Error("İnternete bağlanılamadı. Çevrimiçi mod için internet gerekiyor.")); };
      document.head.appendChild(s);
    });
    return loading;
  }

  function newCode() { var c = ""; for (var i = 0; i < 4; i++) c += LETTERS[Math.floor(Math.random() * LETTERS.length)]; return c; }
  function cleanCode(c) { return String(c || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4); }

  function peerError(e) {
    var t = e && e.type;
    if (t === "peer-unavailable") return "Bu kodla açık bir oda bulunamadı. Kodu kontrol et; odayı kuranın sayfası açık olmalı.";
    if (t === "network" || t === "server-error" || t === "socket-error" || t === "socket-closed") return "Bağlantı sunucusuna ulaşılamadı. İnterneti kontrol et.";
    if (t === "browser-incompatible") return "Bu tarayıcı çevrimiçi modu desteklemiyor.";
    return "Bağlantı hatası" + (t ? " (" + t + ")" : "") + ".";
  }

  /* ---------- ODAYI KURAN (HOST) ---------- */
  function host(name, onView, onError) {
    var room = HO.Room.create(name), conns = {}, seen = {}, peer = null, code = null, tickId = null, closed = false;
    var api = {
      role: "host", myId: "host",
      get code() { return code; },
      send: function (msg) { handle("host", msg); },
      close: function () {
        closed = true; clearInterval(tickId);
        Object.keys(conns).forEach(function (id) { try { conns[id].send({ t: "closed" }); conns[id].close(); } catch (e) {} });
        if (peer) peer.destroy();
      }
    };
    function broadcast() {
      var v = HO.Room.view(room);
      Object.keys(conns).forEach(function (id) { try { conns[id].send({ t: "view", view: v, you: id }); } catch (e) {} });
      onView(v, "host");
    }
    function handle(id, msg) {
      var r = HO.Room.act(room, id, msg);
      if (r.error) { if (id === "host") HO.toast(r.error); else if (conns[id]) conns[id].send({ t: "error", msg: r.error }); return; }
      broadcast();
    }
    function attach(conn) {
      var id = null;
      conn.on("data", function (msg) {
        if (!msg || typeof msg !== "object") return;
        if (id) seen[id] = Date.now();
        if (msg.t === "ping") { try { conn.send({ t: "pong" }); } catch (e) {} return; }
        if (msg.t === "hello") {
          if (id) return;
          var r = HO.Room.join(room, conn.peer, msg.name);
          if (r.error) { conn.send({ t: "refused", msg: r.error }); setTimeout(function () { conn.close(); }, 500); return; }
          id = conn.peer; conns[id] = conn; seen[id] = Date.now(); broadcast(); return;
        }
        if (id) handle(id, msg);
      });
      conn.on("close", function () { drop(id, conn); });
    }
    // Sekmesi kapanan oyuncunun bağlantısı hemen kapanmayabilir: 10 sn ses gelmezse koptu say
    function drop(id, conn) {
      if (id && conns[id] && (!conn || conns[id] === conn)) {
        try { conns[id].close(); } catch (e) {}
        delete conns[id]; delete seen[id]; HO.Room.leave(room, id); if (!closed) broadcast();
      }
    }
    function open(tries) {
      code = newCode();
      peer = new window.Peer(PREFIX + code);
      peer.on("open", function () {
        tickId = setInterval(function () {
          var now = Date.now();
          Object.keys(seen).forEach(function (id) { if (now - seen[id] > 10000) drop(id); });
          if (HO.Room.tick(room, now)) broadcast();
        }, 500);
        broadcast();
      });
      peer.on("connection", attach);
      peer.on("error", function (e) {
        if (e.type === "unavailable-id" && tries < 5) { peer.destroy(); open(tries + 1); return; }   // kod dolu: başka kod
        if (e.type === "peer-unavailable") return;
        onError(peerError(e));
      });
      peer.on("disconnected", function () { if (!closed) try { peer.reconnect(); } catch (x) {} });   // tanışma sunucusu koptu; oyun bağlantıları sürer
    }
    loadLib().then(function () { open(0); }, function (e) { onError(e.message); });
    return api;
  }

  /* ---------- KATILAN OYUNCU ---------- */
  function join(code, name, onView, onError, onClosed) {
    code = cleanCode(code);
    var peer = null, conn = null, closed = false, me = null, last = 0, pingId = null;
    var api = {
      role: "guest", code: code,
      get myId() { return me; },
      send: function (msg) { if (conn && conn.open) conn.send(msg); else HO.toast("Bağlantı yok, yeniden bağlanılıyor…"); },
      close: function () { closed = true; clearInterval(pingId); if (peer) peer.destroy(); }
    };
    function gone(msg) { if (closed) return; closed = true; clearInterval(pingId); try { peer.destroy(); } catch (e) {} onClosed(msg); }
    function connect() {
      conn = peer.connect(PREFIX + code, { reliable: true });
      conn.on("open", function () {
        conn.send({ t: "hello", name: name }); last = Date.now();
        pingId = setInterval(function () {
          if (Date.now() - last > 10000) { gone("Odayla bağlantı koptu."); return; }
          try { conn.send({ t: "ping" }); } catch (e) {}
        }, 3000);
      });
      conn.on("data", function (msg) {
        if (!msg || typeof msg !== "object") return;
        last = Date.now();
        if (msg.t === "view") { me = msg.you; onView(msg.view, me); }
        else if (msg.t === "error") HO.toast(msg.msg);
        else if (msg.t === "refused") { closed = true; clearInterval(pingId); onError(msg.msg); }
        else if (msg.t === "closed") gone("Odayı kuran oyunu kapattı.");
      });
      conn.on("close", function () { gone("Odayla bağlantı koptu."); });
    }
    loadLib().then(function () {
      peer = new window.Peer();
      peer.on("open", connect);
      peer.on("error", function (e) { if (!closed) onError(peerError(e)); });
    }, function (e) { onError(e.message); });
    return api;
  }

  HO.Online = { host: host, join: join, cleanCode: cleanCode };
})();
