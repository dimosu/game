"""Apaga o nome da peça que o gerador escreveu nela, usando blocos limpos da mesma superfície. Uso: python apaga.py <pasta de trabalho>
Lê de rejeitadas/ (ou bruto/) e grava em bruto/. A folha original fica guardada em rejeitadas/."""
import sys, os, shutil
import numpy as np
from PIL import Image
from scipy import ndimage as I
T = sys.argv[1].rstrip("/") + "/"; B = 4
lum = lambda a: a @ np.array([.3, .59, .11])
verm = lambda a: (a[..., 0] > a[..., 1] + 32) & (a[..., 0] > a[..., 2] + 28)
claro = lambda v: lambda a: lum(a) > v
escuro = lambda v: lambda a: lum(a) < v
tudo = lambda a: np.ones(a.shape[:2], bool)
# folha: [(caixa da escrita x0, y0, x1, y1), o que é tinta, de onde sai o remendo: folga em volta ou caixa própria]
L = {
    "r005_militar": [((262, 143, 516, 236), verm, 26), ((280, 902, 470, 990), claro(112), 12)],
    "r006_trampo": [((1236, 258, 1440, 344), lambda a: a[..., 1] > 88, 14), ((214, 768, 334, 820), escuro(78), 14)],
    "r010_rua": [((460, 322, 690, 436), claro(108), 0), ((1222, 238, 1454, 362), verm, (1222, 238, 1454, 346))],
    "r012_predio": [((324, 240, 480, 334), tudo, (318, 332, 366, 396)), ((996, 194, 1176, 306), verm, 40), ((232, 636, 500, 836), lambda a: a[..., 1] > 92, 50)],
}
g = np.random.default_rng(5)
for nm, caixas in L.items():
    r, b = T + "rejeitadas/%s.png" % nm, T + "bruto/%s.png" % nm
    if not os.path.exists(r): shutil.copy(b, r)
    A = np.asarray(Image.open(r).convert("RGB")).astype(float).copy()
    for (x0, y0, x1, y1), tinta, folga in caixas:
        m = np.zeros(A.shape[:2], bool); m[y0:y1, x0:x1] = I.binary_dilation(tinta(A[y0:y1, x0:x1]), iterations=2 if tinta is not tudo else 0) if tinta is not tudo else True
        X0, Y0, X1, Y1 = folga if isinstance(folga, tuple) else (x0 - folga, y0 - folga, x1 + folga, y1 + folga); mag = np.minimum(A[..., 0], A[..., 2]) - A[..., 1] > 60
        ruim = m | mag | (lum(A) < 52 if nm == "r006_trampo" else False) | (verm(A) | (lum(A) < 84) if tinta is tudo else False); usa = [(y, x) for y in range(Y0, Y1 - B, 2) for x in range(X0, X1 - B, 2) if not ruim[y:y + B, x:x + B].any()]; U = np.array(usa); base = lum(A)
        med = np.array([base[y:y + B, x:x + B].mean() for y, x in usa]); ok = np.abs(med - np.median(med)) < 2.2 * np.median(np.abs(med - np.median(med))) + 6; U = U[ok]; N = A.copy()
        for y in range(y0, y1, B):
            for x in range(x0, x1, B):
                k = m[y:min(y + B, y1), x:min(x + B, x1)]
                if not k.any(): continue
                d = np.abs(U[:, 0] - y) * 3. + np.abs(U[:, 1] - x) * .6 + g.random(len(U)) * 45; v, u = U[d.argmin()]; h, w = k.shape; N[y:y + h, x:x + w][k] = A[v:v + h, u:u + w][k]
        A = N
    Image.fromarray(A.clip(0, 255).astype(np.uint8)).save(b); print(nm, "limpa")
