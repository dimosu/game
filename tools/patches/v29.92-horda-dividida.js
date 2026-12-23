// v29.92: no online a horda é dividida entre todos os jogadores.
// Antes, nascer e reciclar zumbi olhava só o anfitrião: quem estava longe dele via os zumbis sumirem da tela
// e eles voltavam perto do anfitrião. Agora (módulo TROPA, só vale para o anfitrião de uma partida online):
//  - cada zumbi novo nasce perto do grupo que tem menos zumbis por jogador;
//  - zumbi que está na tela de alguém nunca é reciclado, e o que é reciclado volta perto de quem ele caça;
//  - o convidado manda o pedaço do mapa que está vendo ("v" na mensagem "P");
//  - a janela por onde o zumbi reciclado volta (bar) também vai na foto da partida.
// Sozinho e com bots nada muda.
// Uso: node tools/patches/v29.92-horda-dividida.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.92';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b, n0 = 1) => { const n = s.split(a).length - 1; if (n !== n0) throw new Error('esperava ' + n0 + ' ocorrência(s) (' + n + '): ' + a.slice(0, 200)); s = s.split(a).join(b); };

rep(`function spawnCands(relax = 0) {
  const m = M(), p = S.player, C = CONFIG.spawn, cx0 = S.cam.x - C.viewMargin, cx1 = S.cam.x + VW + C.viewMargin;`,
`/** v29.92: a tropa no online. Diz para perto de quem o próximo zumbi vai e se alguém está vendo um ponto do mapa. */
const TROPA = {
  /** Só o anfitrião de uma partida online decide pela tropa; sozinho e com bots vale só o S.player. */
  on() { return ONL.live() && ONL.host() && !!S.players && S.players.length > 1; },
  /** Quem está de pé. Ninguém de pé: quem ainda não saiu da partida. */
  pe() {
    const L = S.players.filter((a) => !a.dead && !a.out && !a.gone), P = L.filter((a) => !(a.down > 0));
    return P.length ? P : L.length ? L : [S.player];
  },
  /** Pedaços do mapa na tela de cada um: [início, fim]. Versão antiga não manda a câmera: vale uma tela em volta dele. */
  telas() {
    const T = [[S.cam.x, S.cam.x + VW]];
    for (const b of S.bots || []) {
      if (b.gone) continue;
      if (b.vista) T.push([b.vista[0], b.vista[0] + b.vista[1]]);
      else if (!b.out) T.push([b.x - VW / 2, b.x + VW / 2]);
    }
    return T;
  },
  /** O ponto x aparece na tela de alguém? */
  ve(x, m = 48) { return this.telas().some((t) => x > t[0] - m && x < t[1] + m); },
  /** Distância do jogador de pé mais perto, na mesma conta dos lugares de nascer. */
  perto(x, y) { return Math.min(...this.pe().map((a) => Math.abs(x - a.x) + Math.abs(y - a.y) * 1.5)); },
  /** Jogador que recebe o próximo zumbi: alguém do grupo com menos zumbis vivos por pessoa. Junto = a menos de uma tela. */
  foco() {
    const L = this.pe();
    if (L.length < 2) return L[0];
    const G = [];
    for (const a of L.slice().sort((a, b) => a.x - b.x)) {
      const g = G[G.length - 1];
      if (g && a.x - g.L[g.L.length - 1].x < VW * CONFIG.spawn.junto) g.L.push(a);
      else G.push({ L: [a], n: 0 });
    }
    for (const z of S.zs) {
      if (z.state === "dead" || z.boss || z.tec) continue;
      const t = zTarget(z), g = G.find((q) => q.L.includes(t));
      if (g) g.n++;
    }
    const min = Math.min(...G.map((g) => g.n / g.L.length));
    return pick(G.filter((g) => g.n / g.L.length <= min).flatMap((g) => g.L));
  }
};
/** Alguém está vendo este ponto? No online conta a tela de todos. */
function telaDeAlguem(x, y) {
  return TROPA.on() ? TROPA.ve(x) : onScreen(x, y);
}
function spawnCands(relax = 0, p = S.player) {
  const m = M(), C = CONFIG.spawn, on = TROPA.on(), T = on ? TROPA.telas() : [[S.cam.x, S.cam.x + VW]];`);
rep(`    const q = spawnPos(s), d = Math.abs(q.x - p.x) + Math.abs(q.y - p.y) * 1.5;
    if (relax < 2 && d < C.minDist) return false;
    if (relax < 1 && s.open !== "roof" && q.x > cx0 && q.x < cx1 && !`,
`    const q = spawnPos(s), d = on ? TROPA.perto(q.x, q.y) : Math.abs(q.x - p.x) + Math.abs(q.y - p.y) * 1.5;
    if (relax < 2 && d < C.minDist) return false;
    if (relax < 1 && s.open !== "roof" && T.some((t) => q.x > t[0] - C.viewMargin && q.x < t[1] + C.viewMargin) && !`);
rep(`function chooseSpawn() {
  const p = S.player, C = CONFIG.spawn;
  let c = spawnCands(0);
  if (!c.length) c = spawnCands(1);
  if (!c.length) c = spawnCands(2);
  S.spRecent = S.spRecent || {};
  S.spN = (S.spN || 0) + 1;`,
`function chooseSpawn() {
  // conta: de quantos em quantos zumbis vem um pela janela mais perto; no online cada jogador tem a sua
  const on = TROPA.on(), p = on ? TROPA.foco() : S.player, C = CONFIG.spawn, conta = on ? p : S;
  let c = spawnCands(0, p);
  if (!c.length) c = spawnCands(1, p);
  if (!c.length) c = spawnCands(2, p);
  S.spRecent = S.spRecent || {};
  conta.spN = (conta.spN || 0) + 1;`);
rep(`C.nearestEvery && S.spN % C.nearestEvery === 0`, `C.nearestEvery && conta.spN % C.nearestEvery === 0`);
rep(`function nearestSpawn() {
  const p = S.player;
  let c = spawnCands(0);
  if (!c.length) c = spawnCands(1);
  if (!c.length) c = spawnCands(2);`,
`function nearestSpawn(p = S.player) {
  let c = spawnCands(0, p);
  if (!c.length) c = spawnCands(1, p);
  if (!c.length) c = spawnCands(2, p);`);
rep(`windowBias: 3, nearestEvery: 3, windowOnScreen: true }`, `windowBias: 3, nearestEvery: 3, windowOnScreen: true, junto: 0.9 }`);

// quem chega andando do fundo: vale a tela de qualquer jogador
rep(`    if (onScreen(z.x, z.y)) z.emerge = CHEGA;`, `    if (telaDeAlguem(z.x, z.y)) z.emerge = CHEGA;`);
rep(`        if (!sp.open && onScreen(z.x, z.y)) z.emerge = CHEGA;`, `        if (!sp.open && telaDeAlguem(z.x, z.y)) z.emerge = CHEGA;`);
rep(`    if (!sp.open && onScreen(o.x, o.y)) o.emerge = CHEGA;`, `    if (!sp.open && telaDeAlguem(o.x, o.y)) o.emerge = CHEGA;`, 2);

// reciclar zumbi perdido
rep(`  const p = S.player, C = CONFIG.stuck;
  if (!p || p.dead || z.state !== "in" || z.lab || z.emerge > 0 || z.dropIn) return false;
  if (onScreen(z.x, z.y)) {`,
`  // no online: mede até quem ele caça, e só recicla o que não está na tela de ninguém
  const on = TROPA.on(), p = on ? zTarget(z) : S.player, C = CONFIG.stuck;
  if (!p || p.dead || z.state !== "in" || z.lab || z.emerge > 0 || z.dropIn) return false;
  if (on && z.stP !== p) {
    z.stP = p;
    z.bestD = void 0;
  }
  if (telaDeAlguem(z.x, z.y) || p.gen && on && Math.abs(p.x - z.x) < 90) {`);
rep(`far = Math.abs(p.x - z.x) > VW * C.farScreens;`, `far = (on ? TROPA.pe() : [p]).every((a) => Math.abs(a.x - z.x) > VW * C.farScreens);`);
rep(`  const sp = nearestSpawn();
  if (!sp) return false;
  const q = spawnPos(sp);
  if (onScreen(q.x, q.y, 24)) return false;`,
`  const sp = nearestSpawn(on && (p.gen || p.out || p.down > 0) ? TROPA.foco() : p);
  if (!sp) return false;
  const q = spawnPos(sp);
  if (on ? TROPA.ve(q.x, 24) : onScreen(q.x, q.y, 24)) return false;`);

// rede: a câmera do convidado vai com a posição dele, e a janela do zumbi vai na foto
rep(`d: { a: actorOut(S.player, st.me), sh: myShots() } }, true);`, `d: { a: actorOut(S.player, st.me), sh: myShots(), v: [Math.round(S.cam.x), Math.round(VW)] } }, true);`);
rep(`    if (d.a) actorIn(b, d.a);
    if (d.sh && d.sh.length)`, `    if (d.a) actorIn(b, d.a);
    if (Array.isArray(d.v) && Number.isFinite(d.v[0]) && d.v[1] > 0) b.vista = [d.v[0], Math.min(d.v[1], 2000)];
    if (d.sh && d.sh.length)`);
// sempre no fim da lista: aparelho com versão antiga ignora o campo que não conhece
rep(`"tell", "dir", "dx0"];`, `"tell", "dir", "dx0", "bar"];`);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='No online os zumbis se dividem entre todos e não somem mais de perto de quem está longe do anfitrião'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
