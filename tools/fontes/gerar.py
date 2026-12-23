"""Gera as fontes próprias do jogo e o desenho do letreiro em bits para o canvas.

Uso (na raiz do repo): pip install fonttools && python3 tools/fontes/gerar.py
Saída: media/fontes/*.ttf e tools/patches/v29.95-fontes/glifos.json
"""
import json, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
import glifos as G

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SAI = os.path.join(RAIZ, 'media', 'fontes')

def contornos(cel):
    """Contorno das células pintadas, com a tinta sempre do mesmo lado do caminho."""
    prox = {}
    for x, y in cel:
        if (x, y + 1) not in cel: prox.setdefault((x, y + 1), []).append((x + 1, y + 1))
        if (x + 1, y) not in cel: prox.setdefault((x + 1, y + 1), []).append((x + 1, y))
        if (x, y - 1) not in cel: prox.setdefault((x + 1, y), []).append((x, y))
        if (x - 1, y) not in cel: prox.setdefault((x, y), []).append((x, y + 1))
    out = []
    while prox:
        ini = p = next(iter(prox)); d = None; cam = []
        while True:
            ops = prox[p]
            # em quina que encosta na diagonal vira à direita: cada célula fecha o próprio contorno
            q = ops[0] if len(ops) == 1 or d is None else next(o for o in ops if (o[0] - p[0], o[1] - p[1]) == (d[1], -d[0]))
            ops.remove(q)
            if not ops: del prox[p]
            nd = (q[0] - p[0], q[1] - p[1])
            if nd != d: cam.append(p)
            p, d = q, nd
            if p == ini: break
        out.append(cam)
    return out

def celulas(linhas, alt, dx=0, dy=0):
    return {(x + dx, alt - 1 - y + dy) for y, l in enumerate(linhas) for x, c in enumerate(l) if c == '#'}

def fonte(nome, arq, glifos, u, em, asc, desc, espaco, esq=0, dire=1, minus=False, gap=0):
    """glifos: {char: (células, largura)}; u = unidades por pixel; em = unidades por em."""
    ordem, cmap = ['.notdef', 'space'], {32: 'space', 160: 'space'}
    larg = {'.notdef': (espaco * u, 0), 'space': (espaco * u, 0)}
    vazio = TTGlyphPen(None).glyph()
    glyf = {'.notdef': vazio, 'space': vazio}
    for ch, (cel, w) in glifos.items():
        n = 'uni%04X' % ord(ch)
        pen = TTGlyphPen(None)
        for c in contornos(cel):
            pts = [((x + esq) * u, y * u) for x, y in c]
            pen.moveTo(pts[0])
            for p in pts[1:]: pen.lineTo(p)
            pen.closePath()
        glyf[n] = pen.glyph(); ordem.append(n); cmap[ord(ch)] = n
        larg[n] = ((esq + w + dire) * u, (min(x for x, _ in cel) + esq) * u)
        if minus and ch.lower() != ch: cmap[ord(ch.lower())] = n
    fb = FontBuilder(em, isTTF=True)
    fb.setupGlyphOrder(ordem); fb.setupCharacterMap(cmap); fb.setupGlyf(glyf); fb.setupHorizontalMetrics(larg)
    fb.setupHorizontalHeader(ascent=asc, descent=desc, lineGap=gap)
    fb.setupNameTable({'familyName': nome, 'styleName': 'Regular', 'copyright': 'Quebrada Z'})
    fb.setupOS2(sTypoAscender=asc, sTypoDescender=desc, sTypoLineGap=gap, usWinAscent=asc, usWinDescent=-desc); fb.setupPost()
    # data fixa: gerar de novo dá o mesmo arquivo
    fb.font['head'].created = fb.font['head'].modified = 3849120000
    fb.font.recalcTimestamp = False
    fb.save(os.path.join(SAI, arq)); print(arq, len(glifos), os.path.getsize(os.path.join(SAI, arq)), 'bytes')

def simples(d, alt):
    for k, ls in d.items():
        assert len({len(l) for l in ls}) == 1 and len(ls) >= alt, k
    return {k: (celulas(ls, alt), len(ls[0])) for k, ls in d.items()}

os.makedirs(SAI, exist_ok=True)
L = simples(G.LETREIRO, 12)
for ch, (base, ac) in G.COMPOSTAS.items():
    cel, w = L[base]; a = G.ACENTO[ac]; aw = len(a[0]); lw = max(w, aw)
    L[ch] = ({(x + (lw - w) // 2, y) for x, y in cel} | celulas(a, 3, (lw - aw) // 2, 13), lw)
cel, w = L['C']; L['Ç'] = (cel | celulas(G.CEDILHA, 0), w)
fonte('Quebrada Letreiro', 'letreiro.ttf', L, 64, 1024, 832, -192, 5, minus=True)
fonte('Quebrada Placar', 'placar.ttf', simples(G.PLACAR, 10), 64, 1024, 832, -192, 4)
# mesmas medidas da Yoster (85 por pixel) e da Pixelzone (64 por pixel)
fonte('Quebrada Yoster Numeros', 'yoster-num.ttf', simples(G.YOSTER, 8), 85, 1020, 850, -170, 4, esq=1, dire=0, gap=92)
fonte('Quebrada Pixelzone Numeros', 'pixelzone-num.ttf', simples(G.PIXELZONE, 9), 64, 1024, 768, -192, 3, gap=92)
# desenho em bits para o canvas: letra = [largura, altura da linha de cima, linhas em hexa]
J = {}
for ch, (cel, w) in L.items():
    t, b = max(y for _, y in cel), min(y for _, y in cel)
    J[ch] = [w, t + 1, ' '.join('%x' % sum(1 << x for x in range(w) if (x, y) in cel) for y in range(t, b - 1, -1))]
with open(os.path.join(RAIZ, 'tools/patches/v29.95-fontes/glifos.json'), 'w') as f:
    json.dump(J, f, ensure_ascii=False, separators=(',', ':'))
