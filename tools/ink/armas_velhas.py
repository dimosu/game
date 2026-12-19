#!/usr/bin/env python3
"""Skins nas armas ORIGINAIS do jogo (pedido do dono, 19/12 02:25: "me traga os modelos antigos com skins").

Em vez de esculpir arma nova no Ink, pinta as skins e kits de tools/ink/armas.json por cima da arte que o jogo
já usava (tools/ink/velhas/*.png, tirada do index.html por tools/ink/extrai-velhas.js).

Cada pixel da arma velha cai num slot pelo matiz:
  cinza-violeta (corpo da arma)          -> corpo  (o mais escuro, contorno, fica como está)
  madeira, areia (coronha, guarda-mão)   -> acento
  oliva (ogiva do RPG)                    -> mata (sem rampa própria na skin, segue o acento)
  laranja                                 -> detalhe
  vidro esverdeado, laser vermelho        -> mira
A skin troca a rampa do slot mantendo a posição do tom (sombra, base, luz) e aplica o padrão (camo, grafite...).
A skin "padrao" é a arte original, sem mudar um pixel. A chave "velha" de uma skin em armas.json troca slots só aqui
(skins pensadas para o Ink que mexiam em peças que a arte original não tem).

Uso:  python3 tools/ink/armas_velhas.py [--saida pasta] [--folha arquivo.png]
Saída igual à da fábrica Ink (armas.py): <saida>/armas.png + armas.json ({q, pts, meta}), com os pontos de mão e
cano da arte original, então o jogo (tools/patches/v29.43-armas/armas.js) não muda nada.
"""
import colorsys, json, os, sys
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import armas as F  # noqa: E402  (rampas, ruído e troca de tom da fábrica)

VELHAS = os.path.join(AQUI, 'velhas')
PONTOS = json.load(open(os.path.join(VELHAS, 'pontos.json')))
SKINS = F.SKINS


def slot_de(c):
    r, g, b = c
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if l < 0.09:
        return None  # contorno
    if s < 0.22 and (h > 0.6 or s < 0.1):
        return 'corpo'
    if 0.3 < h < 0.6:
        return 'mira'
    if 0.12 < h < 0.3 and s > 0.25:
        return 'mata'  # oliva (ogiva do RPG)
    if s > 0.75 and l > 0.5:
        return 'detalhe' if h > 0.05 else 'mira'
    return 'acento'


def niveis(img):
    """tons distintos de cada slot na arma, do mais escuro ao mais claro"""
    vis = {}
    for c in img.getdata():
        if c[3] > 40:
            s = slot_de(c[:3])
            if s:
                vis.setdefault(s, set()).add(c[:3])
    lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
    return {s: sorted(v, key=lum) for s, v in vis.items()}


def pinta(img, skin, esc=1):
    if not skin:
        return img.copy()
    sl = dict(skin.get('slots', {}), **skin.get('velha', {}))  # "velha": ajuste só para a arte original
    alvo = {'corpo': sl.get('corpo') or sl.get('cano'), 'acento': sl.get('acento') or sl.get('cabo'),
            'detalhe': sl.get('detalhe'), 'mira': sl.get('mira'), 'mata': sl.get('mata') or sl.get('acento')}
    pad = skin.get('padrao')
    em = set(pad['em']) if pad else set()
    nv = niveis(img)
    out = img.copy()
    P = out.load()
    W, H = out.size
    for y in range(H):
        for x in range(W):
            c = P[x, y]
            if c[3] <= 40:
                continue
            s = slot_de(c[:3])
            if not s:
                continue
            rampa = alvo.get(s)
            lst = nv[s]
            t = lst.index(c[:3]) / max(1, len(lst) - 1)
            if pad and (s in em or (s == 'corpo' and 'cano' in em)):
                xs, ys = x // esc, y // esc
                tp, cores = pad['tipo'], pad['cores']
                k = None
                if tp == 'camo':
                    v = F.ruido(xs, ys, 3.2, 11)
                    k = None if v < 0.42 else cores[0 if v < 0.62 else 1 % len(cores)]
                elif tp == 'grafite':
                    if F.ruido(xs, ys, 2.2, 5) > 0.6:
                        k = cores[F.h32(xs // 3, ys // 3, 9) % len(cores)]
                elif tp == 'listras':
                    i = ((xs + ys) // 2) % (len(cores) + 1)
                    k = cores[i] if i < len(cores) else None
                elif tp == 'confete':
                    if F.h32(xs, ys, 3) % 9 == 0:
                        k = cores[F.h32(xs, ys, 4) % len(cores)]
                        t = 0.85
                rampa = k or rampa or ('polimero' if s == 'corpo' else None)
            if not rampa:
                continue
            R = F.RAMPA[rampa]
            # tom da arma velha -> degrau da rampa nova, sem o degrau mais escuro (fica pro contorno)
            i = min(len(R) - 1, max(0, round(1 + t * (len(R) - 2))))
            P[x, y] = R[i] + (255,)
    return out


def lista_skins(a):
    lst = [('padrao', None)]
    u = SKINS['unicas'].get(a)
    if u:
        lst.append((u['id'], u))
    for k, kit in SKINS['kits'].items():
        if a in SKINS['classes'][kit['classe']]['armas']:
            lst.append(('kit-' + k, kit))
    return lst


def main():
    arg = lambda n, d: next((sys.argv[i + 1] for i, v in enumerate(sys.argv[:-1]) if v == n), d)
    saida = arg('--saida', os.path.join(F.RAIZ, 'media/armas'))
    folha = arg('--folha', None)
    os.makedirs(saida, exist_ok=True)
    imgs, pts, linhas = {}, {}, []
    for a, P0 in PONTOS.items():
        base = Image.open(os.path.join(VELHAS, a + '.png')).convert('RGBA')
        hd_p = os.path.join(VELHAS, a + '_hd.png')
        hd = Image.open(hd_p).convert('RGBA') if os.path.exists(hd_p) else None
        linha = []
        for n, sk in lista_skins(a):
            i1 = pinta(base, sk)
            # loja/armário: a HD original quando existe (Glock), senão a de 1x dobrada, como o jogo já fazia
            i2 = pinta(hd, sk) if hd else i1.resize((i1.width * 2, i1.height * 2), Image.NEAREST)
            imgs[f'{a}.{n}'] = i1
            imgs[f'{a}.{n}@2'] = i2
            pts[f'{a}.{n}'] = {k: v for k, v in (('grip', P0['grip']), ('fore', P0['fore']), ('muz', P0['muz'])) if v}
            linha.append((n, sk, i1))
        linhas.append((a, linha))
    # atlas em prateleiras (mesmo formato da fábrica)
    itens = sorted(imgs.items(), key=lambda kv: (-kv[1].height, kv[0]))
    LW, x, y, alt, pos = 1024, 0, 0, 0, {}
    for k, img in itens:
        if x + img.width > LW:
            x, y, alt = 0, y + alt + 1, 0
        pos[k] = (x, y)
        x += img.width + 1
        alt = max(alt, img.height)
    atlas = Image.new('RGBA', (LW, y + alt), (0, 0, 0, 0))
    q = {}
    for k, img in sorted(imgs.items()):
        atlas.paste(img, pos[k])
        q[k] = [pos[k][0], pos[k][1], img.width, img.height]
    atlas.save(os.path.join(saida, 'armas.png'), optimize=True)
    meta = {'unicas': {a: {kk: v for kk, v in u.items() if kk not in ('slots', 'padrao')} for a, u in SKINS['unicas'].items()},
            'kits': {k: {'n': v['n'], 'classe': v['classe']} for k, v in SKINS['kits'].items()},
            'classes': SKINS['classes'], 'precos': SKINS['precos'], 'arte': 'original'}
    json.dump({'q': q, 'pts': pts, 'meta': meta}, open(os.path.join(saida, 'armas.json'), 'w'), separators=(',', ':'))
    print('atlas', atlas.size, len(q), '->', saida)
    if folha:
        from PIL import ImageDraw, ImageFont
        fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
        fs = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 12)
        S = 4
        ordem = [a for c in SKINS['classes'].values() for a in c['armas']]
        linhas = sorted(linhas, key=lambda l: ordem.index(l[0]) if l[0] in ordem else 99)
        cw = max(i.width for _, ln in linhas for _, _, i in ln) * S + 24
        rh = max(i.height for _, ln in linhas for _, _, i in ln) * S + 40
        nc = max(len(ln) for _, ln in linhas)
        img = Image.new('RGBA', (110 + nc * cw, 50 + len(linhas) * rh), (24, 22, 28, 255))
        d = ImageDraw.Draw(img)
        d.text((12, 14), 'Armas originais do jogo com as skins (4x): PADRÃO (a de hoje) | SKIN ÚNICA | KIT da classe', font=fb, fill=(255, 200, 90))
        for r, (a, ln) in enumerate(linhas):
            y0 = 44 + r * rh
            d.rectangle((6, y0, img.width - 6, y0 + rh - 6), fill=(36, 33, 42) if r % 2 == 0 else (31, 29, 37))
            d.text((14, y0 + 8), a.upper(), font=fb, fill=(232, 232, 238))
            for j, (n, sk, i1) in enumerate(ln):
                x0 = 110 + j * cw
                nome = 'PADRÃO' if not sk else sk['n']
                d.text((x0, y0 + 6), nome, font=fs, fill=(180, 180, 190) if not sk else (255, 190, 80) if n[:4] != 'kit-' else (255, 120, 190))
                big = i1.resize((i1.width * S, i1.height * S), Image.NEAREST)
                img.alpha_composite(big, (x0, y0 + 26 + (rh - 34 - big.height) // 2))
        img.convert('RGB').save(folha)
        print('folha', img.size, '->', folha)


if __name__ == '__main__':
    main()
