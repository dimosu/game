// v29.98: LUZ NOVA (protótipo do Diego, PR #121) dentro do jogo, com botão em AJUSTES. Ligada no PC, desligada no celular.
// Roda depois da v29.97 (cinto). Uso: node tools/patches/v29.98-luz.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.98', D = path.join(__dirname, 'v29.98-luz');
let s = fs.readFileSync(F, 'utf8');
const le = (f) => fs.readFileSync(path.join(D, f), 'utf8');
const rep = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`esperava 1 ocorrência, achei ${n}: ${a.slice(0, 80)}`);
  s = s.replace(a, () => b);
};
const antes = (a, t) => rep(a, t + a), depois = (a, t) => rep(a, a + t);
if (s.includes('window.LUZ3 =')) throw new Error('a luz nova já está neste index.html');

// ---------- marcas de vidro, espelho e lataria, logo onde o jogo desenha cada um
antes('    P.r(c, T2.pillar[0], H - 62,', '    if (!burnt) { VIDRO.lata(c, T2.body(H), T2.wh, T2.r, H - 13, H - 19); VIDRO.poli(c, gl, 0.6); }\n');
depois('  P.vgrad(c, x, y, w2, h, [inside, shade(inside, 0.18)]);\n', '  VIDRO.ret(c, x, y, w2, h, 0.3);\n');
depois('  P.vgrad(c, x, y, w2, h, ["#b9d4e0", "#6f8f9f"]);\n', '  VIDRO.ret(c, x, y, w2, h, 0.6);\n');
depois('  P.r(c, x + 4, yb - 62, 2, 54, "rgba(255,255,255,.4)");\n', '  VIDRO.ret(c, x + 4, yb - 62, 36, 54, 0.1);\n');
depois('  P.r(c, x + 19, yBase - 16, 4, 2, "#111");\n', '  VIDRO.ret(c, x + 7, yBase - 36, 28, 18, 0.1);\n');
depois('  c.fillRect(x + 8, top + 4, w2 - 16, 46);\n', '  VIDRO.ret(c, x + 8, top + 4, w2 - 16, 46, 0.16);\n');
depois('r(c, x, y + h - (h >> 2), w, h >> 2, shade(luz, -0.26));', ' VIDRO.ret(c, x, y, w, h, 0.1);');
depois('"#3e546e"); }\n', '    VIDRO.ret(c, x, y, w, h, 0.32);\n');
antes('if (liga() && j < H - 4) {', 'if (liga()) { VIDRO.ret(c, x + l + 3, by - bh - H + j, m - l - 5, 1, 0.55); VIDRO.ret(c, x + m + 1, by - bh - H + j, g - m - 4, 1, 0.55); } ');
antes('    for (let j = 0; j < H; j++) { const t = j / H', '    VIDRO.pinta(c, x + 6, by - bh, L - 12, bh);\n');
depois('r(c, x + l, by - bh - H + j, g - l, 1, k);', ' VIDRO.pinta(c, x + l, by - bh - H + j, g - l, 1);');
depois('Math.round(bh * 0.45) - 1, shade(k, -0.14));', ' VIDRO.pinta(c, x + 2, by - Math.round(bh * 0.45) + 1, L - 4, Math.round(bh * 0.45) - 5);');
depois('P.r(c, x + w2 - 1, y, 1, h, dd);\n', '  VIDRO.ret(c, x + 3, y + 20, w2 - 8, h - 26, 0.08);\n');
antes('    t.c = b;\n', '    b.__vid = t.c.__vid; // marca de vidro da luz nova\n');

// ---------- render(): um só para os dois visuais. LZ = luz nova ligada: V(camada, preso) troca a folha onde se desenha
const i0 = s.indexOf('function render() {\n'), i1 = s.indexOf('function drawParts(', i0);
let R = s.slice(i0, i1);
const r = (a, b) => { const n = R.split(a).length - 1; if (n !== 1) throw new Error(`render: esperava 1, achei ${n}: ${a}`); R = R.replace(a, () => b); };
const v = (a, i, t) => r(a, `  V(${i}, ${t});\n${a}`);
r('function render() {\n', `// v29.98: com a luz nova (LUZ3) a cena vai para 7 camadas: 0 céu, 1 fundo, 2 cenário, 3 gente e coisas, 4 frente,
// 5 o que brilha, 6 mira e texto. V(camada, t) escolhe a folha (t: 0 preso na tela, 1 no mundo, 2 na tela com tremor) e, com a
// luz nova desligada, não faz nada. Desenho novo: chamar V() antes, na camada certa.
function render() {
  try { cena(true); } catch (e) { if (!LUZ3.noQuadro) throw e; LUZ3.falhou(e); cena(false); }
}
function cena(luz) {
`);
r('  try { FXV.grab(g, S.camX); } catch (e) {}\n', `  const LZ = luz && LUZ3.comeca(camX, oy), V = LZ ? LUZ3.vai : () => {};
  if (!LZ) try { FXV.grab(g, S.camX); } catch (e) {}
`);
v('  if (m.fds) FUNDO.draw(g, L, m, camX); else SCN.draw(g, L, m, camX);\n', 1, 0);
v('  g.setTransform(1, 0, 0, 1, -camX, oy);\n  SAI.antes(g);\n', 2, 1);
v('  drawDynp(g);\n', 3, 1);
v('  COOP.drawTags(g);\n', 6, 1);
v('  if (window.ROJAO) ROJAO.draw(g);\n', 5, 1);
v('  drawNades(g);\n', 3, 1);
v('  drawTracers(g);\n', 5, 1);
v('  drawParts(g, camX);\n', 3, 1);
v('  FXP.draw(g, true);\n', 5, 1);
v('  g.setTransform(1, 0, 0, 1, 0, oy);\n  drawAmb(g, camX, false);\n', 3, 2);
v('  if (S.debugBars) drawSlotDebug(g);\n', 6, 1);
v('  drawTiles(g, L.fgT, camX);\n', 3, 1);
v('  drawDtx(g);\n', 6, 1);
v('  for (const pw of S.pows) {\n', 5, 1);
v('  g.setTransform(1, 0, 0, 1, 0, oy);\n  INK.frente(g, camX);\n', 4, 2);
r('  if (m.criador) MAPA.drawFrentes(g, camX);\n  g.setTransform(1, 0, 0, 1, 0, 0);\n  lights(g, m, L, camX);\n', `  V(3, 2);
  if (m.criador) MAPA.drawFrentes(g, camX);
  V(5, 0);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (!LZ) lights(g, m, L, camX);
`);
r('  FXV.ground(g, m, camX);\n', '  V(2, 0);\n  if (LZ) TEMPO.sombras(g, m, camX); else FXV.ground(g, m, camX);\n');
v('  LUZ.raios(g, camX);\n', 5, 1);
v('  if (QFX.parallax()) drawFront(g, L, camX);\n', 4, 0);
r('  FXV.post(g);\n', '  if (!LZ) FXV.post(g);\n  V(6, 0);\n');
r('  if (low !== cv) {\n', '  if (LZ) return LUZ3.fecha(m, L);\n  if (low !== cv) {\n');
s = s.slice(0, i0) + R + s.slice(i1);

// ---------- pesou: a luz sai antes de a qualidade baixar
depois('  FPSW.ema = lerp(FPSW.ema, 1 / rdt, 0.06);\n', '  if (LUZ3.vigia(rdt)) { FPSW.low = 0; return; }\n');
// fora da partida a tela da luz some
antes('    if (S.mode === "pause" && S.pauseDrawn && !ONL.live()) {\n', '    if (S.mode !== "play" && S.mode !== "over" && S.mode !== "pause" && window.LUZ3) LUZ3.some();\n');

// ---------- AJUSTES e módulos
depois('    <p class="segNote" id="qualNote"></p>\n', `    <p style="margin:6px 0 8px">Luz nova</p>
    <div class="seg" id="luzSeg"><button data-v="off">Desligada</button><button data-v="on">Ligada</button></div>
    <p class="segNote" id="luzNote"></p>
`);
antes('const cv = document.getElementById("game"), cx = cv.getContext("2d", { alpha: false });\n', le('vidro.js'));
const fim = '</script>\n</body>\n</html>';
rep(fim, '\n' + le('luz.js') + `document.head.insertAdjacentHTML("beforeend", "<style>#luz3{position:absolute;left:0;top:0;pointer-events:none}</style>");\nLUZ3.inicio();\n` + fim);
const de = s.match(/const QZ_VERSION\s*=\s*['"]([\d.]+)['"]/)[1];
s = s.replace(/(const QZ_VERSION\s*=\s*)['"][\d.]+['"]/, `$1'${V}'`).replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Luz nova no PC: postes, tiros e neon iluminam a rua, com sombra e reflexo. Liga e desliga em AJUSTES'");
fs.writeFileSync(F, s);
const W = path.join(path.dirname(path.resolve(F)), 'sw.js');
fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/qz-v[\d.]+/, 'qz-v' + V));
console.log('ok', de, '->', V);
