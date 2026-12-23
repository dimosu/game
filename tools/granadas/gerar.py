#!/usr/bin/env python3
"""Granadas do Quebrada Z a partir da arte do dono (22/12/2026).

Lê tools/granadas/granadas.json e tools/granadas/folha/<id>.png e escreve:
  tools/patches/v29.66-granadas/atlas.png   todas as skins: tamanho da folha (loja, armário) e miniatura @m (na partida)
  tools/patches/v29.66-granadas/atlas.json  {q: recortes, meta: skins, kit, rastro}
  supabase/migrations/v29_66_granadas.sql   preços das skins e do kit (compra por buy_look / buy_kit, que já existem)

A skin "padrao" é a arte do dono sem mudar um pixel. As outras trocam cada parte (corpo, ferro, pano...) por uma rampa,
pela luz do tom. O contorno fica como está.
A miniatura @m existe porque a folha tem 29 px de altura e o personagem 62: na mão pareceria um melão. Cada pixel dela é
a cor que mais aparece no quadradinho da arte grande (nada de borrar), e o contorno é refeito em 1 px.

Uso: python3 tools/granadas/gerar.py [--folha conferir.png]
"""
import json, os, sys
from collections import Counter
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
sys.path.insert(0, os.path.join(RAIZ, 'tools/armas'))
import gerar as ARMAS  # noqa: E402  (mesmas rampas e mesmo ruído das skins de arma)

CFG = json.load(open(os.path.join(AQUI, 'granadas.json')))
hx = ARMAS.hx
RAMPA = dict(ARMAS.RAMPA, **{n: [hx(c) for c in v] for n, v in CFG['rampas'].items()})
CONTORNO = (3, 3, 1, 255)
MINI = 0.56


def arte(g):
    im = Image.open(os.path.join(AQUI, 'folha', g + '.png')).convert('RGBA')
    return im.crop(im.getbbox())


def grupos(g, im):
    sem = [(k, hx(c)) for k, cs in CFG['grupos'][g].items() for c in cs]
    out = {}
    for y in range(im.height):
        for x in range(im.width):
            c = im.getpixel((x, y))
            if c[3] > 40 and max(c[:3]) > 26:
                out[x, y] = min(sem, key=lambda s: sum((a - b) ** 2 for a, b in zip(s[1], c)))[0]
    return out


def desenho(nome, im, gr):
    """pintura extra por cima da skin, sempre dentro do corpo (o sombreado da bola continua aparecendo)"""
    def pinta(x, y, rampa):
        if gr.get((x, y)) == 'corpo':
            l = ARMAS.lum(im.getpixel((x, y)))
            R = RAMPA[rampa]
            im.putpixel((x, y), R[min(len(R) - 1, int(l * len(R)))] + (255,))
    corpo = [p for p, k in gr.items() if k == 'corpo']
    x0, x1 = min(p[0] for p in corpo), max(p[0] for p in corpo)
    y0, y1 = min(p[1] for p in corpo), max(p[1] for p in corpo)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    if nome == 'futebol':
        pent = ['..#..', '.###.', '#####', '#####', '.###.']
        for j, l in enumerate(pent):
            for i, ch in enumerate(l):
                if ch == '#':
                    im.putpixel((cx - 2 + i, cy - 2 + j), (26, 24, 32, 255))
        for dx, dy in ((0, -9), (-9, -3), (9, -3), (-6, 8), (6, 8)):
            for j in range(-2, 3):
                for i in range(-2, 3):
                    p = (cx + dx + i, cy + dy + j)
                    if abs(i) + abs(j) < 4 and gr.get(p) == 'corpo':
                        im.putpixel(p, (44, 42, 52, 255))
            for t in range(4, 7):
                p = (cx + round(dx * t / 9), cy + round(dy * t / 9))
                if gr.get(p) == 'corpo':
                    im.putpixel(p, (124, 128, 136, 255))
    elif nome == 'basquete':
        for (x, y) in corpo:
            r = ((x - x0) ** 2 + (y - cy) ** 2) ** .5, ((x - x1) ** 2 + (y - cy) ** 2) ** .5
            if x == cx or y == cy or abs(r[0] - 5) < .5 or abs(r[1] - 5) < .5:
                im.putpixel((x, y), (42, 18, 10, 255))
    elif nome == 'oito':
        disco = ['.#####.', '#######', '###8###', '##8#8##', '###8###', '##8#8##', '###8###', '#######', '.#####.']
        for j, l in enumerate(disco):
            for i, ch in enumerate(l):
                if ch != '.':
                    im.putpixel((cx - 4 + i, cy - 3 + j), (12, 10, 16, 255) if ch == '8' else (240, 240, 238, 255))
    elif nome == 'coroa':
        # folhas do abacaxi saindo de cima da alavanca
        big = Image.new('RGBA', (im.width, im.height + 5), (0, 0, 0, 0))
        big.paste(im, (0, 5))
        F, L, K = (62, 126, 52, 255), (122, 184, 74, 255), CONTORNO
        coroa = ['....k...k....', 'kk.kLk.kLk.kk', 'kLkkFLkLFkkLk', '.kFLkFLFkLFk.', '..kFFLFLFFk..', '..kkFFFFFkk..']
        for j, l in enumerate(coroa):
            for i, ch in enumerate(l):
                if ch != '.':
                    big.putpixel((i + 1, j), {'k': K, 'F': F, 'L': L}[ch])
        return big
    return im


def pinta(g, im, gr, sk):
    out = im.copy()
    sl, pad = sk.get('slots', {}), sk.get('padrao')
    fx = {}
    for p, k in gr.items():
        l = ARMAS.lum(im.getpixel(p))
        a = fx.setdefault(k, [l, l])
        a[0], a[1] = min(a[0], l), max(a[1], l)
    for (x, y), k in gr.items():
        ra = sl.get(k)
        if pad and k in pad['em']:
            tp, cs, c = pad['tipo'], pad['cores'], None
            if tp == 'camo':
                v = ARMAS.ruido(x, y, 3.4, 11)
                c = None if v < .42 else cs[0 if v < .62 else 1 % len(cs)]
            elif tp == 'grafite' and ARMAS.ruido(x, y, 2.6, 5) > .55:
                c = cs[ARMAS.h32(x // 4, y // 4, 9) % len(cs)]
            elif tp == 'veio' and abs(ARMAS.ruido(x, y, 3.6, 7) - .5) < .13:
                c = cs[0]
            elif tp == 'bandeirinha':
                # fileira de bandeirinhas: 4 px de largura, com o rabinho cortado
                j, i = y % 8, x % 5
                if i < 4 and (j < 4 or (j == 4 and i in (0, 3))):
                    c = cs[(x // 5 + y // 8) % len(cs)]
            ra = c or ra
        if not ra:
            continue
        lo, hi = fx[k]
        t = (ARMAS.lum(im.getpixel((x, y))) - lo) / max(1e-6, hi - lo) if hi - lo > .02 else .6
        R = RAMPA[ra]
        out.putpixel((x, y), R[max(0, min(len(R) - 1, round(t * (len(R) - 1))))] + (255,))
    return desenho(sk['desenho'], out, gr) if sk.get('desenho') else out


def mini(im):
    w, h = max(1, round(im.width * MINI) - 2), max(1, round(im.height * MINI) - 2)
    esc = lambda c: c[3] <= 40 or max(c[:3]) <= 26
    out = Image.new('RGBA', (w + 2, h + 2), (0, 0, 0, 0))
    for y in range(h):
        for x in range(w):
            bx = [1 + x * (im.width - 2) / w, 1 + (x + 1) * (im.width - 2) / w]
            by = [1 + y * (im.height - 2) / h, 1 + (y + 1) * (im.height - 2) / h]
            cs = [im.getpixel((i, j)) for j in range(int(by[0]), max(int(by[0]) + 1, int(by[1] + .5))) for i in range(int(bx[0]), max(int(bx[0]) + 1, int(bx[1] + .5))) if i < im.width and j < im.height]
            v = [c for c in cs if c[3] > 40]
            if len(v) * 2 < len(cs):
                continue
            cor = [c for c in v if not esc(c)]
            out.putpixel((x + 1, y + 1), Counter(cor).most_common(1)[0][0] if len(cor) * 5 >= len(v) * 2 else CONTORNO)
    base = out.copy()
    for y in range(out.height):
        for x in range(out.width):
            if base.getpixel((x, y))[3] > 40:
                continue
            if any(0 <= x + a < out.width and 0 <= y + b < out.height and base.getpixel((x + a, y + b))[3] > 40 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out.putpixel((x, y), CONTORNO)
    return out


def main():
    arg = lambda n, d: next((sys.argv[i + 1] for i, v in enumerate(sys.argv[:-1]) if v == n), d)
    imgs, linhas, kit = {}, [], CFG['kit']
    for g in CFG['ordem']:
        im = arte(g)
        gr = grupos(g, im)
        l = [('padrao', im)] + [(s['id'], pinta(g, im, gr, s)) for s in CFG['skins'][g]]
        l.append(('kit-' + kit['id'], pinta(g, im, gr, {'slots': kit['slots'][g], 'padrao': kit['padrao']})))
        for sid, i in l:
            imgs[f'{g}.{sid}'] = i
            imgs[f'{g}.{sid}@m'] = mini(i)
        linhas.append((g, l))
    q, x, y, alt, LW = {}, 0, 0, 0, 256
    for k, i in sorted(imgs.items(), key=lambda kv: (-kv[1].height, kv[0])):
        if x + i.width > LW:
            x, y, alt = 0, y + alt + 1, 0
        q[k] = [x, y, i.width, i.height]
        x, alt = x + i.width + 1, max(alt, i.height)
    atlas = Image.new('RGBA', (LW, y + alt), (0, 0, 0, 0))
    for k, r in q.items():
        atlas.paste(imgs[k], (r[0], r[1]))
    pasta = os.path.join(RAIZ, 'tools/patches/v29.66-granadas')
    os.makedirs(pasta, exist_ok=True)
    atlas.save(os.path.join(pasta, 'atlas.png'), optimize=True)
    pub = lambda s: {k: s[k] for k in ('id', 'n', 'r')}
    meta = {'classe': {'n': 'GRANADAS', 'armas': CFG['ordem']},
            'unicas': {g: pub(s) for g, l in CFG['skins'].items() for s in l if s.get('unica')},
            'colecao': {g: [pub(s) for s in l if not s.get('unica')] for g, l in CFG['skins'].items()},
            'kit': {'id': kit['id'], 'n': kit['n']},
            'rastro': {f"{g}.{s['id']}": s['rastro'] for g, l in CFG['skins'].items() for s in l if s.get('rastro')}}
    json.dump({'q': dict(sorted(q.items())), 'meta': meta}, open(os.path.join(pasta, 'atlas.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    P = ARMAS.CFG['precos']
    rows = [(f"wsk_{g}_{s['id']}", P['r'][s['r']]) for g in CFG['ordem'] for s in CFG['skins'][g]]
    kits = [f"wsk_{g}_kit-{kit['id']}" for g in CFG['ordem']]
    rows += [(i, P['kit_skin']) for i in kits]
    with open(os.path.join(RAIZ, 'supabase/migrations/v29_66_granadas.sql'), 'w') as f:
        f.write('-- v29.66: skins das granadas no ARMÁRIO. Só preços: a compra usa buy_look e buy_kit, que já existem (saldo conferido no\n'
                '-- servidor, repetido recusado, kit com 20% de desconto) e shop_rot_has já libera tudo que começa com wsk_ (v29.43).\n'
                '-- Gerado por tools/granadas/gerar.py (não editar à mão). Pode rodar de novo: atualiza preço e reativa.\n\n'
                'insert into public.coin_prices (item_id, price, active) values\n')
        f.write(',\n'.join(f"('{i}', {p}, true)" for i, p in rows))
        f.write('\non conflict (item_id) do update set price = excluded.price, active = true;\n\n')
        f.write(f"insert into public.coin_kits (kit_id, items, active) values\n('wkit_{kit['id']}', array[{', '.join(repr(i) for i in kits)}]::text[], true)\n"
                'on conflict (kit_id) do update set items = excluded.items, active = true;\n')
    print('atlas', atlas.size, len(q), 'recortes;', len(rows), 'skins no sql')
    folha = arg('--folha', None)
    if folha:
        S = 5
        img = Image.new('RGBA', (8 * 190, 5 * 180), (70, 68, 84, 255))
        for r, (g, l) in enumerate(linhas):
            for c, (sid, i) in enumerate(l):
                m = imgs[f'{g}.{sid}@m']
                for im, dx in ((i, 4), (m, 134)):
                    img.alpha_composite(im.resize((im.width * (S if im is i else 3), im.height * (S if im is i else 3)), Image.NEAREST), (c * 200 + dx - (0 if im is i else 10), r * 180 + 4))
        img.save(folha)


if __name__ == '__main__':
    main()
