/* ÖĞRENME MODU İÇERİĞİ
 * Tarih, Edebiyat ve Coğrafya 9 MEB kitaplarından gelir (js/data/learn/).
 * Biçim: HO.CURRICULUM[ders][sınıf] = [ünite{id,name,topics:[konu{id,name,subtopics:[{id,name}]}]}]
 */
(function () {
  var HO = window.HO = window.HO || {};
  // Hâlâ örnek içerikle duran dersler (MEB kitabı gelince false olur)
  HO.SAMPLE = { tarih: false, edebiyat: false, cografya: false };

  HO.CURRICULUM = {
    tarih: { 9: [] },
    cografya: { 9: [] },
    edebiyat: { 9: [] }
  };

  /* MEB kitabından üretilen ünite dosyaları (js/data/learn/*.js) bunu çağırır. */
  HO.addUnit = function (subject, grade, unit, questions) {
    var g = (HO.CURRICULUM[subject] = HO.CURRICULUM[subject] || {});
    (g[grade] = g[grade] || []).push(unit);
    questions.forEach(function (q) { q.subject = subject; q.grade = grade; HO.LEARN_QUESTIONS.push(q); });
  };

  HO.LEARN_QUESTIONS = [];
})();
