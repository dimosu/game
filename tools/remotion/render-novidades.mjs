// Vídeo de novidades da versão: media/novidades/<nome>.mp4 + capa .webp + atual.json (lido pelo jogo e pelo painel).
// Antes: gravar as cenas com capture-novidades.mjs e pôr em public/novidades/ logo.png, trilha.mp3, Yoster.ttf,
// Pixelzone.ttf, online-pc.png e online-celular.png (prints de tools/qa/multi-efeitos.js).
// Uso: node render-novidades.mjs            (vídeo inteiro)
//      node render-novidades.mjs 40 300 ... (só estes quadros, em out/nov-N.png, para conferir)
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition, ensureBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// V = versão que o jogo publica com este vídeo; NOME = arquivo, sem número, para não mudar se a versão for renumerada
const V = "29.74", NOME = "efeitos-e-portas", TITULO = "Efeitos e sons novos, e 4 jeitos de abrir porta";
const LISTA = ["Porta aberta na mão, no chute, no ombro ou no muque", "Explosão, fogo, tiro e golpe com animação em pixel", "33 sons novos de porta, bebida, seringa e mais", "No online, o parceiro vê tudo também"];
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.resolve(HERE, "../../media/novidades");
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.join(HERE, "out"), { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });
const sys = ["/opt/pw-browsers/chromium_headless_shell", process.env.REMOTION_CHROME].find((p) => p && fs.existsSync(p));
if (!sys) await ensureBrowser();
const base = { serveUrl: await bundle({ entryPoint: path.join(HERE, "src/index.ts") }), browserExecutable: sys || null };
const composition = await selectComposition({ ...base, id: "Novidades" });
const quadros = process.argv.slice(2).map(Number);
if (quadros.length) {
  for (const frame of quadros) await renderStill({ ...base, composition, frame, output: path.join(HERE, `out/nov-${frame}.png`) });
  process.exit(0);
}
const master = path.join(HERE, "out/novidades-master.mp4");
let dito = -1;
await renderMedia({ ...base, composition, codec: "h264", crf: 14, x264Preset: "veryfast", concurrency: 4, outputLocation: master,
  onProgress: ({ progress }) => { const p = (progress * 10) | 0; if (p > dito) console.log("render", (dito = p) * 10 + "%"); } });
const mp4 = path.join(OUT, NOME + ".mp4"), capa = path.join(OUT, NOME + ".webp");
ff("-i", master, "-c:v", "libx264", "-profile:v", "main", "-preset", "medium", "-crf", "27", "-maxrate", "1150k", "-bufsize", "2300k", "-g", "60", "-pix_fmt", "yuv420p",
  "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", mp4);
ff("-ss", "2.8", "-i", master, "-frames:v", "1", "-vf", "scale=960:-1", "-quality", "80", capa);
fs.writeFileSync(path.join(OUT, "atual.json"), JSON.stringify({ v: V, titulo: TITULO, lista: LISTA, video: `media/novidades/${NOME}.mp4`, capa: `media/novidades/${NOME}.webp` }, null, 1) + "\n");
for (const f of [mp4, capa]) console.log(path.basename(f), (fs.statSync(f).size / 1e6).toFixed(2) + " MB");
