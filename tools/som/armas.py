"""Sons de arma e de porta gerados no ComfyUI (lista em armas.json, gerados por comfy_gerar.py --lista armas.json).
Escolhe as melhores versões de cada som (sem corte no volume, sem chiado, com um golpe só), acerta o volume e grava
media/sfx/{tiro_,arma_,porta_}*.mp3. O resto do banco fica como está.

Uso: python3 tools/som/armas.py <pasta dos .flac> [--so-medir]
"""
import glob
import json
import os
import subprocess
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
SAI = os.path.join(AQUI, "..", "..", "media", "sfx")
SR = 44100
PICO = 0.7        # -3 dBFS: o mp3 passa um pouco do pico, e a mistura do jogo ainda tem folga
RMS_TIRO = 0.2    # energia média dos 120 ms mais fortes, igual entre as armas
# ferrolho e bomba entram no próprio tiro: (som, segundos depois do tiro, volume)
JUNTA = {"tiro_sniper": ("arma_trava", .55, .5), "tiro_shotgun": ("arma_bomba", .36, .5), "tiro_spas": ("arma_bomba", .28, .45)}
FICAM = {"tiro": 3, "porta": 3, "rel": 3}


def le(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-af", "highpass=f=30", "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def envoltoria(x, ms=4):
    n = int(SR * ms / 1000)
    return np.sqrt(np.convolve(x * x, np.ones(n) / n, "same") + 1e-12)


def golpes(x, afasta):
    """Começo de cada golpe: subida acima de 30% do mais forte, vinda de um trecho bem mais baixo."""
    e = envoltoria(x)
    teto, fora, i = e.max(), [], 0
    acima = np.nonzero(e > 0.3 * teto)[0]
    ult = -SR
    for i in acima:
        if i - ult > afasta * SR:
            fora.append(i)
        ult = i
    ini = []
    for a in fora:
        j = a
        while j > 0 and a - j < 0.02 * SR and e[j] > 0.04 * teto:
            j -= 1
        ini.append(j)
    return ini, e


def recorta(x, ini, seg):
    y = x[ini:ini + int(seg * SR)].copy()
    n = min(len(y) // 3, int(0.25 * seg * SR))
    y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    y[:16] *= np.linspace(0, 1, 16)
    return y


def notas(y):
    """corte = amostras coladas no pico; chiado = parte aguda (> 6 kHz) do fim do som; agudo = idem no som todo."""
    p = np.abs(y).max() or 1
    cola = np.abs(y) > 0.985 * p
    corte = int((cola[1:] & cola[:-1]).sum())

    def agudo(z):
        s = np.abs(np.fft.rfft(z * np.hanning(len(z)))) ** 2
        f = np.fft.rfftfreq(len(z), 1 / SR)
        return float(s[f > 6000].sum() / (s.sum() + 1e-9))
    fim = y[len(y) // 3:]
    e0, e1 = float((y[:len(y) // 3] ** 2).mean()), float((fim ** 2).mean())
    return dict(corte=corte, chiado=agudo(fim) * min(1, e1 / (e0 + 1e-9) * 20), agudo=agudo(y))


def nivela(y, cat):
    if cat == "tiro":
        n = int(0.12 * SR)
        r = np.sqrt(np.convolve(y * y, np.ones(n) / n, "same").max())
        y = y * RMS_TIRO / r
        # segura só a ponta do estalo, com curva suave (nunca corta reto)
        a = np.abs(y)
        lim = 0.45
        y = np.where(a > lim, np.sign(y) * (lim + (PICO - lim) * np.tanh((a - lim) / (PICO - lim))), y)
        return y
    return y * PICO / (np.abs(y).max() or 1)


def junta(y, peca, atraso, vol):
    i = int(atraso * SR)
    z = np.zeros(max(len(y), i + len(peca)))
    z[:len(y)] += y
    z[i:i + len(peca)] += peca * vol
    return z


def main():
    bruto, medir = sys.argv[1], "--so-medir" in sys.argv
    idx = json.load(open(os.path.join(SAI, "index.json")))
    lista = json.load(open(os.path.join(AQUI, "armas.json"), encoding="utf-8"))
    lista.sort(key=lambda s: s["cat"] == "tiro")  # as peças antes dos tiros que usam elas
    tot, pecas = 0, {}
    for s in lista:
        k, cat, cand = s["key"], s["cat"], []
        for f in sorted(glob.glob(os.path.join(bruto, k + "_*.flac"))):
            x = le(f)
            if np.abs(x).max() < 0.01:
                continue
            ini, _ = golpes(x, 0.25 if cat == "rel" else 0.12)
            if cat != "rel":
                # um golpe só: o mais forte, até o próximo começar
                e = envoltoria(x)
                ini = [max(ini, key=lambda i: e[i:i + int(.05 * SR)].max())]
            for i in ini[:4]:
                y = recorta(x, i, s["cut"])
                if len(y) < 0.08 * SR:
                    continue
                n = notas(y)
                g2, _ = golpes(y, 0.12)
                n["golpes"] = len(g2)
                peso = n["corte"] * 0.02 + n["chiado"] * 3 + (0 if cat == "rel" else (len(g2) - 1) * 0.5)
                cand.append((peso, os.path.basename(f), n, y))
        if not cand:
            print("FALTA", k)
            continue
        cand.sort(key=lambda c: c[0])
        bons = cand[:FICAM[cat]]
        for c in cand:
            print(("*" if any(c is b for b in bons) else " "), c[1], f"peso {c[0]:.2f}", {a: round(b, 3) for a, b in c[2].items()})
        if medir:
            continue
        pecas[k] = [nivela(c[3], cat) for c in bons]
        if k in JUNTA and JUNTA[k][0] in pecas:
            nome, atraso, vol = JUNTA[k]
            pecas[k] = [junta(y, pecas[nome][i % len(pecas[nome])], atraso, vol) for i, y in enumerate(pecas[k])]
        for f in glob.glob(os.path.join(SAI, k + "_*.mp3")):
            os.remove(f)
        if k == "arma_trava":
            continue  # só existe dentro do tiro
        for i, y in enumerate(pecas[k]):
            sai = os.path.join(SAI, f"{k}_{i}.mp3")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "96k", sai], input=y.astype(np.float32).tobytes(), check=True)
            tot += os.path.getsize(sai)
        idx[k] = len(bons)
    if not medir:
        json.dump(idx, open(os.path.join(SAI, "index.json"), "w"), separators=(",", ":"), sort_keys=True)
        print("gravado:", tot // 1024, "KB")


main()
