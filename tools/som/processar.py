# Trata os sons brutos (ComfyUI ou outro gerador) e grava os mp3 leves que o jogo carrega.
# Corta silêncio do começo, limita a duração com fade, tira grave abaixo de 35 Hz, mono, normaliza e faz laço sem emenda nos ambientes.
# Uso: python3 tools/som/processar.py <pasta-bruto> [media/sfx]   (precisa de ffmpeg e numpy)
import json, os, sys, subprocess, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
BRUTO = sys.argv[1]; SAI = sys.argv[2] if len(sys.argv) > 2 else os.path.join(AQUI, "..", "..", "media", "sfx")
os.makedirs(SAI, exist_ok=True)
SR = 44100
LISTA = {s["key"]: s for s in json.load(open(os.path.join(AQUI, "sons.json"), encoding="utf-8"))}
PICO = {"amb": -14, "longe": -8}  # o resto vai a -1 dBFS de pico; o jogo dá o volume de cada categoria

def ler(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-af", "highpass=f=35", "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()

def grava(x, f, kbps):
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", f"{kbps}k", f],
                       input=x.astype(np.float32).tobytes(), check=True)

def trata(x, s):
    if s["cat"] not in ("amb", "longe"):
        env = np.abs(x); lim = env.max() * 0.06
        on = int(np.argmax(env > lim)); x = x[max(0, on - int(0.004 * SR)):]
        n = min(len(x), int(s["cut"] * SR)); x = x[:n]
        # fim: corta onde o som já caiu 45 dB abaixo do pico (sem cauda morta)
        e = np.convolve(np.abs(x), np.ones(441) / 441, "same"); thr = e.max() * 10 ** (-45 / 20)
        alive = np.nonzero(e > thr)[0]; x = x[:max(int(0.05 * SR), alive[-1] + 1 if len(alive) else len(x))]
        f = min(len(x) // 3, int(0.04 * SR)); x[-f:] *= np.linspace(1, 0, f) ** 2
        x[:32] *= np.linspace(0, 1, 32)
    else:
        n = min(len(x), int(s["cut"] * SR)); x = x[:n]
        if s["cat"] == "amb":  # laço sem emenda: o fim cruza com o começo
            c = int(1.5 * SR); t = np.linspace(0, 1, c)
            x = np.concatenate([x[c:-c], x[-c:] * np.cos(t * np.pi / 2) + x[:c] * np.sin(t * np.pi / 2)])
        else:
            f = int(0.3 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    pk = np.abs(x).max() or 1; x = x / pk * 10 ** (PICO.get(s["cat"], -1) / 20)
    return x

idx = {}
for s in LISTA.values():
    for i in range(s["n"]):
        f = next((os.path.join(BRUTO, f"{s['key']}_{i}{e}") for e in (".flac", ".wav", ".mp3") if os.path.exists(os.path.join(BRUTO, f"{s['key']}_{i}{e}"))), None)
        if not f: continue
        x = trata(ler(f), s)
        grava(x, os.path.join(SAI, f"{s['key']}_{idx.get(s['key'], 0)}.mp3"), 96 if s["cat"] == "amb" else 64)
        idx[s["key"]] = idx.get(s["key"], 0) + 1
json.dump(idx, open(os.path.join(SAI, "index.json"), "w"), separators=(",", ":"), sort_keys=True)
tot = sum(os.path.getsize(os.path.join(SAI, f)) for f in os.listdir(SAI))
print(len(idx), "sons,", sum(idx.values()), "arquivos,", round(tot / 1024), "KB em", SAI)
faltam = [k for k in LISTA if k not in idx]
if faltam: print("faltam:", ", ".join(faltam))
