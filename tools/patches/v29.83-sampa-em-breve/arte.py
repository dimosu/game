#!/usr/bin/env python3
"""Desenha o cartaz da campanha 2 (SAMPA APAGÃO) em pixel: centro de São Paulo apagado.

Paleta do documento da campanha: cinza, azul petróleo, amarelo envelhecido e vermelho de emergência.
Uso: python3 arte.py media/campanha/sampa.png
"""
import random, sys
from PIL import Image, ImageDraw

W, H = 180, 240
HORIZ = 176
random.seed(2)
im = Image.new("RGB", (W, H))
d = ImageDraw.Draw(im)

# céu em faixas, com pontilhado na troca de cor
CEU = ["#0b141b", "#0f1d26", "#152a34", "#1d3a45", "#2b4d56", "#466066", "#6b7168", "#8d8260"]
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
for y in range(HORIZ):
    f = y / HORIZ * (len(CEU) - 1)
    k, r = int(f), f - int(f)
    for x in range(W):
        im.putpixel((x, y), rgb(CEU[min(k + (r > ((x % 2) * 2 + (y % 2) * (3 - 4 * (x % 2)) + 0.5) / 4), len(CEU) - 1)]))
# fumaça
for cx, base in ((38, 128), (134, 120)):
    x = cx
    for y in range(base, 14, -2):
        r = 2 + (base - y) // 13
        x += random.choice((0, 0, 1, 1, -1))
        d.ellipse((x - r, y - r // 2 - 1, x + r, y + r // 2 + 1), fill="#17242b" if (y // 2) % 3 else "#1d2d35")


def predio(x, w, topo, cor, luz, janela, acesas):
    """Um prédio com lado claro, janelas apagadas e poucas acesas."""
    d.rectangle((x, topo, x + w - 1, HORIZ), fill=cor)
    d.rectangle((x, topo, x + 1, HORIZ), fill=luz)
    d.rectangle((x, topo, x + w - 1, topo), fill=luz)
    for wy in range(topo + 4, HORIZ - 3, 5):
        for wx in range(x + 4, x + w - 3, 4):
            d.rectangle((wx, wy, wx + 1, wy + 2), fill="#c9a24a" if random.random() < acesas else janela)


# fundo distante
x = -3
while x < W:
    w = random.randint(9, 17)
    predio(x, w, random.randint(98, 128), "#2a424a", "#35525a", "#22373f", 0)
    x += w
# meio
for x, w, t in ((-4, 22, 104), (20, 16, 92), (120, 20, 88), (142, 15, 108), (158, 26, 96)):
    predio(x, w, t, "#1b2c34", "#2b434c", "#122028", 0.02)

# torre escalonada do centro, no meio do cartaz
for x0, x1, t in ((68, 112, 104), (73, 107, 80), (78, 102, 62), (83, 97, 50)):
    predio(x0, x1 - x0, t, "#34454a", "#5d6c69", "#1a272d", 0.012)
d.rectangle((88, 40, 91, 50), fill="#5d6c69")
d.line((90, 20, 90, 40), fill="#7f8a80")
d.line((88, 30, 92, 30), fill="#7f8a80")
d.rectangle((89, 18, 91, 20), fill="#ff3b2a")          # luz de emergência
for r, c in ((5, "#5a2624"), (3, "#8e2b24")):
    d.arc((90 - r, 19 - r, 90 + r, 19 + r), 0, 360, fill=c)
# rombo na torre
d.polygon([(103, 80), (107, 80), (107, 97), (104, 93), (105, 88), (102, 85)], fill="#1b2c34")

# prédios da frente
predio(-6, 32, 132, "#10191f", "#24343b", "#090f13", 0.03)
predio(150, 36, 126, "#10191f", "#24343b", "#090f13", 0.03)
predio(26, 18, 146, "#131e24", "#24343b", "#0a1115", 0)
predio(132, 18, 148, "#131e24", "#24343b", "#0a1115", 0)

# avenida em perspectiva com carros parados
d.rectangle((0, HORIZ, W, H), fill="#0c1216")
d.polygon([(74, HORIZ), (106, HORIZ), (176, H), (4, H)], fill="#1a2328")
for i in range(6):
    y = HORIZ + 4 + i * i * 2
    d.rectangle((89 - i // 3, y, 90 + i // 3, y + 1 + i), fill="#8d8260")
CAR = ("#3a4a50", "#5a2a26", "#6b6448", "#28363c", "#4b5a5e")
for k, (cx, y, s) in enumerate(((80, 180, 1), (98, 181, 1), (75, 187, 2), (103, 189, 2), (64, 198, 3), (112, 201, 3), (46, 216, 5), (128, 219, 5))):
    w, h = 4 * s, 2 * s
    d.rectangle((cx - w // 2, y, cx + w // 2, y + h), fill=CAR[k % 5])
    d.rectangle((cx - w // 2 + s, y - s, cx + w // 2 - s, y), fill="#0e161a")
    d.rectangle((cx - w // 2, y + h, cx + w // 2, y + h + max(0, s // 2)), fill="#06090b")
    if k == 5:
        d.rectangle((cx - w // 2, y + 2, cx - w // 2 + 1, y + 3), fill="#ff3b2a")
        d.rectangle((cx + w // 2 - 1, y + 2, cx + w // 2, y + 3), fill="#ff3b2a")

im.quantize(48, dither=Image.Dither.NONE).save(sys.argv[1], optimize=True)
