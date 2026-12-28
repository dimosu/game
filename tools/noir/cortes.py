"""Cortes de cabelo novos (v30.40), montados com as texturas dos cabelos que já existem em noir/pecas/atelie, na mesma grade de pixel.

O degradê é transparência em degraus: a pele da pessoa aparece por baixo, então serve para qualquer tom. Zona 1 = cor do cabelo; zona 2 = luzes, pontas ou contas.
Uso, na raiz: python tools/noir/cortes.py   e depois: node tools/noir/monta.js      Rodar de novo refaz os cortes no mesmo lugar.
Depois de rodar tools/noir/roupas150/monta.py, rode este de novo: ele corta o fim da folha.
"""
import json, os
import numpy as np
from PIL import Image

P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../noir/pecas/atelie/")
j = json.load(open(P + "atlas.json", encoding="utf8")); A = np.array(Image.open(P + "atlas.png").convert("RGBA")); Zo = np.array(Image.open(P + "zonas.png").convert("RGBA")); I = j["itens"]
W, H = 70, 74; Y, X = np.mgrid[0:H, 0:W]
if "cortes" in j: A, Zo = A[:j["cortes"]], Zo[:j["cortes"]]
else: j["cortes"] = A.shape[0]
for k in [k for k, v in I.items() if v.get("corte")]: del I[k]
def le(k): x, y, w, h = I[k]["c"][0]; return A[y:y + h, x:x + w].astype(float).copy()
# onde todo rosto tem pele: só ali o cabelo pode ser meio transparente
PELE = np.ones((H, W), bool)
for k, v in I.items():
    if k.startswith("base-"): x, y, w, h = v["c"][0]; m = np.zeros((H, W), bool); q = A[y:y + h, x:x + w, 3] > 0; m[22:22 + h, 22:22 + min(w, 48)] = q[:, :48]; PELE &= m
def ruido(x, y, n): v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + n * 37.719) * 43758.5453; return v - np.floor(v)
def dentro(Q):
    d = np.zeros((H, W), bool); b = len(Q) - 1
    for a in range(len(Q)):
        (x1, y1), (x2, y2) = Q[a], Q[b]
        if y1 != y2: d ^= ((y1 > Y + .5) != (y2 > Y + .5)) & (X + .5 < (x2 - x1) * (Y + .5 - y1) / (y2 - y1) + x1)
        b = a
    return d
def funde(q, linha):
    """a base do volume se desmancha no degradê: dois ou três pixels salpicados em vez de uma borda dura, e nada passa do crânio atrás"""
    t = (Y - (linha - (X - 30) * .1) + 3) / 4; q[..., 3] = np.where((t > ruido(X, Y, 11)) | ((Y > 25) & (X < 22)) | ((Y > 22) & (X < 21)), 0, q[..., 3]); return q
def junta(a, b): m = b[..., 3:] > 0; return np.where(m, b, a)
def luz(q, f): q[..., :3] = np.clip(q[..., :3] * f[..., None], 0, 255); return q
def beira(q, forca=.55):
    """beirada de baixo e de trás no escuro, para o recorte ter volume"""
    m = q[..., 3] > 0; b = m & ~(np.roll(m, -1, 0) & np.roll(m, 1, 1)); return luz(q, np.where(b, forca, 1.))
# ---------- o cabelo nasce do crânio ----------
# CRANIO junta o topo da cabeça dos rostos (o redondo é maior e o ateliê alarga o corte nele); LINHA é a linha do cabelo dos cortes originais (testa, têmpora, costeleta, orelha e nuca).
# Por dentro do crânio só há cabelo onde a LINHA deixa. Por fora, a altura cresce aos poucos da nuca e da testa até o topo: nada fica pousado como chapéu.
RASP = le("c-raspado"); LINHA = RASP[..., 3] > 0; CRANIO = np.zeros((H, W), bool)
for k, v in I.items():
    if k.startswith("base-") and k != "base-gordo": x, y, w, h = v["c"][0]; m = np.zeros((H, W), bool); q = A[y:y + h, x:x + w, 3] > 0; m[22:22 + h, 22:22 + min(w, 48)] = q[:, :48]; CRANIO |= m & (Y < 40)
yy, xx = np.nonzero(CRANIO); LONGE = np.sqrt(((Y[..., None] - yy) ** 2 + (X[..., None] - xx) ** 2).min(-1)); FORA = ~CRANIO & (Y < 34); TESTA = CRANIO & ~LINHA & (Y >= 27 - (X > 41)); DENTRO = CRANIO & ~TESTA  # a pele da testa e do rosto fica livre; o resto do crânio é couro cabeludo
suave = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
def altura(topo, tras=(31, 21), frente=(28.5, 23)):
    """quanto o cabelo passa do crânio em cada linha: zero embaixo, cheio em cima"""
    sobe = lambda a: suave((a[0] - Y) / (a[0] - a[1])); return topo * np.where(X < 34, sobe(tras), sobe(frente))
def nasce(tex, topo, cheio=25.5, some=37.5, desce=.12, tras=(31, 21), frente=(28.5, 23), forma=None, cai=26):
    """tex = textura opaca do fio. cheio = linha em que o cabelo é fechado; some = linha em que já é pele"""
    v = tex[..., 3] > 0; m = v & (DENTRO | (FORA & (LONGE <= altura(topo, tras, frente) + .35)))
    if forma is not None: m = v & (DENTRO | (FORA & forma & ~((X > 43) & (Y > 26)) & ~((X < 22) & (Y > cai)) & ~((X < 21) & (Y > cai - 2))))
    t = (Y + (X - 30) * desce - cheio) / (some - cheio) + (ruido(X, Y, 12) - .5) * .07; a = np.where(t <= 0, 1, np.ceil((1 - suave(t)) * 8) / 8); q = tex.copy()
    q[..., 3] = np.where(m & (a > 0), np.where(FORA | (Y < 25), 255, np.minimum(249, np.round(a * 249))), 0)
    for y in range(H):  # onde há volume por fora, a beirada do crânio é opaca: ele varia um ou dois pixels de rosto para rosto e abriria um furo
        n = np.nonzero(q[y, :, 3])[0]
        if len(n) and FORA[y, n[0]]: b = [x for x in n if x < n[0] + 6]; q[y, b, 3] = 255
        if len(n) and FORA[y, n[-1]]: b = [x for x in n if x > n[-1] - 5]; q[y, b, 3] = 255
    return q
J = ruido(X, Y, 8) - .5; XX, YY = X, Y
# black baixo: encosta no crânio atrás (linha 30) e na testa (linha 26) e só então arredonda
X, Y = XX + J * 1.1, YY + ruido(XX, YY, 9) - .5; REDONDO = dentro([(22, 31), (21, 27), (20, 23), (20.4, 19), (22.4, 15.4), (26, 12.8), (31, 11.6), (37, 11.8), (42, 13.6), (45.4, 17), (46.6, 21), (46.2, 27), (40, 31)]); X, Y = XX, YY
def crespo(brilho=1.0):
    """fio crespo: o miolo do black espelhado, claro em cima e na frente"""
    vai = lambda v, a, n: a + np.abs((v - a) % (2 * n) - n); q = np.zeros((H, W, 4)); q[...] = le("c-black")[vai(Y, 17, 9), vai(X, 19, 12)]; q[..., 3] = 255
    g = q[..., :3].mean(-1); q[..., :3] *= (.55 + .45 * g.mean() / np.maximum(g, 12))[..., None]; return luz(q, brilho * (1.22 - .022 * (Y - 14) + .006 * (X - 33)) * (.86 + .28 * ruido(X, Y, 3)))
def contorno(q, f=.72):
    """só a silhueta de trás escurece um pouco; a de cima pega luz"""
    m = q[..., 3] > 0; return luz(q, np.where(m & ~np.roll(m, 1, 1) & (X < 30), f, 1.) * np.where(m & ~np.roll(m, 1, 0), 1.25, 1.))
RASPA = np.zeros((H, W, 4)); RASPA[...] = (*[int(t) for t in RASP[LINHA][:, :3].mean(0)], 255); luz(RASPA, (1.2 - .02 * (Y - 22)) * (.9 + .2 * ruido(X, Y, 1)))
NOVOS = {}
REF = {}
def corte(k, q, z2=None, cor2=None, ref=None):
    NOVOS[k] = (q, np.zeros((H, W), bool) if z2 is None else z2 & (q[..., 3] > 0), cor2)
    if ref: REF[k] = ref
hexa = lambda h: [int(h[a:a + 2], 16) for a in (1, 3, 5)]

# ---------- máquina e degradê ----------
corte("c-cria", contorno(nasce(RASPA, 0, 26, 36)))
d = np.hypot(X - 28, (Y - 25) * 1.2); corte("c-ondas", contorno(nasce(luz(RASPA.copy(), 1 + .34 * np.sin(d * 1.5)), 0, 28, 37.5)))
q = contorno(nasce(crespo(1.05), 0, 26.5, 36.5)); corte("c-nevou", q, Y + (X - 30) * .12 < 32 + 1.6 * ruido(X, Y, 7), "#e4d9bd")
# corte do Jaca com reflexo alinhado: pontinhos claros em fileiras intercaladas (os furos da touca), curvas como a cabeça, com degradê baixo
q = nasce(luz(RASPA.copy(), np.full((H, W), .85)), 0, 28.5, 37.5); v = np.floor(Y - 20 + (X - 33) ** 2 * .024).astype(int); ponto = (v % 2 == 0) & ((X + v) % 4 == 0) & (q[..., 3] > 120)  # um pixel por ponto
corte("c-luzes", contorno(q), ponto, "#bfae88")
# ---------- volume crespo ----------
corte("c-black-fade", contorno(nasce(crespo(), 0, 26, 37.5, forma=REDONDO, cai=28)))
# ---------- dread, twist e trança ----------
DC, DL, NG, BX = le("c-dread-curto"), le("c-dread-longo"), le("c-nago"), le("c-boxe")
cobre = junta(crespo(.8), DC); corte("c-twist", nasce(np.where((Y < 29.5)[..., None], np.where((DENTRO | (DC[..., 3] > 0))[..., None], cobre, 0), crespo(.8)), 4.2, 27, 37.5, tras=(31, 23)))
solto = dentro([(27, 31.5), (36, 28), (47, 26), (47, 45), (40, 74), (26.5, 74), (26.5, 40)]); q = DL.copy(); q[..., 3] = np.where(solto, 0, q[..., 3]); corte("c-dread-fade", junta(nasce(crespo(.8), 0, 27, 37.5), q))
corte("c-dread-luz", DL.copy(), Y > 45 + 5 * ruido(X, 0, 2), "#c98a3a")
rabo = np.zeros_like(BX); rabo[39:, 5:] = BX[39:, :-5]; rabo[..., 3] = np.where((X < 31) & (Y >= 39), rabo[..., 3], 0); q = junta(rabo, np.where((Y < 42)[..., None], NG, 0)); fx = ((X + (Y * .2).astype(int)) % 5 < 2)
corte("c-nago-longa", q, (Y >= 50) & fx & np.isin(Y % 9, (0, 1)), "#d8a832")
corte("c-boxe-cor", BX.copy(), (Y > 26) & (((X + (Y - 20) * .2) / 3).astype(int) % 3 == 0), "#8e2a3c")

# ---------- barba: transparência 255 pode passar do rosto (ponta do cavanhaque); abaixo disso só aparece em cima da pele ----------
RENTE = 249
def pelo(linhas, fora=()):
    """linhas = {y: [(x de, x até)...]}. Fio com luz em cima e sombra na beirada de baixo"""
    m = np.zeros((H, W), bool); p = np.zeros((H, W), bool)
    for y, L_ in linhas.items():
        for a, b in L_: m[y, a:b + 1] = True
    for y, a, b in fora: m[y, a:b + 1] = p[y, a:b + 1] = True
    g = 82 * (.86 + .34 * ruido(X, Y, 6)) * np.where(m & ~np.roll(m, 1, 0), 1.18, 1) * np.where(m & ~np.roll(m, -1, 0), .72, 1); q = np.zeros((H, W, 4)); q[m] = np.stack([g, g * .9, g * .85, np.where(p, 255, RENTE)], -1)[m]; return q
def soma(*L_):
    r = {}
    for l in L_:
        for y, v in l.items(): r.setdefault(y, []).extend(v)
    return r
BIG = {39: [(43, 47)], 40: [(41, 47)], 41: [(40, 43)]}; FINO = {40: [(42, 47)], 41: [(40, 42)]}
CAV = {44: [(44, 46)], 45: [(43, 47)], 46: [(41, 47)], 47: [(41, 46)]}; PONTA = ()  # a barba acompanha o queixo de cada rosto: nada passa dele
COST = {**{y: [(33, 35)] for y in range(29, 37)}, 37: [(33, 35)], 38: [(33, 34)]}
LIGA = {41: [(40, 41)], 42: [(40, 41)], 43: [(40, 41)], 44: [(40, 42)], 45: [(40, 43)]}
corte("b-bigode", pelo(BIG)); corte("b-bigode-fino", pelo(FINO)); corte("b-bigode-pequeno", pelo({39: [(44, 47)], 40: [(43, 47)]}))
corte("b-bigode-grosso", pelo({38: [(44, 47)], 39: [(42, 47)], 40: [(40, 47)], 41: [(39, 46)], 42: [(39, 42)], 43: [(39, 40)]}))
corte("b-cavanhaque", pelo(CAV, PONTA)); corte("b-cavanhaque-completo", pelo(soma(BIG, LIGA, CAV), PONTA))
corte("b-cavanhaque-solto", pelo(soma(BIG, CAV), PONTA))  # bigode em cima, cavanhaque embaixo, sem ligação no canto da boca
corte("b-cavanhaque-fino", pelo(soma(FINO, {42: [(40, 40)], 43: [(40, 40)], 44: [(40, 40), (45, 46)], 45: [(40, 41), (45, 46)], 46: [(41, 46)], 47: [(42, 46)]})))
corte("b-bigode-ferradura", pelo(soma(BIG, {41: [(39, 42)], **{y: [(39, 41)] for y in range(42, 48)}})))
corte("b-ancora", pelo({44: [(45, 46)], 45: [(45, 46)], 46: [(39, 46)], 47: [(37, 46)]}))
corte("b-mosca", pelo({44: [(44, 46)], 45: [(44, 46)], 46: [(45, 46)]})); corte("b-costeleta", pelo(COST))
corte("b-costeleta-bigode", pelo(soma(COST, BIG, {39: [(33, 35)], 40: [(33, 36)], 41: [(33, 37)], 42: [(33, 41)], 43: [(34, 41)], 44: [(35, 40)], 45: [(36, 39)]})))
# barba raspada: o cinza que fica na pele, do pé da costeleta ao queixo e em cima do lábio
AREA = dentro([(32.6, 33), (36, 33), (37, 38.4), (40, 41), (42, 39), (48, 38), (48, 51), (40, 49.4), (33, 43.6), (31.6, 40)]) & ~((Y >= 42) & (Y <= 43) & (X >= 43)); viz = sum(np.roll(AREA, (a, b), (0, 1)).astype(int) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
def sombra(al): q = np.zeros((H, W, 4)); q[..., :3] = 150; q[..., 3] = np.where(AREA, np.round(np.clip(al, 0, .97) * 255), 0); return q
corte("b-raspada", sombra(np.where(viz < 4, .3, .46) + .06 * (ruido(X, Y, 2) - .5)), ref=[72, 70, 70])
corte("b-rala", sombra(np.where(viz < 4, .4, .62) + .3 * (ruido(X, Y, 5) - .4)), ref=[96, 92, 90])
corte("b-falhada", sombra(np.where(ruido(X / 3, Y / 2, 9) > .42, .74, .22) * np.where(viz < 4, .7, 1) + .2 * (ruido(X, Y, 5) - .5)), ref=[110, 104, 100])

# ---------- guarda no atlas ----------
n = len(NOVOS); col = A.shape[1] // (W + 1); lin = -(-n // col); a0 = A.shape[0]; A = np.vstack([A, np.zeros((lin * (H + 1), A.shape[1], 4), A.dtype)]); Zo = np.vstack([Zo, np.zeros((lin * (H + 1), Zo.shape[1], 4), Zo.dtype)])
for i, (k, (q, z, c)) in enumerate(NOVOS.items()):
    x, y = i % col * (W + 1), a0 + i // col * (H + 1); q[q[..., 3] == 0] = 0; v = q[..., 3] > 0; A[y:y + H, x:x + W] = np.round(q); f = np.zeros((H, W, 4), np.uint8); f[v] = (25, 25, 25, 255); f[z] = (50, 50, 50, 255); Zo[y:y + H, x:x + W] = f
    med = lambda m: [int(t) for t in np.round(q[m][:, :3].mean(0))]; I[k] = {"c": [[x, y, W, H]], "z": [med(v & ~z)] + ([med(z)] if z.any() else []), "corte": 1}
    if c: I[k]["cor2"] = c
    if k in REF: I[k]["z"] = [REF[k]]
    I[k]["rente"] = 1
    if k in ("c-cria", "c-nevou", "c-ondas", "c-luzes"): I[k]["raso"] = 1  # sem volume: no rosto redondo não passa do crânio
Image.fromarray(A).save(P + "atlas.png", optimize=True); Image.fromarray(Zo).save(P + "zonas.png", optimize=True); json.dump(j, open(P + "atlas.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":")); print(n, "cortes")
