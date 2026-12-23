import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";

// Vídeo de novidades da v29.67, cortado na batida da trilha do jogo (150,34 BPM). Cenas gravadas dentro do jogo por
// capture-novidades.mjs, com o som que o jogo tocou em cada uma. A virada da música (140,9 s) cai na batida 8.
export const NOV_FPS = 30;
const BPM = 150.34, W = 1280, H = 720;
/** Quadro em que cai a batida n. */
const q = (n: number) => Math.round((n * 60 * NOV_FPS) / BPM);
export const NOV_DUR = q(128);
const TRILHA_DE = Math.round((140.9 - (8 * 60) / BPM) * NOV_FPS);
const arq = (n: string) => staticFile("novidades/" + n);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const COR = { sol: "#ffb01e", grama: "#7dff6a", ceu: "#6ac8ff", rosa: "#ff4a8a", noite: "#0d0914", papel: "#fff6df" };
const TXT: React.CSSProperties = { fontFamily: "Yoster", color: COR.papel, lineHeight: 1, whiteSpace: "nowrap" };
const contorno = (n: number, c = "#050403") => Array.from({ length: 8 }, (_, i) => `${Math.round(Math.cos((i * Math.PI) / 4) * n)}px ${Math.round(Math.sin((i * Math.PI) / 4) * n)}px 0 ${c}`).join(",") + `,0 ${n * 2}px 0 ${c}`;

const Fontes: React.FC = () => (
  <style>{`@font-face{font-family:'Yoster';src:url(${arq("Yoster.ttf")})}@font-face{font-family:'Pixelzone';src:url(${arq("Pixelzone.ttf")})}`}</style>
);

/** Tremor da câmera: golpes = [quadro, força]. */
const treme = (f: number, golpes: [number, number][]) => {
  let a = 0;
  for (const [h, forca] of golpes) if (f >= h && f < h + 9) a = Math.max(a, forca * (1 - (f - h) / 9));
  return `translate(${((random(`x${f}`) - 0.5) * 2 * a).toFixed(1)}px, ${((random(`y${f}`) - 0.5) * 2 * a).toFixed(1)}px)`;
};

/** Cena do jogo: imagem + som, com aproximação lenta e soco de zoom nos golpes. */
const Cena: React.FC<{ nome: string; de?: number; golpes?: [number, number][]; vol?: number; zoom?: [number, number]; foco?: string; mudo?: boolean }> = ({ nome, de = 0, golpes = [], vol = 1, zoom = [1, 1.05], foco = "50% 60%", mudo }) => {
  const f = useCurrentFrame();
  let soco = 0;
  for (const [h, k] of golpes) if (f >= h) soco = Math.max(soco, (k / 100) * Math.exp(-(f - h) / 5));
  return (
    <AbsoluteFill style={{ backgroundColor: COR.noite, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `${treme(f, golpes)} scale(${interpolate(f, [0, 90], zoom) + 0.02 + soco})`, transformOrigin: foco }}>
        <OffthreadVideo src={arq(nome + ".mp4")} startFrom={de} muted style={{ width: W, height: H }} />
      </AbsoluteFill>
      {!mudo && <Audio src={arq(nome + ".wav")} startFrom={de} volume={vol} />}
    </AbsoluteFill>
  );
};

/** Troca de cena: colunas de blocos que caem e somem, em degraus de pixel. Cobre tudo no quadro 0. */
const Corte: React.FC<{ cor?: string }> = ({ cor = COR.sol }) => {
  const f = useCurrentFrame(), n = 16;
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const y = interpolate(f - random("c" + i) * 4, [0, 7], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
        return <div key={i} style={{ position: "absolute", left: (i * W) / n, width: W / n + 1, top: Math.round((y * H) / 40) * 40, height: H, background: i % 3 ? cor : COR.noite }} />;
      })}
    </AbsoluteFill>
  );
};

/** Faixa de legenda embaixo: placa inclinada que entra batendo e sai deslizando. */
const Faixa: React.FC<{ txt: string; sub?: string; cor?: string; dur: number; n?: string }> = ({ txt, sub, cor = COR.sol, dur, n }) => {
  const f = useCurrentFrame(), e = spring({ frame: f - 3, fps: NOV_FPS, config: { damping: 13, stiffness: 190 } });
  const sai = interpolate(f, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <div style={{ position: "absolute", left: 56, bottom: 48, display: "flex", alignItems: "stretch", transform: `translateX(${-900 * (1 - e) - 900 * sai}px) skewX(-7deg)` }}>
      {n && <div style={{ ...TXT, background: "#050403", color: cor, fontSize: 74, padding: "14px 22px 10px", display: "flex", alignItems: "center" }}>{n}</div>}
      <div style={{ background: cor, padding: "16px 30px 14px 26px", boxShadow: "0 10px 0 #050403" }}>
        <div style={{ ...TXT, color: "#1a0d00", fontSize: 54 }}>{txt}</div>
        {sub && <div style={{ fontFamily: "Pixelzone", color: "#2a1400", fontSize: 58, lineHeight: 0.8, marginTop: 10, whiteSpace: "nowrap" }}>{sub}</div>}
      </div>
    </div>
  );
};

/** Letreiro de abertura de bloco: cada palavra bate numa batida. */
const Letreiro: React.FC<{ linhas: string[]; cor: string; passo?: number; tam?: number }> = ({ linhas, cor, passo = 6, tam = 124 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: COR.noite, justifyContent: "center", alignItems: "center", gap: 26, overflow: "hidden" }}>
      {/* chão de listras correndo, como fita zebrada */}
      {[-1, 1].map((s) => <div key={s} style={{ position: "absolute", left: -200, right: -200, [s < 0 ? "top" : "bottom"]: 46, height: 34, transform: `rotate(${s * 1.2}deg)`, backgroundImage: `repeating-linear-gradient(115deg, ${cor} 0 34px, #050403 34px 68px)`, backgroundPosition: `${s * f * 9}px 0` }} />)}
      {linhas.map((t, i) => {
        const h = i * passo, e = f < h ? 0 : 1, k = interpolate(f - h, [0, 4], [2.1, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return <div key={i} style={{ ...TXT, fontSize: tam, color: i % 2 ? cor : COR.papel, textShadow: contorno(5), opacity: e, transform: `${treme(f, [[h + 3, 12]])} scale(${k}) rotate(${i % 2 ? 1.2 : -1.4}deg)` }}>{t}</div>;
      })}
    </AbsoluteFill>
  );
};

/** Antes e agora: a divisória atravessa a tela e depois balança no meio. */
const Compara: React.FC<{ nome: string; dur: number; golpes: [number, number][] }> = ({ nome, dur, golpes }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 10, dur * 0.55, dur * 0.7], [W * 0.5, W * 0.5, W * 0.5, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) }) + (f < dur * 0.5 ? Math.sin(f / 9) * 34 : 0);
  const pl = (t: string, cor: string, st: React.CSSProperties) => <div style={{ ...TXT, position: "absolute", top: 40, fontSize: 48, padding: "12px 22px 8px", background: "#050403", color: cor, ...st }}>{t}</div>;
  return (
    <AbsoluteFill>
      <Cena nome={nome} golpes={golpes} vol={0.9} />
      <AbsoluteFill style={{ clipPath: `inset(0 ${W - x}px 0 0)` }}>
        <div style={{ position: "absolute", inset: 0, filter: "saturate(.75)" }}><Cena nome={nome + "-antes"} golpes={golpes} mudo /></div>
        {pl("ANTES", "#b8aea0", { left: 40 })}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: x - 5, top: 0, bottom: 0, width: 10, background: COR.papel, boxShadow: "0 0 0 5px #050403", opacity: x > 4 ? 1 : 0 }} />
      {pl("AGORA", COR.grama, { right: 40 })}
    </AbsoluteFill>
  );
};

/** Onda do som da própria cena, em barras de pixel, com o nome do que está tocando. */
const Onda: React.FC<{ nome: string; de?: number; nomes: string[]; dur: number }> = ({ nome, de = 0, nomes, dur }) => {
  const f = useCurrentFrame(), a = useAudioData(arq(nome + ".wav"));
  if (!a) return null;
  const v = visualizeAudio({ fps: NOV_FPS, frame: f + de, audioData: a, numberOfSamples: 32, smoothing: true }), n = 40;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 44, height: 150 }}>
      <div style={{ position: "absolute", inset: "0 56px", background: "rgba(5,4,3,.72)" }} />
      {Array.from({ length: n }, (_, i) => {
        const k = v[Math.min(31, Math.abs(i - n / 2 + 0.5) | 0)] || 0, h = Math.max(6, Math.round((Math.min(1, Math.sqrt(k) * 1.5) * 130) / 10) * 10);
        return <div key={i} style={{ position: "absolute", left: 80 + (i * (W - 160)) / n, width: 20, top: 75 - h / 2, height: h, background: h > 90 ? COR.rosa : h > 45 ? COR.sol : COR.grama }} />;
      })}
      <div style={{ position: "absolute", left: 56, top: 162, display: "flex", gap: 12 }}>
        {nomes.map((t, i) => <div key={t} style={{ fontFamily: "Pixelzone", fontSize: 62, lineHeight: 0.8, padding: "10px 18px 8px", background: "#050403", color: COR.papel, opacity: f > 6 + i * 6 && f < dur ? 1 : 0 }}>{t}</div>)}
      </div>
    </div>
  );
};

const QUATRO: [string, string, number][] = [["mao", "MÃO", 0], ["chute", "CHUTE", 1], ["ombro", "OMBRO", 2], ["ergue", "ERGUER", 3]];
const Quatro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#050403" }}>
      {QUATRO.map(([n, t, i]) => {
        const e = spring({ frame: f - i * 2, fps: NOV_FPS, config: { damping: 14, stiffness: 200 } }), dx = i % 2 ? 1 : -1, dy = i < 2 ? -1 : 1;
        return (
          <div key={n} style={{ position: "absolute", left: i % 2 ? 644 : 0, top: i < 2 ? 0 : 364, width: 636, height: 356, overflow: "hidden", transform: `translate(${dx * 660 * (1 - e)}px, ${dy * 380 * (1 - e)}px)` }}>
            <div style={{ width: W, height: H, transform: "scale(.5)", transformOrigin: "0 0" }}><OffthreadVideo src={arq(n + ".mp4")} startFrom={6} muted style={{ width: W, height: H }} /></div>
            <div style={{ ...TXT, position: "absolute", left: 18, bottom: 16, fontSize: 40, textShadow: contorno(4), color: [COR.sol, COR.rosa, COR.ceu, COR.grama][i] }}>{t}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** As duas telas de verdade da mesma partida online, no mesmo instante. */
const Online: React.FC = () => {
  const f = useCurrentFrame(), e = (d: number) => spring({ frame: f - d, fps: NOV_FPS, config: { damping: 14, stiffness: 150 } });
  const pisca = Math.floor(f / 6) % 3;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #2a1a44, ${COR.noite} 70%)` }}>
      <div style={{ position: "absolute", left: 50, top: 150, width: 700, border: "12px solid #1c1826", outline: "4px solid #050403", transform: `translateX(${-800 * (1 - e(0))}px) rotate(-1.5deg)` }}>
        <Img src={arq("online-pc.png")} style={{ width: "100%", display: "block" }} />
      </div>
      <div style={{ position: "absolute", right: 46, top: 330, width: 560, border: "14px solid #1c1826", borderLeftWidth: 30, borderRightWidth: 30, borderRadius: 30, outline: "4px solid #050403", overflow: "hidden", transform: `translateX(${800 * (1 - e(5))}px) rotate(2deg)` }}>
        <Img src={arq("online-celular.png")} style={{ width: "100%", display: "block" }} />
      </div>
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 770 + i * 34, top: 226, width: 20, height: 20, background: i === pisca ? COR.grama : "#3a3048" }} />)}
      <div style={{ ...TXT, position: "absolute", left: 60, top: 54, fontSize: 60, color: COR.grama, textShadow: contorno(4), transform: `scale(${interpolate(f, [0, 5], [1.5, 1], clamp)})`, transformOrigin: "0 50%" }}>NO ONLINE, OS DOIS VEEM</div>
    </AbsoluteFill>
  );
};

const Abertura: React.FC = () => {
  const f = useCurrentFrame(), b8 = q(8), k = interpolate(f, [q(2), q(2) + 5], [3, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: COR.noite, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 0.35, filter: "blur(3px)", transform: `scale(${1.1 + f / 900})` }}><OffthreadVideo src={arq("ombro.mp4")} muted startFrom={0} playbackRate={0.25} style={{ width: W, height: H }} /></AbsoluteFill>
      {/* faíscas subindo até a virada */}
      {Array.from({ length: 46 }, (_, i) => { const y = H + 20 - ((f * (3 + random("v" + i) * 6) + random("o" + i) * H) % (H + 40)); return <div key={i} style={{ position: "absolute", left: random("p" + i) * W, top: Math.round(y / 4) * 4, width: 4 + (i % 3) * 2, height: 4 + (i % 3) * 2, background: i % 4 ? COR.sol : COR.papel, opacity: Math.min(1, f / b8 + 0.2) }} />; })}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: treme(f, [[q(2) + 4, 16], [q(5) + 3, 10]]) }}>
        <Img src={arq("logo.png")} style={{ height: 370, imageRendering: "pixelated", opacity: f >= q(2) ? 1 : 0, transform: `scale(${k})`, marginTop: -90 }} />
        <div style={{ ...TXT, fontSize: 66, marginTop: 14, padding: "14px 30px 10px", background: COR.sol, color: "#1a0d00", boxShadow: "0 9px 0 #050403", opacity: f >= q(5) ? 1 : 0, transform: `scale(${interpolate(f, [q(5), q(5) + 4], [1.8, 1], clamp)}) rotate(-1.5deg)` }}>ATUALIZAÇÃO NOVA</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: COR.papel, opacity: interpolate(f, [b8 - 4, b8 - 1], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

const Fim: React.FC = () => {
  const f = useCurrentFrame(), k = interpolate(f, [0, 5], [2.4, 1], { ...clamp, easing: Easing.out(Easing.cubic) }), u = spring({ frame: f - q(2), fps: NOV_FPS, config: { damping: 12, stiffness: 170 } });
  return (
    <AbsoluteFill style={{ background: COR.noite, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 0.4 }}><OffthreadVideo src={arq("kabum.mp4")} muted playbackRate={0.4} style={{ width: W, height: H }} /></AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: treme(f, [[4, 18]]) }}>
        <Img src={arq("logo.png")} style={{ height: 390, imageRendering: "pixelated", transform: `scale(${k * (1 + Math.max(0, Math.sin((f / q(1)) * Math.PI)) * 0.012)})`, marginTop: -70 }} />
        <div style={{ ...TXT, fontSize: 60, marginTop: 6, textShadow: contorno(4), opacity: u, transform: `translateY(${60 * (1 - u)}px)` }}>JOGUE NO CELULAR OU NO PC</div>
        <div style={{ fontFamily: "Pixelzone", fontSize: 84, lineHeight: 0.8, color: "#1a0d00", background: COR.sol, padding: "12px 28px 8px", marginTop: 24, boxShadow: "0 8px 0 #050403", opacity: f > q(4) ? 1 : 0, transform: `scale(${interpolate(f, [q(4), q(4) + 4], [1.6, 1], clamp)})` }}>quebradaz.github.io/game</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [q(10) - 12, q(10)], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

// [batida de início, batida de fim, conteúdo, cor da troca]
type Bloco = [number, number, (dur: number) => React.ReactNode, string?];
const PORTA = (nome: string, txt: string, sub: string, n: string, cor: string, forte: [number, number][]) => (d: number) => <><Cena nome={nome} de={4} golpes={forte} vol={1.25} zoom={[1, 1.12]} /><Faixa n={n} txt={txt} sub={sub} cor={cor} dur={d} /></>;
const BLOCOS: Bloco[] = [
  [0, 8, () => <Abertura />],
  [8, 16, (d) => <><Cena nome="explosao" de={8} golpes={[[7, 16], [45, 22]]} vol={1.1} /><Sequence from={q(1)}><Faixa txt="EFEITOS, SONS E PORTAS" sub="Tudo novo na quebrada" dur={d - q(1)} /></Sequence></>, COR.papel],
  [16, 19, () => <Letreiro linhas={["4 JEITOS", "DE ABRIR", "A PORTA"]} cor={COR.sol} passo={q(0.75)} />],
  [19, 24, PORTA("mao", "NA MÃO", "Quando está tranquilo", "1", COR.sol, []), COR.sol],
  [24, 29, PORTA("chute", "NO CHUTE", "Com zumbi por perto", "2", COR.rosa, [[12, 16]]), COR.rosa],
  [29, 34, PORTA("ombro", "NO OMBRO", "Quando você chega correndo", "3", COR.ceu, [[14, 18]]), COR.ceu],
  [34, 39, PORTA("ergue", "NO MUQUE", "Porta de aço, de baixo para cima", "4", COR.grama, []), COR.grama],
  [39, 44, () => <Quatro />],
  [44, 47, () => <Letreiro linhas={["EFEITO NOVO", "EM TUDO"]} cor={COR.rosa} passo={q(1)} />],
  [47, 55, (d) => <><Compara nome="explosao" dur={d} golpes={[[15, 14], [53, 20]]} /><Faixa txt="EXPLOSÃO" cor={COR.sol} dur={d} /></>, COR.rosa],
  [55, 60, (d) => <><Compara nome="fogo" dur={d} golpes={[]} /><Faixa txt="FOGO" cor={COR.rosa} dur={d} /></>, COR.sol],
  [60, 72, (d) => <><Cena nome="armas" golpes={[[7, 5], [20, 5], [79, 9], [92, 9], [115, 12], [128, 12]]} vol={0.9} /><Faixa txt="CADA ARMA COM SEU CLARÃO" cor={COR.ceu} dur={d} /></>, COR.ceu],
  [72, 80, (d) => <><Cena nome="golpe" golpes={[[11, 10], [46, 12], [78, 16]]} /><Faixa txt="CHUTE, FACÃO E KATANA" cor={COR.sol} dur={d} /></>, COR.sol],
  [80, 83, () => <Letreiro linhas={["33 SONS", "NOVOS"]} cor={COR.grama} passo={q(1)} tam={150} />],
  [83, 88, (d) => <><Cena nome="chuteaco" de={4} golpes={[[12, 16]]} vol={1.25} /><Onda nome="chuteaco" de={4} nomes={["PORTA", "LATA", "CHUTE"]} dur={d} /></>, COR.grama],
  [88, 93, (d) => <><Cena nome="estado" vol={1.5} /><Onda nome="estado" nomes={["FOGO PEGANDO", "VENENO"]} dur={d} /><Faixa txt="QUEIMOU, ENVENENOU" cor={COR.rosa} dur={d} /></>, COR.rosa],
  [93, 97, (d) => <><Cena nome="bebida" golpes={[[6, 5]]} vol={1.3} foco="50% 80%" /><Faixa txt="BEBIDA" sub="Cada uma na sua cor" cor={COR.ceu} dur={d} /></>, COR.ceu],
  [97, 101, (d) => <><Cena nome="seringa" golpes={[[6, 5]]} vol={1.3} foco="50% 80%" /><Faixa txt="SERINGA" cor={COR.rosa} dur={d} /></>, COR.rosa],
  [101, 105, (d) => <><Cena nome="upgrade" golpes={[[7, 12]]} vol={1.3} foco="50% 80%" /><Faixa txt="ARMA EVOLUÍDA" cor={COR.sol} dur={d} /></>, COR.sol],
  [105, 112, (d) => <><Cena nome="chefe" golpes={[[7, 18], [16, 10]]} vol={1.2} /><Faixa txt="CHEFE DERROTADO" sub="Com direito a fogos" cor={COR.sol} dur={d} /></>, COR.papel],
  [112, 118, () => <Online />, COR.grama],
  [118, 128, () => <Fim />, COR.sol],
];

export const Novidades: React.FC = () => (
  <AbsoluteFill style={{ background: COR.noite, imageRendering: "pixelated" }}>
    <Fontes />
    <Audio src={arq("trilha.mp3")} startFrom={TRILHA_DE} volume={(f) => interpolate(f, [0, 8, NOV_DUR - 45, NOV_DUR - 4], [0, 0.55, 0.55, 0], clamp)} />
    {BLOCOS.map(([a, b, no, cor], i) => (
      <Sequence key={i} from={q(a)} durationInFrames={q(b) - q(a)}>
        {no(q(b) - q(a))}
        {cor && <Corte cor={cor} />}
      </Sequence>
    ))}
  </AbsoluteFill>
);
