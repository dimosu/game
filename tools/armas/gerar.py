#!/usr/bin/env python3
"""Armas do Quebrada Z a partir da folha de pixel do dono (19/12/2026: "esse ASSET agora é o principal").

Lê tools/armas/armas.json e os recortes de tools/armas/folha/recortes/NN.png (ou extra/<arma>.png) e monta:
  media/armas/armas.png   atlas com todas as skins de todas as armas, em 1x (mão) e @2 (loja, armário)
  media/armas/armas.json  {q: recortes, pts: mão de trás/da frente/boca do cano, meta: classes, skins, kits, preços}
  supabase/migrations/v29_43_armas.sql  preços das skins e dos kits (buy_look / buy_kit)
  (opcional) --folha arquivo.png: folha de conferência com todas as skins lado a lado

A skin "padrao" é o recorte da folha sem mudar um pixel. As outras trocam a cor por grupo de tom:
  corpo   cinza-violeta (quase toda a arma)       skin: "corpo" (ou "cano")
  madeira bege/areia (coronha, guarda-mão)        skin: "acento" (ou "cabo")
  tijolo  madeira avermelhada (AK, escopetas)     skin: "cabo" (ou "acento")
  mata    faixa oliva (RPG, bazuca)               skin: "mata" (ou "acento")
  detalhe laranja/amarelo                          skin: "detalhe"
  mira    vidro, ponto vermelho                    skin: "mira"
Cada grupo vira a rampa da skin pela luz do tom (sombra -> degrau escuro, brilho -> degrau claro), igual em todas as
armas, então um kit fica com a mesma cara na classe inteira. O padrão (camo, grafite, listras, confete) troca a rampa
de alguns pixels. O tom mais escuro da folha (quase preto) fica como está: é o contorno.

Uso: python3 tools/armas/gerar.py [--folha conferir.png]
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


def faixas():
    """luz mínima e máxima de cada grupo na folha inteira (mesma régua em todas as armas)"""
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


def main():
    global FAIXA
    arg = lambda n, d: next((sys.argv[i + 1] for i, v in enumerate(sys.argv[:-1]) if v == n), d)
    saida = arg('--saida', os.path.join(RAIZ, 'media/armas'))
    sql = arg('--sql', os.path.join(RAIZ, 'supabase/migrations/v29_43_armas.sql'))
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
            i1 = pinta(b1, sk, 1, a)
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
        # o estúdio de armas pinta por cima da arte padrão com estas rampas
        'rampas': CFG['rampas'],
        'tons': {'faixa': {g: [round(a, 4), round(b, 4)] for g, (a, b) in FAIXA.items()},
                 'contorno': {a: v['contorno'] for a, v in CFG['armas'].items() if 'contorno' in v},
                 'segue': {a: v['segue'] for a, v in CFG['armas'].items() if 'segue' in v}},
    }
    json.dump({'q': q, 'pts': pts, 'meta': meta}, open(os.path.join(saida, 'armas.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
    print('atlas', atlas.size, len(q) // 2, 'skins ->', saida)

    # preços no servidor
    P = CFG['precos']
    rows, kits = [], []
    for a, ln in linhas:
        for sid, sk, tp, r, _ in ln:
            if tp in ('unica', 'colecao'):
                rows.append((f'wsk_{a}_{sid}', P['r'][r]))
            elif tp == 'kit':
                rows.append((f'wsk_{a}_{sid}', P['kit_skin']))
    for k, kit in CFG['kits'].items():
        ids = [f'wsk_{a}_kit-{k}' for a in CFG['classes'][kit['classe']]['armas']]
        kits.append((f'wkit_{k}', ids))
    with open(sql, 'w') as f:
        f.write('''-- v29.43: skins de arma do ARMÁRIO (arte da folha do dono). Só preços: a compra usa as funções que já existem
-- (buy_look para skin avulsa, buy_kit para kit com 20% de desconto sobre o que falta), então valem as mesmas
-- regras da loja de roupa: saldo conferido no servidor, item repetido recusado, moedas descontadas no livro (wallet_add).
-- Os ids batem com o jogo: wsk_<arma>_<skin> e wkit_<kit>. Gerado por tools/armas/gerar.py (não editar à mão).
-- Pode rodar de novo: atualiza preço e reativa.

insert into public.coin_prices (item_id, price, active) values
''')
        f.write(',\n'.join(f"('{i}', {p}, true)" for i, p in rows))
        f.write('\non conflict (item_id) do update set price = excluded.price, active = true;\n\n')
        f.write('insert into public.coin_kits (kit_id, items, active) values\n')
        f.write(',\n'.join(f"('{k}', array[{', '.join(repr(i) for i in ids)}]::text[], true)" for k, ids in kits))
        f.write('\non conflict (kit_id) do update set items = excluded.items, active = true;\n\n')
        f.write('''-- A loja do dia (v29.31, já no banco) faz buy_look recusar o que não está na vitrine de hoje (FORA_DO_DIA).
-- Skin de arma não entra no sorteio da vitrine: é vendida sempre, no ARMÁRIO. Mesmo corpo de antes + a exceção wsk_.
create or replace function public.shop_rot_has(p_item text)
returns boolean language sql stable security definer set search_path to '' as $f$
  select p_item like 'wsk\\_%'
    or not (select active from public.shop_rot_cfg where id = 1)
    or exists (select 1 from public.shop_rot_items() i where i.item_id = p_item)
$f$;
''')
    print('sql', len(rows), 'skins,', len(kits), 'kits ->', sql)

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
