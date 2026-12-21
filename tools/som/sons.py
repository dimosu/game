# Lista de sons do Quebrada Z v29.46 (fonte da verdade). Gera sons.json.
# key -> n variantes, segundos gerados, corte máximo, categoria (volume alvo), prompt (inglês, Stable Audio Open).
import json
NEG = "music, melody, speech, talking, voice, low quality, distorted, clipping, noise floor, hum"
NEGV = "music, melody, speech, words, talking, low quality, clipping"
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

# ---------- armas: um disparo por arquivo, com cauda curta ----------
ARMAS = {
  "revolver": "38 revolver gunshot, loud crack with heavy boom",
  "pistol9": "9mm pistol gunshot, sharp crack, short",
  "supp": "suppressed pistol shot, muffled thump and mechanical slide click",
  "snappy": "small caliber pistol shot, very snappy high crack",
  "heavy": "desert eagle 50 cal pistol gunshot, huge boom",
  "smg": "submachine gun single shot, fast crisp pop",
  "p90": "compact submachine gun single shot, high bright crack",
  "rifle": "AK assault rifle single gunshot, powerful crack",
  "carbine": "M4 carbine single gunshot, punchy crack",
  "battle": "7.62 battle rifle gunshot, deep heavy crack",
  "lmg": "light machine gun single shot, heavy punchy crack",
  "sniper": "sniper rifle gunshot, massive crack and long echo",
  "fifty": "50 caliber anti-material rifle gunshot, enormous blast",
  "shotgun": "pump shotgun blast, huge boom",
  "spas": "semi automatic combat shotgun blast, loud boom",
  "rocket": "rocket launcher firing, whoosh launch with thump",
}
for k, d in ARMAS.items():
    add("tiro_" + k, 4, 2.0, 1.4 if k in ("sniper", "fifty", "rocket") else 1.0, "tiro", f"{d}, outdoor street, close perspective, one shot only, realistic firearm recording")
add("tiro_ray", 3, 1.5, 0.8, "tiro", "sci-fi energy raygun zap shot, electric whine, one shot")

# ---------- recarga e mecânica ----------
add("rel_magOut", 4, 1.0, 0.35, "rel", "gun magazine release and pull out, metallic click slide, foley, isolated")
add("rel_magIn", 4, 1.0, 0.35, "rel", "gun magazine inserted and locked, firm metallic clack, foley, isolated")
add("rel_rack", 4, 1.0, 0.45, "rel", "pistol slide racked back and released, metallic charging handle, foley, isolated")
add("rel_shell", 4, 1.0, 0.35, "rel", "shotgun shell loaded into tube, plastic and brass click, foley, isolated")
add("rel_pump", 3, 1.0, 0.5, "rel", "pump action shotgun rack, chk-chk, foley, isolated")
add("rel_dry", 3, 1.0, 0.2, "rel", "empty gun dry fire trigger click, small metallic click, isolated")
add("cartucho", 6, 1.0, 0.4, "cartucho", "single brass bullet casing dropping and bouncing on concrete, tiny metallic tinkle")
add("troca_arma", 4, 1.0, 0.5, "rel", "weapon swap, gun grabbed from holster, cloth and metal handling, foley")
add("pega_arma", 3, 1.0, 0.6, "rel", "picking up a rifle from the floor, metal rattle and strap, foley")

# ---------- impactos, corpo a corpo ----------
add("imp_carne", 8, 1.0, 0.3, "imp", "bullet impact into flesh, wet thwack, gore foley, isolated")
add("imp_cabeca", 6, 1.0, 0.5, "imp", "headshot, skull crack and wet squelch splatter, gore foley, isolated")
add("imp_parede", 6, 1.0, 0.35, "imp", "bullet hitting brick wall, concrete chip debris crack, isolated")
add("imp_metal", 4, 1.0, 0.6, "imp", "bullet ricochet off metal, ping whine, isolated")
add("corpo_cai", 6, 1.5, 0.8, "imp", "dead body falling to the concrete floor, heavy thud, foley, isolated")
add("desmonta", 4, 1.0, 0.6, "imp", "zombie limb torn off, wet gore rip and bone snap, foley, isolated")
add("soco", 4, 1.0, 0.3, "imp", "hard punch to the face, meaty impact, foley, isolated")
add("faca", 4, 1.0, 0.4, "imp", "knife slash through flesh, swish and wet cut, foley, isolated")
add("taco", 4, 1.0, 0.4, "imp", "baseball bat hitting body, heavy blunt crack, foley, isolated")
add("chute", 3, 1.0, 0.4, "imp", "strong kick to a body, heavy boot thud, foley, isolated")
add("vidro", 3, 1.5, 0.9, "imp", "window glass shattering, shards falling, isolated")

# ---------- explosões ----------
add("expl_grande", 3, 4.0, 3.0, "expl", "huge explosion in a city street, deep boom, debris falling, long rumble tail")
add("expl_pequena", 3, 3.0, 1.8, "expl", "grenade explosion, sharp blast and debris, short rumble")
add("granada_pino", 2, 1.0, 0.4, "rel", "grenade pin pulled and spoon flick, metallic ping, foley, isolated")
add("granada_quica", 3, 1.0, 0.4, "rel", "metal grenade bouncing on concrete, heavy clink, isolated")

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
add("zumbido", 1, 4.0, 3.5, "corpo", "ear ringing tinnitus after explosion, high pitched sine whine fading out")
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

json.dump(S, open("sons.json", "w"), ensure_ascii=False, indent=1)
print(len(S), "sons,", sum(s["n"] for s in S), "arquivos,", round(sum(s["n"] * s["sec"] for s in S)), "s gerados")
