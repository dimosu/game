# Trata os sons brutos (ComfyUI ou outro gerador) e grava os mp3 leves que o jogo carrega.
# Corta silêncio do começo, limita a duração com fade, tira grave abaixo de 35 Hz, mono, normaliza e faz laço sem emenda nos ambientes.
# Uso: python3 tools/som/processar.py <bruto1[,bruto2...]> [media/sfx]  (para cada som vale a última pasta que o tem)   (precisa de ffmpeg e numpy)
import json, os, sys, subprocess, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
BRUTOS = sys.argv[1].split(","); SAI = sys.argv[2] if len(sys.argv) > 2 else os.path.join(AQUI, "..", "..", "media", "sfx")
os.makedirs(SAI, exist_ok=True)
SR = 44100
LISTA = {s["key"]: s for s in json.load(open(os.path.join(AQUI, "sons.json"), encoding="utf-8"))}
PICO = {"amb": -14, "longe": -8}  # o resto vai a -1 dBFS de pico; o jogo dá o volume de cada categoria

def ler(f, ch=1):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", str(ch), "-ar", str(SR), "-af", "highpass=f=35", "-f", "f32le", "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, dtype=np.float32).copy()
    return x if ch == 1 else x.reshape(-1, ch)

def grava(x, f, kbps):
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(x.shape[1] if x.ndim == 2 else 1), "-i", "-", "-c:a", "libmp3lame", "-b:a", f"{kbps}k", f],
                       input=x.astype(np.float32).tobytes(), check=True)

FATIA = ("passo", "zpasso", "rel", "cartucho", "imp", "tiro", "zgolpe", "ui")

def sem_assobio(x):
    """tira assobio/tom fixo que o gerador às vezes deixa: no espectro, pico estreito que dura vários quadros
    vira o nível dos vizinhos. Golpes (largos) passam intactos."""
    n, h = 1024, 256
    if len(x) < n * 2: return x
    w = np.hanning(n); pad = np.concatenate([x, np.zeros(n)])
    fr = [pad[i:i + n] * w for i in range(0, len(x), h)]
    X = np.fft.rfft(np.array(fr), axis=1); M = np.abs(X)
    from numpy.lib.stride_tricks import sliding_window_view as sw
    k = 12; Mp = np.pad(M, ((0, 0), (k, k)), mode="edge")
    viz = np.median(sw(Mp, 2 * k + 1, axis=1), axis=2)
    pico = M > 5 * viz + 1e-6
    # só o que persiste: pico no mesmo bin em 6+ quadros seguidos (~35 ms)
    run = np.zeros_like(pico, dtype=np.int16); dura = np.zeros_like(pico)
    for t in range(len(pico)): run[t] = (run[t - 1] + 1) * pico[t] if t else pico[t]
    for t in range(len(pico) - 1, -1, -1):
        if t < len(pico) - 1: run[t] = np.where(pico[t], np.maximum(run[t], run[t + 1]), 0)
    dura = run >= 6
    G = np.where(dura, viz / (M + 1e-9), 1.0)
    Y = np.fft.irfft(X * G, n, axis=1) * w
    y = np.zeros(len(x) + n); ws = np.zeros(len(x) + n)
    for j, i in enumerate(range(0, len(x), h)): y[i:i + n] += Y[j]; ws[i:i + n] += w * w
    return (y / np.maximum(ws, 1e-3))[:len(x)]

def eventos(x):
    """acha os golpes (transientes) no clipe: o gerador costuma pôr vários passos/tiros num arquivo só"""
    h = int(0.005 * SR)
    e = np.sqrt(np.convolve(x * x, np.ones(h) / h, "same"))
    mx = e.max() or 1
    on, i, w = [], int(0.03 * SR), int(0.03 * SR)
    while i < len(e):
        base = e[max(0, i - w):i].min()
        if e[i] > 0.22 * mx and e[i] > 4 * base + 1e-4:
            j = i + int(0.004 * SR)
            on.append(i)
            i = j + int(0.06 * SR)
        else:
            i += 1
    out = []
    for k, o in enumerate(on):
        fim = on[k + 1] - int(0.006 * SR) if k + 1 < len(on) else len(x)
        pk = e[o:min(fim, o + int(0.05 * SR))].max() if fim > o else 0
        out.append((max(0, o - int(0.004 * SR)), fim, pk / mx))
    return out

def acabamento(x, s):
    e = np.convolve(np.abs(x), np.ones(441) / 441, "same"); thr = e.max() * 10 ** (-45 / 20)
    alive = np.nonzero(e > thr)[0]; x = x[:max(int(0.05 * SR), alive[-1] + 1 if len(alive) else len(x))].copy()
    f = min(len(x) // 3, int(0.03 * SR)); x[-f:] *= np.linspace(1, 0, f) ** 2
    x[:32] *= np.linspace(0, 1, 32)
    pk = np.abs(x).max() or 1
    return x / pk * 10 ** (PICO.get(s["cat"], -1) / 20)

def trata(x, s):
    """devolve uma lista de sons prontos (um clipe pode render vários golpes isolados)"""
    if s["cat"] in FATIA:
        ev = eventos(x)
        # golpes fortes e com espaço até o próximo; tiro e explosão ficam só com o mais forte (cauda inteira)
        lim = int(s["cut"] * SR)
        bons = [(a, min(b, a + lim), p) for a, b, p in ev if p > 0.45 and (min(b, a + lim) - a) > 0.07 * SR]
        if s["cat"] in ("tiro",):
            bons = sorted(bons, key=lambda t: -t[2])[:1]
        else:
            bons = sorted(bons, key=lambda t: -t[2])[:6 if s["cat"] in ("passo", "zpasso") else 3]
        if not bons:
            on = int(np.argmax(np.abs(x) > np.abs(x).max() * 0.06)); bons = [(on, min(len(x), on + lim), 1)]
        return [acabamento(x[a:b], s) for a, b, _ in sorted(bons)]
    if s["cat"] not in ("amb", "longe"):
        env = np.abs(x); lim = env.max() * 0.06
        on = int(np.argmax(env > lim)); x = x[max(0, on - int(0.004 * SR)):]
        return [acabamento(x[:min(len(x), int(s["cut"] * SR))], s)]
    n = min(len(x), int(s["cut"] * SR)); x = x[:n].copy()
    if s["cat"] == "amb":  # laço sem emenda: o fim cruza com o começo
        c = int(1.5 * SR); t = np.linspace(0, 1, c)
        x = np.concatenate([x[c:-c], x[-c:] * np.cos(t * np.pi / 2) + x[:c] * np.sin(t * np.pi / 2)])
    else:
        f = int(0.3 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    pk = np.abs(x).max() or 1
    return [x / pk * 10 ** (PICO.get(s["cat"], -1) / 20)]

MAXV = 12  # no máximo 12 variações por som (memória do celular)
idx = {}
# vários brutos separados por vírgula: para cada som vale a ÚLTIMA pasta que tem ele (ex.: procedural,comfy)
BRUTO_DA = {}
for k in LISTA:
    tem = [B for B in BRUTOS if any(os.path.exists(os.path.join(B, f"{k}_0{e}")) for e in (".flac", ".wav", ".mp3"))]
    BRUTO_DA[k] = tem[-1:]
for s in LISTA.values():
    for i in range(s["n"]):
        f = next((os.path.join(B, f"{s['key']}_{i}{e}") for B in BRUTO_DA[s["key"]] for e in (".flac", ".wav", ".mp3") if os.path.exists(os.path.join(B, f"{s['key']}_{i}{e}"))), None)
        if not f: continue
        if s["cat"] == "amb":  # ambiente fica estéreo (largura), o resto é mono (o jogo põe no lado certo)
            st = ler(f, 2)
            L = trata(st[:, 0].copy(), s)[0]; R = trata(st[:, 1].copy(), s)[0]
            m = max(np.abs(L).max(), np.abs(R).max()) or 1
            x = np.stack([L, R], 1) / m * 10 ** (PICO["amb"] / 20)
            grava(x, os.path.join(SAI, f"{s['key']}_{idx.get(s['key'], 0)}.mp3"), 128)
            idx[s["key"]] = idx.get(s["key"], 0) + 1
            continue
        x0 = ler(f)
        if not f.endswith(".wav"): x0 = sem_assobio(x0)  # .wav = procedural (sem assobio); o resto veio de gerador
        for x in trata(x0, s):
            if idx.get(s["key"], 0) >= MAXV: break
            grava(x, os.path.join(SAI, f"{s['key']}_{idx.get(s['key'], 0)}.mp3"), 96 if s["cat"] == "amb" else 64)
            idx[s["key"]] = idx.get(s["key"], 0) + 1
json.dump(idx, open(os.path.join(SAI, "index.json"), "w"), separators=(",", ":"), sort_keys=True)
tot = sum(os.path.getsize(os.path.join(SAI, f)) for f in os.listdir(SAI))
print(len(idx), "sons,", sum(idx.values()), "arquivos,", round(tot / 1024), "KB em", SAI)
faltam = [k for k in LISTA if k not in idx]
if faltam: print("faltam:", ", ".join(faltam))
