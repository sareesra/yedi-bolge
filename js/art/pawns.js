/* Yöresel kıyafetli piyonlar. Her piyon 64x96'lık bir SVG çizimidir. */
(function () {
  var SKIN = "#e9b48c", SKIN_D = "#c98f69";

  function legs(type, c, c2) {
    switch (type) {
      case "salvar": // geniş şalvar, bilekte toplanır
        return '<path d="M21 54 Q14 70 20 80 L29 80 L31 62 L33 62 L35 80 L44 80 Q50 70 43 54 Z" fill="' + c + '"/>' +
          '<path d="M33 62 L35 80 L44 80 Q50 70 43 54 L38 54 Z" fill="#000" opacity=".18"/>';
      case "dizlik": // zeybek dizliği: dize kadar geniş, altı tozluk
        return '<path d="M20 54 Q13 64 19 70 L30 70 L32 60 L34 70 L45 70 Q51 64 44 54 Z" fill="' + c + '"/>' +
          '<rect x="22" y="69" width="6" height="11" rx="2" fill="' + c2 + '"/><rect x="36" y="69" width="6" height="11" rx="2" fill="' + c2 + '"/>' +
          '<path d="M34 60 L34 70 L45 70 Q51 64 44 54 L38 54 Z" fill="#000" opacity=".18"/>';
      case "zipka": // Karadeniz zıpkası: üstü bol, baldırda dar
        return '<path d="M21 54 Q15 64 23 70 L25 80 L30 80 L31 64 L33 64 L34 80 L39 80 L41 70 Q49 64 43 54 Z" fill="' + c + '"/>' +
          '<path d="M33 64 L34 80 L39 80 L41 70 Q49 64 43 54 L38 54 Z" fill="#000" opacity=".2"/>';
      case "dress": // uzun etek
        return '<path d="M22 50 L42 50 L49 82 L15 82 Z" fill="' + c + '"/>' +
          '<path d="M16 76 L48 76 L49 82 L15 82 Z" fill="' + c2 + '"/>' +
          '<path d="M32 50 L42 50 L49 82 L32 82 Z" fill="#000" opacity=".15"/>';
      default: // uzun kaput / cübbe
        return '<path d="M21 52 L43 52 L46 78 L18 78 Z" fill="' + c + '"/>' +
          '<rect x="23" y="77" width="7" height="4" fill="#2b2420"/><rect x="34" y="77" width="7" height="4" fill="#2b2420"/>' +
          '<path d="M32 52 L43 52 L46 78 L32 78 Z" fill="#000" opacity=".18"/>';
    }
  }

  function hat(type, c, c2) {
    switch (type) {
      case "kabalak": // zeybek başlığı, sarık ve püsküller
        return '<path d="M22 20 Q22 6 32 5 Q42 6 42 20 Z" fill="' + c + '"/>' +
          '<path d="M21 18 Q32 13 43 18 L43 22 Q32 17 21 22 Z" fill="' + c2 + '"/>' +
          '<path d="M24 20 l-3 9 M27 21 l-2 9 M40 20 l3 9 M37 21 l2 9" stroke="' + c2 + '" stroke-width="1.6" stroke-linecap="round"/>';
      case "fes":
        return '<path d="M25 17 L26 8 Q32 6 38 8 L39 17 Z" fill="' + c + '"/>' +
          '<path d="M32 7 q5 1 6 7" stroke="#1e1e1e" stroke-width="1.4" fill="none"/>';
      case "sarik": // fes üzerine sarılı yazma
        return '<path d="M25 16 L26 7 Q32 5 38 7 L39 16 Z" fill="' + c + '"/>' +
          '<path d="M23 17 Q32 11 41 17 L41 21 Q32 15 23 21 Z" fill="' + c2 + '"/>';
      case "baslik": // Karadeniz siyah başlığı, uçları sarkar
        return '<path d="M22 22 Q21 9 32 8 Q43 9 42 22 Q32 15 22 22 Z" fill="' + c + '"/>' +
          '<path d="M41 18 Q47 26 44 36 L40 34 Q42 27 38 20 Z" fill="' + c + '"/>';
      case "yazma": // Yörük kadın başörtüsü, alnında sikke dizisi
        return '<path d="M21 26 Q19 8 32 7 Q45 8 43 26 L46 40 L40 34 Q41 22 32 19 Q23 22 24 34 L18 40 Z" fill="' + c + '"/>' +
          '<circle cx="26" cy="18" r="1.4" fill="' + c2 + '"/><circle cx="29.5" cy="16.5" r="1.4" fill="' + c2 + '"/><circle cx="32" cy="16" r="1.4" fill="' + c2 + '"/>' +
          '<circle cx="34.5" cy="16.5" r="1.4" fill="' + c2 + '"/><circle cx="38" cy="18" r="1.4" fill="' + c2 + '"/>';
      case "kalpak": // kürk kalpak
        return '<path d="M23 17 L24 6 Q32 3 40 6 L41 17 Q32 14 23 17 Z" fill="' + c + '"/>' +
          '<path d="M25 9 q2 -2 4 0 q2 -2 4 0 q2 -2 4 0" stroke="' + c2 + '" stroke-width="1.2" fill="none"/>';
      case "pusi": // püsküllü başa sarılan puşi
        return '<path d="M22 20 Q21 7 32 6 Q43 7 42 20 Q32 14 22 20 Z" fill="' + c + '"/>' +
          '<path d="M22 20 Q32 14 42 20" stroke="' + c2 + '" stroke-width="2" fill="none" stroke-dasharray="1.5 1.5"/>' +
          '<path d="M42 19 l4 8 M43 18 l5 6" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round"/>';
      default:
        return "";
    }
  }

  function extra(type) {
    switch (type) {
      case "kalkan": // Bursa kılıç kalkan: elinde kalkan ve kılıç
        return '<line x1="49" y1="34" x2="58" y2="12" stroke="#cfd6dd" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="46" y1="38" x2="52" y2="35" stroke="#6b4a2b" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="12" cy="46" r="8" fill="#c9a24a" stroke="#7c5c1c" stroke-width="1.5"/><circle cx="12" cy="46" r="2.2" fill="#7c5c1c"/>';
      case "kemence":
        return '<g transform="rotate(-18 51 46)"><path d="M48 36 Q46 46 49 56 L55 56 Q58 46 56 36 Z" fill="#8a4b22"/>' +
          '<rect x="50.5" y="26" width="3" height="11" fill="#5c3115"/><line x1="52" y1="38" x2="52" y2="55" stroke="#e8d8b8" stroke-width=".6"/></g>';
      case "mendil": // zeybek/halay mendili
        return '<path d="M50 34 l6 -6 l3 7 z" fill="#d93a3a"/>';
      default:
        return "";
    }
  }

  function figure(o) {
    var torsoTop = o.legs === "dress" ? 31 : 32;
    return '<svg viewBox="0 0 64 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="32" cy="88" rx="22" ry="6" fill="#1c2233" opacity=".85"/>' +
      '<ellipse cx="32" cy="86" rx="20" ry="4.5" fill="' + o.base + '"/>' +
      '<ellipse cx="28" cy="85" rx="10" ry="1.6" fill="#fff" opacity=".35"/>' +
      legs(o.legs, o.bottom, o.bottom2) +
      // gövde ve kollar
      '<rect x="12" y="34" width="9" height="18" rx="4.5" fill="' + o.sleeve + '" transform="rotate(14 16 34)"/>' +
      '<rect x="43" y="34" width="9" height="18" rx="4.5" fill="' + o.sleeve + '" transform="rotate(-14 48 34)"/>' +
      '<circle cx="13" cy="51" r="3.2" fill="' + SKIN + '"/><circle cx="51" cy="51" r="3.2" fill="' + SKIN + '"/>' +
      '<path d="M20 ' + torsoTop + ' Q32 27 44 ' + torsoTop + ' L44 56 L20 56 Z" fill="' + o.shirt + '"/>' +
      '<path d="M20 ' + torsoTop + ' Q24 30 27 30 L27 56 L20 56 Z M44 ' + torsoTop + ' Q40 30 37 30 L37 56 L44 56 Z" fill="' + o.vest + '"/>' +
      (o.trim ? '<path d="M27 31 L27 56 M37 31 L37 56" stroke="' + o.trim + '" stroke-width="1.4"/>' : '') +
      '<rect x="19" y="48" width="26" height="7" rx="2" fill="' + o.sash + '"/>' +
      '<path d="M32 ' + torsoTop + ' Q38 29 44 ' + torsoTop + ' L44 56 L32 56 Z" fill="#000" opacity=".14"/>' +
      // baş
      '<rect x="29" y="27" width="6" height="5" fill="' + SKIN_D + '"/>' +
      '<circle cx="32" cy="21" r="9" fill="' + SKIN + '"/>' +
      '<path d="M32 12 A9 9 0 0 1 32 30 A12 12 0 0 0 32 12" fill="#000" opacity=".1"/>' +
      '<circle cx="29" cy="21" r="1.1" fill="#2a1d14"/><circle cx="35" cy="21" r="1.1" fill="#2a1d14"/>' +
      '<path d="M29.5 25.2 q2.5 1.6 5 0" stroke="#8a4b3a" stroke-width="1" fill="none" stroke-linecap="round"/>' +
      (o.moustache ? '<path d="M28.5 24 q3.5 -1.6 7 0" stroke="#3b2a1e" stroke-width="1.6" fill="none" stroke-linecap="round"/>' : '') +
      hat(o.hat, o.hatc, o.hatc2) +
      extra(o.extra) +
      '</svg>';
  }

  var list = [
    { id: "kilickalkan", region: "marmara", name: "Kılıç kalkan efesi", note: "Bursa'nın kılıç kalkan oyunu kıyafeti",
      base: "#3f7fc4", legs: "salvar", bottom: "#2b2b3a", shirt: "#f4efe6", vest: "#8e2b2b", trim: "#e7c46a", sleeve: "#f4efe6", sash: "#c9a24a", hat: "fes", hatc: "#a62a2a", moustache: true, extra: "kalkan" },
    { id: "zeybek", region: "ege", name: "Zeybek", note: "Ege'nin zeybek kıyafeti: kabalak, dizlik, silahlık",
      base: "#2aa198", legs: "dizlik", bottom: "#24375e", bottom2: "#f2ece0", shirt: "#f4efe6", vest: "#24375e", trim: "#e7c46a", sleeve: "#f4efe6", sash: "#b8322f", hat: "kabalak", hatc: "#7b2d26", hatc2: "#e7c46a", moustache: true, extra: "mendil" },
    { id: "yoruk", region: "akdeniz", name: "Yörük kadını", note: "Toroslardaki Yörüklerin renkli kıyafeti",
      base: "#f08a4b", legs: "dress", bottom: "#c0392b", bottom2: "#2f6b4f", shirt: "#e9d36b", vest: "#2f6b4f", trim: "#f4efe6", sleeve: "#c0392b", sash: "#e9d36b", hat: "yazma", hatc: "#7a2f6e", hatc2: "#e7c46a" },
    { id: "seymen", region: "icanadolu", name: "Seymen", note: "Ankara seymenlerinin kıyafeti",
      base: "#e3b94a", legs: "salvar", bottom: "#1f1f26", shirt: "#f4efe6", vest: "#1f1f26", trim: "#e7c46a", sleeve: "#f4efe6", sash: "#b8322f", hat: "sarik", hatc: "#a62a2a", hatc2: "#f0e3c2", moustache: true },
    { id: "karadenizli", region: "karadeniz", name: "Kemençeci", note: "Karadeniz'in zıpkası, siyah başlığı ve kemençesi",
      base: "#3d8b4f", legs: "zipka", bottom: "#1d1d22", shirt: "#f4efe6", vest: "#1d1d22", trim: "#c9ced6", sleeve: "#1d1d22", sash: "#6b6f78", hat: "baslik", hatc: "#141418", moustache: true, extra: "kemence" },
    { id: "kalpakli", region: "doguanadolu", name: "Kalpaklı", note: "Doğu Anadolu'nun kürk kalpağı ve uzun kaputu",
      base: "#8566b8", legs: "coat", bottom: "#4a3a2c", shirt: "#d8c8a8", vest: "#4a3a2c", trim: "#c9a24a", sleeve: "#4a3a2c", sash: "#8e2b2b", hat: "kalpak", hatc: "#3a2c22", hatc2: "#6b5644", moustache: true },
    { id: "salvarli", region: "guneydogu", name: "Şalvarlı", note: "Güneydoğu'nun şalvarı, yeleği ve puşisi",
      base: "#c23b4e", legs: "salvar", bottom: "#5b4b3a", shirt: "#efe6d4", vest: "#2f4a3a", trim: "#e7c46a", sleeve: "#efe6d4", sash: "#c9a24a", hat: "pusi", hatc: "#efe6d4", hatc2: "#b8322f", moustache: true }
  ];

  list.forEach(function (p) { p.svg = figure(p); p.color = p.base; });
  (window.HO = window.HO || {}).PAWNS = list;
  HO.pawnById = function (id) { return list.find(function (p) { return p.id === id; }); };
})();
