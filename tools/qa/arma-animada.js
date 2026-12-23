// QA da ANIMAÇÃO no estúdio de armas (v29.74): quadros, ghost, tocar, animações prontas, camadas trancada e igual em todos, folha de quadros, skin e arma animadas no jogo.
// O banco é simulado (o de verdade é testado em tests/integration/estudio-armas). Uso: node tools/qa/arma-animada.js <pasta-saida> [--celular]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', CEL = process.argv.includes('--celular'), RAIZ = path.join(__dirname, '..', '..');
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(path.join(RAIZ, 'index.html')), n0 = CEL ? 'celular' : 'pc';
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: CEL ? { width: 844, height: 390 } : { width: 1366, height: 768 }, deviceScaleFactor: 2, hasTouch: CEL, isMobile: CEL, acceptDownloads: true });
  await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); Object.assign(d, { created: 1, matches: 3, level: 8, tut: 1, coins: 5000 }); localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(RAIZ, decodeURIComponent(u.pathname)); fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  await ctx.route(/supabase\.co/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log('ERRO DE PÁGINA', e.message); });
  p.on('console', (m) => { if (/estúdio de armas|arma nova/.test(m.text())) { bad++; console.log('AVISO', m.text()); } });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.ARM && ARM.ok, null, { timeout: 20000 });
  await T(2200);
  const foto = (n) => p.screenshot({ path: path.join(OUT, n0 + '-' + n + '.png') });
  // banco de mentira: guarda na memória e responde como o de verdade
  await p.evaluate(() => {
    try { TUT.on = 0; TUT.start = () => {}; } catch (e) {}
    UI.show('title');
    ARM.admin = () => Promise.resolve(true);
    const D = window.__D = { skins: {}, armas: {} }, r0 = NET.rpc, J = (o) => Promise.resolve(JSON.parse(JSON.stringify(o)));
    Object.defineProperty(NET, 'logged', { get: () => true, configurable: true });
    NET.rpc = (fn, a) => {
      if (fn === 'arm_studio_list') return J(Object.values(D.skins));
      if (fn === 'arm_weapon_list') return J(Object.values(D.armas));
      if (fn === 'arm_catalog') return J(Object.values(D.skins).filter((o) => o.status !== 'rascunho'));
      if (fn === 'arm_weapon_catalog') return J(Object.values(D.armas).filter((o) => o.status !== 'rascunho'));
      if (fn === 'arm_studio_save') { const q = a.p, o = { id: 'wsk_' + q.arma + '_e-' + q.slug, arma: q.arma, skin: 'e-' + q.slug, n: q.n, r: q.r, preco: q.preco, status: q.status, receita: q.receita }; D.skins[o.id] = o; return J(o); }
      if (fn === 'arm_weapon_save') { const q = a.p, o = { id: q.id, nome: q.nome, status: q.status, def: q.def }; D.armas[o.id] = o; return J(o); }
      if (fn === 'arm_studio_give_me') return J({ items: [a.p_id] });
      return Promise.resolve([]);
    };
  });
  const abaDe = async (a) => { if (CEL) { await p.click(`#arEst .aeAbas [data-a="${a}"]`); await T(150); } };
  const botao = (t, onde) => p.locator(`#arEst ${onde || ''} button`, { hasText: new RegExp('^' + t + '$') }).first();
  // ---------- abrir ----------
  await p.evaluate(() => ARM.estudio());
  await T(700);
  ok(await p.evaluate(() => AEST.st.on && !document.getElementById('arEst').classList.contains('hidden') && AEST.st.P.skin.alvo === 'rifle'), 'abre com a AK do jogo pronta para virar skin');
  await foto('1-abre');

  const vai = async (f) => p.evaluate(f);
  // ---------- quadros ----------
  if (CEL) await botao('ANIMAR', '.aeAc0').click();
  await T(200);
  ok(await vai(() => AEST.st.P.nq === 1 && document.querySelectorAll('.aeQd').length === 1), 'desenho novo começa com 1 quadro na linha do tempo');
  await botao('\\+ QUADRO', '.aeTempo').click();
  await T(200);
  const q2 = await vai(() => { const s = AEST.st, a = s.P.cam[0].q; return { nq: s.P.nq, F: s.F, igual: a[0] !== a[1] && a[0].join() === a[1].join(), n: document.querySelectorAll('.aeQd').length }; });
  ok(q2.nq === 2 && q2.F === 1 && q2.igual && q2.n === 2, '+ QUADRO copia o desenho para o quadro 2 ' + JSON.stringify(q2));
  // riscar no quadro 2 não muda o 1
  const pt = (x, y) => p.evaluate(([x, y]) => { const c = document.querySelector('.aeCv'), r = c.getBoundingClientRect(), z = r.width / AEST.st.P.w; return [r.left + (x + 0.5) * z, r.top + (y + 0.5) * z]; }, [x, y]);
  const risca = async (a, b) => { const A = await pt(...a), B = await pt(...b); await p.mouse.move(...A); await p.mouse.down(); await p.mouse.move(...B, { steps: 5 }); await p.mouse.up(); await T(150); };
  await vai(() => { AEST.st.cor = 0x1ff3355; AEST.st.ferr = 'lapis'; });
  await risca([10, 2], [16, 2]);
  const cel = (f, x, y) => p.evaluate(([f, x, y]) => AEST.st.P.cam[AEST.st.L].em(f)[y * AEST.st.P.w + x], [f, x, y]);
  ok(await cel(1, 12, 2) === 0x1ff3355 && await cel(0, 12, 2) === 0, 'riscar no quadro 2 não muda o quadro 1');
  // ghost: no quadro 1, o risco do quadro 2 aparece azulado e transparente
  await p.keyboard.press(',');
  await T(200);
  const tela = (x, y) => p.evaluate(([x, y]) => { const c = document.querySelector('.aeCv'), z = c.width / AEST.st.P.w; return [...c.getContext('2d').getImageData(Math.floor((x + 0.5) * z), Math.floor((y + 0.5) * z), 1, 1).data]; }, [x, y]);
  const g1 = await tela(12, 2);
  await foto('1-ghost');
  await p.keyboard.press('o'); await T(100);
  const g0 = await tela(12, 2);
  await p.keyboard.press('o');
  ok(await vai(() => AEST.st.F === 0) && g1[2] > g0[2] + 25 && Math.abs(g0[0] - g0[2]) < 30, 'ghost mostra o quadro seguinte em azul e some ao desligar (' + g1 + ' / ' + g0 + ')');
  await p.keyboard.press('.'); await T(100);
  await vai(() => AEST.vaiQ(1));
  // desfazer e refazer entre quadros
  await p.keyboard.press('Control+z'); await T(100);
  const u1 = [await cel(1, 12, 2), await vai(() => AEST.st.P.nq)];
  await p.keyboard.press('Control+z'); await T(100);
  const u2 = await vai(() => AEST.st.P.nq);
  await p.keyboard.press('Control+y'); await p.keyboard.press('Control+y'); await T(100);
  ok(u1[0] === 0 && u1[1] === 2 && u2 === 1 && await cel(1, 12, 2) === 0x1ff3355 && await cel(0, 12, 2) === 0, 'desfazer e refazer passam pelo risco e pelo quadro ' + u1 + ' ' + u2);
  // mover, durar, apagar
  await vai(() => AEST.moveQ(-1));
  ok(await cel(0, 12, 2) === 0x1ff3355 && await cel(1, 12, 2) === 0, 'mover o quadro troca a ordem');
  await botao('DURA 1x', '.aeTempo').click(); await T(100);
  ok(await vai(() => AEST.st.P.an.t[0] === 2 && AEST.st.P.an.t[1] === 1), 'cada quadro tem a sua duração');
  // tocar
  await p.keyboard.press('p');
  const vis = new Set(); for (let i = 0; i < 14; i++) { vis.add(await vai(() => AEST.st.vF)); await T(45); }
  await p.keyboard.press('p');
  ok(vis.size === 2 && await vai(() => !AEST.st.toca), 'TOCAR passa pelos dois quadros e para');
  // mexer em todos
  await vai(() => { AEST.st.todos = 1; });
  await p.keyboard.press('ArrowDown'); await T(100);
  ok(await cel(0, 12, 3) === 0x1ff3355 && await vai(() => { const s = AEST.st, a = s.undo[s.undo.length - 1].cam[0].q[1], b = s.P.cam[0].q[1], w = s.P.w; return a.slice(0, -w).join() === b.slice(w).join(); }), 'MEXER EM TODOS empurra os dois quadros');
  await vai(() => { AEST.st.todos = 0; });
  // camada: igual em todos, trancada, força
  await abaDe('meus');
  await botao('\\+ CAMADA', '.aeCam').click(); await T(150);
  ok(await vai(() => AEST.st.P.cam[1].q.length === 2), 'camada nova já nasce com um desenho por quadro');
  await botao('POR QUADRO', '.aeCam').click(); await T(150);
  await abaDe('desenho');
  await risca([20, 1], [24, 1]);
  ok(await vai(() => { const c = AEST.st.P.cam[1]; return c.fx === 1 && c.q.length === 1 && c.em(0) === c.em(1); }) && await cel(1, 22, 1) === 0x1ff3355, 'camada IGUAL EM TODOS vale nos dois quadros');
  await abaDe('meus');
  await botao('FORÇA 100%', '.aeCam').click(); await T(120);
  ok(await vai(() => AEST.st.P.cam[1].op === 1), 'força da camada');
  await botao('TRANCAR', '.aeCam').click(); await T(100);
  await abaDe('desenho');
  await risca([26, 1], [30, 1]);
  ok(await cel(0, 28, 1) === 0, 'camada trancada não muda');
  await vai(() => { AEST.st.P.cam[1].tr = 0; });
  // elipse e pontilhado
  await p.keyboard.press('c'); await risca([1, 1], [7, 7]);
  ok(await cel(0, 4, 4) === 0x1ff3355 && await cel(0, 1, 1) === 0, 'elipse');
  await p.keyboard.press('d'); await risca([1, 9], [8, 9]);
  ok(await cel(0, 2, 9) === 0x1ff3355 && await cel(0, 3, 9) === 0, 'pontilhado');
  // arquivo
  const rt = await vai(() => { const a = AEST.empacota(AEST.st.P), b = AEST.empacota(AEST.desempacota(JSON.parse(JSON.stringify(a)))); return JSON.stringify(a) === JSON.stringify(b); });
  const velho = await vai(() => { const P = AEST.desempacota({ qzarma: 1, id: 'dvelho1', nome: 'VELHA', modo: 'skin', w: 8, h: 8, d: 1, cam: [{ n: 'A', vis: 1, px: [64, 0x1ffffff] }], pega: [1, 1], ponta: [7, 1] }); return P.nq === 1 && P.cam[0].q[0][5] === 0x1ffffff && P.cam[0].op === 4; });
  ok(rt && velho, 'arquivo guarda os quadros, e o da versão passada continua abrindo');
  // ---------- animações prontas ----------
  const prontas = await vai(async () => {
    const o = {}, base = AEST.arteDoJogo('rifle');
    for (const k of ['brilho', 'cores', 'pulsar', 'faisca', 'energia']) {
      AEST.carrega(AEST.deArte(base, { modo: 'skin' })); AEST.st.cor = 0x138e0ff; AEST.pronta(k); AEST.toca(0);
      const a = AEST.arte(); o[k] = { nq: AEST.st.P.nq, cam: AEST.st.P.cam.length, fx: AEST.st.P.cam[0].fx, pal: a.pal.length, dif: ARM.NOVA.quadros(a).slice(1).filter((q) => q.join() !== a.px.join()).length, kb: Math.round(JSON.stringify(a).length / 1024) };
      window['__a_' + k] = a;
    }
    return o;
  });
  ok(Object.values(prontas).every((o) => o.nq > 3 && o.cam === 2 && o.fx && o.pal <= 62 && o.dif >= o.nq - 2), 'animações prontas ' + JSON.stringify(prontas));
  // folha com os quadros de cada uma, para olhar
  const folha = await vai(() => { const K = ['brilho', 'cores', 'pulsar', 'faisca', 'energia'], e = 4, c = document.createElement('canvas'); c.width = 8 * 46 * e; c.height = K.length * 22 * e; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#39404a'; x.fillRect(0, 0, c.width, c.height); K.forEach((k, j) => ARM.NOVA.figuras(window['__a_' + k]).quadros.forEach((q, i) => x.drawImage(q, (i * 46 + 2) * e, (j * 22 + 2) * e, q.width * e, q.height * e))); return c.toDataURL().split(',')[1]; });
  fs.writeFileSync(path.join(OUT, 'prontas.png'), Buffer.from(folha, 'base64'));
  // só na seleção
  ok(await vai(() => { AEST.carrega(AEST.deArte(AEST.arteDoJogo('rifle'), { modo: 'skin' })); AEST.st.sel = { x: 0, y: 0, w: 14, h: AEST.st.P.h }; AEST.pronta('cores'); AEST.toca(0); const w = AEST.st.P.w; return AEST.st.P.cam[1].q.every((q) => q.every((c, i) => !c || i % w < 14)) && AEST.st.P.cam[1].q[0].some((c) => c); }), 'com seleção, a animação pronta fica só nela');
  // ---------- folha de quadros (PNG) ----------
  const png = await vai(() => { const c = document.createElement('canvas'); c.width = 90; c.height = 12; const x = c.getContext('2d'); for (let i = 0; i < 3; i++) { x.fillStyle = '#c0262a'; x.fillRect(i * 30 + 2, 4, 26, 4); x.fillStyle = '#ffffff'; x.fillRect(i * 30 + 4 + i * 6, 2, 3, 8); } return c.toDataURL().split(',')[1]; });
  await abaDe('meus');
  await botao('ABRIR FOLHA DE QUADROS \\(PNG\\)').click(); await T(150);
  await p.fill('#aeJan input[type=number]', '3');
  await p.setInputFiles('#aeJan .aeFolha', { name: 'pistola_viva.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await T(500);
  const fl = await vai(() => ({ nq: AEST.st.P.nq, n: AEST.st.P.nome, c: AEST.st.P.cam[0].q.map((q) => q.indexOf(0x1ffffff) % AEST.st.P.w) }));
  ok(fl.nq === 3 && fl.c[1] - fl.c[0] === 6 && fl.c[2] - fl.c[1] === 6, 'folha de quadros abre com 3 quadros ' + JSON.stringify(fl));
  // ---------- publicar skin animada ----------
  await vai(() => { AEST.carrega(AEST.deArte(__a_cores, { modo: 'skin' })); AEST.st.tempo = 1; Object.assign(AEST.st.P.skin, { alvo: 'rifle', n: 'BAILE VIVO', slug: 'baile-vivo' }); AEST.modo('arma'); AEST.modo('skin'); AEST.vaiQ(2); });
  await abaDe('desenho'); await T(400);
  await foto('2-linha-do-tempo');
  await abaDe('sai'); await T(500);
  await foto('3-previa');
  await vai(() => AEST.envia('publicado')); await T(900);
  const sk = await vai(() => { const o = __D.skins['wsk_rifle_e-baile-vivo'], c = ARM.cut['rifle.e-baile-vivo']; return { anim: !!o.receita.arte.anim, vivo: !!(c && c.__an), msg: document.querySelector('.aeMsg').textContent }; });
  ok(sk.anim && sk.vivo && !/parada/.test(sk.msg), 'skin publicada leva a animação ' + JSON.stringify(sk));
  // arma nova que anima ao atirar
  await vai(() => {
    const x = AEST.EXTRAS.find((e) => e.nome === 'ESPINGARDA DE CANO'), P = AEST.deArte(x.arte, { modo: 'arma', nome: 'BRASA' });
    AEST.carrega(P); Object.assign(P.arma, ARM.NOVA.fichaDe('shotgun'), { nome: 'BRASA', geladeira: 1 }); AEST.st.cor = 0x1ff8a20; AEST.pronta('energia'); AEST.toca(0); P.an.modo = 'tiro'; P.an.ms = 90;
    AEST.envia('publicado');
  });
  await T(900);
  const id = await vai(() => Object.keys(__D.armas)[0]);
  ok(await p.evaluate((id) => !!GUNS[id].img.__an && GUNS[id].img.__an.modo === 'tiro' && __D.armas[id].def.arte.anim.q.length === 5, id), 'arma nova animada publicada (' + id + ')');
  await vai(() => AEST.fecha()); await T(300);
  // ---------- armário: a cópia na tela anda ----------
  await vai(() => { SAVE.d.wsk = (SAVE.d.wsk || []).concat('wsk_rifle_e-baile-vivo'); (SAVE.d.weq = SAVE.d.weq || {}).rifle = 'e-baile-vivo'; ARM.aplicar(); ARM.ui.cls = Object.keys(ARM.meta.classes).find((c) => ARM.meta.classes[c].armas.includes('rifle')); ARM.ui.arma = 'rifle'; ARM.abrir('title'); });
  await T(900);
  const mudaCv = (sel) => p.evaluate(async (sel) => { const c = document.querySelector(sel), s = new Set(); for (let i = 0; i < 16; i++) { s.add(c.toDataURL()); await new Promise((r) => setTimeout(r, 60)); } return s.size; }, sel);
  const na = await mudaCv('.arGun');
  ok(na >= 5, 'no ARMÁRIO a skin aparece se mexendo (' + na + ' quadros vistos)');
  await foto('4-armario');
  await vai(() => ARM.fechar()); await T(200);
  // ---------- na partida ----------
  await p.evaluate(() => { try { COOP.setWant(0); } catch (e) {} $('hud').classList.add('hidden'); roulette(); });
  await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
  await T(1200);
  const jogo = await p.evaluate(async (id) => {
    if (S.mode !== 'play') return { mode: S.mode };
    TUT.on = 0; const pl = S.player; giveWeapon('rifle', 'blue', 0); pl.cur = 0; pl.ws[0] = { id: 'rifle', rk: 'blue', mag: 30, res: 90 };
    const s = new Set(); for (let i = 0; i < 16; i++) { s.add(GUNS.rifle.img.__an.i); await new Promise((r) => setTimeout(r, 60)); }
    // a de tiro: parada até atirar, e só na mão de quem atirou
    pl.ws[0] = { id, rk: 'blue', mag: 6, res: 30 }; pl.swapT = 0; pl.relT = 0; pl.fireT = 0;
    const vis = []; const d0 = CanvasRenderingContext2D.prototype.drawImage, im = GUNS[id].img;
    CanvasRenderingContext2D.prototype.drawImage = function (a) { if (a === im) vis.push(im.__an.i); return d0.apply(this, arguments); };
    await new Promise((r) => setTimeout(r, 300)); const parada = new Set(vis); vis.length = 0;
    for (const z of S.zs) z.x = pl.x + 700;
    pl.fireT = 0; fire(pl); await new Promise((r) => setTimeout(r, 900)); const atirou = [...new Set(vis)], fim = im.__an.i;
    CanvasRenderingContext2D.prototype.drawImage = d0;
    return { mode: S.mode, sempre: s.size, parada: [...parada], atirou, fim };
  }, id);
  ok(jogo.sempre >= 5, 'na mão, a skin animada anda sozinha ' + JSON.stringify(jogo));
  ok(jogo.parada && jogo.parada.join() === '0' && jogo.atirou.length >= 5 && jogo.fim === 0, 'a arma que anima ao atirar fica parada até o tiro e volta');
  await foto('5-jogo');
  // acessório na arma animada
  ok(await vai(() => { const a = Object.keys(ARM.accDe('rifle'))[0]; if (!a) return true; SAVE.d.wxp.rifle = 1e6; const T0 = ARM.meta.acc_tipos[a]; SAVE.d.wacc.rifle = { [T0.slot]: a }; ARM.aplicar(); const im = GUNS.rifle.img, r = !!im.__an && im.__an.q.length === 8; SAVE.d.wacc.rifle = {}; ARM.aplicar(); return r; }), 'acessório entra em todos os quadros');
  // ficha torta não derruba
  ok(await vai(() => { const a = JSON.parse(JSON.stringify(__a_pulsar)), L = ARM.NOVA.limpaArte, r = []; for (const f of [(x) => { x.anim.q[0][0] = 'zz'; }, (x) => { x.anim.modo = 'x'; }, (x) => { x.anim.q = Array(12).fill(x.anim.q[0]); }, (x) => { x.anim = 5; }]) { const b = JSON.parse(JSON.stringify(a)); f(b); const o = L(b); r.push(!!o && !o.anim); } return r.every(Boolean) && !!L(a).anim; }), 'animação torta vira arma parada, sem erro');
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('ERRO', e); process.exit(1); });
