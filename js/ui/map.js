/* Altıgen hücreli Türkiye haritasını SVG olarak çizer. */
(function () {
  var HO = window.HO;

  function hexPoints(x, y, s) {
    var pts = [];
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 180 * (60 * i - 30);
      pts.push((x + s * Math.cos(a)).toFixed(1) + "," + (y + s * Math.sin(a)).toFixed(1));
    }
    return pts.join(" ");
  }

  // Bölge merkezleri: hücrelerin ortalaması
  var centers = {};
  HO.REGIONS.forEach(function (r) {
    var cs = HO.MAP.cells.filter(function (c) { return c.r === r.id; });
    var sx = 0, sy = 0;
    cs.forEach(function (c) { sx += c.x; sy += c.y; });
    centers[r.id] = { x: sx / cs.length, y: sy / cs.length };
  });
  // Görsel ayar: bazı merkezleri kalabalıktan uzaklaştır
  centers.karadeniz.y -= 10; centers.karadeniz.x += 20;
  centers.guneydogu.x += 10;
  centers.akdeniz.x -= 40; centers.akdeniz.y += 6;
  HO.regionCenters = centers;

  /* opts: {mini:bool, highlight:regionId|null, owners:{regionId:pawnId}, places:[il adı]} */
  HO.renderMap = function (opts) {
    opts = opts || {};
    var M = HO.MAP, s = M.size * 0.93;
    var pl = {};
    (opts.places || []).forEach(function (n) { var i = M.provinces.indexOf(n); if (i >= 0) pl[i] = true; });
    var hasPl = Object.keys(pl).length > 0;
    var groups = HO.REGIONS.map(function (r) {
      var hexes = M.cells.filter(function (c) { return c.r === r.id; })
        .map(function (c) { return '<polygon' + (pl[c.p] ? ' class="on"' : '') + ' points="' + hexPoints(c.x, c.y, s) + '"/>'; }).join("");
      var dim = opts.highlight && opts.highlight !== r.id;
      return '<g class="region' + (dim ? " dim" : "") + (opts.highlight === r.id ? " hl" : "") + '" data-region="' + r.id + '" fill="' + r.color + '"' +
        (opts.mini ? "" : ' tabindex="0" role="button" aria-label="' + r.name + ' Bölgesi"') + '>' + hexes + '</g>';
    }).join("");

    var labels = "";
    if (!opts.mini) {
      labels = HO.REGIONS.map(function (r) {
        var c = centers[r.id];
        return '<text class="rlabel" x="' + c.x.toFixed(0) + '" y="' + (c.y + 30).toFixed(0) + '" text-anchor="middle">' + r.name + '</text>';
      }).join("");
    }

    var pawns = "";
    if (opts.owners) {
      pawns = HO.REGIONS.map(function (r) {
        var pid = opts.owners[r.id];
        if (!pid) return "";
        var p = HO.pawnById(pid), c = centers[r.id];
        return '<g class="owner" data-region="' + r.id + '" transform="translate(' + (c.x - 22).toFixed(0) + ',' + (c.y - 56).toFixed(0) + ')">' +
          '<svg width="44" height="66" viewBox="0 0 64 96">' + p.svg.replace(/^<svg[^>]*>|<\/svg>$/g, "") + '</svg></g>';
      }).join("");
    }

    return '<svg class="tmap' + (opts.mini ? " mini" : "") + (hasPl ? " places" : "") + '" viewBox="-4 -4 ' + (M.w + 8) + ' ' + (M.h + 8) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Türkiye\'nin 7 bölgesi">' +
      groups + labels + pawns + '</svg>';
  };
})();
