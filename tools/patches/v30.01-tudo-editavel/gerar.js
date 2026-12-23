// Lê os 43 cômodos prontos do jogo, separa cada desenho em peças (carro, placa, muro...) e grava pecas.json.
// Só precisa rodar de novo se o desenho de um cômodo pronto mudar. Os ids não podem mudar: mapas salvos usam.
// Uso: node tools/patches/v30.01-tudo-editavel/gerar.js index.html   (o index antes deste patch)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { instrumenta } = require('./instrumenta.js');
const F = path.resolve(process.argv[2]), ROOT = path.dirname(F);
// parede e chão do cômodo: ficam no fundo, que repete quando o cômodo cresce
const BASE = /^(ground|shell|backdrop|seaBack|farParasols|haze|ridge|arcosBack|P\.grime|drain)$/;
const NOME={houseBox:"Casa",acBox:"Ar-condicionado",acUnit:"Ar-condicionado",antenna:"Antena",rollDoor:"Porta de aço",pixo:"Pixo",poster2:"Cartaz",sticker:"Adesivo",lampPole:"Poste",hangingWires:"Fiação",busStop:"Ponto de ônibus",orelhao:"Orelhão",clothesline:"Varal",muro:"Muro",graffitiBlob:"Grafite",tree:"Árvore",grass:"Mato",plaza:"Cadeira de plástico",dominoTable:"Mesa de dominó",swing:"Balanço",bulbs:"Luzinhas",shelfBottles:"Prateleira de garrafas",hangingBulb:"Lâmpada",crateStack:"Engradados",freezer:"Freezer",neonSign:"Neon",tube:"Lâmpada fluorescente",poolTable:"Sinuca",fan:"Ventilador de teto",chalkMenu:"Lousa",rebar:"Vergalhões",waterTank:"Caixa d'água",parabolica:"Parabólica",churrasqueira:"Churrasqueira",plasticTable:"Mesa de plástico",plasticChair:"Cadeira de plástico",speakerBox:"Caixa de som",beachChair:"Cadeira de praia",ledStrip:"Fita de LED",mirrorBall:"Globo",barStool:"Banqueta",lSofa:"Sofá",lowTable:"Mesa baixa",narguile:"Narguilé",speakerStack:"Caixas de som",winCut:"Janela",pipes:"Canos",steelShelf:"Estante",pallet:"Palete",fardo:"Fardo",garrafao:"Garrafão",generator:"Gerador",cardboard:"Caixa de papelão",desk:"Mesa",leaves:"Folhagem",backDoor:"Porta",shards:"Cacos no muro",razor:"Arame farpado",tanque:"Tanque",dogHouse:"Casinha de cachorro",botijao:"Botijão",bricksPile:"Tijolos",wheelbarrow:"Carrinho de mão",paintCanPlant:"Planta na lata",spikeFence:"Grade de ferro",totem:"Placa do lava-rápido",priceBoard:"Tabela de preços",car:"Carro",canopy:"Cobertura",tires:"Pneus",cone:"Cone",foamCar:"Carro na ducha",hangHose:"Mangueira",karcher:"Lavadora",bucket:"Balde",squeegee:"Rodo",box3:"Armário",jerryShelf:"Prateleira de galões",frame:"Quadro",keyBoard:"Quadro de chaves",crt:"TV",cooler:"Bebedouro",whiteboard:"Quadro branco",pcDesk:"Mesa com computador",officeChair:"Cadeira de escritório",arquivo:"Arquivo",cofre:"Cofre",plantPot:"Vaso",compressor:"Compressor",washer:"Máquina de lavar",towels:"Toalhas",tireRack:"Rack de pneus",pegboard:"Ferramentas",workbench:"Bancada",wallCab:"Armário de parede",sinkCab:"Pia",stove:"Fogão",fridge:"Geladeira",kitchenTable:"Mesa de cozinha",woodChair:"Cadeira",rug:"Tapete",sofa:"Sofá",floorFan:"Ventilador",clock:"Relógio",bed:"Cama",wardrobe:"Guarda-roupa",inflatablePool:"Piscina",tarpCar:"Carro coberto",awning:"Toldo",moto:"Moto",tent:"Barraca",grill:"Churrasqueira",isopor:"Isopor",popcorn:"Pipoqueiro",flags:"Bandeirinhas",chain:"Alambrado",scoreboard:"Placar",scoreBoard:"Placar",bleachers:"Arquibancada",bumbo:"Bumbo",flagBanner:"Bandeirão",floodlight:"Refletor",floodCopa:"Refletor",goal:"Gol",locker:"Armários",shower:"Chuveiro",mirror:"Espelho",teamShield:"Escudo do time",jersey:"Camisa",trophyCase:"Troféus",longTable:"Mesa comprida",woodFence:"Cerca de madeira",bambooGoal:"Gol de bambu",kiteOnWire:"Pipa no fio",archSign:"Pórtico",tireBurn:"Pneu queimando",flippedCar:"Carro capotado",tape:"Faixa de isolamento",alleyMouth:"Beco",burnedCar:"Carro queimado",ambulante:"Ambulante",litter:"Lixo no chão",paredao:"Paredão",lightTower:"Torre de luz",jukebox:"Jukebox",escadaria:"Escadaria",trashBags:"Sacos de lixo",vagonete:"Trem",arcade:"Arco",archFill:"Arco",lambrequim:"Lambrequim",bilheteria:"Bilheteria",placa:"Placa",bench:"Banco",vine:"Cipó",bananeira:"Bananeira",rockWall:"Paredão de pedra",toca:"Toca",trailMouth:"Boca da trilha",lampiao:"Lampião",macaco:"Macaco",fern:"Samambaia",cloud:"Neblina",polyFill:"Morro",balust:"Balaustrada",luneta:"Luneta",globeLamp:"Luminária",palm:"Palmeira",vitral:"Vitral",crossMark:"Cruz",vela:"Vela",pew:"Banco de igreja",woodSteps:"Degraus",tiersDraw:"Escadaria",seaWindow:"Janela para o mar",pilaster:"Coluna",star:"Estrela",reception:"Balcão da recepção",chandelier:"Lustre",elevator:"Elevador",luggage:"Malas",pottedPalm:"Palmeira no vaso",slab:"Laje",kiosk:"Quiosque",terrace:"Deck",lampCopa:"Poste",infoBoard:"Painel",banca:"Banca",bikeC:"Bicicleta",bikeRack:"Bicicletário",parkBench:"Banco",coconutCart:"Carrinho de coco",booth:"Guarita",mateMan:"Vendedor de mate",gunPosts:"Estacas",net:"Rede",refChair:"Cadeira do juiz",adBoards:"Placas de anúncio",ball:"Bola",lounger:"Espreguiçadeira",tentCopa:"Tenda",parasol:"Guarda-sol",lifeFlag:"Bandeira",sandcastle:"Castelo de areia",surfboard:"Prancha",cangaRack:"Cangas",hatch:"Escotilha",lpFacade:"Casarão",lpNeon:"Neon",lpTableSet:"Mesa de bar",lpLamp:"Poste da Lapa",catenary:"Cabos do bonde",deckTop:"Trilho do bonde",aqueduct:"Arcos da Lapa",gateTower:"Torre do portão",litWin:"Janela",mosaic:"Azulejos",oldDoor:"Porta antiga",lpWin:"Janela",instrument:"Instrumento",pandeiro:"Pandeiro",graffitiWord:"Grafite",hook:"Gancho",capivara:"Capivara"};
// peça grande de trás: placa e detalhe desenhados em cima dela continuam sendo peças à parte
const FACH = /^(houseBox|muro|lpFacade|canopy|rockWall|aqueduct|spikeFence|chain|woodFence|terrace|kiosk|tiersDraw|bleachers|tent|slab|clothesline|bulbs|flags|hangingWires|shell)$/;
const PRIM = (f) => !f || !NOME[f];
/** A função que dá nome ao comando: a primeira que não é retângulo, linha ou texto. */
function fnDe(t) { const m = [...t.matchAll(/(?<![\w.])([a-zA-Z_]\w*(?:\.\w+)?)\(c\b/g)].map((q) => q[1]); return m.find((q) => NOME[q] || BASE.test(q) && !/^P/.test(q)) || m[0] || ''; }
const uni = (a, b) => { const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]); return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y]; };
const inter = (a, b, g = 0) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) + g) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) + g);
// peças que acendem: a luz do cômodo gruda nelas e anda junto
const ACENDE = /^(Poste|Lâmpada|Neon|Refletor|Luminária|Lustre|Lampião|Vela|TV|Jukebox|Globo|Luzinhas|Placa|Placar|Tabela|Freezer|Torre|Fita|Orelhão|Ponto|Quiosque|Painel|Churrasqueira|Pneu|Mesa com|Pipoqueiro|Ambulante|Barraca|Janela|Guarita|Elevador)/;
// fogo que o cômodo desenhava à parte, por cima de tudo: vira a peça de fogo do criador
const FOGO = { entrada: [[62, 308]], ruabaile: [[150, 282], [62, 264]], viela: [[262, 294]] };
// cômodos em que o parapeito é parte do desenho: fica como peça, e o andar vai sem corrimão
const PARAPEITO = /^(lp_sobrado|cp_posto)$/;
const MAT = { metal: 'metal', led: 'metal', concrete: 'laje' };

function agrupa(z, q, txt) {
  const W = q.w, up = q.up && q.up.x1 > q.up.x0 ? q.up : null, base = [], grupos = [];
  let fora = 0, mat = 'laje';
  for (const parte of ['draw', 'fg']) {
    if (!q[parte]) continue;
    const T = txt[parte] || { 0: 'lowMist(c)' }, porN = {}, feito = new Set(), L = [];
    for (const l of q[parte]) { const n = l.k.split('.')[0]; (porN[n] = porN[n] || []).push(l); }
    for (const l of q[parte]) {
      const n = l.k.split('.')[0];
      if (feito.has(n)) continue;
      feito.add(n);
      const A = porN[n], t = T[n] || '', f = fnDe(t), um = (M) => ({ k: M.map((m) => m.k), b: M.map((m) => m.b).reduce(uni), f, t, vao: M.map((m) => m.vao).find(Boolean) });
      // for de risquinhos (grade, ripa, estrela) é uma peça só; for de coisas grandes (três lâmpadas, dois carros) são várias
      const junto = A.length > 1 && (A.length > 14 || /^(P\.|T$)/.test(f) && A.filter((m) => m.b[2] >= 14 && m.b[3] >= 10).length < A.length * 0.6 || !f || /^(grass|puddle|litter|vine|fern|leaves|star|slab|lambrequim|archFill|cloud)$/.test(f) && A.length > 5);
      if (junto) L.push(Object.assign(um(A), { k: [n + '*'] })); else for (const m of A) L.push(um([m]));
    }
    let cur = null;
    for (const l of L) {
      const prim = PRIM(l.f), b = l.b, largo = b[2] >= W * 0.8;
      const noAndar = up && (/^(drawStair|zoneSlab)$/.test(l.f) || (prim && !PARAPEITO.test(z) || l.f === 'slab') && b[1] >= q.UP - 26 && b[1] + b[3] <= q.UP + 16 && b[2] > (up.x1 - up.x0) * 0.55 && b[0] >= up.x0 - 12 && b[0] + b[2] <= up.x1 + 12);
      const ms = /drawStair\(c, R, r, "(\w+)"/.exec(l.t);
      if (ms) mat = MAT[ms[1]] || 'laje';
      if (l.f === 'drawStair' || noAndar || parte === 'fg' && !PARAPEITO.test(z) && prim && up && b[2] > (up.x1 - up.x0) * 0.55 && b[1] >= q.UP - 34 && b[1] <= q.UP + 12) { fora++; cur = null; continue; } // vira andar e escada de verdade
      if (parte === 'fg' && l.t.startsWith('lowMist')) continue;
      if (parte === 'draw' && (BASE.test(l.f) || z === 'cr_capela' && l.k[0] === '1' || prim && largo && !PARAPEITO.test(z + (b[1] < q.UP - 30 ? '-' : '')) && !/^(T|P\.wire)$/.test(l.f) && !l.vao)) { base.push(...l.k); cur = null; continue; }
      if (cur && cur.parte === parte) {
        const a = cur.b, cont = inter(a, b) / (b[2] * b[3]), u = uni(a, b);
        const junta = prim && (cur.prim ? inter(a, b, 3) > 0 && u[2] <= Math.max(230, a[2] + 4) && !(a[2] > W * 0.5 && a[3] < 8) : !FACH.test(cur.f) && cont > 0.85 && (a[2] < 130 || l.f === 'T')) || !prim && cur.prim && inter(a, b) / (a[2] * a[3]) > 0.9 && a[2] * a[3] < 2500 && !FACH.test(l.f);
        if (junta) { cur.k.push(...l.k); cur.b = u; cur.t += ' ' + l.t; cur.vao = cur.vao || l.vao; if (!prim && cur.prim) { cur.f = l.f; cur.prim = false; } continue; }
      }
      grupos.push(cur = { parte, k: [...l.k], b, f: l.f, prim, t: l.t, vao: l.vao });
    }
  }
  const { G0, WB, UP } = q, pecas = grupos.map((g) => {
    const s = [...g.t.matchAll(/T\(c, "([^"]{2,})"/g)].map((m) => m[1].trim()).filter(Boolean), [x, y, w, h] = g.b, pe = y + h, o = {};
    const nome = !g.prim ? NOME[g.f] : s.length ? 'Placa ' + s[0].replace(/\s+/g, ' ').slice(0, 24) : /P\.wire/.test(g.t) ? 'Fio' : /P\.bricks/.test(g.t) ? 'Parede de tijolo' : /P\.tiles/.test(g.t) ? 'Azulejos' : /puddle/.test(g.t) ? 'Poça' : w > h * 12 ? 'Barra' : h > w * 8 ? 'Haste' : 'Detalhe do cenário';
    const andar = up && Math.abs(pe - UP) <= 3 && x + w / 2 >= up.x0 && x + w / 2 <= up.x1;
    if (g.parte === 'fg') o.fg = 1;
    if (pe >= WB - 2 || andar) { o.tp = FACH.test(g.f) || w >= 180 && h >= 100 ? 'atras' : 'chao'; if (pe > G0) o.pe = pe - G0; } else o.tp = 'parede';
    if (w >= W * 0.8) o.rep = 1; // vai de ponta a ponta: repete quando estica
    if (g.vao) o.vao = [g.vao[0] - x, g.vao[1] - y, g.vao[2], g.vao[3]];
    return [z + '-' + (g.parte === 'fg' ? 'f' : '') + g.k[0].replace('.', '_').replace('*', ''), nome, g.k, x, y, w, h, o];
  });
  // onde se pisa: em cima da peça que tem aquele degrau; sem peça, uma plataforma sem desenho
  const itens = [], plats = (q.plats || []).slice(), solta = (p) => itens.push({ k: 'plat', t: 'laje', inv: 1, x: (p[0] + p[1]) / 2, y: p[2], w: Math.max(20, p[1] - p[0]) });
  // o andar tem a largura, a cor e o corrimão da laje do desenho (a escada abre o vão sozinha)
  const lido = Object.values(txt.draw).join(' '), sl = /zoneSlab\(c, R, X(?: \+ (\d+))?, X \+ (w\w*|\d+), "(#\w+)"/.exec(lido), px = sl ? [+sl[1] || 0, +sl[2] || W] : up ? [up.x0, up.x1] : 0;
  const pau = z === 'cr_capela' || /P\.r\(c, X[^;]*UP - 2\d, \d+, [23], "#(6a4a2a|5a3a22)"/.test(lido + ' ' + Object.values(txt.fg || {}).join(' '));
  if (z === 'cr_capela') mat = 'madeira';
  if (up && fora) itens.push(Object.assign({ k: 'piso', t: mat, x: (px[0] + px[1]) / 2, y: UP, w: px[1] - px[0], grade: PARAPEITO.test(z) ? '' : pau ? 'madeira' : q.fg || q.out ? 'ferro' : '' }, sl ? { cor: sl[3] } : null));
  else if (q.up) plats.push(up ? [up.x0, up.x1, UP] : [q.up.x0 - 15, q.up.x0 + 5, UP]);
  if (q.stair) { const s = q.stair, e = { k: 'escada', t: mat, x: (s.foot + s.top) / 2, y: UP, w: Math.abs(s.top - s.foot), lado: s.top > s.foot ? 'dir' : 'esq', grade: 'ferro' }; if (!fora) e.inv = 1; itens.push(e); }
  for (const p of plats) {
    const g = pecas.filter((e) => !e[7].fg && Math.min(p[1], e[3] + e[5]) - Math.max(p[0], e[3]) >= (p[1] - p[0]) * 0.7 && p[2] >= e[4] - 3 && p[2] <= e[4] + Math.min(e[6], 110)).sort((a, b) => a[5] * a[6] - b[5] * b[6])[0];
    if (g) (g[7].pisa = g[7].pisa || []).push([p[0] - g[3], p[1] - g[3], p[2] - g[4]]); else solta(p);
  }
  // cada luz fica na peça que acende; sem peça, vira um brilho solto
  for (const l of q.lights) {
    const g = pecas.filter((e) => !e[7].luz && e[7].tp !== 'atras' && !e[7].rep && ACENDE.test(e[1]) && l.x >= e[3] - 14 && l.x <= e[3] + e[5] + 14 && l.y >= e[4] - 8 && l.y <= e[4] + e[6] + 14 && e[5] < 200).sort((a, b) => a[5] * a[6] - b[5] * b[6])[0];
    if (g) g[7].luz = [Math.round(l.x - g[3] - g[5] / 2), Math.round(l.y - g[4]), l.r, l.c, l.i, l.fl || '', l.neon ? 1 : 0];
    else itens.push({ k: 'luz', t: 'brilho', x: l.x, y: l.y, r: l.r, cor: l.c, f: Math.round(l.i / 0.85 * 100) });
  }
  for (const [x, y] of FOGO[z] || []) itens.push({ k: 'obj', t: 'v-fogo', x, y });
  return { b: base, cor: q.cor, mov: q.fx && !FOGO[z] ? 1 : 0, g: pecas, i: itens };
}

(async () => {
  const r = instrumenta(fs.readFileSync(F, 'utf8')), html = r.src.replace('const ZONES = {};', () => 'const ZONES = {};\n' + fs.readFileSync(path.join(__dirname, 'solta.js'), 'utf8'));
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (q) => { const u = new URL(q.request().url()), f = path.join(ROOT, decodeURIComponent(u.pathname)); if (u.hostname !== 'localhost') return q.fulfill({ status: 404, body: '' }); return u.pathname === '/' ? q.fulfill({ body: html, contentType: 'text/html' }) : fs.existsSync(f) && fs.statSync(f).isFile() ? q.fulfill({ body: fs.readFileSync(f) }) : q.fulfill({ status: 404, body: '' }); });
  const p = await ctx.newPage(), out = {};
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://localhost/?mapas');
  await p.waitForFunction(() => window.MAPA && MAPA.editor.E.on && INK.ok, null, { timeout: 60000 });
  for (const z of await p.evaluate(() => Object.keys(MAPA.PRONTOS))) {
    const q = await p.evaluate((z) => {
      const Z = ZONES[z], C = SOLTA.comodo(z), M = SOLTA.M, res = { fx: Z.fx ? 1 : 0, w: Z.w, out: Z.out ? 1 : 0, up: Z.up, stair: Z.stair, plats: Z.plats, lights: Z.lights || [], UP, G0, WB };
      DRAW_PERIOD = 'noite';
      for (const parte of ['draw', 'fg']) {
        if (!Z[parte]) continue;
        const [f] = SOLTA.folha(z), W = f.width, H = f.height, s = mkCanvas(W, H)[0].getContext('2d', { willReadFrequently: true }), L = [];
        s.translate(M - C.r.x0, 0);
        let ant = null, vao = null, pend = null;
        const limpa = s.clearRect.bind(s);
        s.clearRect = (x, y, w, h) => { vao = [x - C.r.x0, y, w, h]; limpa(x, y, w, h); };
        const guarda = () => {
          if (ant == null) return;
          const d = s.getImageData(0, 0, W, H).data;
          let a = W, b = -1, t = H, u = 0;
          for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 8) { if (i < a) a = i; if (i > b) b = i; if (j < t) t = j; if (j > u) u = j; }
          if (b >= 0) { L.push({ k: ant, b: [a - M, t, b - a + 1, u - t + 1], vao }); s.save(); s.setTransform(1, 0, 0, 1, 0, 0); limpa(0, 0, W, H); s.restore(); } else if (vao) L.push({ k: ant, b: vao, vao });
          vao = null;
        };
        SOLTA.roda(z, parte, (k) => { guarda(); ant = k; return s; });
        guarda();
        res[parte] = L;
      }
      const [oc, ox] = SOLTA.folha(z); SOLTA.roda(z, 'draw', () => ox);
      const d = ox.getImageData(M, WB + 2, Z.w, 5).data, V = [[], [], []];
      for (let i = 0; i < d.length; i += 8) if (d[i + 3] > 200) for (let k = 0; k < 3; k++) V[k].push(d[i + k]);
      res.cor = '#' + V.map((q) => (q.sort((a, b) => a - b)[q.length >> 1] || 110).toString(16).padStart(2, '0')).join('');
      return res;
    }, z);
    out[z] = agrupa(z, q, r.zonas[z]);
  }
  await b.close();
  fs.writeFileSync(path.join(__dirname, 'pecas.json'), '{\n' + Object.entries(out).map(([z, q]) => JSON.stringify(z) + ':' + JSON.stringify(q)).join(',\n') + '\n}\n');
  console.log(Object.keys(out).length + ' cômodos, ' + Object.values(out).reduce((n, q) => n + q.g.length, 0) + ' peças');
})();
