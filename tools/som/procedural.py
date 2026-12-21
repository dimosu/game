# Estúdio procedural do Quebrada Z: gera em numpy os efeitos de foley que o jogo não tinha (passos, pouso, roupa,
# passos de zumbi, corpo caindo, mordida, barricada, perks, coração, zumbido, ambiente...). Serve de base e de reserva:
# o que vier do ComfyUI com o mesmo nome entra no lugar (é só pôr o arquivo na pasta bruto antes de rodar processar.py).
# Uso: python3 tools/som/procedural.py <pasta-bruto> [chave1,chave2]   -> grava <chave>_<n>.wav (44,1 kHz, mono)
import sys, os, wave, json, numpy as np
SR = 44100
OUT = sys.argv[1]; SO = set(sys.argv[2].split(",")) if len(sys.argv) > 2 else None
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(4629)

def T(sec): return np.arange(int(sec * SR)) / SR
def noise(sec): return rng.standard_normal(int(sec * SR))
def band(x, lo, hi, soft=1.0):
    """filtro passa-faixa no espectro (bordas suaves em oitavas)"""
    n = len(x); F = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR) + 1e-3
    g = np.ones_like(f)
    if lo > 0: g *= 1 / (1 + (lo / f) ** (4 / soft))
    if hi < SR / 2: g *= 1 / (1 + (f / hi) ** (4 / soft))
    return np.fft.irfft(F * g, n)
def env(n, a, d, shape=1.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4))
    return e ** shape
def place(buf, x, at):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if i < len(buf): buf[i:j] += x[:j - i]
def modes(sec, fr, dec, amp, jit=0.03):
    t = T(sec); y = np.zeros_like(t)
    for f, d, a in zip(fr, dec, amp):
        f *= 1 + rng.uniform(-jit, jit)
        y += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / d)
    return y
def thump(sec, f0, f1, d, a=1.0):
    t = T(sec); f = f1 + (f0 - f1) * np.exp(-t / 0.02)
    return a * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / d)
def grains(sec, n, lo, hi, dur=0.004, spread=None, amp=1.0):
    y = np.zeros(int(sec * SR)); spread = spread or sec * 0.8
    for _ in range(n):
        g = band(noise(dur * 4), lo, hi) * env(int(dur * 4 * SR), 0.0003, dur * rng.uniform(0.5, 1.5))
        place(y, g * amp * rng.uniform(0.3, 1), rng.uniform(0, spread) ** 1.3 / max(spread, 1e-3) ** 0.3)
    return y
def norm(x, pk=0.9):
    m = np.abs(x).max() or 1; return x / m * pk
def save(key, i, x):
    x = norm(x)
    with wave.open(os.path.join(OUT, f"{key}_{i}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())

G = {}
def gen(key, n):
    def deco(fn): G[key] = (n, fn); return fn
    return deco

# ---------------- passos ----------------
def heel(sec, f, d, a): return thump(sec, f * 1.8, f, d, a)
def step_base(sec=0.45, low=90, scuff=0.35, gap=None):
    y = np.zeros(int(sec * SR))
    y += heel(sec, low * rng.uniform(0.9, 1.1), 0.035, 0.8)
    y += band(noise(sec), 80, 900) * env(len(y), 0.001, 0.012) * 0.6
    gap = gap if gap is not None else rng.uniform(0.035, 0.07)
    s = band(noise(0.12), 600, 4000) * env(int(0.12 * SR), 0.01, 0.03) * scuff
    place(y, s, gap)
    return y
@gen("passo_concreto", 8)
def _(i):
    y = step_base(scuff=0.45)
    y += grains(0.45, 18, 2500, 9000, 0.002, 0.08, 0.25)
    y += band(noise(0.45), 2000, 7000) * env(int(0.45 * SR), 0.0005, 0.006) * 0.5
    return y
@gen("passo_azulejo", 8)
def _(i):
    y = step_base(low=110, scuff=0.25)
    c = modes(0.45, [1850, 2900, 4100, 5600], [0.03, 0.02, 0.012, 0.008], [0.35, 0.3, 0.2, 0.12], 0.08)
    y += c; place(y, modes(0.3, [2300, 3500], [0.015, 0.01], [0.25, 0.15], 0.1), rng.uniform(0.04, 0.07))
    return y
@gen("passo_madeira", 8)
def _(i):
    y = step_base(low=80, scuff=0.2)
    y += modes(0.45, [160, 390, 820, 1500], [0.09, 0.05, 0.03, 0.015], [0.5, 0.35, 0.2, 0.1], 0.1)
    if i % 3 == 0:  # rangido
        t = T(0.25); f = 420 + 120 * np.sin(2 * np.pi * 9 * t) + 200 * t
        cr = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(len(t), 0.05, 0.08) * 0.05
        place(y, band(cr, 300, 2500), 0.05)
    return y
@gen("passo_terra", 8)
def _(i):
    y = step_base(low=70, scuff=0.25) * 0.8
    y += grains(0.45, 60, 900, 6000, 0.003, 0.12, 0.35)
    return y
@gen("passo_areia", 8)
def _(i):
    y = heel(0.45, 60, 0.05, 0.4)
    y += band(noise(0.45), 250, 2500, 2) * env(int(0.45 * SR), 0.02, 0.06) * 0.8
    y += grains(0.45, 90, 1500, 7000, 0.002, 0.15, 0.15)
    return y
@gen("passo_metal", 8)
def _(i):
    y = step_base(low=100, scuff=0.15)
    y += modes(0.45, [310, 740, 1280, 2150, 3300], [0.25, 0.18, 0.1, 0.06, 0.04], [0.25, 0.3, 0.22, 0.14, 0.08], 0.06)
    return y
@gen("passo_agua", 8)
def _(i):
    y = step_base(low=80, scuff=0.1) * 0.6
    y += band(noise(0.45), 500, 6000) * env(int(0.45 * SR), 0.003, 0.05) * 0.9
    for _ in range(rng.integers(3, 7)):  # bolhinhas
        t = T(0.05); f = rng.uniform(700, 1600) * (1 + 3 * t)
        place(y, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.012) * 0.2, rng.uniform(0.02, 0.2))
    return y
@gen("pouso_duro", 3)
def _(i):
    y = heel(0.5, 70, 0.08, 1.0) + band(noise(0.5), 60, 1500) * env(int(0.5 * SR), 0.001, 0.03)
    y += grains(0.5, 30, 2000, 8000, 0.002, 0.12, 0.3)
    place(y, step_base(0.3, 90, 0.3) * 0.5, 0.06)
    return y
@gen("pouso_terra", 3)
def _(i):
    y = heel(0.5, 60, 0.07, 0.8) + band(noise(0.5), 60, 1000) * env(int(0.5 * SR), 0.002, 0.04)
    return y + grains(0.5, 120, 800, 6000, 0.003, 0.3, 0.3)
@gen("roupa", 6)
def _(i):
    n = int(0.4 * SR); t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / 0.3, 0, 1)) ** 2
    return band(noise(0.4), 900, 6000, 2) * e * (0.6 + 0.4 * np.sin(2 * np.pi * rng.uniform(15, 30) * t))

# ---------------- passos de zumbi ----------------
@gen("zpasso_arrasta", 8)
def _(i):
    y = step_base(0.7, 75, 0.1) * 0.7
    n = int(0.5 * SR); t = np.arange(n) / SR
    drag = band(noise(0.5), 400, 3500, 2) * np.sin(np.pi * np.clip(t / 0.45, 0, 1)) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t))
    place(y, drag * 0.7 + grains(0.5, 25, 2000, 7000, 0.002, 0.4, 0.15), 0.08)
    return y
@gen("zpasso_corre", 8)
def _(i):
    y = heel(0.35, 95, 0.03, 0.7) + band(noise(0.35), 300, 5000) * env(int(0.35 * SR), 0.0005, 0.01) * 0.9
    return y
@gen("zpasso_pesado", 6)
def _(i):
    y = thump(0.7, 90, 32, 0.18, 1.2) + band(noise(0.7), 40, 600) * env(int(0.7 * SR), 0.002, 0.08)
    y += grains(0.7, 50, 1500, 7000, 0.003, 0.4, 0.2)
    return y
@gen("zpasso_cao", 6)
def _(i):
    y = np.zeros(int(0.3 * SR))
    for k in range(rng.integers(2, 4)):
        place(y, modes(0.05, [3200, 4700], [0.004, 0.003], [0.4, 0.3], 0.2) + heel(0.05, 140, 0.01, 0.3), k * rng.uniform(0.04, 0.07))
    return y
@gen("zpasso_rasteja", 6)
def _(i):
    n = int(0.8 * SR); t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / 0.7, 0, 1)) ** 1.2
    y = band(noise(0.8), 200, 2500, 2) * e * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t))
    place(y, heel(0.2, 70, 0.04, 0.6), 0.02)
    return y

# ---------------- impactos e corpo ----------------
def splat(sec, lo=300, hi=3000, d=0.06):
    n = int(sec * SR); y = band(noise(sec), lo, hi) * env(n, 0.001, d)
    for _ in range(rng.integers(4, 9)):
        t = T(0.03); f = rng.uniform(300, 900) * (1 + 6 * t)
        place(y, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 0.008) * 0.25, rng.uniform(0, d * 2))
    return y
@gen("corpo_cai", 6)
def _(i):
    y = thump(0.8, 85, 38, 0.1, 1.0) + band(noise(0.8), 50, 900) * env(int(0.8 * SR), 0.002, 0.05)
    place(y, thump(0.4, 110, 50, 0.05, 0.5) + band(noise(0.4), 200, 2500) * env(int(0.4 * SR), 0.002, 0.04) * 0.4, rng.uniform(0.09, 0.16))
    place(y, splat(0.3, 200, 2000, 0.03) * 0.3, 0.02)
    return y
@gen("desmonta", 4)
def _(i):
    y = splat(0.6, 250, 3500, 0.1)
    place(y, modes(0.1, [1800, 2700, 3900], [0.01, 0.008, 0.005], [0.5, 0.4, 0.2], 0.2), rng.uniform(0.05, 0.12))  # osso
    return y
@gen("z_mordida", 6)
def _(i):
    y = splat(0.5, 300, 4000, 0.07) + thump(0.5, 120, 60, 0.04, 0.4)
    place(y, grains(0.3, 25, 1200, 6000, 0.003, 0.15, 0.5), 0.03)
    place(y, band(noise(0.3), 600, 3000, 2) * env(int(0.3 * SR), 0.03, 0.06) * 0.5, 0.12)  # rasgo
    return y
@gen("dor", 4)
def _(i):
    y = thump(0.4, 130, 60, 0.05, 0.8) + band(noise(0.4), 150, 1800) * env(int(0.4 * SR), 0.001, 0.03)
    return y + band(noise(0.4), 1500, 6000) * env(int(0.4 * SR), 0.005, 0.04) * 0.3
@gen("z_barricada", 6)
def _(i):
    y = np.zeros(int(0.5 * SR))
    for k in range(rng.integers(1, 3)):
        h = thump(0.3, 130, 70, 0.04, 0.8) + modes(0.3, [190, 450, 930], [0.06, 0.03, 0.02], [0.4, 0.25, 0.15], 0.1)
        h += band(noise(0.3), 200, 3000) * env(int(0.3 * SR), 0.001, 0.02) * 0.6
        place(y, h, k * rng.uniform(0.12, 0.2))
    return y
@gen("z_tabua", 4)
def _(i):
    y = grains(0.8, 140, 800, 7000, 0.003, 0.35, 0.5)
    y += modes(0.8, [210, 520, 1100], [0.08, 0.05, 0.03], [0.5, 0.3, 0.2], 0.1)
    place(y, band(noise(0.4), 300, 2500) * env(int(0.4 * SR), 0.002, 0.06), 0.25)
    return y

# ---------------- perks ----------------
@gen("perk_abre", 3)
def _(i):
    y = modes(0.6, [2400, 3700], [0.01, 0.006], [0.5, 0.3], 0.1)  # anel da lata
    place(y, band(noise(0.5), 3000, 12000) * env(int(0.5 * SR), 0.004, 0.18) * 0.8, 0.02)  # psss
    place(y, grains(0.5, 60, 4000, 12000, 0.0015, 0.45, 0.12), 0.05)  # gás
    return y
@gen("perk_gole", 3)
def _(i):
    y = np.zeros(int(1.0 * SR))
    for k in range(2):
        t = T(0.18); f = 180 + 500 * t
        g = band(noise(0.18), 150, 1200) * env(len(t), 0.03, 0.05) + np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.02, 0.04) * 0.4
        place(y, g, 0.05 + k * rng.uniform(0.32, 0.4))
    place(y, band(noise(0.3), 100, 600) * env(int(0.3 * SR), 0.05, 0.08) * 0.4, 0.8)  # "ahh" de ar
    return y
def chime(fs, d=0.35, step=0.07, amp=0.3):
    y = np.zeros(int((len(fs) * step + d * 3) * SR))
    for k, f in enumerate(fs): place(y, modes(d * 3, [f, f * 2.01, f * 3.02], [d, d * 0.5, d * 0.3], [amp, amp * 0.4, amp * 0.15], 0), k * step)
    return y
@gen("perk_jug", 2)
def _(i):
    y = modes(1.2, [220, 530, 980, 1460], [0.4, 0.25, 0.15, 0.1], [0.5, 0.4, 0.3, 0.2], 0.03)  # placa de metal
    for k in range(2): place(y, thump(0.3, 70, 40, 0.08, 1.0), 0.25 + k * 0.28)  # tum-tum
    place(y, chime([196, 262, 330], 0.4, 0.06, 0.25), 0.7)
    return y
@gen("perk_speed", 2)
def _(i):
    y = band(noise(1.2), 2500, 9000) * env(int(1.2 * SR), 0.05, 0.25) * 0.6  # vapor
    place(y, band(noise(0.6), 200, 1500, 2) * env(int(0.6 * SR), 0.05, 0.2) * 0.5, 0.2)  # despeja
    place(y, chime([523, 659, 784, 1047], 0.25, 0.045, 0.25), 0.55)
    return y
@gen("perk_tap", 2)
def _(i):
    y = grains(1.2, 220, 3000, 11000, 0.0015, 0.9, 0.2)  # bolhas
    for k in range(6): place(y, modes(0.06, [3100, 4800], [0.006, 0.004], [0.4, 0.3], 0.1), 0.1 + k * 0.06)  # catraca
    place(y, chime([587, 740, 880], 0.25, 0.05, 0.25), 0.55)
    return y
@gen("perk_pedreiro", 2)
def _(i):
    y = np.zeros(int(1.2 * SR))
    for k in range(2):
        place(y, modes(0.4, [1900, 3100, 4700], [0.06, 0.04, 0.02], [0.5, 0.3, 0.2], 0.05) + thump(0.4, 160, 90, 0.04, 0.6), k * 0.3)
    place(y, chime([294, 370, 440], 0.3, 0.06, 0.25), 0.65)
    return y
@gen("perk_caldo", 2)
def _(i):
    y = grains(0.6, 160, 500, 5000, 0.004, 0.5, 0.5)  # moenda
    place(y, band(noise(0.7), 300, 2500, 2) * env(int(0.7 * SR), 0.05, 0.25) * 0.5, 0.35)
    place(y, chime([392, 494, 587], 0.3, 0.06, 0.25), 0.7)
    return y
@gen("perk_acai", 2)
def _(i):
    y = band(noise(0.5), 1500, 6000, 2) * env(int(0.5 * SR), 0.05, 0.12) * 0.5  # colher
    place(y, modes(0.15, [2600, 5200], [0.01, 0.006], [0.5, 0.3], 0.05), 0.4)  # clique da luneta
    place(y, chime([466, 587, 698, 932], 0.3, 0.05, 0.25), 0.6)
    return y
@gen("perk_corre", 2)
def _(i):
    t = T(0.25); f = 2200 + 600 * np.sin(2 * np.pi * 14 * t)
    y = np.zeros(int(1.2 * SR))
    place(y, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, 0.07) * 0.3, 0)  # tênis
    n = int(0.5 * SR); tt = np.arange(n) / SR
    place(y, band(noise(0.5), 300, 4000, 2) * np.sin(np.pi * tt / 0.5) ** 2 * 0.6, 0.2)  # vupt
    place(y, chime([659, 880, 1175], 0.22, 0.04, 0.25), 0.55)
    return y
@gen("perk_rodada", 2)
def _(i):
    y = np.zeros(int(1.2 * SR))
    for k in range(16): place(y, modes(0.08, [rng.uniform(3500, 6500), rng.uniform(6000, 9000)], [0.02, 0.01], [0.3, 0.15], 0), rng.uniform(0, 0.45))
    place(y, chime([349, 440, 523, 698], 0.3, 0.05, 0.25), 0.6)
    return y
@gen("perk_dupla", 2)
def _(i):
    y = np.zeros(int(1.2 * SR))
    for k in range(2):
        for d in (0, 0.012):
            place(y, modes(0.1, [2600, 3400, 5100], [0.012, 0.008, 0.005], [0.4, 0.3, 0.2], 0.1), k * 0.12 + d)
            place(y, band(noise(0.06), 1500, 4000) * env(int(0.06 * SR), 0.001, 0.01) * 0.4, k * 0.12 + d)
    place(y, chime([330, 415, 494, 659], 0.3, 0.05, 0.25), 0.5)
    return y
@gen("compra", 2)
def _(i):
    y = modes(1.0, [2093, 2637, 4186], [0.35, 0.25, 0.12], [0.4, 0.3, 0.12], 0.01)
    place(y, grains(0.6, 26, 3500, 9000, 0.006, 0.35, 0.3), 0.08)
    return y
@gen("nega", 2)
def _(i):
    t = T(0.3); y = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.4 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.3
    return band(y, 80, 2500) * env(len(t), 0.005, 0.12)

# ---------------- corpo ----------------
@gen("coracao", 1)
def _(i):
    y = np.zeros(int(1.0 * SR))
    place(y, thump(0.3, 70, 42, 0.06, 1.0), 0.0); place(y, thump(0.3, 62, 38, 0.07, 0.7), 0.22)
    return y
@gen("zumbido", 1)
def _(i):
    t = T(3.5); return (np.sin(2 * np.pi * 6100 * t) * 0.5 + np.sin(2 * np.pi * 6150 * t) * 0.2) * env(len(t), 0.05, 1.0)
@gen("cansado", 3)
def _(i):
    y = np.zeros(int(2.5 * SR))
    for k in range(3):
        n = int(0.38 * SR); tt = np.arange(n) / SR
        b = band(noise(0.38), 400 + 100 * (k % 2), 2600, 2) * np.sin(np.pi * tt / 0.38) ** 2 * (0.8 if k % 2 == 0 else 0.55)
        place(y, b, k * 0.62)
    return y

# ---------------- ambiente ----------------
def loopamb(sec, layers):
    y = np.zeros(int(sec * SR))
    for L in layers: y += L(sec)
    return y
def hum(sec, lo=60, hi=400, a=0.3):
    n = int(sec * SR); t = np.arange(n) / SR
    return band(noise(sec), lo, hi, 2) * a * (0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t))
def crickets(sec, a=0.08):
    y = np.zeros(int(sec * SR))
    for c in range(4):
        f = rng.uniform(4200, 5200); rate = rng.uniform(2.5, 4); t0 = rng.uniform(0, 1)
        t = t0
        while t < sec - 0.2:
            ch = np.zeros(int(0.12 * SR))
            for p in range(3): place(ch, np.sin(2 * np.pi * f * T(0.02)) * env(int(0.02 * SR), 0.002, 0.006), p * 0.03)
            place(y, ch * a * rng.uniform(0.4, 1), t); t += 1 / rate * rng.uniform(0.8, 1.2)
    return y
@gen("amb_noite", 1)
def _(i): return loopamb(20, [lambda s: hum(s, 40, 300, 0.35), crickets, lambda s: band(noise(s), 1500, 5000, 3) * 0.015])
@gen("amb_dia", 1)
def _(i):
    def birds(s):
        y = np.zeros(int(s * SR))
        for _ in range(14):
            t = T(0.15); f = rng.uniform(2500, 4200) * (1 + 0.3 * np.sin(2 * np.pi * rng.uniform(8, 20) * t))
            place(y, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, 0.05) * 0.05, rng.uniform(0, s - 0.3))
        return y
    return loopamb(20, [lambda s: hum(s, 60, 700, 0.4), birds, lambda s: band(noise(s), 800, 3000, 3) * 0.02])
@gen("amb_interior", 1)
def _(i):
    def fridge(s):
        t = T(s); return (np.sin(2 * np.pi * 60 * t) * 0.15 + np.sin(2 * np.pi * 120 * t) * 0.08 + np.sin(2 * np.pi * 180 * t) * 0.03)
    return loopamb(20, [lambda s: hum(s, 40, 220, 0.25), fridge, lambda s: band(noise(s), 3000, 8000, 3) * 0.006])
@gen("amb_praia", 1)
def _(i):
    def waves(s):
        n = int(s * SR); t = np.arange(n) / SR
        e = np.zeros(n)
        for k in range(5):
            c = (k * 4.1 + rng.uniform(0, 1)) % s; e += np.exp(-((t - c) / 0.9) ** 2) + 0.6 * np.exp(-((t - c - 1.2) / 1.4) ** 2)
        return band(noise(s), 150, 4000, 2) * (0.15 + e) * 0.5
    return loopamb(20, [waves, lambda s: hum(s, 50, 300, 0.25)])
@gen("longe_cao", 2)
def _(i):
    y = np.zeros(int(3 * SR))
    for k in range(rng.integers(2, 4)):
        t = T(0.18); f = 520 * (1 - 0.3 * t / 0.18)
        b = band(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) + noise(0.18) * 0.3, 300, 1800) * env(len(t), 0.01, 0.06)
        place(y, b, 0.3 + k * rng.uniform(0.35, 0.6))
    return band(y, 200, 1500) * 0.6
@gen("longe_sirene", 2)
def _(i):
    t = T(4.5); f = 700 + 300 * np.sin(2 * np.pi * 0.45 * t)
    return band(np.sin(2 * np.pi * np.cumsum(f) / SR), 300, 1600) * np.sin(np.pi * t / 4.5) ** 2 * 0.5
@gen("longe_moto", 2)
def _(i):
    t = T(4.5); f = 55 + 20 * np.sin(np.pi * t / 4.5)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) + noise(4.5) * 0.4
    return band(x, 80, 900) * np.sin(np.pi * t / 4.5) ** 3 * 0.5
@gen("longe_fogos", 2)
def _(i):
    y = np.zeros(int(4 * SR))
    for k in range(rng.integers(3, 7)):
        place(y, band(noise(0.4), 150, 2500) * env(int(0.4 * SR), 0.001, 0.08) + grains(0.4, 20, 1500, 5000, 0.003, 0.3, 0.3), rng.uniform(0.1, 3.3))
    return band(y, 100, 3000)
@gen("longe_heli", 2)
def _(i):
    t = T(4.5); x = band(noise(4.5), 60, 500) * (0.5 + 0.5 * np.maximum(0, np.sin(2 * np.pi * 11 * t)) ** 4)
    return x * np.sin(np.pi * t / 4.5) ** 2

if __name__ == "__main__":
    tot = 0
    for k, (n, fn) in G.items():
        if SO and k not in SO: continue
        for i in range(n):
            save(k, i, fn(i)); tot += 1
    print(len(G), "sons procedurais,", tot, "arquivos em", OUT)
