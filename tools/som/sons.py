# Lista de sons do Quebrada Z v29.50 (fonte da verdade). Gera sons.json.
# key -> n variantes, segundos gerados, corte máximo, categoria (volume alvo), prompt (inglês, Stable Audio Open).
import json
NEG = "music, melody, whistle, whistling, tone, beep, ringing, hiss, synth, speech, talking, voice, low quality, distorted, clipping, noise floor, hum"
NEGV = "music, melody, whistle, whistling, beep, ringing, hiss, speech, words, talking, low quality, clipping"
S = []
def add(key, n, sec, cut, cat, prompt, neg=NEG, cfg=6.0):
    S.append(dict(key=key, n=n, sec=sec, cut=cut, cat=cat, prompt=prompt, neg=neg, cfg=cfg))

# ---------- passos do jogador (um passo isolado por arquivo) ----------
for k, d in [("concreto", "on rough concrete sidewalk"), ("azulejo", "on ceramic tile floor indoors"),
             ("madeira", "on old wooden floorboards, slight creak"), ("terra", "on dirt and small gravel"),
             ("areia", "on dry beach sand, soft crunch"), ("metal", "on metal sheet and steel stairs, hollow ring"),
             ("agua", "in a shallow rain puddle, wet splash")]:
    add("passo_" + k, 8, 1.0, 0.45, "passo", f"single footstep, sneaker {d}, one step only, close microphone, dry, foley, isolated")
add("pouso_duro", 3, 1.0, 0.5, "passo", "person landing from a jump on concrete, heavy sneaker thud, foley, isolated, dry")
add("pouso_terra", 3, 1.0, 0.5, "passo", "person landing from a jump on dirt, thud and gravel scatter, foley, isolated")
add("roupa", 6, 1.0, 0.4, "passo", "clothing rustle, jacket fabric swish while running, foley, isolated, dry")

# ---------- passos de zumbi ----------
add("zpasso_arrasta", 8, 1.5, 0.7, "zpasso", "zombie dragging foot on concrete, slow shuffle scrape, single step, foley, isolated")
add("zpasso_corre", 8, 1.0, 0.35, "zpasso", "fast running footstep, bare foot slap on concrete, single step, foley, isolated")
add("zpasso_pesado", 6, 1.5, 0.7, "zpasso", "giant heavy monster footstep stomp on concrete, deep boom thud, debris, isolated")
add("zpasso_cao", 6, 1.0, 0.3, "zpasso", "dog paws claws clicking on concrete, quick trot steps, foley, isolated")
add("zpasso_rasteja", 6, 1.5, 0.8, "zpasso", "body crawling and dragging on concrete ground, fabric and flesh scrape, foley, isolated")

# armas: o dono quer os sons de arma como estão (tiro, recarga, cápsula, troca) — 21/12

# ---------- impactos, corpo a corpo ----------
add("imp_carne", 8, 1.0, 0.3, "imp", "bullet impact into flesh, wet thwack, gore foley, isolated")
add("imp_cabeca", 6, 1.0, 0.5, "imp", "headshot, skull crack and wet squelch splatter, gore foley, isolated")
add("corpo_cai", 6, 1.5, 0.8, "imp", "dead body falling to the concrete floor, heavy thud, foley, isolated")
add("desmonta", 4, 1.0, 0.6, "imp", "zombie limb torn off, wet gore rip and bone snap, foley, isolated")
add("soco", 4, 1.0, 0.3, "imp", "hard punch to the face, meaty impact, foley, isolated")
add("faca", 4, 1.0, 0.4, "imp", "knife slash through flesh, swish and wet cut, foley, isolated")
add("taco", 4, 1.0, 0.4, "imp", "baseball bat hitting body, heavy blunt crack, foley, isolated")
add("chute", 3, 1.0, 0.4, "imp", "strong kick to a body, heavy boot thud, foley, isolated")
add("vidro", 3, 1.5, 0.9, "imp", "window glass shattering, shards falling, isolated")

# ---------- explosões ----------

# ---------- perks (abrir, beber e a assinatura de cada um) ----------
add("perk_abre", 3, 1.0, 0.6, "perk", "soda can opened, pssst fizz and metal tab crack, foley, isolated")
add("perk_gole", 3, 1.5, 1.0, "perk", "person drinking quickly, two big gulps, foley, isolated")
PERK = {
  "jug": "heavy armor plate strapped on, metal clank, deep heartbeat thump",
  "speed": "espresso machine steam hiss and coffee pour, fast",
  "tap": "fizzy soda bubbles rising and a quick mechanical ratchet",
  "pedreiro": "hammer hitting a nail into wood, two strikes",
  "caldo": "sugarcane juice press crunch and liquid pouring",
  "acai": "spoon scraping a bowl and a rifle scope click",
  "corre": "sneaker squeak on a court and a fast whoosh",
  "rodada": "handful of bullets and shells clattering into a box",
  "dupla": "two pistols cocked at the same time, double metallic rack",
}
for k, d in PERK.items():
    add("perk_" + k, 2, 2.0, 1.2, "perk", d + ", foley, isolated, clean")
add("compra", 2, 1.5, 0.8, "ui", "old cash register cha-ching, coins, isolated")
add("nega", 2, 1.0, 0.4, "ui", "short low error buzzer, game ui deny, isolated")

# ---------- zumbis: sons que faltam para todos ----------
add("z_mordida", 6, 1.0, 0.6, "zgolpe", "zombie biting flesh, wet crunch and tear, gore foley, isolated")
add("z_garra", 4, 1.0, 0.4, "zgolpe", "claw swipe through the air and scratch, fast swish, isolated")
add("z_barricada", 6, 1.0, 0.5, "zgolpe", "fists banging hard on wooden boards, barricade, isolated")
add("z_tabua", 4, 1.5, 0.8, "zgolpe", "wooden plank ripped off and cracking, splinters, isolated")
ZDANO = {
  "comum": "male zombie short pained grunt growl",
  "vovo": "old woman zombie short raspy pained wheeze",
  "pedreiro": "big man zombie short grunt, rough throat",
  "rastejante": "crawling zombie short gurgling hiss",
  "civil": "young man zombie short pained snarl",
  "pixador": "skinny zombie short hiss and cough",
  "corredor": "fast zombie short sharp shriek grunt",
  "botijao": "fat zombie short wet bubbling groan",
  "selvagem": "feral zombie short vicious snarl",
  "bombeiro": "zombie in gas mask short muffled grunt",
  "motoqueiro": "zombie inside a helmet short muffled growl",
  "hazmat": "zombie in a hazmat suit short muffled respirator wheeze",
  "grita": "female zombie short high pitched shriek",
  "cuspidor": "zombie short wet gurgle and spit",
  "cao": "zombie dog short yelp and snarl",
  "mutante": "mutant creature short distorted guttural growl",
  "choque": "riot police zombie short grunt through a visor",
}
for k, d in ZDANO.items():
    add("zdano_" + k, 3, 1.0, 0.6, "zvoz", d + ", creature sound design, isolated, no words", NEGV)
# vozes novas para os tipos que hoje usam a voz comum
for k, d in [("torcedor", "football fan zombie, hoarse chanting growl, worn out voice"),
             ("gari", "street sweeper zombie, tired dragging moan")]:
    add(f"zvoz_{k}_respirar", 3, 2.0, 1.6, "zvoz", d + ", slow breathing moan, creature sound design, isolated, no words", NEGV)
    add(f"zvoz_{k}_ataque", 3, 1.5, 1.0, "zvoz", d + ", aggressive attack roar, creature sound design, isolated, no words", NEGV)
    add(f"zvoz_{k}_morte", 3, 2.0, 1.4, "zvoz", d + ", dying gurgle and collapse, creature sound design, isolated, no words", NEGV)

# ---------- jogador ----------
add("coracao", 1, 3.0, 2.0, "corpo", "slow heavy heartbeat, two beats, low thump, close, isolated")
add("cansado", 3, 3.0, 2.5, "corpo", "exhausted man heavy breathing after running, panting, close, no words", NEGV)
add("dor", 4, 1.0, 0.5, "corpo", "body hit by a punch, short thud and cloth impact, foley, isolated")

# ---------- ambiente (laços, não é música) ----------
for k, d in [("amb_noite", "brazilian favela at night ambience, crickets, distant dogs barking, distant traffic, far away city hum"),
             ("amb_dia", "brazilian favela daytime ambience, distant traffic, birds, faraway kids, distant motorbike"),
             ("amb_interior", "quiet indoor room tone, refrigerator hum, faint electrical buzz, muffled street outside"),
             ("amb_praia", "beach ambience, gentle waves on the shore, wind, distant seagulls")]:
    add(k, 1, 20.0, 20.0, "amb", d + ", field recording, steady, no music", NEG)
for k, d in [("longe_cao", "dog barking far away in the night, two barks, distant"),
             ("longe_sirene", "police siren far away in the city, distant, fading"),
             ("longe_moto", "motorbike passing far away, distant engine"),
             ("longe_fogos", "fireworks popping far away in the favela, distant crackle"),
             ("longe_heli", "helicopter flying far away, distant rotor")]:
    add(k, 2, 5.0, 5.0, "longe", d + ", field recording")

# v2 (21/12, depois do teste A/B): clipes de 6 s com vários golpes separados, no estilo de biblioteca profissional;
# o processar.py recorta cada golpe (um clipe rende até 12 variações). Sampler euler, 80 passos, cfg 5.
GOLPE = ("passo", "zpasso", "imp", "zgolpe")
import re
for s_ in S:
    p = re.sub(r",? ?(one step only|single step|isolated|one shot only|dry)", "", s_["prompt"]).replace("single ", "").strip(", ")
    if s_["cat"] in GOLPE or s_["key"] == "dor":
        s_.update(n=2, sec=6.0, prompt="Professional foley sound effects library recording: a series of distinct separate sounds, " + p + ", spaced apart with silence between them, close-up, natural, realistic, high fidelity 48kHz recording")
    elif s_["cat"] in ("amb", "longe"):
        s_["prompt"] = "Professional field recording: " + p + ", wide stereo, realistic, high fidelity 48kHz recording"
    else:
        s_["prompt"] = "Professional sound effects library recording: " + p + ", close-up, realistic, high fidelity 48kHz recording"
    s_["neg"] = s_["neg"] + ", electronic, lo-fi, noise"
json.dump(S, open("sons.json", "w"), ensure_ascii=False, indent=1)
print(len(S), "sons,", sum(s["n"] for s in S), "arquivos,", round(sum(s["n"] * s["sec"] for s in S)), "s gerados")
