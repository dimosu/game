// Grava as cenas do vídeo de novidades (v29.67) dentro do jogo, quadro a quadro (30 por segundo), com o som que o jogo tocou.
// Cada cena vira public/novidades/<cena>.mp4: imagem do canvas (sem o painel de baixo) + áudio remontado a partir dos
// AudioBufferSourceNode que o jogo ligou em cada quadro (os sons feitos só com osciladores e a música ficam de fora).
// Uso: node capture-novidades.mjs <index.html> <sufixo ou -> <cena> [cena...]
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, "public/novidades");
const [, , HTML, SUF, ...CENAS] = process.argv, ROOT = path.dirname(path.resolve(HTML));
fs.mkdirSync(OUT, { recursive: true });
const porta = (mi, id, ini) => ({ mi, n: 66, w: 480, dx: 20, ini: `V.porta("${id}",${ini})`, passo: `if (f === 10) V.abre(${ini});` });
const C = {
  mao: porta(0, "d0", 0), chute: porta(0, "d1", 1), ombro: porta(1, "d0", 2), ergue: porta(1, "d1", 3),
  chuteaco: porta(1, "d1", 1),
  explosao: { n: 100, x: 1250, w: 640, dx: 60, ini: "V.z([75, 105], 1)", passo: "if (f === 14) explode(S.player.x + 90, S.player.y - 8, 84, 9e9, 0); if (f === 52) explode(S.player.x + 95, S.player.y - 14, 124, 0, 0);" },
  fogo: { n: 70, x: 1250, w: 560, dx: 70, ini: "V.z([60, 95, 125]); S.fires.push({ x: S.player.x + 92, y: S.player.y, w: 116, t: 3.2, tick: .5 })", passo: "" },
  armas: { n: 144, x: 1250, w: 560, dx: 60, ini: "V.z([85, 120, 150])", passo: "const i = f / 36 | 0, k = f % 36, w = ['pistol', 'rifle', 'shotgun', 'awp'][i]; if (!k) { V.arma(w); V.z([85, 120, 150], i === 1 ? 260 : 60); } if (i === 1 ? k > 4 && k % 4 === 0 : k === 7 || k === 20) V.atira();" },
  golpe: { n: 100, x: 1250, w: 480, dx: 20, ini: "V.z([30], 1e6)", passo: "const p = S.player; if (f === 5) S.input.kick = true; if (f === 34) { p.melee = 'facao'; V.z([32], 1e6); } if (f === 39) S.input.melee = true; if (f === 66) { p.melee = 'katana'; V.z([34, 44], 1); } if (f === 71) S.input.melee = true;" },
  estado: { n: 66, x: 2300, w: 480, dx: 70, ini: "V.z([60, 110], 1e6)", passo: "if (f === 4) FXP.estado(S.zs[0], 'fogo', 3); if (f === 12) FXP.estado(S.zs[1], 'veneno', 5);" },
  bebida: { n: 60, x: 1250, w: 600, dx: 0, ini: "V.z([])", passo: "if (f === 5) { FXP.bebida(S.player, 'jug'); SFX.perk('jug'); }" },
  seringa: { n: 54, x: 1250, w: 600, dx: 0, ini: "V.z([]); S.player.hp = 30; S.player.syr = 1; S.player.syrCd = 0", passo: "if (f === 5) useSyringe();" },
  upgrade: { n: 60, x: 1250, w: 600, dx: 0, ini: "V.z([]); V.arma('rifle')", passo: "if (f === 6) { S.player.ws[S.player.cur].rk = 'diamond'; FXP.evolui(S.player, 'diamond'); }" },
  kabum: { n: 60, x: 1250, w: 640, dx: 40, ini: "V.z([90, 130, 170, -90], 50)", passo: "if (f === 8) takePow({ k: 'nuke', x: S.player.x + 60, y: S.player.y - 20 });" },
  chefe: { n: 100, x: 2300, w: 860, dx: 60, ini: "V.z([])", passo: "if (f === 6) FXP.chefe({ x: S.player.x + 85, y: S.player.y, h: 100 });" },
};
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(() => {
  try { localStorage.setItem("qz_save", JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1 })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {}
  // anota cada som ligado: amostra, quadro, atraso, velocidade, volume até a saída e lado
  const LIG = new WeakMap(), con = AudioNode.prototype.connect, st = AudioBufferSourceNode.prototype.start;
  AudioNode.prototype.connect = function (d) { if (d instanceof AudioNode && !LIG.has(this)) LIG.set(this, d); return con.apply(this, arguments); };
  window.__sons = [];
  AudioBufferSourceNode.prototype.start = function (w) {
    if (window.__grava && this.buffer && !this.loop) {
      let g = 1, pan = 0, n = this;
      for (let i = 0; n && i < 20; i++) { n = LIG.get(n); if (n instanceof GainNode && n !== window.__naoconta) g *= n.gain.value; if (n instanceof StereoPannerNode) pan = n.pan.value; }
      __sons.push({ b: this.buffer, t: window.__f / 30 + Math.max(0, (w || 0) - this.context.currentTime), r: this.playbackRate.value, g, pan });
    }
    return st.apply(this, arguments);
  };
});
await ctx.route("**/*", (r) => {
  const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname));
  if (u.hostname !== "localhost" || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: "" });
  r.fulfill({ body: fs.readFileSync(f), contentType: { ".html": "text/html", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".mp3": "audio/mpeg" }[path.extname(f)] || "application/octet-stream" });
});
const p = await ctx.newPage(); p.on("pageerror", (e) => console.log("ERRO", e.message));
let mapa = -1;
const abre = async (mi) => {
  await p.goto("http://localhost/", { waitUntil: "load" });
  await p.waitForFunction(() => window.MAPA && INK.ok && window.ARM && ARM.ok && ARTIMG.noite && ARTIMG.noite.width, null, { timeout: 40000 });
  await p.mouse.click(640, 700);
  await p.waitForTimeout(500);
  await p.evaluate((mi) => { try { acctHome(); } catch (e) {} SAVE.push = () => {}; NET.startRun = () => Promise.resolve(null); SFX.init(); S.mi = mi; S.period = "noite"; S.matchSeed = 4242; startGame(); }, mi);
  await p.waitForFunction(() => S.mode === "play", null, { timeout: 40000 });
  await p.mouse.move(1270, 470);
  await p.waitForTimeout(3500); // os sons terminam de carregar
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; hurtPlayer = () => {}; QUAL.mode = "alta"; QUAL.tier = 0; FXV.set("clear"); spawnZombie = ((h) => function (a, b, c, v) { return v === 0 ? h.call(this, a, b, c) : { state: "dead", dead: 1, x: 0, y: 0 }; })(spawnZombie);
    UI.toast = UI.pop = UI.mission = () => {}; mprog = () => {};
    const [o, x] = mkCanvas(1280, 720);
    window.V = {
      z(L, hp = 1e6) { S.zs = []; for (const d of L) { const q = S.player, z = spawnZombie({ x: q.x + d, y: q.y, b: 0 }, "in", "ze", 0); Object.assign(z, { x: q.x + d, y: q.y, gy: q.y, spd: 0, hp, maxHp: hp, elite: 0, face: d > 0 ? -1 : 1, atkT: 99, emerge: 0 }); S.zs.push(z); } S.zs = [...new Set(S.zs)]; },
      arma(w) { const q = S.player, a = q.ws[q.cur]; Object.assign(a, { id: w, rk: "white", mag: 99, res: 99 }); q.relT = q.fireT = 0; },
      atira() { const q = S.player; q.fireT = q.relT = q.boltT = q.pumpT = 0; q.ws[q.cur].mag = 99; fire(); },
      porta(id, m) { const d = M().doors.find((q) => q.id === id), q = S.player; V.d = d; delete S.opened[d.id]; q.x = d.x - (m === 2 ? 90 : 40); q.y = q.gy = G0; q.vx = 0; for (let i = 0; i < 40; i++) V.passo(); if (m === 1) V.z([130], 1e6); if (m === 2) V.corre = d; },
      abre(m) { const q = S.player; if (m === 2) return; V.corre = null; S.opened[V.d.id] = 1; SFX.buy(); FXP.porta(q, V.d); },
      passo() {
        S.powDrops = 9; S.items = []; S.pows = []; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = 999; S.slow = 0;
        for (const z of S.zs) if (z.state !== "dead") { z.atkT = 99; z.swing = 0; }
        if (V.corre) { const q = S.player; S.input.move = 1; S.input.sprint = true; if (window.__f > 4 && V.d.x - q.x < 34) { V.corre = null; S.opened[V.d.id] = 1; SFX.buy(); q.running = true; q.vx = 150; FXP.porta(q, V.d); S.input.move = 0; S.input.sprint = false; } }
        if (S.hitStop > 0) S.hitStop -= 1 / 30; else update(1 / 30); if (window.SOM && SOM.tick) SOM.tick(1 / 30); viewFollow(1 / 30); render();
      },
      quadro(w, foco) { const e = cv.width / VW, k = cv.width / 1280, h = w * 9 / 16; let sx = (foco - S.cam.x) * e - w * k / 2; sx = Math.max(0, Math.min(cv.width - w * k, sx)); x.imageSmoothingEnabled = false; x.drawImage(cv, sx, cv.height - (h + 4) * k, w * k, h * k, 0, 0, 1280, 720); return o.toDataURL("image/jpeg", 0.93).slice(23); },
      async som(n) {
        window.__grava = 0; // daqui para baixo os start() são da remontagem
        const s = n / 30 + 1.5, oc = new OfflineAudioContext(2, Math.ceil(s * 44100), 44100);
        for (const q of __sons) { const a = oc.createBufferSource(), g = oc.createGain(), l = oc.createStereoPanner(); a.buffer = q.b; a.playbackRate.value = q.r; g.gain.value = q.g; l.pan.value = q.pan; a.connect(g); g.connect(l); l.connect(oc.destination); a.start(q.t); }
        const r = await oc.startRendering(), L = r.getChannelData(0), R = r.getChannelData(1), f = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { f[i * 2] = L[i]; f[i * 2 + 1] = R[i]; }
        const u = new Uint8Array(f.buffer); let t = ""; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(t);
      }
    };
  });
  mapa = mi;
};
for (const nome of CENAS) {
  const c = C[nome], tmp = fs.mkdtempSync("/tmp/cena-"), arq = nome + (SUF === "-" ? "" : "-" + SUF);
  if (mapa !== (c.mi || 0)) await abre(c.mi || 0);
  await p.evaluate(([x, ini, passo]) => {
    const q = S.player; window.__grava = 0; window.__f = 0; S.zs = []; S.fires = []; S.booms = []; S.puffs = []; S.parts = []; S.projs = []; S.corpses = S.corpses && []; V.corre = null;
    if (x) q.x = x; q.y = q.gy = G0; q.plat = null; q.vx = q.vy = 0; q.melT = q.kickT = 0; q.portaT = 0; S.input.move = 0; q.aim = 0;
    for (let i = 0; i < 60; i++) V.passo();
    (0, eval)(ini); window.__passo = new Function("f", passo); window.__sons = []; window.__grava = 1; window.__foco = S.player.x;
  }, [c.x, c.ini, c.passo]);
  for (let f = 0; f < c.n; f += 10) {
    const L = await p.evaluate(([f, m, w, dx]) => { const r = []; for (let i = f; i < m; i++) { window.__f = i; __passo(i); V.passo(); r.push(V.quadro(w, V.d && Math.abs(V.d.x - S.player.x) < 120 && w === 480 && dx === 20 && !S.zs.some((z) => z.x - S.player.x < 60) ? V.d.x : __foco + dx)); } return r; }, [f, Math.min(c.n, f + 10), c.w, c.dx]);
    L.forEach((q, i) => fs.writeFileSync(path.join(tmp, String(f + i).padStart(4, "0") + ".jpg"), Buffer.from(q, "base64")));
  }
  fs.writeFileSync(path.join(tmp, "s.f32"), Buffer.from(await p.evaluate((n) => V.som(n), c.n), "base64"));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(tmp, "%04d.jpg"), "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-g", "15", "-pix_fmt", "yuv420p", path.join(OUT, arq + ".mp4")]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", "44100", "-ac", "2", "-i", path.join(tmp, "s.f32"), "-c:a", "pcm_s16le", path.join(OUT, arq + ".wav")]);
  console.log(arq, c.n, "quadros,", await p.evaluate(() => __sons.length), "sons");
  fs.rmSync(tmp, { recursive: true });
}
await b.close();
