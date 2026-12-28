# Conserto de escala das peças de cabeça do ateliê (noir/pecas/atelie): tira os pontinhos soltos de máscaras e fones
# e põe a concha dos fones grandes no tamanho e no lugar da orelha. Uso, na raiz do repositório: python tools/noir/escala/cabeca.py
# Roda uma vez só: a marca "escala" no atlas.json impede de encolher duas vezes.
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as I
P = "noir/pecas/atelie/"
FONES = {"f-grande": 21, "f-headset": 21, "f-militar": 20, "f-abafador": 20}  # x do meio da concha no desenho antigo
ORELHA, FX, CONCHA = 31, .76, .8  # x da orelha na folha de 70 x 74, aperto na largura e na altura da concha
FIM, BOCA = 38, .62  # fim da concha; dali até a boca o microfone aperta mais, para parar na frente do lábio
j = json.load(open(P + "atlas.json", encoding="utf8"))
if j.get("escala"):
    sys.exit("o atlas já está na escala certa")
A = np.array(Image.open(P + "atlas.png").convert("RGBA")); Z0 = Image.open(P + "zonas.png"); Z = np.array(Z0)

def soltos(a):
    L, n = I.label(a[..., 3] > 0, np.ones((3, 3)))
    if n < 2: return None
    t = I.sum(a[..., 3] > 0, L, range(1, n + 1)); fora = np.isin(L, [i + 1 for i in range(n) if t[i] < max(t) and t[i] < 12])
    return fora

def encolhe(a, z, cx):
    h, w = a.shape[:2]; b, y_ = np.zeros_like(a), np.zeros_like(z); m = a[..., 3] > 0; ys = np.where(m.any(1))[0]; topo = ys[0]
    for y in range(topo + 3, 29):  # a outra ponta do arco, do lado de lá da cabeça, não aparece na testa
        xs = np.where(m[y])[0]; corte = np.where(np.diff(xs) > 1)[0]
        if len(corte): m[y, xs[corte[0]] + 1:] = False
    meio = 42  # altura da orelha: a concha encolhe em volta dela e o arco continua encostado no alto da cabeça
    ini = meio - 9
    for y in range(h):
        if y >= meio - 9 * CONCHA: Y = meio + (y - meio) / CONCHA
        else: Y = topo + (y - topo) * (ini - topo) / (meio - 9 * CONCHA - topo)
        Y = int(round(Y))
        for x in range(w):
            X = int(round(cx + (x - ORELHA) / FX if x <= FIM else cx + (FIM - ORELHA) / FX + (x - FIM) / BOCA))
            if not (0 <= X < w and 0 <= Y < h): continue
            if x > FIM and y > 36 and not m[Y, X]:  # haste fina do microfone: a linha que cairia fora entra no lugar da vizinha
                X, Y1 = next(((X, v) for v in (Y - 1, Y + 1) if 0 <= v < h and m[v, X]), (X, Y))
            else: Y1 = Y
            if m[Y1, X]: b[y, x] = a[Y1, X]; y_[y, x] = z[Y1, X]
    return b, y_

n = 0
for k, q in j["itens"].items():
    if k[:2] not in ("m-", "f-"): continue
    for x, y, w, h in q["c"]:
        s = np.s_[y:y + h, x:x + w]; a, z = A[s].copy(), Z[s].copy(); f = soltos(a)
        if f is not None: n += int(f.sum()); a[f] = 0; z[f] = 0
        if k in FONES: a, z = encolhe(a, z, FONES[k])
        A[s], Z[s] = a, z
j["escala"] = 1
Image.fromarray(A).save(P + "atlas.png", optimize=True)
o = Image.fromarray(Z, Z0.mode)
if Z0.mode == "P": o.putpalette(Z0.getpalette())
o.save(P + "zonas.png", optimize=True)
json.dump(j, open(P + "atlas.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("pontinhos tirados:", n)
