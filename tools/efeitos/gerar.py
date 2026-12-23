"""v29.67: monta media/fx/efeitos.webp (atlas) e tools/patches/v29.67-efeitos/atlas.json a partir do pacote
"Super Pixel Effects Gigapack (Free Version)" - Will Tice / unTied Games (https://untiedgames.com).

O pacote original NÃO entra no repositório: a licença só deixa publicar a arte como parte do jogo. Aqui fica só o
atlas que o jogo usa, já recortado e com as cores do Quebrada Z. É proibido usar a arte para treinar IA.

Uso: python3 tools/efeitos/gerar.py <pasta PNG do pacote>
"""
import glob
import json
import os
import sys

from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
LARG = 1024
# rampas do escuro para o claro
SANGUE = ["#4a0508", "#6e0a10", "#8e0f16", "#a8141c", "#c21a22"]
POEIRA = ["#5a5048", "#6a6056", "#7d7266", "#948878", "#aa9e8c"]
FUMACA = ["#221d1c", "#2e2826", "#4a3a30", "#6a5a48"]
FAISCA = ["#a8501a", "#ff9a2a", "#ffcf6b", "#fff3c4", "#fffbe8"]
BRANCO = ["#8a8378", "#c9c2b0", "#f4f0e4", "#ffffff"]
GARRA = ["#6e0a10", "#a8141c", "#e0322b", "#ff8a6a", "#fff0e8"]
CINZA = ["#505050", "#8c8c8c", "#c8c8c8", "#ffffff"]  # recebe cor no jogo (opção cor)

# nome: (animação do pacote, âncora x, âncora y, ângulo de origem em graus, cores)
# um 6º valor n usa só 1 de cada n quadros (animação longa)
# cores: None = originais; "fumaca" = só a fumaça roxa vira fuligem; lista = rampa pelo brilho
LISTA = {
    "expA": ("epic_explosion_001_large", .5, .97, 0, "fumaca"),
    "expB": ("stylized_explosion_003_large", .5, .88, 0, "fumaca"),
    "expG": ("epic_explosion_002_large", .5, .95, 0, "fumaca"),
    "expC": ("stylized_explosion_001_large", .5, .5, 0, "fumaca"),
    "expD": ("symmetrical_explosion_004_large", .5, .5, 0, "fumaca"),
    "expP": ("stylized_explosion_003_small", .5, .88, 0, "fumaca"),
    "expQ": ("stylized_explosion_001_small", .5, .5, 0, "fumaca"),
    "fogoA": ("fire_looping_003A_small", .5, .97, 0, None),
    "fogoB": ("fire_looping_004A_small", .5, .97, 0, None),
    "clarP": ("scifi_muzzle_flash_001_small", .06, .5, 0, None),
    "clarM": ("scifi_muzzle_flash_001_large", .06, .5, 0, None),
    "clarG": ("scifi_muzzle_flash_003_small", .1, .5, 0, None),
    "parede": ("directional_impact_001_small", .9, .5, 180, FAISCA),
    "chute": ("directional_impact_003_small", .5, .78, -90, BRANCO),
    "critico": ("symmetrical_impact_003_small", .5, .5, 0, None),
    "sangueA": ("directional_splatter_001_large", .5, .5, -45, SANGUE),
    "sangueB": ("directional_splatter_003_large", .08, .92, -45, SANGUE),
    "sangueC": ("directional_splatter_006_large", .2, .8, -45, SANGUE),
    "sangueD": ("directional_splatter_006_small", .2, .8, -45, SANGUE),
    "sangueE": ("directional_splatter_003_small", .08, .92, -45, SANGUE),
    "morte": ("burst_splatter_001_large", .5, .5, 0, SANGUE),
    "acido": ("burst_splatter_003_small", .5, .5, 0, None),
    "corte": ("attack_slash_001_large", .5, .5, 0, CINZA),
    "garra": ("attack_claw_001_large", .5, .5, 0, GARRA),
    "poeira": ("directional_smoke_burst_001_small", .5, .85, 0, POEIRA),
    "luz": ("round_light_burst_001_small", .5, .5, 0, CINZA),
    "brilho": ("round_sparkle_burst_001_large", .5, .5, 0, CINZA),
    "moedas": ("directional_coin_burst_001_small", .5, .6, 0, None),
    "cura": ("spell_heal_001_small", .5, .5, 0, None),
    "raioG": ("lightning_burst_003_large", .5, .5, 0, CINZA),
    "raioP": ("lightning_burst_002_large", .5, .5, 0, CINZA),
    "veneno": ("status_poison_001_small", .5, .5, 0, None),
    # portas, avisos e festa
    "impacto": ("symmetrical_impact_004_large", .5, .5, 0, BRANCO),
    "fumo": ("symmetrical_smoke_burst_001_large", .5, .5, 0, POEIRA),
    "faisca": ("scifi_spark_burst_001_large", .5, .5, 0, FAISCA),
    "coracao": ("round_heart_burst_001_large", .5, .5, 0, None),
    "escudo": ("spell_defense_up_001_small", .5, .5, 0, None),
    "espada": ("spell_attack_up_001_small", .5, .5, 0, None),
    "relogio": ("spell_haste_001_small", .5, .5, 0, None, 2),
    "certo": ("symbol_success_001_small", .5, .5, 0, None, 3),
    "aviso": ("symbol_warning_001_large", .5, .5, 0, None, 3),
    "fogos": ("round_firework_burst_001_large", .5, .5, 0, CINZA),
    "fogosB": ("round_firework_burst_002_large", .5, .5, 0, CINZA, 2),
    "volta": ("scifi_warp_001_large", .5, .5, 0, None),
    "estrelas": ("status_sparkling_001_large", .5, .5, 0, None, 2),
    "caveira": ("stylized_skull_smoke_burst_001_large", .5, .5, 0, None),
}


def hexa(s):
    return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


def lum(p):
    return p[0] * .3 + p[1] * .59 + p[2] * .11


def pinta(quadros, modo):
    if modo is None:
        return quadros
    if modo == "fumaca":
        rampa = [hexa(c) for c in FUMACA]

        def cor(p):
            if p[2] >= p[0] and lum(p) < 190:
                return rampa[min(3, int(lum(p) / 45))]
            return p[:3]
    else:
        rampa = [hexa(c) for c in modo]
        tons = sorted({lum(p) for q in quadros for p in q.getdata() if p[3]})
        lo, hi = tons[0], max(tons[-1], tons[0] + 1)

        def cor(p):
            return rampa[round((lum(p) - lo) / (hi - lo) * (len(rampa) - 1))]
    saida = []
    for q in quadros:
        n = Image.new("RGBA", q.size)
        n.putdata([cor(p) + (p[3],) if p[3] else (0, 0, 0, 0) for p in q.getdata()])
        saida.append(n)
    return saida


def main():
    fonte = sys.argv[1]
    pecas, anims = [], {}
    for nome, (origem, ax, ay, ang, modo, *salto) in LISTA.items():
        pasta = glob.glob(os.path.join(fonte, "*", "*", origem + "_*"))
        if len(pasta) != 1:
            raise SystemExit("animação não encontrada: " + origem)
        qs = pinta([Image.open(f).convert("RGBA") for f in sorted(glob.glob(pasta[0] + "/*.png"))[::salto[0] if salto else 1]], modo)
        w, h = qs[0].size
        anims[nome] = {"a": ang, "q": [None] * len(qs)}
        for i, q in enumerate(qs):
            b = q.getbbox()
            if b:
                pecas.append((q.crop(b), nome, i, b[0] - round(w * ax), b[1] - round(h * ay)))
            else:
                anims[nome]["q"][i] = [0, 0, 0, 0, 0, 0]
    pecas.sort(key=lambda p: (-p[0].height, -p[0].width))
    x = y = linha = 0
    pos = []
    for im, nome, i, dx, dy in pecas:
        if x + im.width > LARG:
            x, y, linha = 0, y + linha + 1, 0
        pos.append((im, x, y))
        anims[nome]["q"][i] = [x, y, im.width, im.height, dx, dy]  # recorte no atlas e distância da âncora
        x += im.width + 1
        linha = max(linha, im.height)
    atlas = Image.new("RGBA", (LARG, y + linha))
    for im, px, py in pos:
        atlas.paste(im, (px, py))
    destino = os.path.join(RAIZ, "media", "fx", "efeitos.webp")
    atlas.save(destino, lossless=True, quality=100, method=6)
    with open(os.path.join(RAIZ, "tools", "patches", "v29.67-efeitos", "atlas.json"), "w") as f:
        json.dump(anims, f, separators=(",", ":"))
    print(atlas.size, os.path.getsize(destino), "bytes,", len(pecas), "quadros")


main()
