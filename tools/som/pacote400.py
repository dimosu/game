"""v29.67: põe no banco de sons do jogo (media/sfx/) os escolhidos do "400 Sounds Pack" (Chequered Ink, CC0 / domínio público,
https://ci.itch.io/400-sounds-pack). Cada som vira mono, sem silêncio no começo, no mesmo pico dos outros, em mp3 de 96 kbps.
Só mexe nas chaves "k_*": o resto de media/sfx/ (tools/som/processar.py) fica como está.

Uso: python3 tools/som/pacote400.py <pasta do pacote>
"""
import glob
import json
import os
import re
import subprocess
import sys

SAI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "media", "sfx")
# chave: (arquivos do pacote, segundos no máximo)
LISTA = {
    # portas (a pancada no ferro e na madeira vem do ComfyUI: tools/som/armas.py)
    "k_lasca": (["Materials/wood_small_drop", "Materials/bamboo_drop", "Materials/cardboard_drop"], .8),
    "k_tranca": (["Environment/lock_unlock", "Environment/lock_quick"], .9),
    "k_range": (["Environment/creaky_door_short", "Environment/door_open"], 1.6),
    "k_chaves": (["Items/keys_jingling"], .7),
    "k_trancada": (["Environment/lock_lock"], .9),
    # golpes e corpo
    "k_corta": (["Weapons/sword_light", "Weapons/sword_slice"], .7),
    "k_osso": (["Combat and Gore/bone_snap", "Combat and Gore/crunch_quick"], .8),
    "k_gosma": (["Combat and Gore/crunch_splat", "Combat and Gore/crunch_splat_2", "Combat and Gore/splat_quick", "Combat and Gore/splat_double_quick"], .8),
    "k_arranha": (["Combat and Gore/swipe"], .5),
    "k_pulo": (["Other/whoosh_1", "Other/whoosh_2"], .7),
    # estados
    "k_acende": (["Environment/fire_lighting", "Other/light_match"], 1.2),
    "k_acido": (["Combat and Gore/squelching_1", "Combat and Gore/squelching_3", "Combat and Gore/squelching_4"], .9),
    "k_bolha": (["Environment/gurgling"], 1.3),
    # compras, bônus e avisos
    "k_gelo": (["Environment/ice_in_water"], .8),
    "k_evolui": (["Weapons/weapon_upgrade"], 1.2),
    "k_moedas": (["Items/coins_gather_medium", "Items/coins_gather_quick"], 1.2),
    "k_coracao": (["Items/heart_collect"], 1.2),
    "k_missao": (["Musical Effects/steel_drums_chime_positive"], 1.6),
    "k_levanta": (["Musical Effects/steel_drums_positive_long"], 2.4),
    "k_susto": (["Musical Effects/horror_sting"], 1.8),
    "k_vitoria": (["Musical Effects/brass_level_complete"], 4),
    "k_mochila": (["Environment/zipper_down"], .9),
    "k_fecha": (["Environment/zipper_up"], .7),
    "k_veste": (["Materials/clothing_1", "Materials/clothing_2"], .8),
    "k_liga": (["UI/toggle_on", "UI/toggle_off"], .5),
    "k_botao": (["Other/controller_button_press"], .8),
    "k_alavanca": (["Other/slide_and_click"], .9),
}


def main(pac):
    for f in glob.glob(os.path.join(SAI, "k_*.mp3")):
        os.remove(f)
    idx = {k: v for k, v in json.load(open(os.path.join(SAI, "index.json"))).items() if not k.startswith("k_")}
    tot = 0
    for k, (arqs, seg) in LISTA.items():
        for i, a in enumerate(arqs):
            corta = f"aformat=channel_layouts=mono,silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:{seg},areverse,afade=d=0.04,areverse"
            ent = os.path.join(pac, a + ".wav")
            r = subprocess.run(["ffmpeg", "-hide_banner", "-i", ent, "-af", corta + ",volumedetect", "-f", "null", "-"], capture_output=True, text=True, check=True)
            ganho = -4 - float(re.search(r"max_volume: (-?[\d.]+)", r.stderr)[1])
            sai = os.path.join(SAI, f"{k}_{i}.mp3")
            # o mp3 sai com pico maior que o do wav (até 8 dB nos estalos): mede o arquivo pronto e refaz até caber em -3 dB
            for _ in range(5):
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-af", corta + f",volume={ganho:.1f}dB", "-ar", "44100", "-b:a", "96k", sai], check=True)
                m = subprocess.run(["ffmpeg", "-hide_banner", "-i", sai, "-af", "astats=measure_perchannel=none", "-f", "null", "-"], capture_output=True, text=True, check=True)
                passa = float(re.search(r"Peak level dB: (-?[\d.]+)", m.stderr)[1]) + 3
                if passa <= 0.2:
                    break
                ganho -= passa
            tot += os.path.getsize(sai)
        idx[k] = len(arqs)
    json.dump(idx, open(os.path.join(SAI, "index.json"), "w"), separators=(",", ":"), sort_keys=True)
    print(len(LISTA), "sons novos,", tot // 1024, "KB")


main(sys.argv[1])
