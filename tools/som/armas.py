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
# força de cada tiro (energia média dos 50 ms mais fortes), perto da que o som antigo tinha: silenciada baixinha, .50 bem alta
FORCA = {"supp": .13, "p90": .19, "smg": .22, "snappy": .26, "pistol9": .28, "carbine": .32, "revolver": .34, "rifle": .35, "lmg": .36, "battle": .37,
         "spas": .39, "shotgun": .4, "heavy": .39, "sniper": .41, "fifty": .42}
PICO_PECA = {"arma_pente_sai": .35, "arma_pente_entra": .5, "arma_ferrolho": .45, "arma_bomba": .42}
# ferrolho e bomba entram no próprio tiro: (som, segundos depois do tiro, volume)
JUNTA = {"tiro_sniper": ("arma_ferrolho", .55, .5), "tiro_shotgun": ("arma_bomba", .36, .5), "tiro_spas": ("arma_bomba", .28, .45)}
# arma sem gravação própria usa a de uma parecida, mais aguda (> 1) ou mais grave (< 1)
PARECIDA = {"tiro_snappy": ("tiro_pistol9", 1.1), "tiro_revolver": ("tiro_heavy", 1.07), "tiro_p90": ("tiro_smg", 1.14), "tiro_carbine": ("tiro_rifle", 1.09),
            "tiro_battle": ("tiro_rifle", .9), "tiro_lmg": ("tiro_rifle", .95), "tiro_fifty": ("tiro_sniper", .85), "tiro_spas": ("tiro_shotgun", 1.08)}
# pancada na porta: saiu com estalo de distorção e zumbido grave; o jogo fica com o som antigo dos portões
FORA = ("porta_lata_chute", "porta_lata_ombro", "porta_madeira_chute")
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


def segura(y, lim):
    """Limitador com ganho suave (6 ms): abaixa o trecho que passa do limite sem deformar a onda."""
    n = int(0.006 * SR)
    a = np.pad(np.abs(y), n, mode="edge")
    alto = np.lib.stride_tricks.sliding_window_view(a, 2 * n + 1).max(axis=1)
    g = np.minimum(1, lim / (alto + 1e-9))
    j = np.hanning(n + 2)[1:-1]
    return y * np.convolve(np.pad(g, n, mode="edge"), j / j.sum(), "same")[n:-n]


def nivela(y, k):
    if k.startswith("tiro_"):
        n = int(0.05 * SR)
        alvo = FORCA[k[5:]]
        # uma passada só: repetir levanta a cauda do tiro e ele perde o soco
        return segura(y * alvo / np.sqrt(np.convolve(y * y, np.ones(n) / n, "same").max()), 0.88 if alvo > .3 else PICO)
    return y * PICO_PECA.get(k, PICO) / (np.abs(y).max() or 1)


def junta(y, peca, atraso, vol):
    i = int(atraso * SR)
    z = np.zeros(max(len(y), i + len(peca)))
    z[:len(y)] += y
    z[i:i + len(peca)] += peca * vol
    return z


def grava(k, sons):
    """mp3 com pico abaixo do máximo (o mp3 passa do pico do original, então mede o arquivo pronto e refaz)."""
    tot = 0
    for f in glob.glob(os.path.join(SAI, k + "_*.mp3")):
        os.remove(f)
    for i, y in enumerate(sons):
        sai = os.path.join(SAI, f"{k}_{i}.mp3")
        for _ in range(5):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "96k", sai], input=y.astype(np.float32).tobytes(), check=True)
            p = np.abs(le(sai)).max()
            if p <= 0.96:
                break
            y = y * 0.94 / p
        tot += os.path.getsize(sai)
    return tot


def main():
    bruto, medir = sys.argv[1], "--so-medir" in sys.argv
    idx = json.load(open(os.path.join(SAI, "index.json")))
    lista = json.load(open(os.path.join(AQUI, "armas.json"), encoding="utf-8"))
    lista.sort(key=lambda s: s["cat"] == "tiro")  # as peças antes dos tiros que usam elas
    tot, pecas, secos = 0, {}, {}  # secos = tiro sem o ferrolho ou a bomba
    for s in lista:
        k, cat, cand = s["key"], s["cat"], []
        if k in FORA:
            continue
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
        pecas[k] = secos[k] = [nivela(c[3], k) for c in bons]
        if k in JUNTA and JUNTA[k][0] in pecas:
            nome, atraso, vol = JUNTA[k]
            pecas[k] = [junta(y, pecas[nome][i % len(pecas[nome])], atraso, vol) for i, y in enumerate(pecas[k])]
        if k == "arma_trava":
            continue  # só existe dentro do tiro
        tot += grava(k, pecas[k])
        idx[k] = len(bons)
    for k, (de, vel) in PARECIDA.items():
        if medir or k in pecas or de not in secos:
            continue
        sons = [np.interp(np.arange(0, len(y) - 1, vel), np.arange(len(y)), y) for y in secos[de]]
        sons = [nivela(y, k) for y in sons]
        if k in JUNTA and JUNTA[k][0] in pecas:
            nome, atraso, vol = JUNTA[k]
            sons = [junta(y, pecas[nome][i % len(pecas[nome])], atraso, vol) for i, y in enumerate(sons)]
        tot += grava(k, sons)
        idx[k] = len(sons)
        print("parecida:", k, "=", de, "x", vel)
    if not medir:
        json.dump(idx, open(os.path.join(SAI, "index.json"), "w"), separators=(",", ":"), sort_keys=True)
        print("gravado:", tot // 1024, "KB")


main()
