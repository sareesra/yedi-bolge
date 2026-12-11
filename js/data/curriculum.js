/* ÖĞRENME MODU İÇERİĞİ
 * ŞİMDİLİK ÖRNEK İÇERİK: MEB kitaplarının PDF'leri gelince konu başlıkları
 * kitaptaki ünite ve konularla değiştirilecek, sorular kitaba göre yazılacak.
 * Biçim: HO.CURRICULUM[ders][sınıf] = [ünite{id,name,topics:[konu{id,name,subtopics:[{id,name}]}]}]
 */
(function () {
  var HO = window.HO = window.HO || {};
  HO.CURRICULUM_SAMPLE = true;

  HO.CURRICULUM = {
    tarih: {
      9: [{ id: "t9u1", name: "Tarih ve Zaman", topics: [
        { id: "t9-yontem", name: "Tarih biliminin yöntemi", subtopics: [
          { id: "t9-kaynak", name: "Tarihî kaynaklar" }, { id: "t9-yazim", name: "Tarih yazıcılığı" }] },
        { id: "t9-zaman", name: "Zaman ve takvim", subtopics: [
          { id: "t9-takvim", name: "Takvimler" }, { id: "t9-cag", name: "Çağlar" }] }] }]
    },
    cografya: {
      9: [{ id: "c9u1", name: "Doğal Sistemler", topics: [
        { id: "c9-harita", name: "Harita bilgisi", subtopics: [
          { id: "c9-olcek", name: "Ölçek" }, { id: "c9-izohips", name: "Eş yükselti eğrileri" }] },
        { id: "c9-iklim", name: "İklim", subtopics: [
          { id: "c9-sicaklik", name: "Sıcaklık" }, { id: "c9-yagis", name: "Yağış" }] }] }]
    },
    edebiyat: {
      9: [{ id: "e9u1", name: "Şiir ve Halk Edebiyatı", topics: [
        { id: "e9-siir", name: "Şiir bilgisi", subtopics: [
          { id: "e9-birim", name: "Nazım birimi" }, { id: "e9-olcu", name: "Ölçü ve kafiye" }] },
        { id: "e9-halk", name: "Halk edebiyatı", subtopics: [
          { id: "e9-mani", name: "Mani" }, { id: "e9-atasozu", name: "Atasözü ve deyim" }] }] }]
    }
  };

  // q(id, ders, sınıf, konu, altbaşlık, zorluk, bölge, soru, şıklar, cevap, açıklama)
  function q(id, s, g, t, st, d, r, text, o, a, e) {
    return { id: id, subject: s, grade: g, topic: t, subtopic: st, difficulty: d, region: r, q: text, options: o, answer: a, explain: e };
  }

  HO.LEARN_QUESTIONS = [
    // TARİH 9
    q("t9-1", "tarih", 9, "t9-yontem", "t9-kaynak", "kolay", null, "Bir olayı bizzat yaşayan kişinin yazdığı hatırat, tarih araştırmasında nasıl bir kaynak sayılır?",
      ["İkinci el kaynak", "Birinci el kaynak", "Sözlü kaynak", "Yardımcı bilim", "Efsane"], 1, "Olayı yaşayan ya da gören kişinin bıraktığı belgeler birinci el (birincil) kaynaktır."),
    q("t9-2", "tarih", 9, "t9-yontem", "t9-kaynak", "orta", "guneydogu", "Aşağıdakilerden hangisi yazısız (yazılı olmayan) bir tarihî kaynaktır?",
      ["Orhun Yazıtları", "Divanü Lügati't-Türk", "Göbeklitepe'deki dikilitaşlar", "Bir padişah fermanı", "Kutadgu Bilig"], 2, "Göbeklitepe'nin dikilitaşları yazının icadından çok önceye aittir. Bu nedenle yazısız (arkeolojik) kaynaktır."),
    q("t9-3", "tarih", 9, "t9-yontem", "t9-kaynak", "zor", null, "Bir tarihçinin geçmişteki bir olayı kendi döneminin değer yargılarıyla değil, olayın yaşandığı dönemin şartlarıyla değerlendirmesi hangi ilkeye uygundur?",
      ["Olayları sadece tarih sırasıyla vermek", "Tek kaynağa dayanmak", "Anakronizme düşmemek", "Sözlü kaynakları yok saymak", "Olayları hikâye ederek anlatmak"], 2, "Geçmişi bugünün ölçüleriyle yargılamak anakronizmdir. Tarihçi olayı kendi dönemi içinde değerlendirmelidir."),
    q("t9-4", "tarih", 9, "t9-yontem", "t9-yazim", "kolay", null, "Olayları kaynaklara dayanarak, sebep-sonuç ilişkisi içinde inceleyen tarih yazıcılığı türü hangisidir?",
      ["Hikâye edici tarih", "Öğretici tarih", "Destani anlatım", "Araştırmacı (bilimsel) tarih", "Menkıbe"], 3, "Araştırmacı tarih, olayları neden ve sonuçlarıyla, kaynakları karşılaştırarak inceler."),
    q("t9-5", "tarih", 9, "t9-yontem", "t9-yazim", "orta", null, "Heredot'un eserlerinde görülen, olayları duyduğu ve gördüğü şekliyle anlatan tarih yazıcılığı türü hangisidir?",
      ["Hikâye edici tarih", "Araştırmacı tarih", "Öğretici tarih", "Kronoloji", "Arkeoloji"], 0, "Heredot olayları anlatı biçiminde, duyduklarını da katarak aktarmıştır. Bu hikâye edici tarih yazıcılığıdır."),
    q("t9-6", "tarih", 9, "t9-yontem", "t9-yazim", "zor", null, "Tarih biliminde deney yapılamamasının temel sebebi nedir?",
      ["Kaynakların az olması", "Tarihî olayların aynı şartlarla bir daha tekrarlanmaması", "Tarihçilerin farklı dilleri bilmemesi", "Arkeolojinin yeni bir bilim olması", "Takvimlerin farklı olması"], 1, "Tarihî olaylar bir kez yaşanır ve aynı şartlarda tekrar edilemez. Bu yüzden deneyle sınanamaz."),
    q("t9-7", "tarih", 9, "t9-zaman", "t9-takvim", "kolay", null, "Hicri takvim hangi gök cisminin hareketlerine göre düzenlenmiştir?",
      ["Güneş", "Ay", "Venüs", "Yıldızlar", "Mars"], 1, "Hicri takvim Ay yılı esaslıdır. Bir yıl yaklaşık 354 gündür."),
    q("t9-8", "tarih", 9, "t9-zaman", "t9-takvim", "orta", null, "Miladi takvimde başlangıç olarak hangi olay kabul edilir?",
      ["Hicret", "Roma'nın kuruluşu", "Hz. İsa'nın doğumu", "Yazının icadı", "İstanbul'un fethi"], 2, "Miladi takvim, Hz. İsa'nın doğumunu başlangıç kabul eder."),
    q("t9-9", "tarih", 9, "t9-zaman", "t9-takvim", "zor", null, "Osmanlı Devleti'nde kullanılan Rumi takvim hangi iki özelliği birleştirir?",
      ["Ay yılı ve Hz. İsa'nın doğumu başlangıcı", "Güneş yılı (Jülyen takvimi) ve Hicret başlangıcı", "On iki hayvanlı Türk takvimi ve Ay yılı", "Güneş yılı ve Roma'nın kuruluşu başlangıcı", "Ay yılı ve İstanbul'un fethi başlangıcı"], 1, "Rumi takvim Jülyen takvimine göre güneş yılını kullanır, yılları ise Hicret'ten (622) başlatır."),
    q("t9-10", "tarih", 9, "t9-zaman", "t9-cag", "kolay", null, "Tarih öncesi devirler ile tarihî devirleri ayıran gelişme hangisidir?",
      ["Ateşin bulunması", "Tekerleğin icadı", "Yazının icadı", "Madenlerin işlenmesi", "Paranın kullanılması"], 2, "Yazının Sümerlerce icadı (yaklaşık MÖ 3200) tarihî devirlerin başlangıcı kabul edilir."),
    q("t9-11", "tarih", 9, "t9-zaman", "t9-cag", "orta", "marmara", "Orta Çağ'ı bitirip Yeni Çağ'ı başlatan olay olarak genellikle hangisi kabul edilir?",
      ["Kavimler Göçü", "Coğrafi Keşifler", "Fransız İhtilali", "İstanbul'un fethi (1453)", "Malazgirt Savaşı"], 3, "1453'te İstanbul'un fethi Yeni Çağ'ın başlangıcı kabul edilir."),
    q("t9-12", "tarih", 9, "t9-zaman", "t9-cag", "zor", null, "Tarihin çağlara ayrılmasında hangi ölçüt kullanılır?",
      ["Her çağın eşit uzunlukta olması", "Hükümdarların doğum tarihleri", "Geniş bir alanı etkileyen ve sonuçları uzun süren büyük olaylar", "Sadece Avrupa'daki savaşlar", "Takvimlerin değişmesi"], 2, "Çağlar, çok geniş bir alanı etkileyen ve kalıcı sonuçlar doğuran olaylarla başlatılıp bitirilir."),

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
      ["Ekvatora yakın olması", "Çevresinin dağlarla çevrili olması ve nemli havanın kıyı yamaçlarında yağışını bırakması", "Göllerinin çok olması", "Ormanlarının çok olması", "Denize kıyısının olması"], 1, "Kuzeyde Karadeniz, güneyde Toros dağları nemli hava kütlelerini durdurur. Hava iç kesime ulaştığında nemini büyük ölçüde kaybetmiş olur."),

    // EDEBİYAT 9
    q("e9-1", "edebiyat", 9, "e9-siir", "e9-birim", "kolay", null, "Dört dizeden oluşan nazım birimine ne ad verilir?",
      ["Beyit", "Dörtlük", "Bent", "Kıta", "Mısra"], 1, "Dört dizelik nazım birimine dörtlük denir. Halk şiirinde yaygındır."),
    q("e9-2", "edebiyat", 9, "e9-siir", "e9-birim", "orta", null, "Halk şiirinin en yaygın türlerinden koşma hangi nazım birimiyle yazılır?",
      ["Beyit", "Dörtlük", "Bent", "Tek dize", "Üçlük"], 1, "Koşma, genellikle 11'li hece ölçüsüyle ve dörtlüklerle yazılır."),
    q("e9-3", "edebiyat", 9, "e9-siir", "e9-birim", "zor", null, "Divan şiirinin gazel ve kaside gibi nazım şekilleri hangi nazım birimiyle yazılır?",
      ["Dörtlük", "Bent", "Beyit", "Üçlük", "Serbest dize"], 2, "Gazel ve kaside, iki dizeden oluşan beyitlerle yazılır."),
    q("e9-4", "edebiyat", 9, "e9-siir", "e9-olcu", "kolay", null, "Halk şiirinde en çok kullanılan ölçü hangisidir?",
      ["Aruz ölçüsü", "Hece ölçüsü", "Serbest ölçü", "Nesir", "Seci"], 1, "Halk şiiri, dizelerdeki hece sayısının eşitliğine dayanan hece ölçüsüyle söylenir."),
    q("e9-5", "edebiyat", 9, "e9-siir", "e9-olcu", "orta", null, "Hecelerin açık ve kapalı (uzun ve kısa) olmasına dayanan, Divan şiirinde kullanılan ölçü hangisidir?",
      ["Hece ölçüsü", "Serbest ölçü", "Aruz ölçüsü", "Redif", "Cinas"], 2, "Aruz, hecelerin uzunluk ve kısalığına dayanır ve Arap-Fars edebiyatından geçmiştir."),
    q("e9-6", "edebiyat", 9, "e9-siir", "e9-olcu", "zor", null, "\"gönül\" ve \"bülbül\" kelimelerinin sonundaki \"-ül\" ses benzerliği hangi kafiye türüdür?",
      ["Yarım kafiye", "Tam kafiye", "Zengin kafiye", "Cinaslı kafiye", "Redif"], 1, "İki sesin (ü ve l) benzerliği tam kafiyedir. Tek ses yarım, üç ve daha fazla ses zengin kafiyedir."),
    q("e9-7", "edebiyat", 9, "e9-halk", "e9-mani", "kolay", null, "Genellikle 7'li hece ölçüsüyle söylenen, aaxa biçiminde kafiyelenen dört dizelik anonim halk şiiri türü hangisidir?",
      ["Koşma", "Mani", "Destan", "Semai", "Varsağı"], 1, "Mani, halk arasında söylenen, çoğunlukla tek dörtlükten oluşan anonim bir türdür."),
    q("e9-8", "edebiyat", 9, "e9-halk", "e9-mani", "orta", null, "Manilerde asıl söylenmek istenen duygu ya da düşünce çoğunlukla hangi dizelerde verilir?",
      ["Yalnızca ilk dizede", "İlk iki dizede", "Son iki dizede", "Yalnızca ikinci dizede", "Her dizede ayrı ayrı"], 2, "Manilerde ilk iki dize çoğunlukla bir hazırlıktır, asıl duygu son iki dizede söylenir."),
    q("e9-9", "edebiyat", 9, "e9-halk", "e9-mani", "zor", null, "İlk dizesi yedi heceden az olan ve çoğunlukla cinaslı kafiyeyle söylenen maniye ne ad verilir?",
      ["Düz mani", "Kesik mani", "Yedekli mani", "Koşma", "Türkü"], 1, "Kesik (ayaklı) manilerde ilk dize kısadır ve kafiyelerde genellikle cinas kullanılır."),
    q("e9-10", "edebiyat", 9, "e9-halk", "e9-atasozu", "kolay", null, "Atasözlerini deyimlerden ayıran en belirgin özellik hangisidir?",
      ["Kısa olmaları", "Bir öğüt ya da genel bir yargı bildirmeleri", "Mecaz anlam taşımaları", "Kalıplaşmış olmaları", "Halk arasında söylenmeleri"], 1, "Atasözleri genel bir yargı ya da öğüt bildirir. Deyimler ise bir durumu anlatan kalıp sözlerdir."),
    q("e9-11", "edebiyat", 9, "e9-halk", "e9-atasozu", "orta", null, "\"Damlaya damlaya göl olur.\" atasözü hangi düşünceyi anlatır?",
      ["Su israf edilmemelidir", "Küçük birikimler zamanla büyük bir varlık oluşturur", "Yağmur bereket getirir", "Sabırsız olan kaybeder", "Herkes kendi işini yapmalıdır"], 1, "Atasözü, az az biriktirilen şeylerin zamanla çoğalacağını anlatır."),
    q("e9-12", "edebiyat", 9, "e9-halk", "e9-atasozu", "zor", null, "Aşağıdakilerden hangisi atasözü değil, deyimdir?",
      ["Sakla samanı, gelir zamanı.", "Ayağını yorganına göre uzat.", "Taşıma su ile değirmen dönmez.", "Göz atmak", "Bugünün işini yarına bırakma."], 3, "\"Göz atmak\" bir yargı bildirmez, \"kısaca bakmak\" anlamında bir deyimdir.")
  ];
})();
