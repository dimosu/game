"""Junta os recortes prontos: pecas/pecas.png (folha usada no criador), catalogo.json, um PNG por peça e os fundos.
Uso: python junta.py <pasta de trabalho> [--so-prontas]
--so-prontas: só entra o que tem desenho novo; fica fora o que está em provisorio.txt e o que seria só a peça do jogo recolorida."""
import sys, os, json, glob, shutil
import numpy as np
from PIL import Image
T = sys.argv[1].rstrip("/") + "/"; AQ = os.path.dirname(os.path.abspath(__file__)); D = AQ + "/../pecas/"; NO = AQ + "/../prototipo/"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import paleta, fecha
shutil.rmtree(D, ignore_errors=True)
for p in ("remaster", "remaster-grande", "novas", "novas-grande", "fundos", "mapas", "paredes", "saidas"): os.makedirs(D + p, exist_ok=True)
C = {q["id"]: q for q in json.load(open(T + "ref/cat.json", encoding="utf-8"))}; NV = json.load(open(T + "novas.json", encoding="utf-8")); P = []; codigo = []
def leve(de, para):
    """grava com paleta indexada (mesmos pixels, arquivo bem menor); passa de 256 cores, copia como está"""
    a = np.asarray(Image.open(de).convert("RGBA")).copy(); a[a[..., 3] == 0] = 0; u, i = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    if len(u) > 256: shutil.copy(de, para); return
    im = Image.fromarray(i.reshape(a.shape[:2]).astype(np.uint8), "P"); im.putpalette(u[:, :3].astype(np.uint8).tobytes()); im.save(para, optimize=True, transparency=bytes(u[:, 3].astype(np.uint8)))
    assert (np.asarray(Image.open(para).convert("RGBA")) == a).all(), de
def por_codigo(a):
    """sem desenho novo: a original com menos cor, desgaste e paleta fechada"""
    a = a.astype(float); m = (a[..., :3] * [.3, .59, .11]).sum(-1, keepdims=True); r = np.random.default_rng(a.shape[1]); h, w = a.shape[:2]
    s = np.asarray(Image.fromarray((r.random((h // 7 + 2, w // 7 + 2)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(float)[..., None] / 255; c = (m + (a[..., :3] - m) * .6) * [1.02, 1, .95] * np.where(s > .66, .8, 1)
    c = np.where((s < .17) & (m > 50), c * .5 + np.array([118, 74, 46]) * .5, c).clip(0, 255); A = np.where(a[..., 3] > 8, 1., 0.); f = np.array(fecha(c, A, paleta(c[A > 0], min(22, max(1, len(np.unique(c[A > 0].round(), axis=0)) - 1))), 0)); f[..., 3] = a[..., 3]; return Image.fromarray(f)
R = {os.path.basename(f)[:-4]: f for f in glob.glob(T + "pronto/jogo/*.png")}
SO = "--so-prontas" in sys.argv; prov = set(open(T + "provisorio.txt").read().split()) if SO else set()
rejeita = prov | set(open(T + "rejeita.txt").read().split()) if os.path.exists(T + "rejeita.txt") else set()
for i, q in C.items():
    if q["semi"] == 1: continue
    if i in R and i not in rejeita: im = Image.open(R[i]).convert("RGBA"); shutil.copy(T + "pronto/grande/%s.png" % i, D + "remaster-grande/%s.png" % i)
    elif SO: continue
    else: im = por_codigo(np.asarray(Image.open(T + "ref/p_%s.png" % i).convert("RGBA"))); codigo.append(i)
    im.save(D + "remaster/%s.png" % i, optimize=True); P.append(({"id": "r-" + i, "nome": q["nome"], "aba": q["aba"], "ox": q["ox"], "oy": q["oy"], "o": [q["w"], q["h"]]} | ({"codigo": 1} if i in codigo else {}), im))
for f in sorted(glob.glob(T + "ref/g_*.png")):
    k = os.path.basename(f)[:-4]; ok = k in R and k not in rejeita
    if SO and not ok: continue
    im = Image.open(R[k]).convert("RGBA") if ok else por_codigo(np.asarray(Image.open(f).convert("RGBA")))
    if not ok: codigo.append(k)
    im.save(D + "remaster/arma-%s.png" % k[2:], optimize=True); P.append(({"id": k, "nome": k[2:], "arma": k[2:]} | ({} if ok else {"codigo": 1}), im))
for q in NV:
    if "n-" + q["id"] in rejeita or not os.path.exists(T + "pronto/jogo/n-%s.png" % q["id"]): print("sem", q["id"]); continue
    im = Image.open(T + "pronto/jogo/n-%s.png" % q["id"]).convert("RGBA"); im.save(D + "novas/%s.png" % q["id"], optimize=True); shutil.copy(T + "pronto/grande/n-%s.png" % q["id"], D + "novas-grande/%s.png" % q["id"])
    P.append(({"id": "n-" + q["id"], "nome": q["nome"], "nova": 1} | ({"parede": 1} if q.get("t") else {}) | {k: q[k] for k in ("tras", "luz", "w", "h", "wm", "hm", "cor", "faixa") if k in q}, im))
NM = dict(bancada="Bancada", barricada="Barricada de tábua e zinco", cadeira="Cadeira com mochila", caixas="Engradados", folha="Touceira de bananeira", geladeira="Geladeira acorrentada", gerador="Gerador", kombi="Kombi abandonada", lixo="Lixo com TV", loja="Barraca do armeiro", mesa="Mesa de boteco", mesaup="Bancada de armas", moto="Moto velha", poste="Poste com gato de luz", sinuca="Sinuca com mapa", tambor="Tambor furado")
for f in sorted(glob.glob(NO + "o_*.png")):
    k = os.path.basename(f)[2:-4]; a = Image.open(f).convert("RGBA"); w, h = round(a.width * 62 / 90), round(a.height * 62 / 90); pm = a.resize((w, h), Image.BOX); b = np.asarray(pm).astype(float); A = b[..., 3] / 255
    c = b[..., :3]; im = Image.fromarray(fecha(c.clip(0, 255), np.where(A > .42, 1., 0.), paleta(c[A > .42].clip(0, 255), 26), 1)); im.save(D + "novas/proto-%s.png" % k, optimize=True); shutil.copy(f, D + "novas-grande/proto-%s.png" % k)
    P.append(({"id": "n-proto-" + k, "nome": NM.get(k) or "Máquina: " + k.replace("maq_", ""), "nova": 1}, im))
def corte(im, eixo):
    """onde dividir a peça que estica: [a, b) é o miolo que se repete, escolhido para a coluna b parecer a a"""
    z = np.asarray(im).astype(np.float32); z = z.transpose(1, 0, 2) if eixo else z; z = (z[..., :3] * (z[..., 3:] / 255))[::2]; n = z.shape[1]; m = (1e18, round(n * .3), round(n * .7)); bs = np.arange(round(n * .58), n - max(2, round(n * .08)))
    for a in range(max(2, round(n * .08)), round(n * .42)):
        B = bs[bs >= a + 4]
        if len(B): e = sum(np.abs(z[:, B + k] - z[:, a + k][:, None]).mean((0, 2)) for k in (-1, 0, 1)) * (1 + .4 * (1 - (B - a) / n)); k = int(e.argmin()); m = min(m, (float(e[k]), a, int(B[k])))
    return [m[1], m[2]]
def periodo(im):
    """trecho de grade que se repete: [a, a + p) com a emenda que menos aparece; p é o menor período bom"""
    z = np.asarray(im).astype(np.float32); z = z[..., :3] * (z[..., 3:] / 255); n = z.shape[1]; m0, m1 = round(n * .06), round(n * .94); z = z[:, m0:m1]; n = z.shape[1]; best = {}
    for p in range(14, n - 8): d = np.abs(z[:, p:] - z[:, :-p]).mean((0, 2)); d = np.convolve(d, np.ones(3) / 3, "same"); k = int(d.argmin()); best[p] = (float(d[k]) + .5 * float(d.mean()), k)
    lim = min(v[0] for v in best.values()) * 1.12; p = min(k for k, v in best.items() if v[0] <= lim); p = max(p, max([k for k in range(p, n - 8, p) if k <= 96 and best[k][0] <= lim * 1.1] or [p])); return m0 + best[p][1], p
for i, (q, im) in enumerate(P):
    if q.get("faixa"): a, p = periodo(im); P[i] = (q | {"w": p * max(1, round(96 / p)), "h": im.height, "passo": p}, im.crop((a, 0, a + p, im.height)))
for q, im in P:
    d = C[q["id"][2:]]["D"] if q["id"].startswith("r-") else q
    if q.get("faixa"): q["cy"] = corte(im, 1); continue
    if d.get("w"): q["cx"] = corte(im, 0)
    if d.get("h"): q["cy"] = corte(im, 1)
W = 2048; x = y = h = 0; L = []
for q, im in sorted(P, key=lambda t: -t[1].height):
    if x + im.width + 2 > W: x = 0; y += h + 2; h = 0
    q["r"] = [x, y, im.width, im.height]; L.append((im, x, y)); x += im.width + 2; h = max(h, im.height)
S = Image.new("RGBA", (W, y + h))
for im, x, y in L: S.paste(im, (x, y))
S.save(D + "pecas.png", optimize=True); json.dump({"pecas": [q for q, _ in P]}, open(D + "catalogo.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, separators=(",", ":"))
fu = sorted({os.path.basename(f).rsplit("-", 1)[0] for f in glob.glob(T + "pronto/fundo/*.png")})
for n in fu:
    for p in ("dia", "noite"): leve(T + "pronto/fundo/%s-%s.png" % (n, p), D + "fundos/%s-%s.png" % (n, p))
json.dump(fu, open(D + "fundos.json", "w")); MP = []
for f in [] if SO else sorted(glob.glob(T + "pronto/mapa/*.png")): k = os.path.basename(f)[:-4]; leve(f, D + "mapas/%s.png" % k); MP.append(k)
json.dump(MP, open(D + "mapas.json", "w")); json.dump(json.load(open(T + "ref/itens.json", encoding="utf-8")), open(D + "itens.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, separators=(",", ":"))
PA = []; SA = {}
for f in sorted(glob.glob(T + "pronto/parede/*.png")):
    k = os.path.basename(f)[:-4]
    if SO and k != "reboco": continue
    leve(f, D + "paredes/%s.png" % k); PA.append(k)
for f in sorted(glob.glob(T + "pronto/entrada/*.png")):
    k = os.path.basename(f)[:-4]
    if SO and k != "shutter": continue
    leve(f, D + "saidas/%s.png" % k); SA[k] = json.load(open(f[:-4] + ".json"))
json.dump(PA, open(D + "paredes.json", "w")); json.dump(SA, open(D + "saidas.json", "w")); print("cascas", len(MP), "paredes", len(PA), "saídas", len(SA));print(len(P), "peças", S.size, "| por código:", codigo, "| fundos", len(fu))
