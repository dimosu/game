"""Recria no traço noir a CASCA dos cômodos dos mapas do jogo (parede, piso, laje, escada, placas presas), sem nada solto,
e os módulos que montam qualquer cômodo: paredes que emendam e saídas de zumbi. As peças soltas voltam como itens do criador.
Entrada: ref/casca_<comodo>.png e ref/itens.json (extrai.js), ref/ent_<saida>.png.
Uso: python mapas.py <pasta de trabalho> gera|corta [nome ...]   (nomes: par_00.., parede_reboco.., entradas_0..)"""
import sys, os, json, time
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
import remaster as RM
from px import paleta, fecha
T = RM.T; LW, LH = 1536, 1024; CHAO = 322; os.environ.setdefault("OPENBLAS_NUM_THREADS", "2")
PAREDES = dict(reboco="smooth plastered wall in plain light neutral grey paint, only very fine grain and barely visible tone changes", tijolo="bare red clay brick wall in regular straight running bond, thin mortar, every brick of nearly the same colour and wear",
    azulejo="wall fully covered with small square off-white glazed ceramic tiles in a perfectly regular grid with slightly dirty grout", madeira="wall of straight vertical wooden boards of equal width in light neutral greyish wood with fine grain", cimento="smooth raw light grey concrete with fine pores only",
    listras="old light grey wallpaper with subtle regular vertical stripes of equal width", muro="outdoor street wall in rough light neutral grey stucco with fine even grain")
MOD = 64  # largura do módulo de parede; 8 variações com a mesma borda, qualquer uma encosta em qualquer outra
def comodos(): return {"%s_%d" % (m["id"], i): dict(nome=r["nome"], mapa=m["nome"], out=r["out"], w=r["x1"] - r["x0"]) for m in json.load(open(T + "ref/mapas.json", encoding="utf-8")) for i, r in enumerate(m["rooms"]) if m["id"] != "adega"}
def pares(): L = sorted(comodos().items(), key=lambda t: -t[1]["w"]); return {"par_%02d" % (i // 2): L[i:i + 2] for i in range(0, len(L), 2)}
def lugar(w, i): k = min((LW - 8) / w, 500 / 360); return round((LW - w * k) / 2), 6 + 512 * i, round(w * k), round(360 * k)
def entradas():
    E = [q for q in json.load(open(T + "ref/entradas.json", encoding="utf-8")) if q["id"] != "shutter"];  # o portão de enrolar vem de portao.py
    return {"entradas_%d" % (i // 8): E[i:i + 8] for i in range(0, len(E), 8)}
def celula(i): return i % 4 * 384, i // 4 * 512
def todos(): return list(pares()) + ["parede_" + k for k in PAREDES] + list(entradas())
def pedido(nm):
    f = T + "folha/%s.png" % nm; o = Image.new("RGB", (LW, LH), (255, 0, 255)); fim = " The LAST attached image is the style to match. Landscape."
    if nm.startswith("parede_"): return RM.LINHA + "ONE PLAIN MODULAR WALL TEXTURE filling the whole image edge to edge, seen perfectly flat and frontal, even flat lighting: " + PAREDES[nm[7:]] + ". It will be repeated side by side hundreds of times, so it must be UNIFORM and QUIET: the left, middle and right look the same, no landmark the eye could notice repeating. NO cracks, NO stains, NO drips, NO holes, NO peeling, NO patches, NO moss, NO darker corners, NO gradient, NO floor, NO ceiling, NO objects, NO pipes, NO text, NO magenta." + fim, [T + "estilo2.png"]
    if nm.startswith("entradas_"):
        L = entradas()[nm]
        for i, q in enumerate(L):
            a = Image.open(T + "ref/ent_%s.png" % q["id"]).convert("RGBA"); k = min(340 / a.width, 470 / a.height, 5); a = a.resize((round(a.width * k), round(a.height * k)), Image.NEAREST); x, y = celula(i); o.paste(a, (x + (384 - a.width) // 2, y + 494 - a.height), a)
        o.save(f); return "REPAINT of the first attached image: a strict grid of 4 columns and 2 rows with %d separate wall openings through which the infected break in, each alone on flat MAGENTA. " % len(L) + RM.LINHA + "Same position and same size as in the first image, but each one a believable real opening, clearly the thing it is named, broken by force: frame, damaged edge, debris and the dark room or alley behind are ONE homogeneous object with the same light, same wear and same level of detail; no pasted-looking flat black shape: " + "; ".join("%d) %s" % (i + 1, q["o"]) for i, q in enumerate(L)) + ". Everything around and between them stays one perfectly flat uniform pure chroma MAGENTA #FF00FF. No people, no text." + fim, [f, T + "estilo2.png"]
    P = pares()[nm]
    for i, (k, q) in enumerate(P): x, y, w, h = lugar(q["w"], i); a = Image.open(T + "ref/casca_%s.png" % k).convert("RGBA").resize((w, h), Image.NEAREST); o.paste(a, (x, y), a)
    o.save(f); d = "; ".join("%s strip: \"%s\" of the map \"%s\" in Rio de Janeiro, %s" % (("TOP", "BOTTOM")[i], q["nome"], q["mapa"], "outdoors" if q["out"] else "interior back wall seen frontally") for i, (_, q) in enumerate(P))
    return ("REPAINT of the first attached image, which holds %d separate EMPTY side-scrolling game level backdrops, one per horizontal strip. " % len(P) + d + ". " + RM.LINHA.replace("Objects from", "Everything belongs to") +
        "KEEP THE LAYOUT EXACTLY, these are playable levels: every floor line, upper slab, staircase, platform, wall edge, sign, wire and fixture stays at the same position and size as in the first image, same framing, no zoom, no crop. But do NOT copy the cartoon drawing: walls get real plaster, brick, tile and damp, bare flat walls get believable wear, thin pipes, cables and stains. "
        "The backdrops are EMPTY on purpose, furniture is placed later by the level editor: do NOT add furniture, vehicles, doors, doorways, holes, machines, houses or any object that is not there. Signs keep the same words, no other text. No people. Everything that is magenta in the first image, also seen through windows and between wires, stays one perfectly flat uniform pure chroma MAGENTA #FF00FF." + fim), [f, T + "estilo2.png"]
def gera(nomes):
    t0 = time.time(); os.makedirs(T + "folha", exist_ok=True)
    def um(nm): p, im = pedido(nm); return RM.pede(nm, p, im, T + "bruto/%s.png" % nm)
    with ThreadPoolExecutor(5) as e:
        for r in e.map(um, nomes or todos()): print(r, round(time.time() - t0), "s", flush=True)
def borda(z): g = z[..., :3].mean(-1); return np.abs(np.diff(g, axis=0, prepend=g[:1])) + np.abs(np.diff(g, axis=1, prepend=g[:, :1]))
def registra(b, ref):
    """acha escala e deslocamento em que as bordas do desenho novo caem nas do original"""
    from scipy import ndimage as N
    B = N.gaussian_filter(np.minimum(borda(ref), 60), 1.2); B -= B.mean(); H, W = B.shape; best = (-1e18, 0, 0, 1, 1)
    for sx in (.97, .985, 1, 1.015, 1.03):
        for sy in (.96, .98, 1, 1.02, 1.04):
            w, h = round(W * sx), round(H * sy); a = np.asarray(Image.fromarray(b).resize((w, h), Image.BOX)).astype(float); E = N.gaussian_filter(np.minimum(borda(a), 60), 1.2); E -= E.mean(); z = np.zeros((H, W)); hh, ww = min(H, h), min(W, w); z[:hh, :ww] = E[:hh, :ww]
            c = np.fft.irfft2(np.fft.rfft2(B) * np.conj(np.fft.rfft2(z)), s=(H, W)); m = 24; c = np.roll(c, (m, m), (0, 1))[:2 * m + 1, :2 * m + 1]; j = np.unravel_index(c.argmax(), c.shape); v = c[j] / (np.sqrt((z ** 2).sum()) + 1)
            if v > best[0]: best = (v, j[1] - m, j[0] - m, sx, sy)
    return best
def limpa(c):
    c = c.astype(float); mg = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]; e = np.clip(mg - 8, 0, None)[..., None]; return (c - e * [.8, 0, .8]).clip(0, 255), np.where(mg > 70, 0., 1.)
def reduz(c, al, w, h):
    r = lambda x: np.asarray(Image.fromarray(x.astype(np.float32), "F").resize((w, h), Image.BOX)); P = r(al); return np.stack([r(c[..., i] * al) for i in range(3)], -1) / np.maximum(P, 1e-3)[..., None], P
def grava(R, M, n, f): px = R[M]; g = np.random.default_rng(1); px = px[g.choice(len(px), min(len(px), 20000), replace=False)]; Image.fromarray(fecha(R, np.where(M, 1., 0.), paleta(px, n), 0)).save(f, optimize=True)
def caminho(d):
    """coluna de menor diferença por linha, de cima a baixo"""
    H, L = d.shape; C = d.copy()
    for y in range(1, H): p = np.pad(C[y - 1], 1, constant_values=1e18); C[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    x = int(C[-1].argmin()); o = [x]
    for y in range(H - 1, 0, -1): x = min((q for q in (x - 1, x, x + 1) if 0 <= q < L), key=lambda q: C[y - 1][q]); o.append(x)
    return o[::-1]
def modulos(R, n=8, s=20):
    """n módulos de MOD px. A borda é sempre a mesma faixa B (metade direita abre o módulo, metade esquerda fecha), costurada ao miolo pelo caminho que menos aparece."""
    h, W = R.shape[:2]; m = s // 2; med = np.median(R.reshape(h * W, 3), 0); col = np.array([np.abs(R[:, x:x + s] - med).mean() for x in range(W - s)]); x0 = int(col.argmin()); B = R[:, x0:x0 + s]; o = []
    ini = [int(v) for v in np.linspace(0, W - MOD, n)]
    for a in ini:
        t = R[:, a:a + MOD].copy(); e, d = B[:, m:], B[:, :m]
        for y, x in enumerate(caminho(((t[:, :m] - e) ** 2).sum(-1))): t[y, :x + 1] = e[y, :x + 1]
        for y, x in enumerate(caminho(((t[:, -m:] - d) ** 2).sum(-1))): t[y, MOD - m + x:] = d[y, x:]
        o.append(t)
    return np.concatenate(o, 1)
def corta(nomes):
    from scipy import ndimage as N
    for p in ("mapa", "parede", "entrada"): os.makedirs(T + "pronto/" + p, exist_ok=True)
    for nm in nomes or todos():
        f = T + "bruto/%s.png" % nm
        if not os.path.exists(f): print("sem", nm); continue
        A = np.asarray(Image.open(f).convert("RGB").resize((LW, LH), Image.LANCZOS))
        if nm.startswith("parede_"):
            c = A[60:964, 8:1528].astype(float); lum = N.gaussian_filter(c.mean(-1), 60 if nm[7:] in ("reboco", "cimento", "muro") else 120); c = (c * (lum.mean() / lum)[..., None]).clip(0, 255); w, h = 584, round(904 * 584 / 1520); R, _ = reduz(c, np.ones(c.shape[:2]), w, h); R = modulos(R[(h - 256) // 2:][:256]); grava(R, np.ones(R.shape[:2], bool), 40, T + "pronto/parede/%s.png" % nm[7:]); print(nm, "ok"); continue
        if nm.startswith("entradas_"):
            for i, q in enumerate(entradas()[nm]):
                a = Image.open(T + "ref/ent_%s.png" % q["id"]); k = min(340 / a.width, 470 / a.height, 5); x, y = celula(i); c, al = limpa(A[y + 4:y + 508, x + 4:x + 380]); lb, n = N.label(al > .5)
                if n > 1: z = N.sum(al, lb, range(1, n + 1)); al = al * np.isin(lb, [j + 1 for j in range(n) if z[j] > z.max() * .03])
                R, P = reduz(c, al, round(376 / k), round(504 / k)); M = P > .5; ys, xs = np.where(M); cx = 188 / k; x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; grava(R[y0:y1, x0:x1], M[y0:y1, x0:x1], 26, T + "pronto/entrada/%s.png" % q["id"])
                json.dump({"dx": q["dx"] + a.width / 2 - cx + float(x0), "pe": q["pe"]}, open(T + "pronto/entrada/%s.json" % q["id"], "w")); print(q["id"], (x1 - x0, y1 - y0), "era", a.size)
            continue
        for i, (k, q) in enumerate(pares()[nm]):
            x, y, w, h = lugar(q["w"], i); W = q["w"]; ref = np.asarray(Image.open(T + "ref/casca_%s.png" % k).convert("RGBA")); fu = ref.copy(); ro = ref[..., 3] > 128; fu[~ro] = (255, 0, 255, 255); cx = A[y:y + h, x:x + w]; v, dx, dy, sx, sy = registra(cx, fu); c, al = limpa(cx); R, P = reduz(c, al, round(W * sx), round(360 * sy))
            yy = np.clip(np.arange(360) - dy, 0, R.shape[0] - 1); xx = np.clip(np.arange(W) - dx, 0, R.shape[1] - 1); R = R[yy][:, xx]; P = P[yy][:, xx]; perto = N.binary_dilation(ro, iterations=4)
            M = ro.copy() if not q["out"] else (P > .5) & perto; M[CHAO:] = ro[CHAO:]; falta = M & (P < .2)
            if falta.any(): I = N.distance_transform_edt(P < .5, return_distances=False, return_indices=True); R[falta] = R[I[0][falta], I[1][falta]]
            grava(R, M, 56, T + "pronto/mapa/%s.png" % k); print(k, "ajuste", dx, dy, sx, sy, "semelhança %.0f" % v, "cobre %.2f" % ((P > .5) & ro).sum().__truediv__(ro.sum()), flush=True)
if __name__ == "__main__": {"gera": gera, "corta": corta}[sys.argv[2]](sys.argv[3:])
