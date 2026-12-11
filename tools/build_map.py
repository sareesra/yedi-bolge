"""Türkiye'nin 7 bölgesini altıgen hücrelerle çizen harita verisini üretir.

Yaklaşık bir Türkiye sınırı ve 81 il merkezinin koordinatları kullanılır.
Sınırın içindeki her altıgen hücre en yakın il merkezinin bölgesine verilir.
Çıktı: js/data/map-cells.js
"""
import json, math, os

OUTLINE = [  # (boylam, enlem), saat yönünde, yaklaşık
    (26.3, 41.75), (27.0, 42.05), (28.0, 41.95), (29.0, 41.25), (30.0, 41.15),
    (31.4, 41.3), (32.3, 41.75), (33.5, 42.0), (34.9, 42.08), (35.4, 41.65),
    (36.3, 41.35), (37.5, 41.1), (38.4, 40.95), (39.7, 41.0), (40.6, 41.05),
    (41.5, 41.5), (42.5, 41.45), (43.5, 41.1), (43.6, 40.5), (44.3, 40.0),
    (44.8, 39.7), (44.4, 39.4), (44.2, 38.8), (44.5, 38.2), (44.3, 37.5),
    (44.8, 37.15), (44.2, 37.0), (43.4, 37.25), (42.4, 37.1), (41.2, 37.05),
    (40.0, 36.85), (38.8, 36.7), (37.5, 36.65), (36.7, 36.8), (36.6, 36.2),
    (36.0, 35.85), (35.8, 36.3), (36.2, 36.6), (35.6, 36.6), (34.9, 36.75),
    (34.0, 36.3), (33.0, 36.1), (32.0, 36.5), (31.0, 36.85), (30.5, 36.4),
    (30.1, 36.25), (29.2, 36.3), (28.6, 36.75), (27.8, 36.6), (27.4, 37.0),
    (27.2, 37.6), (26.4, 38.3), (26.8, 38.7), (26.7, 39.3), (26.1, 39.5),
    (26.2, 40.05), (26.7, 40.4), (26.0, 40.75), (26.3, 41.2), (26.6, 41.6),
]

P = {
 'marmara': [(26.56,41.68),(27.22,41.73),(27.51,40.98),(28.98,41.01),(29.92,40.77),(30.40,40.76),
             (29.27,40.65),(29.06,40.19),(29.98,40.14),(27.88,39.65),(26.41,40.15)],
 'ege': [(27.14,38.42),(27.43,38.61),(27.84,37.85),(29.09,37.78),(28.36,37.22),(29.41,38.68),
         (29.98,39.42),(30.54,38.76)],
 'akdeniz': [(30.71,36.90),(30.55,37.76),(30.29,37.72),(34.63,36.80),(35.32,37.00),(36.25,37.07),
             (36.20,36.20),(36.94,37.58)],
 'icanadolu': [(32.85,39.93),(30.52,39.78),(32.48,37.87),(33.22,37.18),(34.03,38.37),(34.68,37.97),
               (34.71,38.62),(34.16,39.15),(33.51,39.85),(33.62,40.60),(34.81,39.82),(37.02,39.75),
               (35.49,38.73)],
 'karadeniz': [(31.61,40.73),(31.16,40.84),(31.79,41.45),(32.62,41.20),(32.34,41.63),(33.78,41.38),
               (35.15,42.02),(36.33,41.29),(34.95,40.55),(35.83,40.65),(36.55,40.31),(37.88,40.98),
               (38.39,40.91),(39.48,40.46),(40.23,40.26),(39.72,41.00),(40.52,41.02),(41.82,41.18)],
 'doguanadolu': [(41.27,39.90),(39.49,39.75),(43.10,40.60),(42.70,41.11),(44.04,39.92),(43.05,39.72),
                 (43.38,38.49),(41.49,38.74),(42.11,38.40),(40.50,38.88),(39.55,39.11),(39.22,38.67),
                 (38.31,38.35),(43.74,37.58)],
 'guneydogu': [(37.38,37.07),(37.12,36.72),(38.79,37.16),(38.28,37.76),(40.23,37.91),(40.74,37.31),
               (41.13,37.88),(41.94,37.93),(42.46,37.52)],
}
assert sum(len(v) for v in P.values()) == 81
# İl merkezi olmayan kıyı noktaları: Akdeniz kıyı şeridinin bölgede kalması için
NAMES = {'marmara': ['Edirne', 'Kırklareli', 'Tekirdağ', 'İstanbul', 'Kocaeli', 'Sakarya', 'Yalova', 'Bursa', 'Bilecik', 'Balıkesir', 'Çanakkale'], 'ege': ['İzmir', 'Manisa', 'Aydın', 'Denizli', 'Muğla', 'Uşak', 'Kütahya', 'Afyonkarahisar'], 'akdeniz': ['Antalya', 'Isparta', 'Burdur', 'Mersin', 'Adana', 'Osmaniye', 'Hatay', 'Kahramanmaraş'], 'icanadolu': ['Ankara', 'Eskişehir', 'Konya', 'Karaman', 'Aksaray', 'Niğde', 'Nevşehir', 'Kırşehir', 'Kırıkkale', 'Çankırı', 'Yozgat', 'Sivas', 'Kayseri'], 'karadeniz': ['Bolu', 'Düzce', 'Zonguldak', 'Karabük', 'Bartın', 'Kastamonu', 'Sinop', 'Samsun', 'Çorum', 'Amasya', 'Tokat', 'Ordu', 'Giresun', 'Gümüşhane', 'Bayburt', 'Trabzon', 'Rize', 'Artvin'], 'doguanadolu': ['Erzurum', 'Erzincan', 'Kars', 'Ardahan', 'Iğdır', 'Ağrı', 'Van', 'Muş', 'Bitlis', 'Bingöl', 'Tunceli', 'Elazığ', 'Malatya', 'Hakkari'], 'guneydogu': ['Gaziantep', 'Kilis', 'Şanlıurfa', 'Adıyaman', 'Diyarbakır', 'Mardin', 'Batman', 'Siirt', 'Şırnak']}
for r in P: assert len(NAMES[r]) == len(P[r]), r
# İl merkezi olmayan kıyı noktaları: Akdeniz kıyı şeridinin bölgede kalması için
P['akdeniz'] += [(32.0,36.55),(32.85,36.1),(33.55,36.2),(33.93,36.38),(31.4,36.8),(29.6,36.25)]
NAMES['akdeniz'] += ['Antalya','Mersin','Mersin','Mersin','Antalya','Antalya']
PROV = [n for r in NAMES for n in dict.fromkeys(NAMES[r])]

K = math.cos(math.radians(39))
def proj(lon, lat):
    return ((lon - 25.6) * K * 60, (42.4 - lat) * 60)

poly = [proj(*p) for p in OUTLINE]
cities = [(proj(*c), r, NAMES[r][i]) for r, cs in P.items() for i, c in enumerate(cs)]

def inside(x, y):
    n, c = len(poly), False
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c

S = 9.0  # altıgen yarıçapı (sivri tepeli)
W, H = 19.6 * K * 60, 6.8 * 60
dx, dy = math.sqrt(3) * S, 1.5 * S
cells = []
row = 0
y = S
while y < H:
    x = S + (dx / 2 if row % 2 else 0)
    while x < W:
        if inside(x, y):
            c = min(cities, key=lambda c: (c[0][0] - x) ** 2 + (c[0][1] - y) ** 2)
            cells.append({'x': round(x, 1), 'y': round(y, 1), 'r': c[1], 'p': PROV.index(c[2])})
        x += dx
    y += dy; row += 1

counts = {r: sum(1 for c in cells if c['r'] == r) for r in P}
print(len(cells), counts)
out = {'w': round(W), 'h': round(H), 'size': S, 'provinces': PROV, 'cells': cells}
missing = [n for i, n in enumerate(PROV) if not any(c['p'] == i for c in cells)]
print('hücresiz iller:', missing)
path = os.path.join(os.path.dirname(__file__), '..', 'js', 'data', 'map-cells.js')
with open(path, 'w') as f:
    f.write('/* tools/build_map.py ile üretildi, elle düzenlemeyin */\n')
    f.write('(window.HO = window.HO || {}).MAP = ' + json.dumps(out, separators=(',', ':')) + ';\n')
