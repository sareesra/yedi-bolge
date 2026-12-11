/* ÖĞRENME MODU İÇERİĞİ
 * Coğrafya şimdilik ÖRNEK İÇERİK: MEB kitaplarının PDF'leri gelince
 * kitaptaki ünite ve konularla değiştirilecek. Tarih 9 ve Edebiyat 9 MEB kitaplarından gelir (js/data/learn/).
 * Biçim: HO.CURRICULUM[ders][sınıf] = [ünite{id,name,topics:[konu{id,name,subtopics:[{id,name}]}]}]
 */
(function () {
  var HO = window.HO = window.HO || {};
  // Hâlâ örnek içerikle duran dersler (MEB kitabı gelince false olur)
  HO.SAMPLE = { tarih: false, edebiyat: false, cografya: true };

  HO.CURRICULUM = {
    tarih: { 9: [] },
    cografya: {
      9: [{ id: "c9u1", name: "Doğal Sistemler", topics: [
        { id: "c9-harita", name: "Harita bilgisi", subtopics: [
          { id: "c9-olcek", name: "Ölçek" }, { id: "c9-izohips", name: "Eş yükselti eğrileri" }] },
        { id: "c9-iklim", name: "İklim", subtopics: [
          { id: "c9-sicaklik", name: "Sıcaklık" }, { id: "c9-yagis", name: "Yağış" }] }] }]
    },
    edebiyat: { 9: [] }
  };

  // q(id, ders, sınıf, konu, altbaşlık, zorluk, bölge, soru, şıklar, cevap, açıklama)
  function q(id, s, g, t, st, d, r, text, o, a, e) {
    return { id: id, subject: s, grade: g, topic: t, subtopic: st, difficulty: d, region: r, q: text, options: o, answer: a, explain: e };
  }

  /* MEB kitabından üretilen ünite dosyaları (js/data/learn/*.js) bunu çağırır. */
  HO.addUnit = function (subject, grade, unit, questions) {
    var g = (HO.CURRICULUM[subject] = HO.CURRICULUM[subject] || {});
    (g[grade] = g[grade] || []).push(unit);
    questions.forEach(function (q) { q.subject = subject; q.grade = grade; HO.LEARN_QUESTIONS.push(q); });
  };

  HO.LEARN_QUESTIONS = [
    // COĞRAFYA 9
    q("c9-1", "cografya", 9, "c9-harita", "c9-olcek", "kolay", null, "1/100.000 ölçekli bir haritada 1 cm gerçekte kaç km'dir?",
      ["0,1 km", "1 km", "10 km", "100 km", "1000 km"], 1, "100.000 cm = 1000 m = 1 km."),
    q("c9-2", "cografya", 9, "c9-harita", "c9-olcek", "orta", null, "Ölçeği büyük olan bir haritanın, ölçeği küçük olana göre özelliği hangisidir?",
      ["Daha geniş bir alanı gösterir", "Ayrıntı daha fazladır", "Bozulma daha fazladır", "Paydası daha büyüktür", "Dünya haritası çizmeye uygundur"], 1, "Büyük ölçekli haritalar dar bir alanı daha ayrıntılı gösterir."),
    q("c9-3", "cografya", 9, "c9-harita", "c9-olcek", "zor", null, "1/500.000 ölçekli bir haritada iki şehir arası 4 cm ise gerçek uzaklık kaç km'dir?",
      ["2 km", "5 km", "20 km", "50 km", "200 km"], 2, "4 × 500.000 = 2.000.000 cm = 20 km."),
    q("c9-4", "cografya", 9, "c9-harita", "c9-izohips", "kolay", null, "Haritada aynı yükseklikteki noktaları birleştiren eğrilere ne ad verilir?",
      ["İzobar", "İzoterm", "İzohips", "Meridyen", "Paralel"], 2, "Eş yükselti eğrilerine izohips denir."),
    q("c9-5", "cografya", 9, "c9-harita", "c9-izohips", "orta", null, "İzohipslerin birbirine çok yaklaştığı yerler için ne söylenebilir?",
      ["Eğim azdır", "Eğim fazladır", "Yer düzdür", "Deniz seviyesindedir", "Yükselti sıfırdır"], 1, "Eğriler sıklaştıkça kısa mesafede yükselti çok değişir, yani eğim artar."),
    q("c9-6", "cografya", 9, "c9-harita", "c9-izohips", "zor", null, "İç içe kapalı izohipslerde değerler merkeze doğru azalıyorsa bu yer şekli hangisidir?",
      ["Tepe", "Sırt", "Çukur alan (çanak)", "Boyun", "Plato"], 2, "Değerlerin merkeze doğru azalması, ortasının çevresinden alçak olduğunu, yani çukur bir alanı gösterir."),
    q("c9-7", "cografya", 9, "c9-iklim", "c9-sicaklik", "kolay", null, "Yükselti arttıkça sıcaklık genel olarak nasıl değişir?",
      ["Artar", "Azalır", "Değişmez", "Önce artar sonra azalır", "Sadece kışın artar"], 1, "Troposferde yükseldikçe sıcaklık ortalama her 200 metrede yaklaşık 1 °C düşer."),
    q("c9-8", "cografya", 9, "c9-iklim", "c9-sicaklik", "orta", null, "Türkiye'de dağların güneye bakan yamaçlarının kuzey yamaçlarından daha sıcak olması hangi faktörle açıklanır?",
      ["Bakı", "Okyanus akıntıları", "Boylam", "Bitki örtüsü", "Nüfus"], 0, "Kuzey Yarım Küre'deki Türkiye'de güney yamaçlar Güneş ışınlarını daha dik açıyla alır. Buna bakı etkisi denir."),
    q("c9-9", "cografya", 9, "c9-iklim", "c9-sicaklik", "zor", "akdeniz", "Antalya'nın kış aylarında, aynı enlemlerdeki Konya'dan çok daha ılık olmasının temel sebebi nedir?",
      ["Antalya'nın daha kuzeyde olması", "Antalya'nın kıyıda ve alçakta, Konya'nın ise iç kesimde ve yüksekte olması", "Konya'nın ormanlarla kaplı olması", "Antalya'nın daha doğuda olması", "Konya'nın denize daha yakın olması"], 1, "Deniz kışın kıyıları ılıtır. Ayrıca Antalya alçakta, Konya ise yaklaşık 1000 metre yükseklikte ve iç kesimdedir."),
    q("c9-10", "cografya", 9, "c9-iklim", "c9-yagis", "kolay", "karadeniz", "Türkiye'de yıllık en fazla yağış alan bölge hangisidir?",
      ["İç Anadolu", "Güneydoğu Anadolu", "Karadeniz", "Ege", "Doğu Anadolu"], 2, "Karadeniz, özellikle Doğu Karadeniz kıyıları (Rize çevresi) Türkiye'nin en çok yağış alan yeridir."),
    q("c9-11", "cografya", 9, "c9-iklim", "c9-yagis", "orta", null, "Nemli havanın bir dağ yamacı boyunca yükselerek soğuması ve yağış bırakmasıyla oluşan yağış türü hangisidir?",
      ["Konveksiyonel yağış", "Orografik (yamaç) yağış", "Cephesel yağış", "Kırağı", "Çiy"], 1, "Dağ yamacına çarpıp yükselen nemli hava soğur ve yamaç (orografik) yağışı bırakır."),
    q("c9-12", "cografya", 9, "c9-iklim", "c9-yagis", "zor", "icanadolu", "İç Anadolu Bölgesi'nin az yağış almasının temel sebebi nedir?",
      ["Ekvatora yakın olması", "Çevresinin dağlarla çevrili olması ve nemli havanın kıyı yamaçlarında yağışını bırakması", "Göllerinin çok olması", "Ormanlarının çok olması", "Denize kıyısının olması"], 1, "Kuzeyde Karadeniz, güneyde Toros dağları nemli hava kütlelerini durdurur. Hava iç kesime ulaştığında nemini büyük ölçüde kaybetmiş olur.")
  ];
})();
