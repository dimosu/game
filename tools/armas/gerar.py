#!/usr/bin/env python3
"""Armas do Quebrada Z a partir da folha de pixel do dono (19/12/2026: "esse ASSET agora é o principal").

Lê tools/armas/armas.json e os recortes de tools/armas/folha/recortes/NN.png (ou extra/<arma>.png) e monta:
  media/armas/armas.png   atlas com todas as skins de todas as armas, em 1x (mão) e @2 (loja, armário)
  media/armas/armas.json  {q: recortes, pts: mão de trás/da frente/boca do cano, meta: classes, skins, kits, preços}
  (opcional) --sql arquivo.sql [--desde 29.73]: preços das skins (só das armas novas da versão) e dos kits (buy_look / buy_kit).
  Migração já aplicada não se reescreve: arma nova pede um arquivo novo em supabase/migrations/
  (opcional) --folha arquivo.png: folha de conferência com todas as skins lado a lado

A skin "padrao" é o recorte da folha sem mudar um pixel (nas armas com "cor_ak" a parte bege vira a madeira da AK-74).
Arma com folha "extra" vem de extra/<arma>.png, que tools/armas/desenhos.py escreve. As outras skins trocam a cor por grupo de tom:
  corpo   cinza-violeta (quase toda a arma)       skin: "corpo" (ou "cano")
  madeira bege/areia (coronha, guarda-mão)        skin: "acento" (ou "cabo")
  tijolo  madeira avermelhada (AK, escopetas)     skin: "cabo" (ou "acento")
  mata    faixa oliva (RPG, bazuca)               skin: "mata" (ou "acento")
  detalhe laranja/amarelo                          skin: "detalhe"
  mira    vidro, ponto vermelho                    skin: "mira"
Cada grupo vira a rampa da skin pela luz do tom (sombra -> degrau escuro, brilho -> degrau claro), igual em todas as
armas, então um kit fica com a mesma cara na classe inteira. O padrão (camo, grafite, listras, confete) troca a rampa
de alguns pixels. O tom mais escuro da folha (quase preto) fica como está: é o contorno.

Uso: python3 tools/armas/gerar.py [--folha conferir.png] [--sql arquivo.sql [--desde versao]]
"""
import colorsys, json, math, os, sys
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
CFG = json.load(open(os.path.join(AQUI, 'armas.json')))
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
RAMPA = {n: [hx(c) for c in v] for n, v in CFG['rampas'].items()}


def h32(*v):
    x = 2166136261
    for n in v:
        x = ((x ^ (n & 0xffffffff)) * 16777619) & 0xffffffff
    return x


def ruido(x, y, esc, semente):
    gx, gy = x / esc, y / esc
    x0, y0 = int(math.floor(gx)), int(math.floor(gy))
    fx, fy = gx - x0, gy - y0
    v = lambda i, j: (h32(i, j, semente) % 1000) / 1000
    a = v(x0, y0) * (1 - fx) + v(x0 + 1, y0) * fx
    b = v(x0, y0 + 1) * (1 - fx) + v(x0 + 1, y0 + 1) * fx
    return a * (1 - fy) + b * fy


lum = lambda c: (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255


def grupo(c, contorno=0.09):
    r, g, b = c
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if l < contorno:
        return None  # contorno
    if s < 0.22 and (h > 0.6 or s < 0.1):
        return 'corpo'
    if 0.3 < h < 0.6:
        return 'mira'
    if 0.12 < h < 0.3 and s > 0.25:
        return 'mata'
    if s > 0.75 and l > 0.5:
        return 'detalhe' if h > 0.05 else 'mira'
    if h < 0.05 and s > 0.4:
        return 'tijolo'
    return 'madeira'


def base(a):
    v = CFG['armas'][a]
    if v['folha'] == 'extra':
        p = os.path.join(AQUI, 'extra', a + '.png')
    else:
        p = os.path.join(AQUI, 'folha', 'recortes', '%02d.png' % v['folha'])
    im = Image.open(p).convert('RGBA')
    hd = os.path.join(AQUI, 'extra', a + '_hd.png')
    return im, (Image.open(hd).convert('RGBA') if os.path.exists(hd) else None)


# bege da folha -> madeira da AK-74, pela mesma ordem de luz
COR_AK = {hx('#ab947a'): hx('#c45f51'), hx('#937b5f'): hx('#9e4539'), hx('#755f47'): hx('#813228')}


def cor_ak(im):
    out = im.copy()
    P = out.load()
    for y in range(out.height):
        for x in range(out.width):
            c = P[x, y]
            if c[3] > 40 and c[:3] in COR_AK:
                P[x, y] = COR_AK[c[:3]] + (255,)
    return out


def faixas():
    """luz mínima e máxima de cada grupo na folha inteira (mesma régua em todas as armas)"""
    if CFG.get('faixa'):  # travada: arma nova não muda a cor das skins que já estão à venda
        return {g: tuple(v) for g, v in CFG['faixa'].items()}
    f = {}
    for a in CFG['armas']:
        for im in base(a):
            if im is None:
                continue
            for c in im.getdata():
                if c[3] > 40:
                    g = grupo(c[:3])
                    if g:
                        l = lum(c)
                        lo, hi = f.get(g, (9, -9))
                        f[g] = (min(lo, l), max(hi, l))
    return f


FAIXA = None


def pinta(img, skin, esc=1, arma=None):
    """skin None = arte da folha intacta"""
    if not skin:
        return img.copy()
    A = CFG['armas'].get(arma, {})
    ct = A.get('contorno', 0.09)
    sl = dict(skin.get('slots', {}))
    for k, v in A.get('segue', {}).items():  # ex. GAMBIARRA: o laranja segue o acento da skin
        if k not in sl and sl.get(v):
            sl[k] = sl[v]
    alvo = {'corpo': sl.get('corpo') or sl.get('cano'), 'madeira': sl.get('acento') or sl.get('cabo'),
            'tijolo': sl.get('cabo') or sl.get('acento'), 'mata': sl.get('mata') or sl.get('acento'),
            'detalhe': sl.get('detalhe'), 'mira': sl.get('mira')}
    pad = skin.get('padrao')
    em = set(pad['em']) if pad else set()
    # grupo da folha -> nome do slot no padrão
    nome = {'corpo': 'corpo', 'madeira': 'acento', 'tijolo': 'acento', 'mata': 'mata', 'detalhe': 'detalhe', 'mira': 'mira'}
    out = img.copy()
    P = out.load()
    W, H = out.size
    for y in range(H):
        for x in range(W):
            c = P[x, y]
            if c[3] <= 40:
                continue
            g = grupo(c[:3], ct)
            if not g:
                continue
            rampa = alvo.get(g)
            lo, hi = FAIXA.get(g) if g in FAIXA and ct >= 0.09 else (0.0, FAIXA[g][1])
            t = (lum(c) - lo) / max(1e-6, hi - lo)
            if g == 'detalhe':
                t = 0.55 + 0.45 * t  # laranja/amarelo da folha é tom de brilho: fica claro na rampa nova
            if pad and nome[g] in em:
                xs, ys = x // esc, y // esc
                tp, cores = pad['tipo'], pad['cores']
                k = None
                if tp == 'camo':
                    v = ruido(xs, ys, 3.2, 11)
                    k = None if v < 0.42 else cores[0 if v < 0.62 else 1 % len(cores)]
                elif tp == 'grafite':
                    if ruido(xs, ys, 2.2, 5) > 0.6:
                        k = cores[h32(xs // 3, ys // 3, 9) % len(cores)]
                elif tp == 'listras':
                    i = ((xs + ys) // 2) % (len(cores) + 1)
                    k = cores[i] if i < len(cores) else None
                elif tp == 'confete':
                    if h32(xs, ys, 3) % 9 == 0:
                        k = cores[h32(xs, ys, 4) % len(cores)]
                        t = 0.85
                rampa = k or rampa or ('polimero' if g == 'corpo' else None)
            if not rampa:
                continue
            R = RAMPA[rampa]
            # sombra no degrau 0, brilho no penúltimo (o último só nos realces mais fortes): mantém o tom fosco da folha
            topo = len(R) - (1 if t > 0.92 else 2)
            i = min(len(R) - 1, max(0, round(t * topo)))
            P[x, y] = R[i] + (255,)
    return out


def lista(a):
    """(id, def, tipo, raridade) de todas as skins da arma, na ordem do armário"""
    l = [('padrao', None, 'padrao', -1)]
    u = CFG['unicas'].get(a)
    if u:
        l.append((u['id'], u, 'unica', u['r']))
    for t in CFG['colecao'].get(a, []):
        T = CFG['temas'][t]
        l.append((t, T, 'colecao', T['r']))
    for k, kit in CFG['kits'].items():
        if a in CFG['classes'][kit['classe']]['armas']:
            l.append(('kit-' + k, kit, 'kit', -2))
    return l


# ---------- acessórios: peça tirada da diferença entre duas artes da folha ----------
def _rec(n):
    return Image.open(os.path.join(AQUI, 'folha', 'recortes', '%02d.png' % n)).convert('RGBA')


def _encaixe(a, b, rng=14):
    """(dx, dy) tal que o pixel (x, y) de b cai em (x+dx, y+dy) de a com o maior número de pixels iguais"""
    A, B = a.load(), b.load()
    melhor = (-1, 0, 0)
    pts = [(x, y, B[x, y][:3]) for y in range(b.height) for x in range(b.width) if B[x, y][3] > 40]
    for dy in range(-rng, rng + 1):
        for dx in range(-rng, rng + 1):
            m = 0
            for x, y, c in pts:
                X, Y = x + dx, y + dy
                if 0 <= X < a.width and 0 <= Y < a.height and A[X, Y][3] > 40 and A[X, Y][:3] == c:
                    m += 1
            if m > melhor[0]:
                melhor = (m, dx, dy)
    return melhor[1], melhor[2]


def _peca(var, base, so_fora=False):
    """pixels de var que não estão em base (já encaixadas): imagem recortada + origem em coordenada de base"""
    dx, dy = _encaixe(base, var)
    B, V = base.load(), var.load()
    px = []
    for y in range(var.height):
        for x in range(var.width):
            c = V[x, y]
            if c[3] <= 40:
                continue
            X, Y = x + dx, y + dy
            dentro = 0 <= X < base.width and 0 <= Y < base.height and B[X, Y][3] > 40
            if dentro and (so_fora or B[X, Y][:3] == c[:3]):
                continue
            px.append((X, Y, c))
    if not px:
        return None
    x0, y0 = min(p[0] for p in px), min(p[1] for p in px)
    x1, y1 = max(p[0] for p in px), max(p[1] for p in px)
    im = Image.new('RGBA', (x1 - x0 + 1, y1 - y0 + 1), (0, 0, 0, 0))
    for X, Y, c in px:
        im.putpixel((X - x0, Y - y0), c)
    return im, [x0, y0]


def acessorios():
    """{arma: {tipo: (img, origem [x,y] na arte padrão da arma, muz nova ou None)}}"""
    out = {}
    cfg = CFG.get('acessorios', {})
    fonte = {}
    for a, tps in cfg.items():
        if a not in CFG['armas']:
            continue
        base_jogo = base(a)[0]
        out[a] = {}
        for tp, v in tps.items():
            if not isinstance(v, list):
                continue
            var, pb = _rec(v[0]), _rec(v[1])
            r = _peca(var, pb)
            if not r:
                continue
            im, o = r
            if CFG['armas'][a]['folha'] != v[1]:  # base do par não é a arte do jogo: encaixa o par na arte do jogo
                if tp == 'silenciador':
                    # alinha pela boca do cano: a peça começa logo depois do cano da arte do jogo
                    m = CFG['armas'][a]['muz']
                    ys = [y for y in range(im.height) for x in range(im.width) if im.getpixel((x, y))[3] > 40]
                    o = [m[0] + 1, m[1] - (min(ys) + max(ys)) // 2]
                else:
                    dx, dy = _encaixe(base_jogo, pb)
                    o = [o[0] + dx, o[1] + dy]
            fonte[(a, tp)] = (im, o)
            out[a][tp] = (im, o)
    # peças genéricas: mesma posição relativa à boca do cano da arma de onde saíram
    for a, tps in cfg.items():
        for tp, v in tps.items():
            if isinstance(v, list):
                continue
            if isinstance(v, dict):  # peça de outra arma pousada num ponto escolhido
                out.setdefault(a, {})[tp] = (fonte[(v['de'], tp)][0], v['o'])
                continue
            src = v.split(':')[1]
            im, o = fonte[(src, tp)]
            ms, mt = CFG['armas'][src]['muz'], CFG['armas'][a]['muz']
            # só a parte da peça que fica fora da arma de origem
            out.setdefault(a, {})[tp] = (im, [mt[0] + o[0] - ms[0], mt[1] + o[1] - ms[1]])
    # cano novo do silenciador
    res = {}
    for a, tps in out.items():
        res[a] = {}
        for tp, (im, o) in tps.items():
            if CFG['armas'][a].get('cor_ak'):
                im = cor_ak(im)
            muz = None
            if tp == 'silenciador':
                m = CFG['armas'][a]['muz']
                muz = [o[0] + im.width - 1, m[1]]
            res[a][tp] = (im, o, muz)
    return res


def precos(sql, linhas, desde):
    """preços no servidor. desde = só as armas que entraram nessa versão e os kits das classes delas"""
    P = CFG['precos']
    novas = [a for a, _ in linhas if not desde or CFG['armas'][a].get('desde') == desde]
    rows, kits = [], []
    for a, ln in linhas:
        if a not in novas:
            continue
        for sid, sk, tp, r, _ in ln:
            if tp in ('unica', 'colecao'):
                rows.append((f'wsk_{a}_{sid}', P['r'][r]))
            elif tp == 'kit':
                rows.append((f'wsk_{a}_{sid}', P['kit_skin']))
    for k, kit in CFG['kits'].items():
        armas = CFG['classes'][kit['classe']]['armas']
        if set(armas) & set(novas):
            kits.append((f'wkit_{k}', [f'wsk_{a}_kit-{k}' for a in armas]))
    with open(sql, 'w') as f:
        f.write(f'''-- {'v' + desde if desde else 'todas as versões'}: preços de skin de arma do ARMÁRIO{' das armas novas' if desde else ''}. Só dados: a compra usa as funções que já existem
-- (buy_look para skin avulsa, buy_kit para kit com 20% de desconto sobre o que falta).
-- Os ids batem com o jogo: wsk_<arma>_<skin> e wkit_<kit>. Gerado por tools/armas/gerar.py (não editar à mão).
-- Pode rodar de novo: atualiza preço e reativa.

insert into public.coin_prices (item_id, price, active) values
''')
        f.write(',\n'.join(f"('{i}', {p}, true)" for i, p in rows))
        f.write('\non conflict (item_id) do update set price = excluded.price, active = true;\n\n')
        f.write('insert into public.coin_kits (kit_id, items, active) values\n')
        f.write(',\n'.join(f"('{k}', array[{', '.join(repr(i) for i in ids)}]::text[], true)" for k, ids in kits))
        f.write('\non conflict (kit_id) do update set items = excluded.items, active = true;\n')
    print('sql', len(rows), 'skins,', len(kits), 'kits ->', sql)


def main():
    global FAIXA
    arg = lambda n, d: next((sys.argv[i + 1] for i, v in enumerate(sys.argv[:-1]) if v == n), d)
    saida = arg('--saida', os.path.join(RAIZ, 'media/armas'))
    sql = arg('--sql', None)
    desde = arg('--desde', None)
    folha = arg('--folha', None)
    os.makedirs(saida, exist_ok=True)
    FAIXA = faixas()
    ordem = [a for c in CFG['classes'].values() for a in c['armas']]
    imgs, pts, linhas, iguais = {}, {}, [], []
    for a in ordem:
        v = CFG['armas'][a]
        b1, bh = base(a)
        linha = []
        for sid, sk, tp, r in lista(a):
            i1 = pinta(b1, sk, 1, a) if sk or not v.get('cor_ak') else cor_ak(b1)
            i2 = pinta(bh, sk, 2, a) if bh else i1.resize((i1.width * 2, i1.height * 2), Image.NEAREST)
            imgs[f'{a}.{sid}'] = i1
            imgs[f'{a}.{sid}@2'] = i2
            pts[f'{a}.{sid}'] = {k: v[k] for k in ('grip', 'fore', 'muz') if v.get(k)}
            if sk:
                d = sum(1 for p, q in zip(b1.getdata(), i1.getdata()) if p != q)
                vis = sum(1 for p in b1.getdata() if p[3] > 40)
                if d < vis * 0.35:
                    iguais.append(f'{a}.{sid} ({d}/{vis})')
            linha.append((sid, sk, tp, r, i1))
        linhas.append((a, linha))
    ACC = acessorios()
    acc_meta = {}
    for a, tps in ACC.items():
        acc_meta[a] = {}
        for tp, (im, o, muz) in tps.items():
            imgs[f'{a}.acc-{tp}'] = im
            acc_meta[a][tp] = {'o': o, **({'muz': muz} if muz else {})}
    if iguais:
        print('AVISO: skins pouco diferentes do padrão:', ', '.join(iguais))
    # atlas em prateleiras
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
    meta = {
        'classes': CFG['classes'],
        'unicas': {a: {'id': u['id'], 'n': u['n'], 'r': u['r']} for a, u in CFG['unicas'].items()},
        'colecao': {a: [{'id': t, 'n': CFG['temas'][t]['n'], 'r': CFG['temas'][t]['r']} for t in ts] for a, ts in CFG['colecao'].items()},
        'kits': {k: {'n': v['n'], 'classe': v['classe']} for k, v in CFG['kits'].items()},
        'precos': CFG['precos'], 'arte': 'folha',
        'acc': acc_meta, 'acc_tipos': CFG.get('acessorios_tipos', {}),
        # o estúdio de armas pinta por cima da arte padrão com estas rampas
        'rampas': CFG['rampas'],
        'tons': {'faixa': {g: [round(a, 4), round(b, 4)] for g, (a, b) in FAIXA.items()},
                 'contorno': {a: v['contorno'] for a, v in CFG['armas'].items() if 'contorno' in v},
                 'segue': {a: v['segue'] for a, v in CFG['armas'].items() if 'segue' in v}},
    }
    json.dump({'q': q, 'pts': pts, 'meta': meta}, open(os.path.join(saida, 'armas.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
    print('atlas', atlas.size, len(q), 'recortes,', sum(len(v) for v in acc_meta.values()), 'acessórios ->', saida)

    if sql:
        precos(sql, linhas, desde)

    if folha:
        from PIL import ImageDraw, ImageFont
        fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
        fs = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 11)
        S = 3
        cw = max(i.width for _, ln in linhas for *_, i in ln) * S + 14
        rh = max(i.height for _, ln in linhas for *_, i in ln) * S + 34
        nc = max(len(ln) for _, ln in linhas)
        img = Image.new('RGBA', (150 + nc * cw, 50 + len(linhas) * rh), (24, 22, 28, 255))
        d = ImageDraw.Draw(img)
        d.text((12, 14), 'Armas da folha (3x): PADRÃO | ÚNICA | 5 DA COLEÇÃO | KIT da classe', font=fb, fill=(255, 200, 90))
        cor = {'padrao': (180, 180, 190), 'unica': (255, 190, 80), 'colecao': (120, 200, 255), 'kit': (255, 120, 190)}
        for r, (a, ln) in enumerate(linhas):
            y0 = 44 + r * rh
            d.rectangle((6, y0, img.width - 6, y0 + rh - 4), fill=(36, 33, 42) if r % 2 == 0 else (31, 29, 37))
            d.text((14, y0 + 8), a.upper(), font=fb, fill=(232, 232, 238))
            for j, (sid, sk, tp, rr, i1) in enumerate(ln):
                x0 = 150 + j * cw
                d.text((x0, y0 + 4), 'PADRÃO' if not sk else sk['n'][:18], font=fs, fill=cor[tp])
                big = i1.resize((i1.width * S, i1.height * S), Image.NEAREST)
                img.alpha_composite(big, (x0, y0 + 20 + (rh - 26 - big.height) // 2))
        img.convert('RGB').save(folha)
        print('folha', img.size, '->', folha)


if __name__ == '__main__':
    main()
