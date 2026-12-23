# Gera os sons do Quebrada Z no ComfyUI local (Stable Audio 3 Medium, grafo do template oficial), pela API HTTP.
# Só biblioteca padrão do Python. Uso: python comfy_gerar.py [--url http://127.0.0.1:8189] [--saida bruto] [--so chave1,chave2]
# Padrão v2 (teste A/B 21/12): euler/simple/80 passos/cfg 5, bem menos chiado que lcm/50. Modelos: checkpoints/stable_audio_3_medium_base.safetensors e text_encoders/t5gemma_b_b_ul2.safetensors (troque com --ckpt/--t5;
# para Stable Audio Open 1.0 use --ckpt stable-audio-open-1.0.safetensors --t5 t5-base.safetensors --sampler dpmpp_3m_sde_gpu --sched exponential). Arquivos saem em <saida>/<chave>_<n>.flac; os que já existem são pulados.
import json, os, sys, time, uuid, argparse, urllib.request, urllib.parse
ap = argparse.ArgumentParser()
ap.add_argument("--url", default="http://127.0.0.1:8189")
ap.add_argument("--saida", default="bruto")
ap.add_argument("--so", default="")
ap.add_argument("--passos", type=int, default=80)
ap.add_argument("--sampler", default="euler")
ap.add_argument("--sched", default="simple")
ap.add_argument("--cfg", type=float, default=5.0)
ap.add_argument("--db", type=int, default=-12)  # abaixa antes de salvar: o FLAC corta o que passa do máximo, e tiro/pancada passa
ap.add_argument("--lote", type=int, default=4)
ap.add_argument("--ckpt", default="stable_audio_3_medium_base.safetensors")
ap.add_argument("--t5", default="t5gemma_b_b_ul2.safetensors")
ap.add_argument("--lista", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "sons.json"))
a = ap.parse_args()
os.makedirs(a.saida, exist_ok=True)
CID = str(uuid.uuid4())

def req(path, data=None):
    r = urllib.request.Request(a.url + path, data=json.dumps(data).encode() if data is not None else None,
                               headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=600) as f:
        return f.read()

def grafo(s, seed, lote):
    return {
        "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": a.ckpt}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": a.t5, "type": "stable_audio", "device": "default"}},
        "3": {"class_type": "CLIPTextEncode", "inputs": {"text": s["prompt"], "clip": ["2", 0]}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"text": s["neg"], "clip": ["2", 0]}},
        "5": {"class_type": "EmptyLatentAudio", "inputs": {"seconds": max(1.0, s["sec"]), "batch_size": lote}},
        "6": {"class_type": "KSampler", "inputs": {"model": ["1", 0], "positive": ["3", 0], "negative": ["4", 0], "latent_image": ["5", 0],
              "seed": seed, "steps": a.passos, "cfg": a.cfg, "sampler_name": a.sampler, "scheduler": a.sched, "denoise": 1.0}},
        "7": {"class_type": "VAEDecodeAudio", "inputs": {"samples": ["6", 0], "vae": ["1", 2]}},
        "9": {"class_type": "AudioAdjustVolume", "inputs": {"audio": ["7", 0], "volume": a.db}},
        "8": {"class_type": "SaveAudio", "inputs": {"audio": ["9", 0], "filename_prefix": "qz_som/" + s["key"]}},
    }

lista = json.load(open(a.lista, encoding="utf-8"))
so = set(x for x in a.so.split(",") if x)
feito = 0
t0 = time.time()
for s in lista:
    if so and s["key"] not in so:
        continue
    erros = 0
    while erros < 2:
        falta = [i for i in range(s["n"]) if not os.path.exists(os.path.join(a.saida, f"{s['key']}_{i}.flac"))][:a.lote]
        if not falta:
            break
        seed = (sum(map(ord, s["key"])) * 7919 + len(falta) * 104729 + int(time.time())) % 10**9
        pid = json.loads(req("/prompt", {"prompt": grafo(s, seed, len(falta)), "client_id": CID}))["prompt_id"]
        while True:
            time.sleep(1.0)
            h = json.loads(req("/history/" + pid))
            if pid in h:
                break
        st = h[pid].get("status", {})
        if st.get("status_str") == "error":
            print("ERRO", s["key"], json.dumps(st)[:400], flush=True); erros += 1; continue
        arqs = [x for o in h[pid]["outputs"].values() for x in o.get("audio", [])]
        for i, x in zip(falta, arqs):
            q = urllib.parse.urlencode({"filename": x["filename"], "subfolder": x.get("subfolder", ""), "type": x.get("type", "output")})
            open(os.path.join(a.saida, f"{s['key']}_{i}.flac"), "wb").write(req("/view?" + q))
            feito += 1
        print(f"ok {s['key']} x{len(arqs)}  ({feito} arquivos, {time.time() - t0:.0f} s)", flush=True)
print("fim:", feito, "arquivos novos em", a.saida)
