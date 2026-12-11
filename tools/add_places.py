"""Oyun kartlarına yer bilgisi ekler: place (kartta görünen yazı) ve il (haritada yanacak iller)."""
import re, glob, json
M = {
 # id: (il listesi, görünen yer; None ise il adları)
 'akdeniz-k-01': (['Adana'], 'Çukurova (Adana)'), 'akdeniz-k-02': ([], None),
 'akdeniz-k-03': (['Antalya'], 'Alanya (Antalya)'), 'akdeniz-k-04': (['Hatay'], None),
 'akdeniz-k-05': (['Antalya'], 'Gazipaşa (Antalya)'), 'akdeniz-k-06': (['Antalya'], 'Gazipaşa (Antalya)'),
 'akdeniz-o-01': (['Antalya'], 'Alanya (Antalya)'), 'akdeniz-o-02': (['Isparta'], None),
 'akdeniz-o-03': (['Antalya'], None), 'akdeniz-o-04': (['Kahramanmaraş'], None),
 'akdeniz-o-05': (['Antalya'], 'Gazipaşa (Antalya)'), 'akdeniz-o-06': (['Antalya'], 'Gazipaşa (Antalya)'),
 'akdeniz-z-01': (['Mersin', 'Antalya'], 'Anamur ve Alanya kıyıları'), 'akdeniz-z-02': ([], None),
 'akdeniz-z-03': (['Hatay'], 'İskenderun (Hatay)'), 'akdeniz-z-04': (['Mersin'], 'Silifke (Mersin)'),
 'akdeniz-z-05': (['Antalya'], 'Gazipaşa (Antalya)'), 'akdeniz-z-06': (['Antalya'], 'Gazipaşa (Antalya)'),
 'doguanadolu-k-01': (['Ağrı'], None), 'doguanadolu-k-02': (['Erzurum', 'Kars'], 'Erzurum-Kars yöresi'),
 'doguanadolu-k-03': (['Muş'], 'Malazgirt (Muş)'), 'doguanadolu-k-04': (['Erzurum'], None),
 'doguanadolu-k-05': (['Erzurum'], None), 'doguanadolu-k-06': (['Erzurum'], None),
 'doguanadolu-o-01': (['Elazığ'], None), 'doguanadolu-o-02': (['Malatya'], None),
 'doguanadolu-o-03': (['Bitlis'], 'Ahlat (Bitlis)'), 'doguanadolu-o-04': (['Kars'], 'Ani (Kars)'),
 'doguanadolu-o-05': (['Erzurum'], None), 'doguanadolu-o-06': (['Erzurum'], None),
 'doguanadolu-z-01': (['Van', 'Bitlis'], 'Van Gölü'), 'doguanadolu-z-02': (['Iğdır'], 'Iğdır Ovası'),
 'doguanadolu-z-03': (['Kars'], 'Sarıkamış (Kars)'), 'doguanadolu-z-04': ([], None),
 'doguanadolu-z-05': (['Erzurum'], None), 'doguanadolu-z-06': (['Erzurum'], None),
 'ege-k-01': ([], None), 'ege-k-02': (['Denizli'], 'Pamukkale (Denizli)'),
 'ege-k-03': (['Kütahya'], 'Dumlupınar (Kütahya)'), 'ege-k-04': (['İzmir'], 'Selçuk (İzmir)'),
 'ege-k-05': ([], None), 'ege-k-06': ([], None), 'ege-o-01': ([], None),
 'ege-o-02': (['İzmir'], 'Küçük Menderes Ovası'), 'ege-o-03': (['İzmir'], None),
 'ege-o-04': (['Afyonkarahisar'], 'Kocatepe (Afyonkarahisar)'), 'ege-o-05': (['İzmir'], None),
 'ege-o-06': ([], None), 'ege-z-01': (['Denizli'], 'Sarayköy (Denizli)'),
 'ege-z-02': (['Aydın', 'Muğla'], 'Bafa Gölü'), 'ege-z-03': (['Manisa'], 'Salihli (Manisa)'),
 'ege-z-04': (['İzmir'], 'Bergama (İzmir)'), 'ege-z-05': (['Muğla'], None), 'ege-z-06': (['İzmir'], None),
 'guneydogu-k-01': (['Şanlıurfa', 'Adıyaman'], 'Atatürk Barajı'), 'guneydogu-k-02': (['Gaziantep', 'Şanlıurfa'], None),
 'guneydogu-k-03': (['Şanlıurfa'], 'Göbeklitepe (Şanlıurfa)'), 'guneydogu-k-04': (['Adıyaman'], 'Nemrut Dağı (Adıyaman)'),
 'guneydogu-k-05': (['Şanlıurfa'], None), 'guneydogu-k-06': (['Gaziantep'], None),
 'guneydogu-o-01': (['Şanlıurfa'], 'Harran Ovası (Şanlıurfa)'), 'guneydogu-o-02': (['Diyarbakır', 'Şanlıurfa'], 'Karacadağ'),
 'guneydogu-o-03': (['Gaziantep'], None), 'guneydogu-o-04': (['Gaziantep'], 'Zeugma (Gaziantep)'),
 'guneydogu-o-05': (['Gaziantep'], None), 'guneydogu-o-06': (['Şanlıurfa'], None),
 'guneydogu-z-01': (['Şanlıurfa'], 'Harran Ovası (Şanlıurfa)'), 'guneydogu-z-02': (['Batman'], 'Raman Dağı (Batman)'),
 'guneydogu-z-03': (['Şanlıurfa'], 'Urfa'), 'guneydogu-z-04': (['Batman'], 'Hasankeyf (Batman)'),
 'guneydogu-z-05': (['Gaziantep'], None), 'guneydogu-z-06': (['Gaziantep'], None),
 'icanadolu-k-01': (['Konya', 'Ankara', 'Aksaray'], 'Tuz Gölü'), 'icanadolu-k-02': (['Kayseri'], 'Erciyes (Kayseri)'),
 'icanadolu-k-03': (['Konya'], 'Çatalhöyük (Konya)'), 'icanadolu-k-04': (['Ankara'], 'Polatlı (Ankara)'),
 'icanadolu-k-05': (['Ankara'], None), 'icanadolu-k-06': (['Konya'], 'Akşehir (Konya)'),
 'icanadolu-o-01': (['Nevşehir'], 'Kapadokya (Nevşehir)'), 'icanadolu-o-02': (['Sivas'], None),
 'icanadolu-o-03': (['Ankara'], 'Gordion, Polatlı (Ankara)'), 'icanadolu-o-04': (['Ankara'], 'Çubuk Ovası (Ankara)'),
 'icanadolu-o-05': (['Kırşehir'], None), 'icanadolu-o-06': (['Konya'], 'Akşehir (Konya)'),
 'icanadolu-z-01': ([], None), 'icanadolu-z-02': (['Konya'], 'Karapınar (Konya)'),
 'icanadolu-z-03': (['Kayseri'], 'Kültepe (Kayseri)'), 'icanadolu-z-04': (['Sivas'], None),
 'icanadolu-z-05': (['Konya'], 'Akşehir (Konya)'), 'icanadolu-z-06': (['Konya'], 'Akşehir (Konya)'),
 'karadeniz-k-01': (['Samsun'], None), 'karadeniz-k-02': (['Ordu'], 'Ünye (Ordu)'),
 'karadeniz-k-03': (['Samsun'], None), 'karadeniz-k-04': (['Trabzon'], None),
 'karadeniz-k-05': (['Rize'], None), 'karadeniz-k-06': (['Samsun'], 'Bafra (Samsun)'),
 'karadeniz-o-01': (['Samsun'], 'Havza (Samsun)'), 'karadeniz-o-02': (['Giresun'], 'Eynesil (Giresun)'),
 'karadeniz-o-03': (['Amasya'], None), 'karadeniz-o-04': (['Samsun'], 'Havza (Samsun)'),
 'karadeniz-o-05': (['Trabzon'], 'Uzungöl (Trabzon)'), 'karadeniz-o-06': ([], None),
 'karadeniz-z-01': (['Giresun'], 'Eynesil (Giresun)'), 'karadeniz-z-02': (['Samsun'], 'Alaçam (Samsun)'),
 'karadeniz-z-03': (['Sinop'], None), 'karadeniz-z-04': (['Sinop'], None),
 'karadeniz-z-05': (['Rize', 'Trabzon', 'Artvin', 'Giresun', 'Ordu'], 'Doğu Karadeniz kıyıları'), 'karadeniz-z-06': (['Karabük'], None),
 'marmara-k-01': (['Bursa'], 'Uludağ (Bursa)'), 'marmara-k-02': (['Edirne', 'Kırklareli', 'Tekirdağ'], 'Ergene Havzası (Trakya)'),
 'marmara-k-03': (['Çanakkale'], None), 'marmara-k-04': (['Bursa'], None),
 'marmara-k-05': (['İstanbul'], None), 'marmara-k-06': (['Edirne'], None),
 'marmara-o-01': ([], None), 'marmara-o-02': (['Balıkesir'], 'Manyas (Balıkesir)'),
 'marmara-o-03': (['Bursa'], 'Mudanya (Bursa)'), 'marmara-o-04': (['Edirne'], None),
 'marmara-o-05': (['Edirne'], None), 'marmara-o-06': (['Edirne'], None),
 'marmara-z-01': (['İstanbul'], 'İstanbul Boğazı'), 'marmara-z-02': (['Kocaeli'], 'Gölcük (Kocaeli)'),
 'marmara-z-03': (['Kocaeli', 'Bursa'], 'Pelekanon ve İznik'), 'marmara-z-04': (['Çanakkale'], 'Gelibolu (Çanakkale)'),
 'marmara-z-05': (['Edirne'], None), 'marmara-z-06': (['Edirne'], None),
}
n = 0
for f in sorted(glob.glob('js/data/cards/*.js')):
    s = open(f).read()
    def rep(m):
        global n
        cid = m.group(1)
        ils, place = M[cid]
        if place is None and ils: place = ', '.join(ils)
        n += 1
        return m.group(0) + ' place: %s, il: %s,' % (json.dumps(place, ensure_ascii=False), json.dumps(ils, ensure_ascii=False))
    s = re.sub(r'id: "([a-z]+-[koz]-\d\d)", region: "[a-z]+",(?! place:)', rep, s)
    open(f, 'w').write(s)
print(n, 'kart güncellendi; eşlemede', len(M))
