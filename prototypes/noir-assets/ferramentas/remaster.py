"""Remasteriza as peças do jogo no traço do protótipo noir.
folhas: junta os originais (ref/) em folhas de referência de até 8 peças, com fundo de recorte.
gera:   pede ao Codex (image_gen) a mesma folha redesenhada. Pula o que já existe.
corta:  recorta cada peça, põe no tamanho exato da original e fecha a paleta.
Uso: python remaster.py <pasta de trabalho> folhas|gera|corta [nomes]"""
import sys, os, json, re, glob, subprocess, time, shutil
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
W, H = 1536, 1024
T = sys.argv[1].rstrip("/") + "/"
LINHA = ("PIXEL ART (not a painting, not a photo): big hard square pixels clearly visible, all on one single coarse grid as if a standing person were only 90 pixels tall, limited palette, clean pixel clusters. DETAILED REALISTIC modern noir pixel art, the EXACT rendering, realism, material treatment and palette of the attached style scenes (a bar interior and a favela street): real-life proportions and construction as if photographed, believable wood grain, dented metal, cracked plaster, fabric folds, dirt in the corners, soft ambient occlusion and directional shading that gives VOLUME, hard square pixels with selective dithering. Muted natural desaturated colours with varied materials: only a little rust, only where iron would rust; wood stays brown, plastic and fabric keep their faded colour. Absolutely NOT cartoon: no outlines, no flat colour blocks, no simplified toy-like shapes, no exaggerated proportions, no clean icons. Objects from a poor Rio de Janeiro favela two years after a blackout and an outbreak. Frontal orthographic side elevation, neutral dim light, no glow, no cast shadow on the background. ")

def rotulo(n):
    """sem letreiro declarado, a peça vai marcada como lisa: o gerador escrevia o próprio nome nela"""
    return n if "lettering" in n else n + " [BLANK surface: no letters, no words, no tags on it]"
def folhas():
    c = json.load(open(T + "ref/cat.json", encoding="utf-8")); g = {}
    for q in c:
        a = np.asarray(Image.open(T + "ref/p_%s.png" % q["id"]).convert("RGBA")).astype(int); m = a[..., 3] > 0; r, v, b = a[m][:, 0], a[m][:, 1], a[m][:, 2]
        verde = ((v - np.maximum(r, b)) > 45).mean(); rosa = ((np.minimum(r, b) - v) > 45).mean()
        k = "v" if rosa > verde else "m"  # fundo que não briga com a cor da peça
        gr = "G" if max(q["w"] / 1.3, q["h"]) > 105 else "p"
        g.setdefault((q["cat"], k, gr), []).append((q["id"], "p_%s.png" % q["id"]))
    for f in sorted(glob.glob(T + "ref/g_*.png")): g.setdefault(("arma", "m", "a"), []).append((os.path.basename(f)[:-4], os.path.basename(f)))
    os.makedirs(T + "folha", exist_ok=True); S = {}
    # sobras pequenas de abas diferentes com o mesmo fundo vão juntas
    resto = {}; L = []
    for (cat, k, gr), v in g.items():
        n = 4 if gr == "G" else 12 if gr == "a" else 8
        while len(v) >= n: L.append((cat, k, gr, v[:n])); v = v[n:]
        if v: resto.setdefault((k, gr), []).extend(v)
    for (k, gr), v in resto.items():
        n = 4 if gr == "G" else 12 if gr == "a" else 8
        for i in range(0, len(v), n): L.append(("mix", k, gr, v[i:i + n]))
    for i, (cat, k, gr, v) in enumerate(L):
        C, R = (2, 2) if gr == "G" else (3, 4) if gr == "a" else (4, 2); nm = "r%03d_%s" % (i, cat); cw, ch = W // C, H // R
        o = Image.new("RGB", (W, H), (0, 255, 0) if k == "v" else (255, 0, 255)); P = []
        for j, (pid, f) in enumerate(v):
            a = Image.open(T + "ref/" + f).convert("RGBA"); e = min((cw - 70) / a.width, (ch - 70) / a.height, 9); w, h = round(a.width * e), round(a.height * e); b = a.resize((w, h), Image.NEAREST)
            x, y = j % C * cw + (cw - w) // 2, j // C * ch + (ch - h) // 2; o.paste(b, (x, y), b); P.append([pid, a.width, a.height, j, x, y, w, h])
        o.save(T + "folha/%s.png" % nm); S[nm] = dict(grade=[C, R], fundo=k, pecas=P)
    json.dump(S, open(T + "folhas.json", "w"), indent=0); print(len(S), "folhas", sum(len(s["pecas"]) for s in S.values()), "peças")

def pede(nm, prompt, refs, dst):
    if os.path.exists(dst): return nm + " ja"
    os.makedirs(T + "log", exist_ok=True); a = []
    for x in refs: a += ["-i", os.path.abspath(x)]
    for _ in range(2):
        lg = T + "log/" + nm + ".log"
        with open(lg, "w", encoding="utf-8") as f:
            try: subprocess.run("codex exec --ephemeral --ignore-user-config -m gpt-6-luna --skip-git-repo-check -s read-only".split() + ["-C", T] + a + ["--", "Use the built-in image_gen tool exactly once (built-in mode). Do not run shell commands, do not copy or move files, no commentary. Pass the attached images to image_gen as references. Landscape 1536x1024. IMAGE PROMPT: " + prompt], stdin=subprocess.DEVNULL, stdout=f, stderr=f, shell=os.name == "nt", timeout=600)
            except subprocess.TimeoutExpired: pass
        s = open(lg, encoding="utf-8", errors="ignore").read(); m = re.search(r"session id\W+([\w-]+)", s, re.I)
        g = m and sorted(glob.glob(os.path.expanduser("~/.codex/generated_images/%s/*.png" % m[1])))
        g = [x for x in g or [] if os.path.getsize(x)]  # disco cheio deixa arquivo vazio: não vale
        if g: shutil.move(g[-1], dst); return "OK " + nm  # move: não deixa cópia no disco do Codex
        if re.search(r"usage limit|rate limit", s, re.I): return "LIMITE " + nm
    return "FALHOU " + nm

def gera(nomes):
    S = json.load(open(T + "folhas.json")); os.makedirs(T + "bruto", exist_ok=True); est = os.path.join(T, "estilo2.png"); t0 = time.time()
    def um(nm):
        s = S[nm]; C, R = s["grade"]; n = len(s["pecas"]); cor = "chroma GREEN #00FF00" if s["fundo"] == "v" else "chroma MAGENTA #FF00FF"
        nomes_ = json.load(open(T + "nomes.json", encoding="utf-8")) if os.path.exists(T + "nomes.json") else {}
        p = ("GAME PROPS SHEET. %d separate objects in a strict grid of %d columns and %d rows, one centred per cell, each filling most of the cell without touching its border, wide empty background between them. " % (n, C, R)) + LINHA + (
            "The FIRST attached image is only a crude placeholder sheet telling WHICH object goes in each cell and roughly how wide and tall it is: do NOT copy its cartoon drawing, shapes, outlines or colours; design each one again from scratch as the real object, keeping its overall width to height ratio. The SECOND attached image is the style to match. "
            "Background one perfectly flat uniform pure " + cor + ". The names below only identify the object: NEVER write a name on it. Lettering exists only where it says lettering, with those exact words; everything else has no text at all. Graffiti, tags, stains and painted figures are only the sprayed paint itself with ragged faded edges, never on a piece of wall. Walls, fences and houses are plain, without graffiti. Objects in reading order (names in Portuguese): ") + "; ".join("(%d) %s" % (i + 1, rotulo(nomes_.get(q[0], q[0].replace("-", " ")))) for i, q in enumerate(s["pecas"])) + "."
        return pede(nm, p, [T + "folha/%s.png" % nm, est], T + "bruto/%s.png" % nm)
    with ThreadPoolExecutor(9) as e:
        for r in e.map(um, nomes or [k for k in S if "arma" not in k]): print(r, round(time.time() - t0), "s", flush=True)

def rosa(pid):
    f = T + "ref/%s.png" % (pid if pid[:2] == "g_" else "p_" + pid); q = np.asarray(Image.open(f).convert("RGBA")).astype(int); q = q[q[..., 3] > 0]; return ((np.minimum(q[:, 0], q[:, 2]) - q[:, 1]) > 30).mean() > .03
def limpa(r):
    """tira o reflexo do fundo magenta nas peças que não têm rosa nem roxo"""
    r = r.astype(float); e = np.maximum(np.minimum(r[..., 0], r[..., 2]) - r[..., 1], 0); return np.stack([r[..., 0] - e * .7, r[..., 1] + e * .25, r[..., 2] - e * .8], -1).clip(0, 255)

def corta(nomes):
    from px import chave, reduz, paleta, fecha
    from scipy import ndimage as N
    S = json.load(open(T + "folhas.json")); R0 = T + "pronto/"; [os.makedirs(R0 + d, exist_ok=True) for d in ("jogo", "grande")]; ruim = []
    for nm in nomes or list(S):
        f = T + "bruto/%s.png" % nm
        if not os.path.exists(f): continue
        s = S[nm]; C, R = s["grade"]; a = np.asarray(Image.open(f).convert("RGB")); hh, ww = a.shape[:2]; b, al = chave(a); L, k = N.label(N.binary_dilation(al > .5, iterations=3)); ob = N.find_objects(L); dono = {}
        for i, c in enumerate(ob):  # cada mancha pertence à célula onde está o centro dela
            m = (L[c] == i + 1) & (al[c] > .5); q = m.sum()
            if q < 60: continue
            y, x = N.center_of_mass(m); y += c[0].start; x += c[1].start; dono.setdefault(int(y / hh * R) * C + int(x / ww * C), []).append(i + 1)
        for pid, w, h, j, *_ in s["pecas"]:
            z = np.where(np.isin(L, dono.get(j, [])), al, 0); ys = np.where((z > .5).sum(1) > 1)[0]; xs = np.where((z > .5).sum(0) > 1)[0]
            if not len(ys): ruim.append((pid, "vazia")); continue
            q = slice(ys[0], ys[-1] + 1), slice(xs[0], xs[-1] + 1); bb, zz = b[q], z[q]; pr = (zz.shape[1] / zz.shape[0]) / (w / h)
            if not .5 < pr < 2: ruim.append((pid, round(pr, 2), nm))
            aj = 1 if .87 < pr < 1.15 else min(1.5, max(.67, pr ** .5))  # proporção real, com a mesma área da original
            for d, e in (("jogo", 1), ("grande", 90 / 62)):
                W_, H_ = max(1, round(w * e * aj)), max(1, round(h * e / aj)); r, A = reduz(bb, zz, W_, H_); r = r if s["fundo"] == "v" or rosa(pid) else limpa(r); px = r[A > .42]
                if len(px) < 8: ruim.append((pid, "fina")); break
                Image.fromarray(fecha(r, np.where(A > .42, 1., 0.), paleta(px, min(26, max(6, len(px) // 12))), 1)).save(R0 + d + "/%s.png" % pid, optimize=True)
    json.dump(ruim, open(T + "ruim.json", "w")); print("conferir:", ruim)

if __name__ == "__main__":
    {"folhas": lambda n: folhas(), "gera": gera, "corta": corta}[sys.argv[2]](sys.argv[3:])
