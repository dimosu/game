"""Muros e telas soltos do criador, montados com as texturas modulares de mapas.py: lisos, sem marco que denuncie a emenda.
Uso: python modulares.py <pasta de trabalho>   (depois de remaster.py, novas.py e mapas.py corta)"""
import sys, os
import numpy as np
from PIL import Image
from px import paleta, fecha
T = sys.argv[1].rstrip("/\\") + "/"
def textura(n, w, h):
    a = np.asarray(Image.open(T + "pronto/parede/%s.png" % n).convert("RGB")).astype(float); return np.tile(a, (-(-h // a.shape[0]), -(-w // a.shape[1]), 1))[:h, :w].copy()
def tinta(a, cor): return a * (np.array(cor, float) / a.reshape(-1, 3).mean(0))
def salva(i, a, A, n=26):
    im = Image.fromarray(fecha(a.clip(0, 255), A, paleta(a[A > 0].clip(0, 255), n), 0)); im.save(T + "pronto/jogo/%s.png" % i, optimize=True)
    im.resize((round(im.width * 90 / 62), round(im.height * 90 / 62)), Image.NEAREST).save(T + "pronto/grande/%s.png" % i, optimize=True); print(i, im.size)
def muro(i, tex, cor, topo=0, caco=0):
    w, h = Image.open(T + "ref/p_%s.png" % i).size; c = tinta(textura(tex, w, h), cor); A = np.ones((h, w)); y = np.arange(h)[:, None, None]
    c *= 1 - .34 * np.clip((y - (h - 26)) / 26, 0, 1) - .22 * np.clip((caco + topo + 9 - y) / 9, 0, 1)  # umidade embaixo e sombra da pingadeira: iguais na largura toda
    if topo:
        k = tinta(textura("cimento", w, topo), (128, 120, 108)); k[0] *= 1.35; k[-1] *= .4; c[caco:caco + topo] = k
    if caco:
        r = np.random.default_rng(5); A[:caco] = 0; x = 0
        while x < w:
            a = r.integers(3, caco + 1); l = r.integers(2, 4); cor_ = [(92, 116, 84), (120, 84, 52), (138, 146, 148)][r.integers(3)]
            for d in range(l):
                if x + d < w: z = max(1, a - 2 * d); A[caco - z:caco, x + d] = 1; c[caco - z:caco, x + d] = np.array(cor_) * (1.35 if d == 0 else .85)
            x += l + r.integers(1, 3)
    salva(i, c, A)
def tela(i, passo, cor, forca=1.):
    """põe a malha fina que some no recorte: losangos de 1 px no vão entre o primeiro e o último ferro de cada coluna"""
    for p, e in (("jogo", 1), ("grande", 90 / 62)):
        f = T + "pronto/%s/%s.png" % (p, i); a = np.asarray(Image.open(f).convert("RGBA")).copy(); h, w = a.shape[:2]; o = a[..., 3] > 0; s = round(passo * e); y, x = np.mgrid[:h, :w]
        cheio = (np.maximum.accumulate(o, 0) & np.maximum.accumulate(o[::-1], 0)[::-1]) & (np.maximum.accumulate(o, 1) & np.maximum.accumulate(o[:, ::-1], 1)[:, ::-1]); m = cheio & ~o & (((x + y) % s == 0) | ((x - y) % s == 0)); a[m] = (*cor, 255); a[m & ((x - y) % s == 0) & ((x + y) % s != 0)] = (*[round(v * .78) for v in cor], 255); Image.fromarray(a).save(f, optimize=True)
    print(i, "tela")
def limpa_meio(i):
    """alambrado sem nada pendurado nem escrito: usa a grade nova, repetida na largura da peça"""
    w, h = Image.open(T + "ref/p_%s.png" % i).size; a = Image.open(T + "pronto/jogo/n-grade-alambrado-a.png").convert("RGBA"); k = h / a.height; a = a.resize((round(a.width * k), h), Image.NEAREST); b = a.crop((0, 0, w, h)) if a.width >= w else a.resize((w, h), Image.NEAREST)
    b.save(T + "pronto/jogo/%s.png" % i, optimize=True); b.resize((round(w * 90 / 62), round(h * 90 / 62)), Image.NEAREST).save(T + "pronto/grande/%s.png" % i, optimize=True); print(i, b.size)
muro("muro", "muro", (168, 156, 138), 5); muro("parede-tijolo", "tijolo", (118, 62, 46), 5); muro("parede-bloco", "tijolo", (160, 88, 56)); muro("parede-reboco", "reboco", (172, 150, 118)); muro("muro-chapisco", "muro", (140, 132, 122), 5, 8)
tela("n-grade-alambrado-a", 6, (124, 120, 118)); tela("n-grade-alambrado-b", 6, (118, 98, 84)); limpa_meio("alambrado"); tela("gol", 5, (170, 166, 158))
