#!/usr/bin/env python3
"""Fábrica de props do Quebrada Z: Ink Studio (escultura SDF -> splats de pixel) + acabamento pixelart-gaussiansplat.

Uso:  python3 tools/ink/assar.py [cena ...]      (sem nomes = todas as cenas de tools/ink/cenas, menos as que começam com _)
Saída: media/ink/props.png (atlas) + media/ink/props.json ({id: [x, y, w, h, px, py]}, px/py = pivô no pé do prop)
       tools/ink/previa/<id>.png (6x, para conferir)

Passos por cena:
 1. Ink Studio export-layers --px 1 em 128x128 (mesma câmera para todas: 1 m = ~40 px no jogo).
 2. Luz em paleta (ideia do pixelart-gaussiansplat): normal do Ink -> luz quente de cima/esquerda, sombra fria;
    a cor nova é escolhida DE VOLTA na paleta da própria cena em OKLab, com penalidade de matiz (não suja a cor).
 3. Linha interna onde a profundidade salta (separa peças) e contorno de tinta por fora, escurecendo a cor vizinha
    sem trocar o matiz (contorno seletivo, como o resto do jogo).
 4. Corta o vazio, marca o pivô no pé e empacota tudo num atlas só.
"""
import glob, json, math, os, subprocess, sys, tempfile
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
CLI = os.path.join(AQUI, 'node_modules/@shapeshift-labs/ink-studio/cli/ink-studio.js')
SAIDA = os.path.join(RAIZ, 'media/ink')
PREVIA = os.path.join(AQUI, 'previa')
TINTA = (12, 10, 20)
LUZ = (-0.45, 0.8, 0.4)
import re
_hx = lambda h: ((h >> 16) & 255, (h >> 8) & 255, h & 255)
RAMPAS = [[_hx(int(h, 16)) for h in re.findall(r'0x([0-9a-fA-F]{6})', linha)]
          for linha in open(os.path.join(AQUI, 'cenas/_qz.js')).read().split('\n') if re.search(r'^\s+\w+: \[0x', linha)]  # de cima, da esquerda, de frente (igual às luzes do cenário)


def lin(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def oklab(rgb):
    r, g, b = (lin(v) for v in rgb[:3])
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def escolhe(lab, pal):
    """cor da paleta mais perto em OKLab, com penalidade de matiz (port do makeRamps do pixelart-gaussiansplat)"""
    L, a, b = lab
    ch = math.hypot(a, b)
    best, bd = pal[0], 1e9
    for c, (L2, a2, b2) in pal:
        d = (L - L2) ** 2 * 1.4 + (a - a2) ** 2 + (b - b2) ** 2
        ch2 = math.hypot(a2, b2)
        if ch > 0.03 and ch2 > 0.03:
            dh = math.atan2(b, a) - math.atan2(b2, a2)
            dh = abs((dh + math.pi) % (2 * math.pi) - math.pi)
            d += 0.02 * dh * dh
        elif ch > 0.05 and ch2 < 0.02:
            d += 0.01
        if d < bd:
            bd, best = d, c
    return best


def assar(cena, tmp):
    out = os.path.join(tmp, cena)
    subprocess.run(['node', CLI, 'export-layers', os.path.join(AQUI, 'cenas', cena + '.js'), '--w', '128', '--h', '128',
                    '--px', '1', '--out', out], check=True, stdout=subprocess.DEVNULL)
    pega = lambda n: Image.open(glob.glob(os.path.join(out, '*', n, 'frame-000000.png'))[0])
    cor, nor = pega('color').convert('RGBA'), pega('normal').convert('RGBA')
    W, H = cor.size
    C, N = cor.load(), nor.load()
    import array
    fz = array.array('f')
    fz.frombytes(open(glob.glob(os.path.join(out, '*', 'depth', 'frame-000000.f32le'))[0], 'rb').read())
    D = {(i % W, i // W): v for i, v in enumerate(fz) if v < 1e9}  # metros até a câmera
    usadas = sorted({C[x, y][:3] for y in range(H) for x in range(W) if C[x, y][3] > 0})
    # paleta = rampas inteiras do _qz.js que a cena usa (o Ink às vezes não chega nos tons mais claros)
    cores = set(usadas)
    for rampa in RAMPAS:
        if cores & set(rampa):
            cores |= set(rampa)
    pal = [(c, oklab(c)) for c in sorted(cores)]
    pal_t = pal + [(TINTA, oklab(TINTA))]
    L = LUZ
    cam = json.load(open(os.path.join(out, 'layers.json')))['frames'][0]['camera']['view']
    if cam[10] < 0:  # câmera de costas: a luz vem do lado de quem olha
        L = (-L[0], L[1], -L[2])
    ln = math.sqrt(sum(v * v for v in L))
    L = tuple(v / ln for v in L)
    novo = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    P = novo.load()
    # 2. luz em paleta
    for y in range(H):
        for x in range(W):
            r, g, b, a = C[x, y]
            if a == 0:
                continue
            nx, ny, nz = (2 * N[x, y][i] / 255 - 1 for i in range(3))
            lit = max(0.0, min(1.0, 0.5 + 0.5 * (nx * L[0] + ny * L[1] + nz * L[2])))
            t = (0.86 + 0.18 * lit, 0.92 + 0.08 * lit, 1.1 - 0.17 * lit)
            k = 0.55  # quanto da luz nova entra (o Ink já sombreia; isto puxa para quente/frio)
            rgb = tuple(min(255, v * (1 - k + k * tt)) for v, tt in zip((r, g, b), t))
            lab = oklab(rgb)
            lab = (lab[0] + (lit - 0.42) * 0.14, lab[1], lab[2])
            P[x, y] = escolhe(lab, pal) + (255,)
    # 3a. linha interna onde a profundidade salta (o pixel de trás escurece um degrau)
    prof = lambda x, y: D.get((x, y), 0)
    fundo = []
    for y in range(H):
        for x in range(W):
            if P[x, y][3] == 0:
                continue
            d0 = prof(x, y)
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                d1 = prof(x + dx, y + dy)
                if d1 and P[x + dx, y + dy][3] and d0 - d1 > 0.05:  # 5 cm mais fundo que o vizinho
                    fundo.append((x, y))
                    break
    for x, y in fundo:
        L0, a0, b0 = oklab(P[x, y])
        P[x, y] = escolhe((L0 - 0.13, a0 * 0.9, b0 * 0.9), pal_t) + (255,)
    # 3b. contorno de tinta por fora (cor vizinha bem escura, mesmo matiz)
    borda = {}
    for y in range(H):
        for x in range(W):
            if P[x, y][3]:
                continue
            viz = [P[x + dx, y + dy] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                   if 0 <= x + dx < W and 0 <= y + dy < H and P[x + dx, y + dy][3]]
            if viz:
                L0, a0, b0 = oklab(min(viz, key=lambda c: sum(c[:3])))
                borda[(x, y)] = escolhe((L0 * 0.42, a0 * 0.55, b0 * 0.55), pal_t)
    for (x, y), c in borda.items():
        P[x, y] = c + (255,)
    # 4. corte e pivô no pé
    bb = novo.getbbox()
    img = novo.crop(bb)
    w, h = img.size
    piv = (w // 2, h - 1)  # meio do prop, no chão
    return img, piv


def main():
    nomes = sys.argv[1:] or sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(AQUI, 'cenas', '*.js'))
                                   if not os.path.basename(f).startswith('_'))
    os.makedirs(SAIDA, exist_ok=True)
    os.makedirs(PREVIA, exist_ok=True)
    man_path = os.path.join(SAIDA, 'props.json')
    antigos = {}
    if sys.argv[1:] and os.path.exists(man_path):  # assando só algumas: reaproveita as outras do atlas atual
        atlas_v = Image.open(os.path.join(SAIDA, 'props.png'))
        for k, (x, y, w, h, px, py) in json.load(open(man_path)).items():
            antigos[k] = (atlas_v.crop((x, y, x + w, y + h)), (px, py))
    with tempfile.TemporaryDirectory() as tmp:
        for n in nomes:
            img, piv = assar(n, tmp)
            antigos[n] = (img, piv)
            img.resize((img.width * 6, img.height * 6), Image.NEAREST).save(os.path.join(PREVIA, n + '.png'))
            print(f'{n}: {img.width}x{img.height} pivô {piv}')
    # empacota em prateleiras, largura 512
    itens = sorted(antigos.items(), key=lambda kv: -kv[1][0].height)
    LW, x, y, alt, pos = 512, 0, 0, 0, {}
    for k, (img, piv) in itens:
        if x + img.width > LW:
            x, y, alt = 0, y + alt + 1, 0
        pos[k] = (x, y)
        x += img.width + 1
        alt = max(alt, img.height)
    atlas = Image.new('RGBA', (LW, y + alt), (0, 0, 0, 0))
    man = {}
    for k, (img, piv) in sorted(antigos.items()):
        atlas.paste(img, pos[k])
        man[k] = [pos[k][0], pos[k][1], img.width, img.height, piv[0], piv[1]]
    atlas.save(os.path.join(SAIDA, 'props.png'), optimize=True)
    json.dump(man, open(man_path, 'w'), indent=0)
    print('atlas', atlas.size, len(man), 'props ->', os.path.relpath(SAIDA, RAIZ))


if __name__ == '__main__':
    main()
