# Harita Oyunu ve Öğrenme Sitesi: Uygulama Planı

> Yürütme: Native (Claude bu oturumda kendisi yapar). Kullanıcı "çalışan bir uygulama yap" dedi.

**Amaç:** Tasarım belgesindeki oyun modu ve öğrenme modunu, sunucusuz, internetsiz de açılabilen bir statik site olarak kurmak.

**Mimari:** Tek `index.html`, ekranlar arası geçiş JS ile yapılır. Klasik `<script>` dosyaları global `HO` nesnesine yazar (file:// üzerinden ES modülleri çalışmadığı için). Mantık dosyaları (`logic/`) DOM'a dokunmaz ve `tests/test.html` içinde tarayıcıda test edilir (makinede Node yok).

**Teknoloji:** HTML, CSS, saf JS. Harita ve piyonlar SVG. Kalıcı veri localStorage. Dış kaynak yok.

**Tasarım belgesi:** `docs/2026-12-11-tasarim.md`

## Genel kısıtlar
- Puanlar: kolay 10, orta 15, zor 20. Hedef puan varsayılan 100. Süre varsayılan 45 sn, kapatılabilir.
- Oyuncu sayısı 4–6. Bölge sayısı 7. Piyon sayısı 7, her biri bir bölgenin kıyafeti, bir piyon tek oyuncuya.
- Her soru 5 şıklı (A–E), tek doğru.
- Bölge sahipliği: bölge puanı sahibinden kesin büyük olan sahiplenir; eşitlikte sahip değişmez.
- Bir oyunda aynı kart iki kez çıkmaz.
- CDN, uzak yazı tipi, uzak veri yok.

## Dosyalar
- `index.html`, `css/style.css`
- `js/data/regions.js`: `HO.REGIONS = [{id, name, color, cx, cy}]` (cx, cy = harita koordinatında bölge merkezi)
- `js/data/map-cells.js`: `HO.MAP = {w, h, size, cells:[{x, y, r}]}` (r = bölge id), Python ile üretilir: `tools/build_map.py`
- `js/art/pawns.js`: `HO.PAWNS = [{id, region, name, color, svg(size)}]`
- `js/data/game-cards.js`: `HO.GAME_CARDS = [{id, region, difficulty:'kolay'|'orta'|'zor', subject:'edebiyat'|'tarih'|'cografya', q, options:[5], answer:0-4, explain}]`
- `js/data/curriculum.js`: `HO.CURRICULUM[subject][grade] = [{id, name, topics:[{id, name, subtopics:[{id, name}]}]}]`, `HO.LEARN_QUESTIONS = [{id, subject, grade, topic, subtopic, difficulty, region|null, q, options, answer, explain}]`
- `js/logic/game.js`: `HO.Game.create({players:[{name, pawn}], target, timer}) -> state`, `HO.Game.points(diff) -> number`, `HO.Game.drawCard(state, cards, region, diff, rng) -> card|null`, `HO.Game.remaining(state, cards, region, diff) -> number`, `HO.Game.answer(state, card, choice) -> {correct, points, ownerChanged, winner}`
- `js/logic/adaptive.js`: `HO.Adaptive.emptyProgress() -> progress`, `HO.Adaptive.record(progress, question, correct) -> progress`, `HO.Adaptive.next(progress, questions, rng) -> question|null`, `HO.Adaptive.report(progress, subtopics) -> [{id, name, pct, total, status}]`, `HO.Adaptive.weight(stat) -> number`
- `js/ui/*.js`: ekranlar. `js/app.js`: başlatma.
- `tests/test.html` + `tests/*.test.js`: küçük test çatısı (`test(name, fn)`, `eq(a, b)`).

## Uyum kuralları (adaptive.js)
- Alt başlık istatistiği: `{c, w, level(0-2), streak, last:[son 5 sonuç]}`.
- `weight = 1 + 4*(w+1)/(c+w+2)`. Son 5 sonucun en az 4'ü doğru ve toplam ≥ 5 ise ağırlık 0.4'e düşer ("öğrenildi").
- Doğru: streak ≥ 0 ise +1, 2'ye ulaşınca level +1 (en fazla 2) ve streak 0. Yanlış: level −1 (en az 0), streak 0.
- Seçim: önce vadesi gelen tekrar sorusu (yanlış yapılan soru 3 soru sonra tekrar). Yoksa alt başlık ağırlıklı rastgele, sonra o alt başlığın `level` zorluğundaki, son 8 soruda olmayan soru. Bulunamazsa en yakın zorluk, yine yoksa o alt başlıktan herhangi biri.
- Rapor durumu: toplam < 3 "az çözüldü", pct < 50 "zorlanıyorsun", pct < 80 "gelişiyor", diğer "iyi".

## Görevler
1. Harita hücrelerini ve piyon çizimlerini üret. Doğrulama: `tests/map.html` haritayı ve 7 piyonu gösterir, her bölgede en az 15 hücre var.
2. `game.js` ve `adaptive.js`, testler önce. Doğrulama: `tests/test.html` tümü yeşil.
3. Oyun kartları: 7 bölge × 3 zorluk × en az 6 kart, üç dersten karışık, edebiyat kartları yöresel deyim/atasözü/ağız. Veri testi: 5 şık, cevap 0–4, benzersiz id, her bölge-zorlukta ≥ 6 kart.
4. Öğrenme içeriği: PDF'ler gelene kadar her ders için 9. sınıf örnek ünitesi, açıkça "örnek içerik" diye işaretli.
5. Ekranlar: açılış, oyun kurulumu, oyun tahtası, kart, kazanan; öğrenme: profil, ders, sınıf, konu, soru, rapor; proje hakkında.
6. Tarayıcıda uçtan uca deneme: 4 oyunculu oyun hedefe kadar, öğrenme modunda yanlışların ağırlığı arttırdığı görülür.
7. Önizleme olarak yayınla.

## Gözden geçirmede dikkat
1. Bir bölge-zorluk destesi biterse düğme pasif olmalı, oyun kilitlenmemeli.
2. Süre biterken aynı anda şık tıklanırsa puan iki kez işlenmemeli.
3. Aynı isimli iki oyuncu ya da boş isim: boş isim "Oyuncu N" olur.
4. localStorage kapalıysa (gizli mod) öğrenme modu bellekte çalışmaya devam etmeli.
5. 400px genişlikte harita ve kart taşmamalı.
