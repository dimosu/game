"""Saída de zumbi "portão de enrolar arrombado". Uso: python portao.py <pasta de trabalho>
Montado com o aço, o batente, a caixa do rolo e o interior das fachadas noir, para casar com as casas.
Mantém o lugar do original: vão de 30 x 64 px no centro, porta de 70 px, pé no chão."""
import sys, json
import numpy as np
from PIL import Image, ImageDraw
from px import reduz, paleta, fecha
T = sys.argv[1].rstrip("/") + "/"
E = 521 / 164  # px do desenho grande por px do jogo
le = lambda n: np.asarray(Image.open(T + "bruto/%s.png" % n).convert("RGB")).astype(float)
FA, PO, OF = le("r018_fachada"), le("r020_estrut"), le("r017_fachada")
g = np.random.default_rng(11)
W, CX, PH = round(76 * E), round(38 * E), 262  # peça, centro, altura da porta
CA = round(13 * E); H = CA + PH; TR = 10  # caixa do rolo e trilho lateral
LD = W - 2 * TR
# --- aço limpo: linhas sem pichação vêm inteiras; nas outras, só as colunas limpas (o miolo é o rombo)
y0 = 215; aco = FA[y0:y0 + PH, 485 - LD:485].copy()
suja = slice(288 - y0, 428 - y0); esq = np.concatenate([FA[y0:y0 + PH, 186:232], FA[y0:y0 + PH, 392:392 + LD - 46 - 102], FA[y0:y0 + PH, 383:485]], 1); aco[suja] = esq[suja]
# --- rombo: a borda muda de lâmina em lâmina (passo de 11 px), mais estreita em cima
yy, xx = np.mgrid[0:PH, 0:LD].astype(float); cx = LD / 2; topo = PH - 64 * E
LAM = 11; n = PH // LAM + 2; el, er = np.zeros(n), np.zeros(n)
for i in range(n):
    t = np.clip((i * LAM - topo) / (PH - topo), 0, 1); meia = 47 * min(1, .42 + 1.5 * t) if i * LAM >= topo - 4 else 0
    el[i], er[i] = (meia + g.uniform(-9, 7), meia + g.uniform(-9, 7)) if meia else (0, 0)
def furo(yv, xv):
    i = np.clip(yv // LAM, 0, n - 1).astype(int); f = (yv % LAM) / LAM; d = np.where(el[i] > 0, 1, 0)
    return (d > 0) & (xv > cx - el[i] + f * 5) & (xv < cx + er[i] - (1 - f) * 5)
# lâminas amassadas para longe do rombo
from scipy import ndimage as I
f0 = furo(yy, xx); dist = I.distance_transform_edt(~f0); yc = topo + 90
emp = 9 * np.exp(-dist / 20) * np.clip((yy - yc) / 60, -1, 1) * (.75 + .25 * np.sin(xx / 7)); sy, sx = yy - emp, xx
porta = np.stack([I.map_coordinates(aco[..., k], [np.clip(sy, 0, PH - 1), sx], order=3) for k in range(3)], 2); f = furo(sy, sx) & (yy > topo - 8); f |= I.binary_closing(f, iterations=2)
dist = I.distance_transform_edt(~f); lado = np.where(xx < cx, 1., -1.)
luz = 1 + .30 * np.exp(-((dist - 9) / 5) ** 2) * lado - .42 * np.exp(-((dist - 19) / 7) ** 2) * (.6 - .4 * lado); luz = np.where(yy < topo, 1 - .25 * np.exp(-dist / 12), luz); porta = porta.clip(0, 255) * luz[..., None]
fer = np.exp(-dist / 7) * (I.gaussian_filter(g.random((PH, LD)), 2) > .5); porta = porta * (1 - .45 * fer[..., None]) + np.array([104, 58, 36.]) * .45 * fer[..., None]
# --- interior: fundo de oficina, longe e no escuro, com piso
fw, fh = LD, PH; fundo = np.zeros((fh, fw, 3)); fundo[:] = (13, 12, 16); k = .70; src = OF[772:988, 884:884 + round(LD / k)]; b = np.asarray(Image.fromarray(src.astype(np.uint8)).resize((LD, round(216 * k)), Image.LANCZOS)).astype(float); chao = 30; fy = PH - chao - b.shape[0]; fundo[fy:fy + b.shape[0]] = b
m = fundo.mean(2, keepdims=True); fundo = (m * .45 + fundo * .55) * np.array([.44, .43, .50]); fundo *= (.45 + .55 * np.clip((yy - topo) / 70, 0, 1))[..., None]
pis = yy >= PH - chao; q = (yy - (PH - chao)) / chao; cor = np.array([20, 19, 23.]) + q[..., None] * np.array([34, 31, 30.]) + (g.random((PH, LD, 1)) - .5) * 9; fundo = np.where(pis[..., None], cor, fundo)
dd = I.distance_transform_edt(f); fundo *= (.30 + .70 * np.clip(dd / 13, 0, 1))[..., None]
A = np.where(f[..., None], fundo, porta)
# fio do metal rasgado: claro do lado que pega luz, escuro do outro
bor = (dist > 0) & (dist <= 2.4); A[bor & (lado > 0)] = (158, 154, 150); A[bor & (lado < 0)] = (98, 92, 92); A[bor & (yy < topo + 6)] = (46, 42, 44)
# tiras soltas, viradas para fora
im = Image.fromarray(A.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
for i in range(int(topo // LAM) + 2, n - 2):
    for s, e in ((-1, el[i]), (1, er[i])):
        if g.random() > .45: continue
        y = i * LAM + 5; x = cx + s * e; c = g.uniform(12, 24); q = g.uniform(-4, 15); p = [(x + s * 5, y - 4), (x - s * c, y + q - 1), (x - s * (c - 3), y + q + 2), (x + s * 5, y + 3)]
        d.polygon([(a + 2, b + 4) for a, b in p], (12, 11, 14)); d.polygon(p, (92, 90, 94) if s < 0 else (70, 66, 70)); d.line(p[:2], (166, 160, 154) if s < 0 else (112, 106, 106), 3)
for x, y, c, r in ((cx - 34, PH - 7, 26, -4), (cx + 14, PH - 5, 30, 3), (cx + 30, PH - 11, 13, 5)): d.polygon([(x, y), (x + c, y + r), (x + c - 2, y + r + 5), (x + 2, y + 5)], (84, 80, 82)); d.line([(x, y), (x + c, y + r)], (150, 144, 140), 3)
A = np.asarray(im).astype(float)
# --- batente, trilho e caixa do rolo
P = np.zeros((H, W, 3)); P[CA:, TR:TR + LD] = A; tr = FA[y0:y0 + PH, 486:486 + TR]; P[CA:, W - TR:] = tr; P[CA:, :TR] = tr[:, ::-1]
P[CA:CA + 9, TR:TR + LD] *= np.linspace(.35, 1, 9)[:, None, None]  # sombra da caixa
cx_ = PO[106:151, 408:738]; m = cx_.mean(2, keepdims=True); azul = (cx_[..., 2] > cx_[..., 0] + 6)[..., None]; cx_ = np.where(azul, m * [.98, .98, 1.02] * .92, cx_)
cx_ = np.asarray(Image.fromarray(cx_.clip(0, 255).astype(np.uint8)).resize((330, CA), Image.LANCZOS)).astype(float); a = W // 2; P[:CA] = np.concatenate([cx_[:, :a], cx_[:, 330 - (W - a):]], 1)
R, _ = reduz(P, np.ones((H, W)), 76, round(H / E)); M = np.ones(R.shape[:2]); o = fecha(R, M, paleta(R.reshape(-1, 3), 30), 1)
Image.fromarray(o).save(T + "pronto/entrada/shutter.png", optimize=True); json.dump({"dx": -38, "pe": 0}, open(T + "pronto/entrada/shutter.json", "w")); print(o.shape)
