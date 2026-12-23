// QA do ESTÚDIO DE ARMAS v29.68 (tela AEST): desenhar, camadas, peças, importar, skin e arma nova (fogo e branca), testar no jogo, loja e armário.
// O banco é simulado (o de verdade é testado em tests/integration/estudio-armas). Uso: node tools/qa/estudio-armas.js <pasta-saida> [--celular]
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
  // ---------- começar de ----------
  await abaDe('meus');
  await botao('\\+ NOVO').click();
  await T(500);
  const nv = await p.evaluate(() => [...document.querySelectorAll('#aeJan .aePc')].map((x) => x.textContent));
  ok(nv.length > 45 && /PISTOLA ENFERRUJADA/.test(nv.join()) && /MARTELO/.test(nv.join()) && /AK-74/.test(nv.join()), 'NOVO oferece ' + nv.length + ' começos: do zero, os 9 extras e as armas do jogo');
  await foto('2-novo');
  await p.locator('#aeJan .aePc', { hasText: 'RIFLE DE CAÇA' }).first().click();
  await T(400);
  ok(await p.evaluate(() => AEST.st.P.d === 2 && AEST.st.P.w > 86), 'rifle de caça aberto com o dobro do detalhe');
  await foto('3-rifle-de-caca');
  // ---------- desenhar ----------
  const px = (x, y) => p.evaluate(([x, y]) => { const r = document.querySelector('#arEst .aeCv').getBoundingClientRect(), P = AEST.st.P; return [r.x + (x + 0.5) / P.w * r.width, r.y + (y + 0.5) / P.h * r.height]; }, [x, y]);
  const cor = (x, y) => p.evaluate(([x, y]) => AEST.st.P.cam[AEST.st.L].px[y * AEST.st.P.w + x], [x, y]);
  const risca = async (a, c) => { const [x, y] = await px(...a), [X, Y] = await px(...c); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move((x + X) / 2, (y + Y) / 2, { steps: 3 }); await p.mouse.move(X, Y, { steps: 3 }); await p.mouse.up(); await T(60); };
  await p.evaluate(() => { AEST.st.cor = 0x1ff3355; });
  await botao('LÁPIS').click();
  await risca([4, 2], [20, 2]);
  ok(await cor(4, 2) === 0x1ff3355 && await cor(12, 2) === 0x1ff3355 && await cor(20, 2) === 0x1ff3355, 'lápis risca sem buraco');
  await botao('DESFAZER').click();
  ok(await cor(12, 2) === 0, 'desfazer volta');
  await botao('REFAZER').click();
  ok(await cor(12, 2) === 0x1ff3355, 'refazer traz de novo');
  await botao('BORRACHA').click(); await risca([10, 2], [14, 2]);
  ok(await cor(12, 2) === 0 && await cor(6, 2) !== 0, 'borracha apaga');
  await botao('RETÂNGULO').click(); await risca([2, 1], [6, 4]);
  ok(await cor(2, 1) && await cor(6, 4) && !(await cor(7, 4)), 'retângulo');
  await botao('SELECIONAR').click(); await risca([2, 1], [6, 4]); await risca([4, 2], [14, 3]);
  await botao('FIXAR').click();
  ok(!(await cor(3, 3)) && await cor(13, 3) !== 0, 'selecionar e mover');
  await abaDe('meus');
  await p.locator('#arEst .aeCam button', { hasText: '+ CAMADA' }).click();
  await T(150);
  ok(await p.evaluate(() => AEST.st.P.cam.length === 2 && AEST.st.L === 1), 'camada nova');
  // peças
  await p.locator('#arEst summary', { hasText: 'PEÇAS PARA MONTAR' }).click();
  await T(300);
  const np = await p.evaluate(() => document.querySelectorAll('#arEst .aePecas .aePc').length);
  await foto('4-pecas');
  await p.locator('#arEst .aePecas .aePc').nth(1).click();
  await T(250);
  ok(np > 25 && await p.evaluate(() => !!AEST.st.solto && AEST.st.solto.px.some((v) => v)), 'peças: ' + np + ' canos para colar, o escolhido fica solto para arrastar');
  await abaDe('desenho');
  await p.keyboard.press('Escape');
  await T(100);
  ok(await p.evaluate(() => AEST.st.on && !AEST.st.solto), 'Esc solta a peça sem fechar o estúdio');
  // marca
  await botao('PONTA').click();
  const pt = await p.evaluate(() => AEST.st.P.ponta);
  const [mx, my] = await px(pt[0] - 3, pt[1] + 1); await p.mouse.click(mx, my); await T(80);
  ok(await p.evaluate((q) => AEST.st.P.ponta[0] === q[0] - 3 && AEST.st.P.ponta[1] === q[1] + 1, pt), 'marca PONTA vai para onde se toca');
  // guardar sozinho
  await T(900);
  ok(await p.evaluate(() => { const g = JSON.parse(localStorage.getItem('qz_aest')); return !!g.p[AEST.st.P.id]; }), 'fica guardado no aparelho sozinho');
  const rt = await p.evaluate(() => { const P = AEST.st.P, Q = AEST.desempacota(JSON.parse(JSON.stringify(AEST.empacota(P)))); return JSON.stringify([...Q.cam[0].px]) === JSON.stringify([...P.cam[0].px]) && Q.w === P.w && Q.cam.length === P.cam.length; });
  ok(rt, 'arquivo .json abre igual ao que foi salvo');
  // ---------- importar PNG ampliado ----------
  const im = await p.evaluate(async () => {
    const e = AEST.EXTRAS[0].arte, c = ARM.NOVA.figuras(e).cheio, [o, x] = ARM.NOVA.tela((c.width + 6) * 5, (c.height + 4) * 5);
    x.drawImage(c, 15, 10, c.width * 5, c.height * 5);
    const bl = await new Promise((r) => o.toBlob(r));
    AEST.importa([new File([bl], 'pistola_teste.png', { type: 'image/png' })]);
    await new Promise((r) => setTimeout(r, 700));
    const a = AEST.arte();
    return { w: a.w, h: a.h, ew: e.w, eh: e.h, nome: AEST.st.P.nome, pal: a.pal.length };
  });
  ok(im.w === im.ew && im.h === im.eh, 'PNG ampliado 5x volta ao tamanho real (' + im.w + 'x' + im.h + ', ' + im.pal + ' cores, ' + im.nome + ')');
  // ---------- skin ----------
  await p.evaluate(() => { const A = AEST.arteDoJogo('rifle'); AEST.carrega(AEST.deArte(A, { modo: 'skin' })); });
  await abaDe('meus');
  await p.locator('#arEst summary', { hasText: 'PINTURA RÁPIDA' }).click(); await T(100);
  await p.locator('#arEst .aeRap select').first().selectOption('rosa');
  await p.locator('#arEst .aeRap button', { hasText: 'PINTAR A CAMADA' }).click();
  await abaDe('sai');
  await p.locator('#arEst .aeForm input').first().fill('Rosa do Morro');
  await T(500);
  await foto('5-skin');
  await botao('PUBLICAR NO JOGO').click(); await T(100);
  await p.locator('#arEst button', { hasText: 'PRA TODOS OS JOGADORES?' }).click();
  await T(700);
  const sk = await p.evaluate(() => { const o = Object.values(__D.skins)[0]; return { id: o && o.id, arte: !!(o && o.receita.arte), cut: !!ARM.cut['rifle.e-rosa-do-morro'], lista: ARM.skins('rifle').some((x) => x.id === 'e-rosa-do-morro'), msg: document.querySelector('.aeMsg').textContent }; });
  ok(sk.id === 'wsk_rifle_e-rosa-do-morro' && sk.arte && sk.cut && sk.lista, 'skin publicada entra no armário na hora (' + sk.msg + ')');
  // ---------- arma nova de fogo ----------
  await p.evaluate(() => { const x = AEST.EXTRAS.find((e) => e.nome === 'ESPINGARDA DE CANO'); AEST.carrega(AEST.deArte(x.arte, { modo: 'arma', arma: Object.assign({ nome: '', id: '', srv: 0, loja: 1, geladeira: 1, status: 'rascunho' }, ARM.NOVA.fichaDe('shotgun')) })); });
  await abaDe('sai');
  await p.locator('#arEst .aeForm input').first().fill('Espingarda do Marcão');
  const num = p.locator('#arEst .aeNum input[type=number]').first(); await num.fill('55');
  await T(500);
  await foto('6-arma-nova');
  ok(await p.evaluate(() => AEST.st.P.arma.n.dmg === 55), 'números da arma mudam pelo campo');
  // testar no jogo
  await botao('▶ TESTAR NO JOGO').click();
  await T(1500);
  const te = await p.evaluate(() => { const q = S.player, w = q.ws[q.cur]; return { mode: S.mode, id: w && w.id, on: MAPA_ON, some: document.getElementById('arEst').classList.contains('hidden') }; });
  ok(te.mode === 'play' && te.id === 'aeteste' && te.on && te.some, 'TESTAR abre a partida de teste com a arma na mão');
  await p.evaluate(() => { S.player.aim = 0; });
  const tiro = await p.evaluate(() => { const q = S.player, w = q.ws[q.cur], m = w.mag; fire(q); return [m, w.mag]; }).catch((e) => String(e));
  await T(60); await foto('7-teste-tiro');
  ok(tiro[1] === tiro[0] - 1, 'atira: pente ' + tiro);
  await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find((b) => b.offsetParent && /VOLTAR|EDITOR|SAIR/.test(b.textContent)); window.__volta = x && x.textContent; if (x) x.click(); });
  await T(900);
  ok(await p.evaluate(() => AEST.st.on && !WEAP.aeteste && AEST.st.P.nome === 'ESPINGARDA DO MARCÃO'), 'voltar do teste reabre o estúdio no mesmo desenho (botão ' + await p.evaluate(() => window.__volta) + ')');
  await abaDe('sai');
  await botao('PUBLICAR NO JOGO').click(); await T(100);
  await p.locator('#arEst button', { hasText: 'PRA TODOS OS JOGADORES?' }).click();
  await T(700);
  const an = await p.evaluate(() => { const o = Object.values(__D.armas)[0], id = o && o.id; return { id, w: !!WEAP[id], g: !!GUNS[id], loja: ['primary', 'secondary', 'special'].some((c) => shopItems(c).some((x) => x.id === id)), gel: ARM.naGeladeira().includes(id), arm: Object.values(ARM.meta.classes).some((c) => c.armas.includes(id)), msg: document.querySelector('.aeMsg').textContent }; });
  ok(an.w && an.g && an.loja && an.gel && an.arm, 'arma nova publicada entra na loja, na geladeira e no armário (' + an.id + ': ' + an.msg + ')');
  // ---------- arma nova branca ----------
  await p.evaluate(() => { const x = AEST.EXTRAS.find((e) => e.nome === 'TACO COM PREGOS'); AEST.carrega(AEST.deArte(x.arte, { modo: 'arma', arma: Object.assign({ nome: '', id: '', srv: 0, loja: 1, geladeira: 0, status: 'rascunho' }, ARM.NOVA.fichaDe('taco')) })); });
  await p.locator('#arEst .aeForm input').first().fill('Taco do Baile');
  await T(600); await foto('8-branca');
  await botao('PUBLICAR NO JOGO').click(); await T(100);
  await p.locator('#arEst button', { hasText: 'PRA TODOS OS JOGADORES?' }).click();
  await T(700);
  const br = await p.evaluate(() => { const id = Object.keys(__D.armas).find((k) => /^ntacodob/.test(k)); return { m: MELEE[id] && MELEE[id].name, loja: shopItems('melee').some((x) => x.id === id) }; });
  ok(br.m === 'TACO DO BAILE' && br.loja, 'arma branca nova entra na loja');
  await botao('▶ TESTAR NO JOGO').click();
  await T(1400);
  ok(await p.evaluate(() => S.mode === 'play' && S.player.melee === 'aeteste' && S.player.cur === 2), 'TESTAR com arma branca');
  await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find((b) => b.offsetParent && /VOLTAR|EDITOR|SAIR/.test(b.textContent)); x.click(); });
  await T(700);
  await botao('FECHAR', '.aeTop').click(); await T(200);
  // ---------- na mão, na loja e no armário ----------
  await p.evaluate(() => { UI.show('title'); document.getElementById('bArm').click(); });
  await T(700);
  await p.evaluate(() => { [...document.querySelectorAll('.arTab')].find((x) => /ESCOPETA|SHOTGUN/i.test(x.textContent)).click(); });
  await T(300);
  await p.evaluate((n) => { const x = [...document.querySelectorAll('.arW')].find((y) => y.textContent.toUpperCase().includes(n)); if (x) x.click(); }, 'ESPINGARDA DO MARC');
  await T(300);
  await foto('9-armario');
  ok(await p.evaluate(() => /ESPINGARDA DO MARC/i.test(document.querySelector('.arName').textContent)), 'armário mostra a arma nova');
  // desenhos vindos do servidor com lixo não derrubam o jogo
  const lixo = await p.evaluate(() => { const L = ARM.NOVA.limpaArma, a = AEST.EXTRAS[0].arte; return [L(null), L({ id: 'x' }), L({ id: 'nabc', nome: 'A', tipo: 'fogo', modelo: '__proto__', arte: a }), L({ id: 'nabc', nome: 'A', tipo: 'fogo', modelo: 'rifle', arte: Object.assign({}, a, { px: ['<b>'] }) })].every((v) => v === null) && L({ id: 'nabc', nome: '<img>A', tipo: 'fogo', modelo: 'rifle', n: { dmg: 1e9 }, arte: a }).n.dmg === 1500; });
  ok(lixo, 'ficha inválida é recusada e número fora da faixa é cortado');
  console.log(bad ? bad + ' FALHA(S)' : 'TUDO OK');
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
