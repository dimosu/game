// QA da v29.67: efeitos em sprite (FXP). Provoca cada efeito numa partida de verdade, confere que o sprite tocou e tira prints.
// Uso: node tools/qa/efeitos.js <pasta-saida> [--celular]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const V = process.argv.slice(2), CEL = V.includes('--celular'), HTML = path.resolve(__dirname, '../../index.html'), ROOT = path.dirname(HTML), OUT = V[0] || 'out', N = CEL ? 'celular-' : 'pc-';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } });
  let bad = 0, semAtlas = false;
  const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1 })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile() || (semAtlas && /efeitos\.webp/.test(f))) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }[path.extname(f)] });
  });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log('ERRO de página', e.message, (e.stack || '').split('\n')[1]); });
  const abre = async () => {
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForFunction(() => window.MAPA && INK.ok && window.ARM && ARM.ok && ARTIMG.noite && ARTIMG.noite.width, null, { timeout: 30000 });
    await p.waitForTimeout(1000);
    await p.evaluate(() => { try { acctHome(); } catch (e) {} SAVE.push = () => {}; NET.startRun = () => Promise.resolve(null); S.mi = 0; S.period = 'noite'; S.matchSeed = 4242; startGame(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await p.evaluate(() => { hurtPlayer = ((h) => function (d, k) { if (!window.__god) return h.apply(this, arguments); })(hurtPlayer); window.__god = 1; QUAL.mode = 'alta'; QUAL.tier = 0; FXV.set('clear'); });
    await p.waitForTimeout(4500);
  };
  // para o relógio da partida num quadro bom da animação e fotografa
  const foto = async (n, ms) => { await p.waitForTimeout(ms); await p.evaluate(() => { S.mode = 'foto'; render(); }); await p.screenshot({ path: path.join(OUT, N + n + '.png') }); await p.evaluate(() => { S.mode = 'play'; }); };
  const zumbis = (xs, hp) => p.evaluate(([xs, hp]) => { S.zs = []; const q = S.player; for (const d of xs) { const z = spawnZombie({ x: q.x + d, y: q.y, b: 0 }, 'in', 'ze'); Object.assign(z, { state: 'in', x: q.x + d, y: q.y, gy: q.y, emerge: 0, dropIn: 0, hp, maxHp: hp, spd: 0, block: 0, armor: 0, face: -1, atkT: 99 }); } return S.zs.length; }, [xs, hp]);
  const conta = (f, arg) => p.evaluate(([f, arg]) => { const n0 = new Set(FXP.lista()); (0, eval)('(' + f + ')')(arg); return FXP.lista().filter((e) => !n0.has(e)).map((e) => e.n); }, [f.toString(), arg]);

  await abre();
  ok(await p.evaluate(() => FXP.on()), 'atlas carregou');
  if (!CEL) await p.mouse.move(1250, 420);
  await p.evaluate(() => { const q = S.player; q.aim = 0; q.face = 1; S.round = 1; S.inter = 99; });

  let r = await conta(() => { const q = S.player; explode(q.x + 90, q.y - 8, 84, 0, 0); });
  ok(r.some((n) => /^exp[AB]$/.test(n)) && r.includes('expP'), 'explosão no chão ' + r); await foto('01-explosao', 190);
  await p.waitForTimeout(900);
  r = await conta(() => { const q = S.player; explode(q.x + 100, q.y - 100, 84, 0, 0); });
  ok(r.some((n) => /^exp[CD]$/.test(n)), 'explosão no ar ' + r); await foto('02-explosao-no-ar', 170);
  await p.waitForTimeout(900);
  r = await conta(() => { const q = S.player; explode(q.x + 110, q.y - 14, 124, 0, 0); });
  ok(r.includes('expG'), 'tambor ' + r); await foto('03-tambor', 260);
  await p.waitForTimeout(900);

  await zumbis([70, 110], 1e6);
  await p.evaluate(() => { const q = S.player; S.fires.push({ x: q.x + 90, y: q.y, w: 110, t: 3, tick: 9 }); });
  await foto('04-fogo', 700); await p.waitForTimeout(2600);

  for (const [i, w] of ['pistol', 'rifle', 'shotgun', 'awp'].entries()) {
    await zumbis([80], 1e6);
    r = await conta((w) => { const q = S.player, g = q.ws[q.cur]; g.id = w; g.rk = 'white'; g.mag = 99; q.fireT = 0; q.relT = 0; q.aim = 0; S.t += 0.2; fire(); }, w);
    ok(r.some((n) => /^sangue/.test(n)), w + ' acerta e espirra ' + r); await foto('05-tiro-' + (i + 1) + '-' + w, 25); await p.waitForTimeout(500);
  }
  await zumbis([60], 1);
  r = await conta(() => { const z = S.zs[0]; hurtZ(z, 999, true, 'gun', 1, z.x, z.y - z.h + 4); });
  ok(r.includes('morte') && r.includes('critico'), 'morte na cabeça ' + r); await foto('06-morte-na-cabeca', 110);
  await zumbis([34], 1e6);
  r = await conta(() => { S.player.face = 1; S.zs[0].x = S.player.x + 34; kickHit(S.player); }); ok(r.includes('chute'), 'chute ' + r); await foto('07-chute', 90);
  for (const k of ['facao', 'katana']) { await p.waitForTimeout(400); r = await conta((k) => { const q = S.player; q.melee = k; FXP.corte(q, q.face, k); const z = S.zs[0]; hurtZ(z, 5, false, 'melee', 1, z.x - 4, z.y - 40); }, k); ok(r.includes('corte') && r.includes('sangueB'), k + ' ' + r); await foto('08-' + k, 90); }
  r = await conta(() => { hurtActor(S.player, 0, 0); }); ok(r.includes('garra'), 'arranhão ' + r); await foto('09-arranhao', 90);
  await p.evaluate(() => { S.zs = []; });
  r = await conta(() => { FXP.bebida(S.player, 'jug'); }); ok(r.join() === 'escudo,luz,brilho', 'bebida ' + r); await foto('10-bebida', 330); await p.waitForTimeout(900);
  r = await conta(() => { FXP.evolui(S.player, 'diamond'); }); ok(r.includes('raioG'), 'arma evoluída ' + r); await foto('11-upgrade', 230); await p.waitForTimeout(900);
  for (const k of ['dbl', 'nuke']) { r = await conta((k) => { takePow({ k, x: S.player.x + 40, y: S.player.y - 20 }); }, k); ok(r.length > 1, 'bônus ' + k + ' ' + r); await foto('12-bonus-' + k, 250); await p.waitForTimeout(1300); }
  r = await conta(() => { FXP.levanta(S.player); }); ok(r.includes('cura'), 'levantou ' + r); await foto('13-levantou', 520);
  await zumbis([60, 100], 1e6);
  await p.evaluate(() => { FXP.estado(S.zs[0], 'fogo', 3); FXP.estado(S.zs[1], 'veneno', 5); }); await foto('14-queimando-e-envenenado', 300);
  r = await conta(() => { FXP.raio(S.player.x + 80, S.player.y - 40, '#7dff6a'); FXP.acido(S.player.x + 140, S.player.y - 8); FXP.pisa(S.player.x - 10, S.player.y, 1); }); ok(r.length === 3, 'raio, ácido e poeira ' + r); await foto('15-raio-acido-poeira', 130);
  for (const [n, f, quer] of [['16-seringa', () => { const q = S.player; q.hp = 20; q.syr = 1; q.syrCd = 0; useSyringe(); }, 'coracao'], ['17-missao', () => FXP.missao(), 'certo'], ['18-chefe-derrotado', () => FXP.chefe({ x: S.player.x + 90, y: S.player.y, h: 100 }), 'fogosB'], ['19-chefe-chegando', () => FXP.chefeVem({ x: S.player.x + 90, y: S.player.y, h: 80 }), 'aviso'], ['20-rojao', () => FXP.fogos(S.player.x + 90, S.player.y - 70, '#ff3d8b', 0), 'fogos'], ['21-geladeira', () => FXP.geladeira({ x: S.player.x + 40, y: S.player.y }, 1), 'estrelas']]) {
    r = await conta(f); ok(r.some((e) => e.startsWith(quer.slice(0, 5))), n + ' ' + r); await foto(n, n[1] === '8' ? 1500 : 420); await p.waitForTimeout(n[1] === '8' ? 1500 : 900);
  }
  // portas: a mesma porta aberta na mão, no chute e no ombro; no mapa do lava-rápido, portão e porta de aço
  await p.evaluate(() => { spawnZombie = ((h) => function () { return window.__semz ? { dead: 1, state: 'dead' } : h.apply(this, arguments); })(spawnZombie); });
  for (const [i, nome, anim] of [[0, 'mao', 'Empurra'], [1, 'chute', 'Kick2'], [2, 'ombro', 'Ombro'], [3, 'ergue', 'Ergue']]) {
    await p.evaluate((i) => {
      const d = M().doors[0], q = S.player; d.style0 = d.style0 || d.style; d.style = i === 3 ? 'shutter' : d.style0; d.leaf = null; d._cc = null;
      delete S.opened[d.id]; S.zs = []; q.x = d.x - 36; q.y = q.gy = G0; q.plat = null; q.vx = 0; q.running = false;
    }, i);
    if (i === 1) await zumbis([200], 1e6);
    await p.waitForTimeout(500);
    const e = await p.evaluate((i) => {
      const d = M().doors[0], q = S.player; if (i !== 1) S.zs = []; q.cash = 99999; q.running = i === 2; q.vx = i === 2 ? 150 : 0;
      const it = { k: 'door', d }; doInteract(it, 'edge'); if (!S.opened[d.id]) doInteract(it, 'edge');
      return { m: q.portaM, corpo: bodyState(q)[0], aberta: !!S.opened[d.id] };
    }, i);
    ok(e.m === i && e.corpo === anim && e.aberta, 'porta: ' + nome + ' ' + JSON.stringify(e));
    await foto('22-porta-' + nome, 210); await p.waitForTimeout(900);
    const f = await p.evaluate(() => { const d = M().doors[0], q = S.player; return { t: q.portaT, a: d.fx.a, o: d.fx.o, som: SOM.log.slice(-6).filter((k) => k[0] === 'k') }; });
    ok(!(f.t > 0) && (i === 3 ? f.o > 40 : f.a > 0.8) && f.som.length > 0, 'porta abriu até o fim e tocou som ' + JSON.stringify(f));
  }
  await p.evaluate(() => { const d = M().doors[0]; d.style = d.style0; d.leaf = null; d._cc = null; });
  await p.waitForTimeout(3000);
  ok(await p.evaluate(() => FXP.lista().length) === 0, 'nenhum efeito fica preso depois de acabar');

  // gore desligado: nada de sangue
  await zumbis([60], 1e6);
  r = await conta(() => { const g = CONFIG.gore; CONFIG.gore = 'off'; const z = S.zs[0]; hurtZ(z, 5, false, 'gun', 1, z.x, z.y - 30); CONFIG.gore = g; });
  ok(r.length === 1 && r[0] === 'parede', 'sem sangue com a violência desligada ' + r);
  // custo por quadro com a tela cheia
  const ms = await p.evaluate(() => { const c = mkCanvas(VW, VH)[1]; for (let i = 0; i < 70; i++) FXP.toca(i % 2 ? 'expA' : 'sangueC', S.player.x + i, S.player.y, { fps: 1, dir: i % 2 ? void 0 : i }); for (let i = 0; i < 6; i++) S.t += 0.5; const t = performance.now(); for (let i = 0; i < 100; i++) FXP.draw(c); c.getImageData(0, 0, 1, 1); return (performance.now() - t) / 100; });
  console.log('custo de 70 efeitos juntos: ' + ms.toFixed(2) + ' ms por quadro'); ok(ms < 4, 'desenho leve');

  // sem o atlas (arquivo falhou): o desenho antigo continua
  semAtlas = true; await abre();
  ok(!(await p.evaluate(() => FXP.on())), 'sem o atlas o módulo fica desligado');
  await p.evaluate(() => { const q = S.player; explode(q.x + 90, q.y - 8, 84, 0, 0); S.fires.push({ x: q.x + 60, y: q.y, w: 60, t: 3, tick: 9 }); }); await foto('23-sem-atlas', 200);
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
