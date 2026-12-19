#!/usr/bin/env python3
"""Fábrica de armas do Quebrada Z (v29.43): esculpe cada arma de tools/ink/cenas/_armas.js no Ink Studio,
assa em pixel com o mesmo acabamento dos props (assar.py) e gera as skins de tools/ink/armas.json.

Uso:  python3 tools/ink/armas.py [arma ...] [--skins padrao,unica,ouro,...] [--previa]
Saída: media/armas/armas.png (atlas) + media/armas/armas.json
       {"<arma>.<skin>": [x, y, w, h], ...} e "pts": {"<arma>.<skin>": {grip, fore, muz}} (pixel, 1x)
       cada arma tem a versão do jogo (1x) e a grande da loja/armário (chave com sufixo "@2").
       tools/ink/previa-armas/<arma>.png = folha de conferência (6x).

Acabamento extra das armas (pedido do dono, 19/12: mistura da folha escura do jogo com a folha colorida):
 - brilho na borda de cima (um degrau mais claro na rampa), como luz de recorte;
 - padrões de skin (camo, grafite, listras, confete) trocam a rampa do pixel, mantendo o degrau de luz.
"""
import json, math, os, subprocess, sys, tempfile
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
sys.path.insert(0, AQUI)
import assar as A  # noqa: E402

SAIDA = os.path.join(RAIZ, 'media/armas')
PREVIA = os.path.join(AQUI, 'previa-armas')
PPM = 30.3 * 0.91  # pixels por metro com QZ_S = 1, já descontada a borda que a redução no bloco come (medido)
QZ = json.loads(subprocess.run(['node', '-e', "const q=require('./cenas/_qz');console.log(JSON.stringify(q.R))"],
                               cwd=AQUI, capture_output=True, text=True, check=True).stdout)
RAMPA = {n: [A._hx(c) for c in v] for n, v in QZ.items()}
COR2 = {c: (n, i) for n, v in RAMPA.items() for i, c in enumerate(v)}  # cor -> (rampa, degrau)
BASE = {'corpo': 'polimero', 'cano': 'aco', 'acento': 'tijolo', 'cabo': 'couro', 'fita': 'couro', 'mira': 'ciano',
        'detalhe': 'amarelo', 'bala': 'ouro', 'mata': 'mata'}
DEFS = json.loads(subprocess.run(['node', '-e', """
const D=require('./cenas/_armas'),o={};
for(const k in D){const lim=[1e9,1e9,-1e9,-1e9],pts={};const bb=(a,b,c,d)=>{lim[0]=Math.min(lim[0],a);lim[1]=Math.min(lim[1],b);lim[2]=Math.max(lim[2],c);lim[3]=Math.max(lim[3],d)};
const F={box(c,h,s,rd,g){const a=(g||0)*Math.PI/180,co=Math.cos(a),si=Math.sin(a);for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const x=u*h[0],y=v*h[1],X=c[0]+x*co-y*si,Y=c[1]+x*si+y*co;bb(X,Y,X,Y)}},cut(){},tube(ps,r0,r1){const r=Math.max(r0,r1);for(const p of ps)bb(p[0]-r,p[1]-r,p[0]+r,p[1]+r)},
ball(c,r){const q=Array.isArray(r)?r:[r,r];bb(c[0]-q[0],c[1]-q[1],c[0]+q[0],c[1]+q[1])},ring(c,R,r){bb(c[0]-R-r,c[1]-R-r,c[0]+R+r,c[1]+R+r)},pt(n,x,y){pts[n]=[x,y]}};
D[k].f(F);o[k]={px:D[k].px,n:D[k].n,acento:D[k].acento,lim,pts}}
console.log(JSON.stringify(o))"""], cwd=AQUI, capture_output=True, text=True, check=True).stdout)
SKINS = json.load(open(os.path.join(AQUI, 'armas.json')))


def h32(*v):
    x = 2166136261
    for n in v:
        x = ((x ^ (n & 0xffffffff)) * 16777619) & 0xffffffff
    return x


def ruido(x, y, esc, semente):
    """valor de ruído suave 0..1 (interpolação de grade), determinístico"""
    gx, gy = x / esc, y / esc
    x0, y0 = int(math.floor(gx)), int(math.floor(gy))
    fx, fy = gx - x0, gy - y0
    v = lambda i, j: (h32(i, j, semente) % 1000) / 1000
    a = v(x0, y0) * (1 - fx) + v(x0 + 1, y0) * fx
    b = v(x0, y0 + 1) * (1 - fx) + v(x0 + 1, y0 + 1) * fx
    return a * (1 - fy) + b * fy


def troca(c, rampa, deg_rel=None):
    """mesma posição de luz numa rampa nova"""
    n, i = COR2[c]
    r0, r1 = RAMPA[n], RAMPA[rampa]
    t = i / max(1, len(r0) - 1) if deg_rel is None else deg_rel
    return r1[min(len(r1) - 1, max(0, round(t * (len(r1) - 1))))]


def acabamento(img, skin, slots, esc):
    """brilho na borda de cima + padrão da skin. esc = 1 (jogo) ou 2 (loja)"""
    W, H = img.size
    P = img.load()
    rampas_em = {slots[s] for s in (skin.get('padrao') or {}).get('em', [])}
    pad = skin.get('padrao')
    novo = {}
    # limpeza (cara de pixel feito à mão, como a folha de referência): cada rampa fica com 3 tons em volta
    # do tom mais comum dela na arma: sombra, base e luz. Tira o chuvisco do Ink no tamanho pequeno.
    from collections import Counter
    cont = {}
    for y in range(H):
        for x in range(W):
            c = P[x, y]
            if c[3] and c[:3] in COR2:
                n, i = COR2[c[:3]]
                cont.setdefault(n, Counter())[i] += 1
    med = {n: max(1, min(len(RAMPA[n]) - 2, cn.most_common(1)[0][0])) for n, cn in cont.items()}
    for y in range(H):
        for x in range(W):
            c = P[x, y]
            if c[3] and c[:3] in COR2:
                n, i = COR2[c[:3]]
                if n != 'tinta' and len(RAMPA[n]) > 2:
                    m0 = med[n]
                    j = m0 - 1 if i < m0 else m0 + 1 if i > m0 + 1 else m0
                    P[x, y] = RAMPA[n][j] + (255,)
    for y in range(H):
        for x in range(W):
            c = P[x, y]
            if c[3] == 0 or c[:3] not in COR2:
                continue
            n, i = COR2[c[:3]]
            if n == 'tinta':
                continue
            cor = c[:3]
            if pad and n in rampas_em:
                cores = pad['cores']
                t = pad['tipo']
                xs, ys = x // esc, y // esc
                if t == 'camo':
                    v = ruido(xs, ys, 3.2, 11)
                    k = 0 if v < 0.42 else 1 if v < 0.62 else 2
                    if k:
                        cor = troca(cor, cores[(k - 1) % len(cores)])
                elif t == 'grafite':
                    v = ruido(xs, ys, 2.2, 5)
                    if v > 0.6:
                        cor = troca(cor, cores[h32(xs // 3, ys // 3, 9) % len(cores)])
                elif t == 'listras':
                    k = ((xs + ys) // 2) % (len(cores) + 1)
                    if k < len(cores):
                        cor = troca(cor, cores[k])
                elif t == 'confete':
                    if h32(xs, ys, 3) % 9 == 0:
                        cor = troca(cor, cores[h32(xs, ys, 4) % len(cores)], 0.85)
            # brilho na borda de cima: pixel com vazio ou tinta logo acima sobe um degrau
            acima = P[x, y - 1] if y > 0 else (0, 0, 0, 0)
            abaixo = P[x, y + 1] if y + 1 < H else (0, 0, 0, 0)
            vazio = lambda q: q[3] == 0 or (q[:3] in COR2 and COR2[q[:3]][0] == 'tinta')
            if vazio(acima):
                n2, i2 = COR2[cor]
                cor = RAMPA[n2][min(len(RAMPA[n2]) - 1, i2 + 1)]
            elif vazio(abaixo):  # sombra embaixo: a peça ganha volume sem contorno preto por fora
                n2, i2 = COR2[cor]
                cor = RAMPA[n2][max(0, i2 - 1)]
            if cor != c[:3]:
                novo[(x, y)] = cor + (255,)
    for k, v in novo.items():
        P[k] = v
    return img


SS = 4  # supersample: esculpe em 4x e reduz no bloco, para as peças finas (cano, coronha) não engordarem


def reduz(img, k, limiar=0.45):
    """reduz k vezes por bloco: o pixel acende se o bloco estiver coberto acima do limiar e fica com a cor
    mais comum do bloco (sem contar a linha de tinta, a não ser que ela seja tudo)"""
    from collections import Counter
    W, H = img.size
    w, h = -(-W // k), -(-H // k)
    P = img.load()
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    Q = out.load()
    tinta = set(RAMPA.get('tinta', []))
    for by in range(h):
        for bx in range(w):
            cn = Counter()
            for y in range(by * k, min(H, by * k + k)):
                for x in range(bx * k, min(W, bx * k + k)):
                    c = P[x, y]
                    if c[3]:
                        cn[c[:3]] += 1
            n = sum(cn.values())
            if n < limiar * k * k:
                continue
            boa = [c for c, _ in cn.most_common() if c not in tinta]
            Q[bx, by] = (boa[0] if boa else cn.most_common(1)[0][0]) + (255,)
    bb = out.getbbox()
    return out.crop(bb) if bb else out


def assa(arma, skin, tmp, sn='x'):
    """esculpe uma vez em 4x e devolve {1: (img, pts), 2: (img, pts)}"""
    d = DEFS[arma]
    larg = d['lim'][2] - d['lim'][0]
    s = d['px'] * SS / (larg * PPM)
    slots = dict(BASE, acento=d['acento'])
    slots.update(skin.get('slots', {}))
    out = os.path.join(tmp, 'lim.json')
    nome = f'arma_{arma}_{sn}'.replace('-', '_')
    env = {'QZ_RES': os.environ.get('QZ_RES', '0.001'), 'QZ_RAD': os.environ.get('QZ_RAD', '1'), 'QZ_DET': os.environ.get('QZ_DET', '20'), 'QZ_S': f'{s:.4f}', 'QZ_ARMA': arma, 'QZ_SKIN': json.dumps(slots), 'QZ_OUT': out}
    os.environ['QZ_TELA_' + nome] = str(int(max(128, 128 * s + 8)))
    grande, _ = A.assar('_arma', tmp, env, nome, contorno=False)
    res = {}
    lim = d['lim']
    for esc in (1, 2):
        img = acabamento(reduz(grande, SS // esc), skin, slots, esc)
        w, h = img.size
        kx, ky = w / (lim[2] - lim[0]), h / (lim[3] - lim[1])
        pts = {k: [min(w - 1, max(0, int((x - lim[0]) * kx))), min(h - 1, max(0, int((lim[3] - y) * ky)))] for k, (x, y) in d['pts'].items()}
        res[esc] = (img, pts)
    return res


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    so = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--skins=')), None)
    armas = args or list(DEFS)
    tarefas = []
    for a in armas:
        lista = [('padrao', {})]
        u = SKINS['unicas'].get(a)
        if u:
            lista.append((u['id'], u))
        for k, kit in SKINS['kits'].items():
            if a in SKINS['classes'][kit['classe']]['armas']:
                lista.append(('kit-' + k, kit))
        if so:
            lista = [t for t in lista if t[0] in so.split(',') or (t[0] == SKINS['unicas'].get(a, {}).get('id') and 'unica' in so)]
        tarefas += [(a, n, sk) for n, sk in lista]
    os.makedirs(SAIDA, exist_ok=True)
    os.makedirs(PREVIA, exist_ok=True)
    man_p = os.path.join(SAIDA, 'armas.json')
    antigos, pts = {}, {}
    if os.path.exists(man_p) and args:
        at = Image.open(os.path.join(SAIDA, 'armas.png'))
        m = json.load(open(man_p))
        for k, (x, y, w, h) in m['q'].items():
            antigos[k] = at.crop((x, y, x + w, y + h))
        pts = m['pts']
    folhas = {}
    with tempfile.TemporaryDirectory() as tmp:
        for a, n, sk in tarefas:
            r = assa(a, sk, tmp, n)
            for esc in (1, 2):
                img, p = r[esc]
                k = f'{a}.{n}' + ('@2' if esc == 2 else '')
                antigos[k] = img
                if esc == 1:
                    pts[f'{a}.{n}'] = p
                folhas.setdefault(a, []).append((k, img))
            print(a, n, antigos[f'{a}.{n}'].size, pts[f'{a}.{n}'])
    # prévia por arma: 1x e 2x lado a lado, ampliado 4x
    for a, lst in folhas.items():
        W = max(i.width for _, i in lst) * 4 + 8
        H = sum(i.height * 4 + 6 for _, i in lst)
        f = Image.new('RGBA', (W, H), (154, 154, 160, 255))
        y = 0
        for _, i in lst:
            f.paste(i.resize((i.width * 4, i.height * 4), Image.NEAREST), (4, y), i.resize((i.width * 4, i.height * 4), Image.NEAREST))
            y += i.height * 4 + 6
        f.save(os.path.join(PREVIA, a + '.png'))
    # atlas em prateleiras
    itens = sorted(antigos.items(), key=lambda kv: (-kv[1].height, kv[0]))
    LW, x, y, alt, pos = 1024, 0, 0, 0, {}
    for k, img in itens:
        if x + img.width > LW:
            x, y, alt = 0, y + alt + 1, 0
        pos[k] = (x, y)
        x += img.width + 1
        alt = max(alt, img.height)
    atlas = Image.new('RGBA', (LW, y + alt), (0, 0, 0, 0))
    q = {}
    for k, img in sorted(antigos.items()):
        atlas.paste(img, pos[k])
        q[k] = [pos[k][0], pos[k][1], img.width, img.height]
    atlas.save(os.path.join(SAIDA, 'armas.png'), optimize=True)
    meta = {'unicas': {a: {kk: v for kk, v in u.items() if kk != 'slots' and kk != 'padrao'} for a, u in SKINS['unicas'].items()},
            'kits': {k: {'n': v['n'], 'classe': v['classe']} for k, v in SKINS['kits'].items()},
            'classes': SKINS['classes'], 'precos': SKINS['precos']}
    json.dump({'q': q, 'pts': pts, 'meta': meta}, open(man_p, 'w'), separators=(',', ':'))
    print('atlas', atlas.size, len(q), '->', os.path.relpath(SAIDA, RAIZ))


if __name__ == '__main__':
    main()
