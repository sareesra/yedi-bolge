#!/usr/bin/env python3
"""Kutu oyunu icin elle cizilebilir kart ornekleri (HTML -> PNG/PDF, Chrome ile)."""
import re, glob, os, math, subprocess, html, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'kutu-oyunu')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
W = '#fffdf7'; K = '#2b2622'

# ---- soru kartlari ----
CARDS = {}
for f in glob.glob(ROOT + '/js/data/cards/*.js'):
    for l in open(f, encoding='utf-8'):
        m = re.search(r'id: "([^"]+)".*?place: (null|"[^"]*").*?subject: "(\w+)", q: "((?:\\.|[^"\\])*)", options: \[(.*?)\], answer: (\d)', l)
        if m:
            un = lambda s: s.replace('\\"', '"')
            CARDS[m[1]] = dict(place=m[2].strip('"'), subject=m[3], q=un(m[4]),
                               o=[un(x) for x in re.findall(r'"((?:\\.|[^"\\])*)"', m[5])], a=int(m[6]))

# ---- cizim yardimcilari ----
def p(d, f='none', w=3, s=K, x=''): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" {x}/>'
def c(x, y, r, f='none', w=3): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{K}" stroke-width="{w}"/>'
def e(x, y, a, b, f='none', w=3, t=0): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" stroke="{K}" stroke-width="{w}" transform="rotate({t} {x} {y})"/>'
def r(x, y, w_, h, f='none', w=3, rx=0): return f'<rect x="{x}" y="{y}" width="{w_}" height="{h}" rx="{rx}" fill="{f}" stroke="{K}" stroke-width="{w}"/>'
def g(s, x=0, y=0, k=1, rot=0): return f'<g transform="translate({x} {y}) scale({k}) rotate({rot})">{s}</g>'
def t(x, y, s, size=20, f=K, a='middle'): return f'<text x="{x}" y="{y}" font-size="{size}" fill="{f}" text-anchor="{a}">{s}</text>'
def waves(x0, x1, y, n=1, step=30, s='#2f76b5'):
    o = ''
    for i in range(n):
        d = f'M{x0} {y+i*14}'
        for _ in range(int((x1-x0)/step)): d += f' q{step/4} -9 {step/2} 0 t{step/2} 0'
        o += p(d, w=2.5, s=s)
    return o

# ---- kenar motifleri: merkez 0,0, yaklasik 40x40 ----
def lale(): return p('M0 19V2', w=2.5, s='#3d8b4f') + p('M0 16q-12 -2 -13 -13q11 2 13 13q2 -11 13 -13q-1 11 -13 13', '#9ccf9f', 2) + p('M-10 -18q4 5 5 6q4 -8 5 -10q1 2 5 10q1 -1 5 -6q5 20 -10 21q-15 -1 -10 -21z', '#e8695f', 2.5)
def zeytin(): return p('M-18 12Q0 4 18 -14', w=2.5) + e(-8, -3, 10, 4, '#a9c98a', 2, 35) + e(7, 12, 10, 4, '#a9c98a', 2, 10) + e(9, -13, 10, 4, '#a9c98a', 2, 25) + e(-6, 15, 5, 7, '#6d7f3a', 2)
def portakal(): return c(0, 4, 14, '#f7a64a', 2.5) + p('M0 -10q2 -8 14 -9q-2 10 -14 9', '#8cc084', 2) + p('M-6 2h.1M4 8h.1M-2 11h.1', w=3)
def bugday(): return p('M0 20V-14', w=2.5) + ''.join(e(sx*6, y, 4, 7, '#f0cf6b', 2, sx*35) for y in (-8, 1, 10) for sx in (-1, 1)) + e(0, -16, 4, 6, '#f0cf6b', 2)
def hamsi(): return p('M-18 0Q-4 -12 12 0L20 -8V8L12 0Q-4 12 -18 0z', '#a9cbe0', 2.5) + c(-10, -1, 1.6, K, 1) + p('M-4 -5q3 5 0 10', w=2)
def kar(s='#5d7fb8'): return ''.join(f'<g transform="rotate({a})">' + p('M0 0V-18M-5 -15L0 -10L5 -15', w=2.5, s=s) + '</g>' for a in range(0, 360, 60))
def fistik(): return p('M0 -18Q16 -6 12 8Q6 20 0 18Q-6 20 -12 8Q-16 -6 0 -18z', '#e9d3ae', 2.5) + p('M0 -16Q7 -2 1 15Q-7 -2 0 -16z', '#9cc46a', 2)

# ---- manzaralar 420x210 (alt kenara oturur) ----
def agac(x, y, k=1, f='#7db487'): return g(p('M0 0V-10', w=4) + p('M-16 -10L0 -34L16 -10zM-13 -26L0 -48L13 -26z', f), x, y, k)
def cami(x, y, k=1, f='#d8e2ee'):
    m = lambda x: p(f'M{x-4} 0V-78L{x} -96L{x+4} -78V0zM{x-7} -56H{x+7}', f, 2.5)
    return g(m(-58) + m(58) + r(-44, -32, 88, 32, f) + p('M-32 -32Q-32 -70 0 -72Q32 -70 32 -32zM0 -72V-84', f) + p('M-10 0V-14Q0 -26 10 -14V0z', W, 2.5), x, y, k)
def yelkenli(x, y, k=1): return g(p('M-26 0H26L16 14H-16z', '#c98d5e') + p('M0 0V-44L24 -6H0M-4 -34V-6H-20z', W), x, y, k)
def vapur(x, y, k=1): return g(p('M-60 0H62L50 22H-50z', W) + p('M-54 10H56', w=5, s='#c23b4e') + r(-42, -18, 80, 18, W) + r(-28, -32, 48, 14, W) + r(-8, -54, 15, 22, '#e3b94a') + p('M0 -60q8 -10 0 -16q16 -4 10 -14', w=2.5, s='#999') + ''.join(c(a, -9, 4, '#bcd9ee', 2) for a in (-30, -14, 2, 18, 31)), x, y, k)
def balon(x, y, k=1, f='#f08a4b'): return g(p('M0 -50Q32 -48 30 -18Q26 4 8 18H-8Q-26 4 -30 -18Q-32 -48 0 -50z', f) + p('M0 -50Q-18 -20 -5 18M0 -50Q18 -20 5 18', w=2) + p('M-7 18L-6 28M7 18L6 28', w=2) + r(-8, 28, 16, 11, '#c98d5e', 2.5), x, y, k)
def peri(x, y, k=1): return g(p('M-20 0Q-12 -40 -9 -62H9Q12 -40 20 0z', '#f3dfc0') + p('M-17 -60Q-12 -84 0 -86Q12 -84 17 -60z', '#b08a6a') + r(-5, -24, 10, 14, '#6d5a4a', 2, 4), x, y, k)
def palmiye(x, y, k=1): return g(p('M-4 0Q4 -40 -2 -70L5 -70Q12 -38 6 0z', '#c98d5e') + ''.join(p(d, '#7db487', 2.5) for d in ('M0 -70Q-20 -92 -42 -72Q-20 -78 0 -70', 'M0 -70Q20 -92 44 -70Q20 -78 0 -70', 'M0 -70Q-28 -70 -34 -44Q-20 -62 0 -70', 'M0 -70Q28 -70 36 -44Q20 -62 0 -70')), x, y, k)
def sc_marmara():
    return cami(95, 138, 1) + p('M180 138H420', w=4) + p('M232 170V62M350 170V62', w=6) + p('M180 128Q205 110 232 64Q291 160 350 64Q380 115 420 128', w=2.5) + ''.join(p(f'M{x} 138V{y}', w=1.6) for x, y in ((252, 95), (272, 108), (291, 112), (310, 108), (330, 95))) + waves(0, 420, 165) + vapur(150, 172, .75) + waves(0, 420, 198, 1)
def sc_ege():
    mill = p('M-18 0L-13 -56H13L18 0z', W) + p('M-16 -56L0 -78L16 -56z', '#c98d5e') + ''.join(f'<g transform="translate(0 -52) rotate({a})">' + p('M0 0V-38M0 -12H11V-38H0', '#bfe3df', 2.2) + '</g>' for a in (20, 110, 200, 290)) + r(-5, -18, 10, 18, '#6aa9c9', 2.2)
    tree = p('M-5 0Q2 -20 -8 -36M5 0Q0 -20 12 -36', w=5, s='#8a6a4a') + p('M-34 -36Q-40 -60 -14 -62Q0 -80 18 -62Q42 -60 34 -38Q10 -26 -34 -36z', '#a9c98a') + c(-12, -46, 3, '#55652c', 2) + c(10, -50, 3, '#55652c', 2) + c(20, -42, 3, '#55652c', 2)
    return p('M180 128Q240 90 290 128M270 128Q340 76 420 112V128', '#cfe6d8') + waves(160, 420, 134, 1) + p('M0 210V128Q80 96 150 138Q190 160 210 210z', '#e8dfb8') + g(mill, 62, 116, 1.05) + g(tree, 142, 146, .9) + yelkenli(300, 160, 1) + waves(210, 420, 186, 2)
def sc_akdeniz():
    return c(330, 48, 24, '#f7d354') + ''.join(p(f'M{330+34*math.cos(a)} {48+34*math.sin(a)}L{330+46*math.cos(a)} {48+46*math.sin(a)}', w=2.5) for a in [i*math.pi/4 for i in range(8)]) + p('M0 140L50 72L84 110L132 50L190 122L228 88L290 140z', '#d9cdb8') + p('M112 74L132 50L150 72L140 68L132 78L122 68z', W, 2.5) + p('M0 140H420', w=2.5) + p('M0 210V150Q90 130 170 160Q200 180 200 210z', '#f4e2b0') + palmiye(48, 170, 1) + g(p('M0 0V-24', w=6, s='#8a6a4a') + c(0, -44, 28, '#8cc084') + ''.join(c(a, b, 5, '#f7a64a', 2) for a, b in ((-12, -50), (6, -58), (12, -38), (-6, -32))), 136, 172, .95) + waves(210, 420, 162, 4)
def sc_ic():
    w = ''.join(g(bugday(), x, 190, .9) for x in range(14, 420, 28))
    return balon(90, 62, 1) + balon(215, 44, .7, '#8cc0d8') + balon(350, 66, .9, '#e3b94a') + p('M0 170Q110 130 210 158T420 150V210H0z', '#f5e6bd') + peri(60, 172, .85) + peri(150, 168, 1) + peri(196, 172, .7) + peri(290, 168, .95) + peri(380, 170, .75) + w
def sc_kara():
    rain = ''.join(p(f'M{x} {y}l-5 12', w=2.2, s='#2f76b5') for x, y in ((70, 60), (92, 66), (114, 60), (81, 82), (103, 84)))
    ev = r(-22, -26, 44, 26, '#c98d5e') + p('M-28 -26L0 -48L28 -26z', '#8a5a3c') + r(-5, -16, 10, 16, '#f2dfb5', 2) + p('M-22 -13H-5M5 -13H22', w=2)
    tea = ''.join(p(f'M{-10} {y}Q110 {y-26} 230 {y+6}', w=9, s='#4f9a5c') + p(f'M{-10} {y}Q110 {y-26} 230 {y+6}', w=1.5, s='#1f5a30', x='stroke-dasharray="5 5"') for y in (172, 190, 208))
    return p('M40 46q-4 -22 20 -22q10 -20 34 -10q26 -6 28 14q22 2 14 20q-40 6 -96 -2z', '#dfe7ee') + rain + p('M120 150L200 48L262 110L318 36L420 130V150z', '#a8cfae') + p('M0 210V140Q100 106 180 136Q250 160 250 210z', '#86bd90') + agac(160, 134, .8) + agac(208, 150, .9) + agac(330, 120, .7) + agac(365, 126, .9) + agac(290, 130, .8) + g(ev, 70, 138, 1) + tea + waves(250, 420, 168, 3)
def sc_dogu():
    return p('M20 150L130 40Q150 26 168 42L235 112L276 80Q288 72 300 82L400 150z', '#c9c0dd') + p('M92 78L130 40Q150 26 168 42L202 78L184 72L170 88L150 70L130 90L112 74z', W, 2.5) + p('M258 94L276 80Q288 72 300 82L318 95L302 92L288 102L274 92z', W, 2.5) + p('M0 150H420', w=2.5) + p('M0 210V156Q50 144 90 162Q120 176 120 210z', W) + g(kediyuz(), 56, 174, .42) + waves(125, 420, 168, 3) + g(kar(), 40, 40, .9) + g(kar(), 240, 30, .7) + g(kar(), 370, 48, 1) + g(kar(), 70, 92, .6)
def sc_guney():
    o = c(60, 46, 24, '#f7c15a')
    def ev(x, y, w_, h, n): return r(x, y, w_, h, '#f1d9a8') + ''.join(p(f'M{x+w_*(i+.5)/n-7} {y+h-8}v-16q7 -12 14 0v16z', '#8a5a3c', 2.2) for i in range(n)) + p(f'M{x} {y+8}H{x+w_}', w=2)
    o += p('M0 130Q140 20 420 110V210H0z', '#e9c98c') + p('M196 70V14Q203 2 210 14V70zM192 36H214', '#f1d9a8', 2.5)
    o += ev(150, 66, 92, 44, 3) + ev(250, 82, 80, 42, 2) + ev(70, 96, 92, 46, 3) + ev(168, 110, 104, 46, 3) + ev(280, 120, 110, 46, 3) + ev(14, 142, 120, 56, 3) + ev(142, 156, 124, 48, 3) + ev(274, 166, 130, 42, 3)
    return o

# ---- kahraman cizimler 200x200 ----
def kediyuz(): return p('M-62 -20L-56 -72L-24 -52Q0 -60 24 -52L56 -72L62 -20Q70 50 0 56Q-70 50 -62 -20z', W, 4) + e(-26, -10, 12, 14, '#6db4e8', 4) + e(26, -10, 12, 14, '#f0a83c', 4) + e(-26, -10, 3, 10, K, 1) + e(26, -10, 3, 10, K, 1) + p('M-6 14H6L0 21zM0 21q-8 12 -16 4M0 21q8 12 16 4', '#e99', 3) + p('M-36 16L-76 8M-36 24L-74 30M36 16L76 8M36 24L74 30', w=2.5)
def hero(k):
    if k == 'marmara': return vapur(98, 112, 1.35) + waves(5, 195, 152, 2)
    if k == 'ege': return p('M78 18H122V34L114 42V58Q154 78 150 112Q144 154 116 172V184H84V172Q56 154 50 112Q46 78 86 58V42L78 34z', '#e6a06c') + p('M80 36Q40 36 58 82M120 36Q160 36 142 82', w=6) + p('M52 98H148M52 126H148', w=3) + p('M56 118' + 'v-12h12v8h-6'*0 + ''.join(f'M{x} 120V106H{x+12}V116H{x+6}' for x in range(58, 140, 18)), w=2.5)
    if k == 'akdeniz': return p('M10 40Q80 10 180 34', w=5, s='#8a6a4a') + p('M70 30V56M130 24V70', w=3.5) + c(68, 92, 38, '#f7a64a') + c(132, 112, 44, '#f7a64a') + c(132, 112, 34, '#fbd08f') + ''.join(p(f'M132 112L{132+34*math.cos(a)} {112+34*math.sin(a)}', w=2.5) for a in [i*math.pi/4 for i in range(8)]) + p('M70 46Q30 20 14 60Q46 72 70 46zM130 40Q160 10 190 44Q160 66 130 40z', '#8cc084') + p('M58 84h.1M74 100h.1M64 108h.1', w=5)
    if k == 'icanadolu': return g(e(0, 52, 30, 38, '#d99a5c', 3.5) + r(-6, -92, 12, 112, '#b9773f', 3) + r(-9, -112, 18, 24, '#b9773f', 3) + p('M-9 -106h-9M-9 -96h-9M9 -106h9M9 -96h9', w=4) + p('M-2 -90V74M3 -90V74', w=1.5) + p('M-12 74H12', w=4) + c(0, 46, 5, '#6d4423', 2) + ''.join(p(f'M-6 {y}H6', w=2) for y in range(-78, 16, 14)), 100, 112, .95, 0) + g(bugday(), 36, 130, 1.8) + g(bugday(), 164, 130, 1.8)
    if k == 'karadeniz': return g(p('M-20 -30H20Q26 40 20 78Q0 88 -20 78Q-26 40 -20 -30z', '#c9824a', 3.5) + r(-7, -66, 14, 36, '#a9683a') + p('M0 -100Q22 -84 12 -64H-12Q-22 -84 0 -100z', '#c9824a') + c(-5, -78, 2.5, K) + c(5, -78, 2.5, K) + p('M-5 -64V66M0 -64V66M5 -64V66', w=1.5) + p('M-13 8v26M13 8v26', w=4) + r(-10, 46, 20, 6, W, 2.5), 78, 106, .95) + p('M128 28Q150 100 132 176', w=5, s='#8a5a3c') + p('M128 28Q126 100 132 176', w=2)
    if k == 'doguanadolu': return g(kediyuz(), 100, 108, 1.2)
    return p('M62 186V140Q44 120 52 78L58 70L100 8L142 70L148 78Q156 120 138 140V186z', '#d8ccb4') + p('M54 76Q100 60 146 76', w=4) + e(80, 100, 9, 5, W) + e(120, 100, 9, 5, W) + p('M68 88q12 -8 22 0M110 88q12 -8 22 0M100 94L92 122H108', w=3) + p('M84 136Q100 130 116 136', w=3) + p('M60 124Q66 164 100 170Q134 164 140 124M74 146v18M88 150v18M100 150v18M112 150v18M126 146v18', w=2.5)

# ---- sekilli cerceveler 420x600 ----
def frame(k):
    if k == 'marmara':
        mn = lambda x: p(f'M{x-13} 570V150L{x} 70L{x+13} 150V570z', '#d8e2ee') + r(x-19, 200, 38, 14, '#bcd0e4') + r(x-19, 330, 38, 14, '#bcd0e4')
        return mn(38) + mn(382) + p('M66 570V230Q70 110 210 84Q350 110 354 230V570z', W, 4) + p('M210 84V48', w=4) + p('M220 22A15 15 0 1 0 220 48A11 11 0 1 1 220 22z', '#e3b94a', 2.5) + p('M66 230H354', w=3) + ''.join(g(lale(), x, 196, .9) for x in (130, 170, 210, 250, 290)) + r(20, 570, 380, 16, '#bcd0e4')
    if k == 'ege':
        col = lambda x: r(x-26, 160, 52, 14, '#e5f0ea') + r(x-20, 174, 40, 366, W) + p(f'M{x-8} 180V534M{x+8} 180V534', w=2) + r(x-26, 540, 52, 14, '#e5f0ea')
        return p('M20 130L210 34L400 130z', '#cfe6e0', 4) + g(zeytin(), 210, 92, 1.5) + r(20, 130, 380, 30, W) + ''.join(p(f'M{x} 152V138H{x+14}V148H{x+8}', w=2.2) for x in range(34, 384, 24)) + col(52) + col(368) + r(14, 554, 392, 14, '#e5f0ea') + r(6, 568, 408, 16, '#cfe6e0')
    if k == 'akdeniz':
        return p('M60 540L72 70V44H104V64H134V44H166V64H194V44H226V64H254V44H286V64H316V44H348V70L360 540z', '#f6d8c0', 4) + p('M74 92H346', w=3) + r(90, 190, 240, 336, W, 2.5, 8) + palmiye(36, 562, .72) + palmiye(386, 562, .72) + waves(10, 410, 566, 2)
    if k == 'icanadolu':
        return p('M210 20Q404 30 396 230Q384 390 258 486H162Q36 390 24 230Q16 30 210 20z', '#fbe3a6', 4) + p('M210 20Q130 50 120 130M210 20Q290 50 300 130M210 20V106M150 440L185 486M270 440L235 486M210 440V486', w=2.5) + p('M74 250Q80 112 210 106Q340 112 346 250Q344 350 296 440H124Q76 350 74 250z', W, 2.5) + p('M166 486L176 524M254 486L244 524', w=3) + r(170, 524, 80, 50, '#c98d5e', 3.5, 6) + p('M170 540H250M190 524V574M210 524V574M230 524V574', w=2) + g(peri(0, 0, 1), 60, 586) + g(peri(0, 0, .8), 362, 586) + g(peri(0, 0, .6), 108, 586)
    if k == 'karadeniz':
        return p('M300 100V50H336V126', '#b98a66') + p('M318 40q14 -10 4 -20q12 -4 8 -14', w=3, s='#999') + r(50, 170, 320, 390, '#e2b98a', 4) + ''.join(p(f'M50 {y}H370', w=2) for y in range(200, 560, 28)) + r(82, 196, 256, 346, W, 3, 6) + p('M14 182L210 46L406 182L392 196L210 72L28 196z', '#8a5a3c', 4) + p('M50 178L210 72L370 178z', '#cf9a66', 2.5) + g(hamsi(), 210, 138, 1.9) + agac(26, 574, 1.3) + agac(394, 574, 1.3) + p('M6 574H414', w=3)
    if k == 'doguanadolu':
        return p('M210 14L362 176H58z', '#c9c0dd', 4) + p('M210 14L130 176M210 14L178 176M210 14L242 176M210 14L290 176', w=2.2) + r(58, 176, 304, 26, '#e3dcf0') + ''.join(p(f'M{x} 189l9 -9l9 9l-9 9z', '#8566b8', 1.8) for x in range(66, 346, 20)) + r(70, 202, 280, 340, W, 4) + r(58, 542, 304, 16, '#e3dcf0') + r(44, 558, 332, 18, '#c9c0dd') + g(kar(), 46, 60, 1.2) + g(kar(), 368, 54, 1.4) + g(kar(), 32, 300, 1) + g(kar(), 388, 340, 1)
    o = r(18, 30, 384, 544, '#f1d9a8', 4)
    for i in range(13):
        a0, a1 = math.pi + i*math.pi/13, math.pi + (i+1)*math.pi/13
        q = lambda R, a: f'{210+R*math.cos(a):.1f} {240+R*math.sin(a):.1f}'
        o += p(f'M{q(138,a0)}L{q(178,a0)}A178 178 0 0 1 {q(178,a1)}L{q(138,a1)}z', '#d9a05e' if i % 2 == 0 else W, 2.5)
    for i, y in enumerate(range(240, 560, 40)):
        f = W if i % 2 else '#d9a05e'; o += r(32, y, 40, 40, f, 2.5) + r(348, y, 40, 40, f, 2.5)
    return o + p('M72 560V240A138 138 0 0 1 348 240V560z', W, 4) + g(fistik(), 48, 66, 1.1) + g(fistik(), 372, 66, 1.1)

# ---- soru cizimleri 340x120 ----
def qd(i):
    if i == 'marmara-k-05': return p('M20 104Q50 60 90 104zM70 104Q110 40 160 104zM140 104Q180 66 214 104zM200 104Q250 46 310 104z', '#d8d2c8') + ''.join(c(x, y, 10, '#f3cf4f') + t(x, y+5, '₺', 13) for x, y in ((58, 62), (114, 48), (182, 68), (250, 44), (282, 68))) + p('M42 26l4 10M170 20v12M316 30l-6 10', w=2.5)
    if i == 'marmara-o-04': return g(p('M-4 0V-66L0 -82L4 -66V0z', '#d8e2ee', 2.5), 132, 80) + g(p('M-4 0V-66L0 -82L4 -66V0z', '#d8e2ee', 2.5), 208, 80) + cami(170, 110, 1.1) + t(70, 60, '?', 44) + t(270, 60, '?', 44)
    if i == 'marmara-z-01': return p('M30 10Q120 8 150 30Q160 60 190 70Q230 74 310 112H180Q130 96 120 74Q80 40 30 50z', '#bfe0f2') + p('M70 28L135 42L160 78L225 98M212 88L226 98L210 104', w=4, s='#c23b4e') + t(60, 78, 'KARADENİZ', 14) + t(272, 80, 'MARMARA', 14)
    if i == 'ege-k-02': return ''.join(p(f'M{x} {y}Q{x+w/2} {y+16} {x+w} {y}V{y+22}Q{x+w/2} {y+38} {x} {y+22}z', W) + p(f'M{x} {y}Q{x+w/2} {y-12} {x+w} {y}Q{x+w/2} {y+16} {x} {y}z', '#a9dcec') for x, y, w in ((120, 18, 100), (60, 42, 110), (170, 44, 110), (20, 70, 120), (130, 72, 120), (240, 70, 90))) + p('M160 4q6 -6 0 -10M180 6q6 -6 0 -12', w=2)
    if i == 'ege-o-05': return c(276, 34, 18, '#f7b35a') + waves(10, 330, 62, 2) + p('M40 100H180M50 100V116M170 100V116M40 78H180M50 78V100M170 78V100', w=5, s='#8a6a4a') + c(84, 48, 11, W) + p('M70 98V74Q84 56 98 74V98', '#f4b6a6') + c(134, 48, 11, W) + p('M120 98V74Q134 56 148 74V98', '#a9cbe0') + p('M200 24h34v22h-20l-12 10l2 -10h-4z', W, 2.5) + t(217, 41, 'çıt!', 14) + p('M0 116H340', w=2.5)
    if i == 'ege-z-04': return p('M50 24H150V96H50zM50 24q-14 0 -14 10t14 8M150 96q14 0 14 -10t-14 -8', '#efe2b4') + p('M64 42H136M64 56H136M64 70H120', w=2) + p('M38 14L162 108M162 14L38 108', w=5, s='#c23b4e') + t(188, 72, '→', 34) + g(e(0, 0, 36, 22, W) + c(40, -14, 13, '#e9d3ae') + p('M48 -18h.1M-20 20V38M-6 22V38M10 22V38M24 20V38', w=4) + p('M-26 -6q6 -8 12 0q6 -8 12 0q6 -8 12 0q6 -8 12 0', w=2), 260, 62, 1) + t(322, 48, '?', 34)
    if i == 'akdeniz-k-05': return g(p('M-34 20V-6Q-30 -20 -10 -18H26L34 -40L46 -32L64 -28Q66 -14 48 -14L40 4V20H30V6H-22V20z', '#e0b487') + p('M-34 -6Q-52 -18 -46 -34', w=4) + c(47, -27, 2, K), 230, 92) + ''.join(c(x, y, r_, '#cfc8bc') for x, y, r_ in ((100, 40, 8), (136, 26, 7), (160, 46, 6))) + p('M70 50L86 44M110 24L122 22', w=2) + c(36, 34, 12, W) + p('M36 46V82M36 82L24 112M36 82L50 112M36 56L62 44M36 56L20 72', w=4) + p('M0 114H340', w=2.5)
    if i == 'akdeniz-o-01': return p('M10 116V50Q30 4 170 4Q310 4 330 50V116H300Q304 40 170 34Q36 40 40 116z', '#cdbfa8') + ''.join(p(f'M{x-9} {y}L{x} {y+l}L{x+9} {y}', '#e9dcc4') for x, y, l in ((90, 44, 34), (124, 38, 22), (170, 34, 42), (214, 38, 24), (250, 43, 32))) + ''.join(p(f'M{x-12} 116L{x} {y}L{x+12} 116z', '#e9dcc4') for x, y in ((90, 96), (170, 94), (250, 98)))
    if i == 'akdeniz-z-04': return p('M0 50Q80 30 170 56T340 50V116H0z', '#bfe0f2') + waves(10, 330, 72, 3) + g(p('M-30 14L-36 -20L-16 -4L0 -28L16 -4L36 -20L30 14z', '#f3cf4f') + c(0, -32, 4, '#c23b4e', 2), 170, 48, 1, -12) + p('M214 44q10 -8 20 0M106 46q10 -8 20 0', w=2.5) + t(290, 36, '1190', 20)
    if i == 'icanadolu-k-06': return p('M58 14Q80 4 102 14L142 76L122 86L108 58L116 112H44L52 58L38 86L18 76z', '#b98a66') + p('M80 12V112M66 12Q80 34 94 12', w=3) + p('M20 76l17 9M140 76l-17 9M46 110H114M64 12Q80 30 96 12', w=9, s='#f3e6cf') + p('M180 92H320M196 92V114M304 92V114', w=5, s='#8a6a4a') + p('M214 72H286Q280 92 250 92Q220 92 214 72z', W) + p('M236 62q6 -8 0 -16M252 62q6 -8 0 -16M268 62q6 -8 0 -16', w=2.5) + p('M116 58Q170 40 208 66', w=3, x='stroke-dasharray="6 6"')
    if i == 'icanadolu-o-01': return peri(70, 112, 1.15) + peri(130, 112, .9) + peri(200, 112, 1.2) + peri(262, 112, .85) + balon(306, 48, .75) + p('M0 112H340', w=2.5) + balon(26, 34, .5, '#8cc0d8')
    if i == 'icanadolu-z-03': return p('M110 10Q170 2 230 10Q240 60 230 108Q170 118 110 108Q100 60 110 10z', '#dcb083') + ''.join(p(f'M{x} {y}l10 4l-10 4zM{x+10} {y+4}h8', K, 1.5) if (x+y) % 3 else p(f'M{x} {y}l4 12l4 -12z', K, 1.5) for y in range(22, 100, 18) for x in range(122, 214, 23)) + t(56, 72, '?', 44) + t(284, 72, '?', 44)
    if i == 'karadeniz-k-02': return waves(120, 340, 84, 3) + p('M0 116Q60 84 120 116z', '#d9c7a0') + c(150, 18, 10, W) + p('M150 28V62', w=14, s='#86bd90') + p('M144 60V82M157 60V82', w=8, s='#3f5f8f') + p('M144 82V106M157 82V106', w=4) + p('M150 36L190 30L262 6', w=3.5) + p('M262 6V76', w=1.5) + g(hamsi(), 262, 84, 1) + g(hamsi(), 306, 106, .9) + p('M128 84q10 -8 20 0', w=2)
    if i == 'karadeniz-o-05': return p('M0 70L70 8L130 60L200 4L270 56L340 20V116H0z', '#a8cfae') + p('M70 84Q170 56 270 84Q250 112 170 112Q90 112 70 84z', '#a9dcec') + agac(30, 104, .8) + agac(58, 76, .6) + agac(300, 100, .9) + agac(270, 72, .6) + p('M130 90h30M170 98h36', w=2, s='#2f76b5')
    if i == 'karadeniz-z-03': return waves(5, 335, 100, 2) + ''.join(g(p('M-44 0H44L34 20H-34z', '#b98a66') + p('M-18 0V-58M16 0V-58', w=3.5) + p(f'M-34 -14Q-18 -22 -4 -14V-46Q-18 -54 -34 -46zM2 -14Q16 -22 30 -14V-46Q16 -54 2 -46z', W, 2.5) + p('M-28 9h6M-8 9h6M12 9h6', w=4), x, 78, 1) for x in (64, 276)) + p('M170 30L178 46L196 42L184 56L196 70L178 68L170 84L162 68L144 70L156 56L144 42L162 46z', '#f7b35a')
    if i == 'doguanadolu-k-05': return c(60, 56, 16, W) + p('M60 72Q30 78 30 116H90Q90 78 60 72z', '#c9c0dd') + p('M53 52h.1M67 52h.1', w=4) + c(60, 64, 4, K, 1) + c(284, 60, 16, W) + p('M284 76Q254 80 254 116H314Q314 80 284 76z', '#a9cbe0') + p('M277 56h.1M291 56h.1M277 66q7 6 14 0', w=3.5) + p('M92 8H226V48H116L92 60L98 48H92z', W) + t(159, 35, 'Essah mı la?', 19)
    if i == 'doguanadolu-o-03': return ''.join(g(p(f'M-18 0V{-h}Q0 {-h-16} 18 {-h}V0z', '#d8ccb4') + p(f'M0 {-h}l8 10l-8 10l-8 -10zM0 {-h+20}l8 10l-8 10l-8 -10z', '#f1e7d2', 2) + p('M-10 -12H10M-10 -20H10', w=2), x, 112) for x, h in ((50, 70), (106, 84), (168, 60), (230, 86), (290, 68))) + p('M0 112H340M20 112l4 -10l4 10M136 112l4 -10l4 10M260 112l4 -10l4 10', w=2.5)
    if i == 'doguanadolu-z-01': return p('M10 84L84 18H116L176 84z', '#c9c0dd') + p('M84 18Q100 28 116 18', '#e8695f') + t(240, 60, '?', 40) + p('M150 84Q240 64 330 84Q330 112 240 114Q160 112 150 84z', '#a9dcec') + t(242, 102, 'VAN GÖLÜ', 14) + p('M96 10q-8 -6 0 -10', w=2)
    if i == 'guneydogu-k-04': return p('M60 70L170 4L280 70z', '#e9c98c') + ''.join(g(hero('guneydogu'), x, 44, .37) for x in (34, 98, 166, 232)) + p('M0 114H340', w=2.5)
    if i == 'guneydogu-o-05': return p('M60 60L130 24L200 60L130 96z', '#eec172') + p('M60 60V76L130 112L200 76V60M130 96V112', '#d99a4a') + p('M95 42L165 78M165 42L95 78', w=2.5) + c(130, 60, 7, '#9cc46a', 2) + p('M188 44q8 -18 18 -6t18 -6', w=9, s='#a9c98a') + p('M188 44q8 -18 18 -6t18 -6', w=2) + c(226, 30, 6, '#a9c98a', 2) + p('M228 29h.1', w=3) + c(292, 46, 16, W) + p('M276 44H308', w=2.5) + r(277, 40, 12, 9, K) + r(295, 40, 12, 9, K) + p('M286 56q6 5 12 0M292 62V104M292 74L262 82', w=3)
    if i == 'guneydogu-z-02': return p('M0 112H340M120 112L150 40L180 112M132 84H168', w=4) + p('M70 52L230 20L234 32L74 64z', '#e3b94a') + p('M228 14Q252 24 244 50L232 46z', '#c23b4e') + p('M240 48V112', w=2) + r(60, 60, 22, 30, '#999') + p('M274 60q-16 24 0 26q16 -2 0 -26zM304 36q-13 20 0 22q13 -2 0 -22z', K, 2)
    return ''

REG = [
 ('marmara', 'Marmara', '#3f7fc4', '#eaf2fb', lale, sc_marmara, 'Lale', 'Boğaz, köprü ve vapur', 'Cami kubbesi ve minareler', 'Vapur', ['marmara-k-05', 'marmara-o-04', 'marmara-z-01']),
 ('ege', 'Ege', '#2aa198', '#e6f5f3', zeytin, sc_ege, 'Zeytin dalı', 'Yel değirmeni ve yelkenli', 'Antik tapınak', 'Amfora', ['ege-k-02', 'ege-o-05', 'ege-z-04']),
 ('akdeniz', 'Akdeniz', '#f08a4b', '#fef0e6', portakal, sc_akdeniz, 'Portakal', 'Toroslar, palmiye ve deniz', 'Kızılkule', 'Portakal dalı', ['akdeniz-k-05', 'akdeniz-o-01', 'akdeniz-z-04']),
 ('icanadolu', 'İç Anadolu', '#d1a12c', '#fdf6df', bugday, sc_ic, 'Buğday başağı', 'Peri bacaları ve balonlar', 'Kapadokya balonu', 'Bağlama', ['icanadolu-k-06', 'icanadolu-o-01', 'icanadolu-z-03']),
 ('karadeniz', 'Karadeniz', '#3d8b4f', '#e9f5ec', hamsi, sc_kara, 'Hamsi', 'Yağmur, çay bahçesi, yayla evi', 'Yayla evi', 'Kemençe', ['karadeniz-k-02', 'karadeniz-o-05', 'karadeniz-z-03']),
 ('doguanadolu', 'Doğu Anadolu', '#8566b8', '#f2eefa', kar, sc_dogu, 'Kar tanesi', 'Ağrı Dağı, göl ve Van kedisi', 'Kümbet', 'Van kedisi', ['doguanadolu-k-05', 'doguanadolu-o-03', 'doguanadolu-z-01']),
 ('guneydogu', 'Güneydoğu Anadolu', '#c23b4e', '#fcebee', fistik, sc_guney, 'Antep fıstığı', 'Mardin taş evleri', 'Taş kemer kapı', 'Nemrut heykeli', ['guneydogu-k-04', 'guneydogu-o-05', 'guneydogu-z-02']),
]
SUB = {'edebiyat': 'Edebiyat', 'tarih': 'Tarih', 'cografya': 'Coğrafya'}

def svg(inner, w, h, x=0, y=0): return f'<svg style="left:{x}px;top:{y}px" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><g filter="url(#el)" stroke-linecap="round" stroke-linejoin="round">{inner}</g></svg>'
def lines(x, y, w, n=3, gap=24, opt=True, og=24):
    o = ''.join(p(f'M{x} {y+i*gap}H{x+w}', w=1.5, s='#9a948c', x='stroke-dasharray="3 5"') for i in range(n))
    if opt:
        y2 = y + n*gap + 6
        for i, a in enumerate('ABCDE'): o += c(x+9, y2+i*og, 9, W, 2) + t(x+9, y2+5+i*og, a, 13) + p(f'M{x+26} {y2+6+i*og}H{x+w}', w=1.5, s='#9a948c', x='stroke-dasharray="3 5"')
    return o
def badge(x, y, col, n='10'): return c(x, y, 22, col) + t(x, y+7, n, 20, '#fff')

def page(R):
    k, name, col, bg, mot, sc, n1, n2, n3, n4, qs = R
    border = lambda step, s, m=26, mot=mot: ''.join(g(mot(), x, y, s) for x, y in
        [(m + i*(420-2*m)/step[0], yy) for i in range(step[0]+1) for yy in (m, 600-m)] + [(xx, m + i*(600-2*m)/step[1]) for i in range(1, step[1]) for xx in (m, 420-m)])
    base = r(3, 3, 414, 594, W, 4, 22)
    v1 = base + border((8, 11), .9) + r(52, 52, 316, 496, W, 3, 12) + badge(336, 84, col) + t(72, 92, name, 22, col, 'start') + lines(72, 140, 276, 5, 32, True, 46)
    v2 = base + r(14, 14, 392, 50, col, 3, 12) + t(34, 47, name, 24, '#fff', 'start') + c(378, 39, 19, W) + t(378, 46, '10', 18) + lines(36, 106, 348, 4, 32, True, 30) + f'<svg x="5" y="386" width="410" height="208" viewBox="0 0 420 210" preserveAspectRatio="none" class="clip">{sc()}</svg>' + r(3, 3, 414, 594, 'none', 4, 22)
    # sekilli: yazi alani her bolgeye gore
    A = {'marmara': (92, 276, 236), 'ege': (92, 236, 236), 'akdeniz': (106, 250, 208), 'icanadolu': (116, 206, 188), 'karadeniz': (98, 254, 224), 'doguanadolu': (90, 262, 240), 'guneydogu': (94, 270, 232)}[k]
    B = {'marmara': (210, 130), 'ege': (210, 200), 'akdeniz': (210, 140), 'icanadolu': (210, 142), 'karadeniz': (306, 224), 'doguanadolu': (318, 230), 'guneydogu': (210, 160)}[k]
    v3 = base + frame(k) + badge(*B, col) + lines(*A, 3, 28, True, 34 if k != 'icanadolu' else 28)
    bk = r(3, 3, 414, 594, col, 4, 22) + border((8, 11), .85, mot=(lambda: kar('#fff')) if k == 'doguanadolu' else mot) + r(52, 52, 316, 496, bg, 4, 14) + r(64, 64, 292, 472, 'none', 2, 10) + g(hero(k), 80, 130, 1.3) + t(210, 456, name, 30 if len(name) < 14 else 25, K) + t(210, 492, 'Yedi Bölge', 18, col)
    top = ''
    for i, (s, cap, dif) in enumerate(((v1, f'1. Kenar süsü: {n1}', 'çizmesi kolay'), (v2, f'2. Manzara: {n2}', 'orta'), (v3, f'3. Şekilli: {n3}', 'en gösterişli'), (bk, f'Arka yüz: {n4}', 'her tasarıma uyar'))):
        top += f'<div class="cell" style="left:{60+i*450}px;top:130px">{svg(s,420,600)}<div class="cap"><b>{cap}</b><br>{dif}</div></div>'
    bot = ''
    for i, q in enumerate(qs):
        C = CARDS[q]; pt = (10, 15, 20)[i]
        fr = base + r(14, 14, 392, 46, col, 3, 12) + t(30, 44, f'{SUB[C["subject"]]}', 21, '#fff', 'start') + c(380, 37, 18, W) + t(380, 44, pt, 18) + r(26, 72, 368, 138, bg, 2.5, 10) + f'<svg x="40" y="80" width="340" height="122" viewBox="0 -4 340 122">{qd(q)}</svg>' + g(mot(), 34, 572, .8) + g(mot(), 386, 572, .8)
        opts = ''.join(f'<li><i>{a}</i>{html.escape(o)}</li>' for a, o in zip('ABCDE', C['o']))
        bot += f'<div class="cell" style="left:{60+i*450}px;top:836px">{svg(fr,420,600)}<div class="q"><p>{html.escape(C["q"])}</p><ol>{opts}</ol></div><div class="ans">Cevap: {"ABCDE"[C["a"]]}</div></div>'
    tips = f'''<div class="tips" style="border-color:{col}"><h2 style="color:{col}">Nasıl çizilir?</h2>
    <p><b>1.</b> Kartonu 7 × 10 cm kes, köşelerini yuvarla.</p><p><b>2.</b> Önce kurşun kalemle çerçeveyi ve yazı alanını çiz.</p>
    <p><b>3.</b> Süsleri ekle, siyah ince kalemle üstünden geç.</p><p><b>4.</b> Kuru boya ile boya. Bu bölgenin ana rengi: <span class="sw" style="background:{col}"></span></p>
    <p><b>5.</b> Soruyu yaz, cevabı en alta <b>ters</b> yaz. Kartı başka bir oyuncu okusun.</p><h2 style="color:{col}">Puanlar</h2><p>Kolay 10 · Orta 15 · Zor 20</p></div>'''
    return f'<div class="page"><h1 style="color:{col}">{name}<small>elle çizilecek kart tasarımları</small></h1>{top}<h3>Hazır sorular (çizimleriyle birlikte)</h3>{bot}{tips}</div>'

CSS = '''@page{size:1890px 1480px;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Chalkboard SE","Comic Sans MS",sans-serif;color:#2b2622;-webkit-print-color-adjust:exact}
.page{position:relative;width:1890px;height:1480px;background:#f3eee4;overflow:hidden;page-break-after:always}
h1{position:absolute;left:60px;top:22px;margin:0;font-size:58px;line-height:1.3}h1 small{font-size:28px;color:#5b544c;margin-left:24px;font-weight:400}
h3{position:absolute;left:60px;top:782px;margin:0;font-size:27px}
.cell{position:absolute;width:420px;height:600px}.cell svg{position:absolute;overflow:visible}text{font-family:"Chalkboard SE","Comic Sans MS";font-weight:700;stroke:none}
.cell svg.clip{overflow:hidden}.cap{position:absolute;top:-0px;transform:translateY(602px);font-size:17px;line-height:1.2;width:420px;text-align:center}.cap br{display:none}.cap b{margin-right:8px}
.q{position:absolute;left:28px;top:216px;width:364px}.q p{margin:0 0 7px;font-size:18.5px;line-height:1.3;font-weight:700}.q ol{margin:0;padding:0;list-style:none}
.q li{font-size:17px;line-height:1.22;margin:6px 0;padding-left:30px;position:relative}.q i{position:absolute;left:0;top:-1px;width:21px;height:21px;border:2px solid #2b2622;border-radius:50%;font:700 12px/17px "Chalkboard SE";text-align:center}
.ans{position:absolute;bottom:17px;left:0;width:420px;text-align:center;transform:rotate(180deg);font-size:15px;font-weight:700}
.tips{position:absolute;left:1410px;top:836px;width:420px;height:600px;border:4px dashed;border-radius:22px;background:#fffdf7;padding:22px 28px;font-size:20px;line-height:1.4}.tips h2{margin:0 0 8px;font-size:29px}.tips p{margin:0 0 12px}.sw{display:inline-block;width:54px;height:24px;border:3px solid #2b2622;border-radius:6px;vertical-align:middle}'''
DEFS = '<svg width="0" height="0" style="position:absolute"><filter id="el" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></svg>'
def doc(b): return f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style>{DEFS}{b}'

os.makedirs(OUT, exist_ok=True)
tmp = tempfile.mkdtemp()
def chrome(*a): subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={tmp}/prof', *a], check=True, capture_output=True, timeout=90)
for i, R in enumerate(REG, 1):
    h = f'{tmp}/{R[0]}.html'; open(h, 'w', encoding='utf-8').write(doc(page(R)))
    chrome('--window-size=1890,1480', f'--screenshot={OUT}/{i}-{R[0]}.png', 'file://' + h)
h = f'{tmp}/all.html'; open(h, 'w', encoding='utf-8').write(doc(''.join(page(R) for R in REG)))
chrome('--no-pdf-header-footer', f'--print-to-pdf={OUT}/tum-kartlar.pdf', 'file://' + h)
print(os.listdir(OUT))
