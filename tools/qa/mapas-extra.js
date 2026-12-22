// QA do criador de mapas, segunda parte: várias peças juntas, luz animada, ondas do mapa, interruptores, peças que
// empurram e quebram, clima e som do cômodo. Uso: node tools/qa/mapas-extra.js <saida> [--celular] [--so=grupo,luz,...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const OUT = process.argv[2] || '/tmp/mapas-extra', CEL = process.argv.includes('--celular'), SO = (process.argv.find((a) => a.startsWith('--so=')) || '').slice(5).split(',').filter(Boolean);
const ROOT = path.join(__dirname, '..', '..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
fs.mkdirSync(OUT, { recursive: true });
let falhas = 0;
const ok = (c, t) => { console.log((c ? 'ok  ' : 'FALHOU ') + t); if (!c) falhas++; };
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1 })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()), f = u.pathname === '/' ? ROOT + '/index.html' : path.join(ROOT, decodeURIComponent(u.pathname)); if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' }); r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] }); });
  const p = await ctx.newPage(), erros = [];
  p.on('pageerror', (e) => erros.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join('|')));
  p.on('console', (m) => { if (/^mapa/i.test(m.text()) && m.type() !== 'log') erros.push(m.text().slice(0, 300)); });
  await p.goto('http://localhost/?mapas', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && INK.ok && ARTIMG.noite && ARTIMG.noite.width && MAPA.editor.E.on, null, { timeout: 40000 });
  await p.waitForTimeout(600);
  const foto = (n) => p.screenshot({ path: path.join(OUT, (CEL ? 'celular-' : 'pc-') + n + '.png') });
  const abre = async (j) => { await p.evaluate((j) => { if (MAPA.ST.modo) MAPA.sai && MAPA.sai(); MAPA.editor.abre(); MAPA.editor.importa(JSON.stringify(j)); }, j); await p.waitForTimeout(400); };
  const joga = async (j, sala = 0) => { await abre(j); await p.evaluate(() => [...document.querySelectorAll('#mzJoga')][0].click()); await p.waitForFunction(() => S.mode === 'play' && S.player && M().criador, null, { timeout: 20000 }); await p.waitForTimeout(500); };
  const volta = async () => { await p.evaluate(() => toMenu()); await p.waitForTimeout(500); };
  const PARTES = {};
  PARTES.grupo = async () => {
    await abre({ qzmapa: 2, visual: 'adega', salas: [{ nome: 'A', w: 800, itens: [{ k: 'saida', x: 60 }, { k: 'obj', t: 'sofa', x: 300, y: 322 }, { k: 'obj', t: 'vaso', x: 380, y: 322 }, { k: 'obj', t: 'quadro', x: 340, y: 200 }] }, { nome: 'B', w: 700, itens: [{ k: 'saida', x: 60 }] }] });
    const tela = (x, y) => p.evaluate(([x, y]) => { const c = document.getElementById('mzCv'), r = c.getBoundingClientRect(), E = MAPA.editor.E, D = c.width / r.width, z = E.cam.z; return [r.left + (x + E.mm.rooms[0].x0 - E.cam.x) * z / D, r.top + (Math.round((c.height - 360 * z) / 2) + y * z) / D]; }, [x, y]);
    await p.evaluate(() => { const E = MAPA.editor.E; E.cam.z = 1; E.cam.x = E.mm.rooms[0].x0; document.getElementById('mzZa').click(); });
    const toque = async (ps) => p.evaluate((ps) => { const c = document.getElementById('mzCv'), m = (t, q) => c.dispatchEvent(new PointerEvent(t, { clientX: q[0], clientY: q[1], pointerId: 1, pointerType: 'touch', button: 0, bubbles: true })); m('pointerdown', ps[0]); for (const q of ps) m('pointermove', q); m('pointerup', ps[ps.length - 1]); }, ps);
    await p.evaluate(() => document.getElementById('mzVar').click());
    await toque([await tela(230, 170), await tela(300, 250), await tela(420, 330)]);
    const L = await p.evaluate(() => { const E = MAPA.editor.E; return [E.grp && E.grp.L.slice().sort(), document.getElementById('mzProp').innerText.split('\n')[0]]; });
    ok(L[0] && L[0].join() === '1,2,3' && /3 peças/i.test(L[1]), 'caixa escolhe as três peças ' + JSON.stringify(L));
    await foto('20-varias-pecas');
    await toque([await tela(300, 312), await tela(330, 300), await tela(400, 252)]);
    let q = await p.evaluate(() => MAPA.editor.E.j.salas[0].itens.map((o) => [o.x, o.y]));
    ok(q[2][0] - q[1][0] === 80 && q[3][0] - q[1][0] === 40 && q[1][0] >= 395 && q[1][1] < 322 && q[3][1] - 200 === q[1][1] - 322, 'arrastar uma leva todas sem desmanchar ' + JSON.stringify(q));
    q = await p.evaluate(() => { const E = MAPA.editor.E, B = (t) => [...document.querySelectorAll('#mzProp button')].find((b) => b.textContent === t).click(); B('DUPLICAR'); const a = E.j.salas[0].itens.length; B('COPIAR'); E.sala = 1; E.cam.x = E.mm.rooms[1].x0; E.passa = null; document.querySelector('#mzPAbas button:nth-child(2)').click(); B('COLAR'); const c = E.j.salas.map((s) => s.itens.length), g = E.grp.L.length; B('ESPELHAR'); B('POUSAR AGORA'); const y = E.j.salas[c[1] > 1 ? 1 : 0].itens.slice(-3).map((o) => o.y); document.getElementById('mzDes').click(); document.getElementById('mzDes').click(); B; return { a, c, g, y }; });
    ok(q.a === 7 && q.c[0] + q.c[1] === 11 && q.g === 3, 'duplicar, copiar e colar o conjunto ' + JSON.stringify(q));
    await p.evaluate(() => { document.getElementById('mzVar').click(); const E = MAPA.editor.E; E.sala = 0; });
    const n = await p.evaluate(() => { const E = MAPA.editor.E; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', ctrlKey: true })); const g = E.grp.L.length; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' })); return [g, E.j.salas[0].itens.length]; });
    ok(n[0] === 7 && n[1] === 0, 'Ctrl+A e Delete apagam o conjunto ' + n);
  };
  const base = (itens, mais = {}, sala = {}) => Object.assign({ qzmapa: 2, visual: 'adega', nome: 'TESTE', inicio: 0, salas: [Object.assign({ nome: 'BAR', w: 900, itens: [{ k: 'saida', x: 60 }, { k: 'saida', t: 'door', x: 860 }, { k: 'luz', x: 240, y: 206 }].concat(itens) }, sala), { nome: 'FUNDOS', w: 700, itens: [{ k: 'saida', x: 60 }, { k: 'luz', x: 300, y: 206 }] }] }, mais);
  const aba = (t) => p.evaluate((t) => { const B = () => [...document.querySelectorAll('#mzPAbas button')]; B().pop().click(); B().find((b) => b.textContent === t).click(); }, t);
  const parado = () => p.evaluate(() => { S.toSpawn = 0; S.zs.length = 0; S.spawnT = 1e9; S.player.hp = 1e6; S.buyPhase.active = true; S.buyPhase.t = 1e6; });
  const anda = (x, f = 1) => p.evaluate(([x, f]) => { const p = S.player; p.x = M().rooms[0].x0 + x; p.y = p.gy = G0; p.vx = 0; p.vy = 0; p.face = f; }, [x, f]);
  // posiciona e chuta no mesmo instante: se um quadro entra no meio, a mira vira o personagem para o outro lado
  const chuta = (x, n) => p.evaluate(([x, n]) => { const p = S.player; p.x = M().rooms[0].x0 + x; p.y = p.gy = G0; p.vx = p.vy = 0; for (let i = 0; i < n; i++) { p.face = 1; kickHit(p); } }, [x, n]);
  const passa = (n, fn) => p.evaluate(([n, fn]) => { const f = fn && new Function('p', fn); for (let i = 0; i < n; i++) { if (f) f(S.player); MAPA.VIDA.tique(1 / 60); } }, [n, fn]);
  PARTES.luz = async () => {
    const L = ['pisca', 'cores', 'corre', 'musica'], it = L.map((a, i) => ({ k: 'obj', t: 'led', x: 450, y: 110 + i * 26, w: 700, anim: a, vel: 4 }));
    await joga(base(it.concat({ k: 'obj', t: 'neon', x: 300, y: 230, anim: 'corre' }, { k: 'obj', t: 'luzinhas', x: 640, y: 226, w: 240, anim: 'cores' }, { k: 'luz', t: 'brilho', x: 800, y: 250, anim: 'cores', cor: '#ff0000' }), { periodo: 'noite' }));
    await parado(); await anda(400);
    const q = await p.evaluate(async () => { const V = new Set(), C = new Set(), ls = M().lights.filter((l) => l.an), a = ls.find((l) => l.an.a === 'pisca'), c = ls.find((l) => l.an.a === 'cores'), n = []; for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 60)); V.add(a.i > 0.3); C.add(c.c); n.push(ls.find((l) => l.an.a === 'musica').i); } return { n: ls.length, V: [...V], C: C.size, mus: [Math.min(...n), Math.max(...n)], T: Object.entries(SFX.trilhas()).map(([k, t]) => [k, !!t.an, t.lvl]) }; });
    ok(q.V.length === 2, 'pisca acende e apaga ' + JSON.stringify(q.V)); ok(q.C >= 5, 'troca de cor passa por ' + q.C + ' cores'); ok(q.mus[1] - q.mus[0] > 0.15, 'segue a música ' + q.mus.map((v) => v.toFixed(2))); console.log('    trilhas ' + JSON.stringify(q.T));
    await foto('21-luz-viva'); await p.waitForTimeout(350); await foto('21-luz-viva-b');
    const ms = await p.evaluate(() => { const t = performance.now(); for (let i = 0; i < 60; i++) { S.t += 0.05; low.getContext('2d'); render(); } return (performance.now() - t) / 60; });
    console.log('    quadro ' + ms.toFixed(1) + ' ms');
    await volta();
    await p.evaluate(() => { MAPA.editor.abre(); const E = MAPA.editor.E; E.sel = { k: 'item', s: 0, i: 4 }; E.sala = 0; document.getElementById('mzZa').click(); }); await aba('PEÇA'); await p.waitForTimeout(500); await foto('22-luz-editor');
    const t = await p.evaluate(() => { const c = document.getElementById('mzCv'); return new Promise((r) => { const a = c.toDataURL(); setTimeout(() => r([a !== c.toDataURL(), document.getElementById('mzProp').innerText.includes('Efeito da luz')]), 400); }); });
    ok(t[0] && t[1], 'editor mostra a luz mexendo e o painel do efeito ' + t);
  };
  PARTES.ondas = async () => {
    await joga(base([], { ondas: { tipos: Object.fromEntries(['comum', 'torcedor', 'rastejante', 'cao', 'bombeiro', 'pedreiro', 'gari', 'vovo', 'grita', 'cuspidor', 'hazmat', 'motoboy', 'choque', 'selvagem', 'botijao', 'pixador', 'mutante'].map((k) => [k, 0]).concat([['bruta', 3]])), cedo: 1, qtd: 50, vida: 200, vel: 150, chefe: 3, cada: 2, final: 8, quem: 'observador' } }));
    const q = await p.evaluate(() => { const T = {}; for (let i = 0; i < 300; i++) { const v = pickVariant(1); T[v] = (T[v] || 0) + 1; } const L = []; for (let n = 1; n <= 9; n++) L.push(bossLevel(n)); return { T, L, hp: zHP(5), n: zCount(5), fim: CONFIG.boss.final, V: [...new Set(CONFIG.waves.pool.map((q) => q[0]))].filter((id) => !MAPA.VIDA.TIPOS.some((t) => (t[2] || [t[0]]).includes(id))) }; });
    ok(Object.keys(q.T).sort().join() === 'bruta,corredor', 'só vem quem o autor deixou ' + JSON.stringify(q.T)); ok(q.L.join() === '0,0,1,0,2,0,2,3,0', 'ondas de chefe ' + q.L); ok(!q.V.length, 'todos os zumbis do jogo estão na lista ' + q.V);
    const c = await p.evaluate(() => { startRound(3); spawnBoss(); const a = S.boss.v; S.zs.length = 0; S.boss = null; startRound(8); spawnBoss(); return [a, S.boss.v, !!S.boss.fury]; });
    ok(c[0] === 'observador' && /^cap/.test(c[1]) && c[2], 'chefe certo no meio e Capitão em fúria no fim ' + c);
    await p.evaluate(() => { S.boss.hp = 1; killZ(S.boss, false, 'gun'); }); await p.waitForTimeout(6000);
    ok(await p.evaluate(() => !!document.getElementById('mzFim') || S.won === 1 || S.mode === 'over'), 'vencer a última onda fecha o mapa');
    await volta();
    const d = await p.evaluate(() => [CONFIG.boss.final, CONFIG.cap.wave, bossLevel(7), zHP(5) , zCount(5)]);
    ok(d[0] === 20 && d[1] === 7 && d[2] === 1 && Math.abs(q.hp / d[3] - 2) < 0.01, 'sair do mapa devolve as ondas do jogo ' + d);
    await p.evaluate(() => { MAPA.editor.abre(); }); await aba('MAPA'); await p.evaluate(() => { [...document.querySelectorAll('#mzProp button')].find((b) => /ZUMBIS/.test(b.textContent)).click(); }); await p.waitForTimeout(300); await foto('23-zumbis-e-chefes');
    ok(await p.evaluate(() => { const L = [...document.querySelectorAll('.mzTipos button')], b = L[0]; b.click(); return L.length === 19 && MAPA.editor.E.j.ondas.tipos.comum === undefined; }), 'tocar no zumbi troca o quanto ele vem'); await p.evaluate(() => { const f = document.getElementById('mzJ'); f && f.remove(); });
  };
  PARTES.chave = async () => {
    const j = base([{ k: 'chave', t: 'interruptor', x: 300, y: 278, alvo: 'luz' }, { k: 'chave', t: 'alavanca', x: 500, y: 278, alvo: 'porta', porta: 'pab1' }, { k: 'obj', t: 'led', x: 400, y: 150, w: 300 }], { portas: [{ tipo: 'shutter', id: 'pab1', trava: 1 }], periodo: 'noite' });
    await joga(j); await parado(); await anda(300); await p.waitForTimeout(400);
    const vis = () => p.evaluate(() => { const b = document.getElementById('bAct'); return b.classList.contains('hidden') ? '' : b.innerText.replace(/\s+/g, ' '); });
    let t = await vis(); ok(/INTERRUPTOR.*APAGAR A LUZ/i.test(t), 'aviso do interruptor: ' + t); await foto('24-interruptor-aceso');
    const aperta = () => p.evaluate(() => { S.input.actEdge = true; });
    // v29.59: o 1º aperto só inspeciona, o 2º usa
    await aperta(); await p.waitForTimeout(300); ok(await p.evaluate(() => !MAPA.VIDA.est().off[0]), 'primeiro aperto só mostra o que o interruptor faz'); await aperta(); await p.waitForTimeout(300);
    const l = await p.evaluate(() => [MAPA.VIDA.est().off[0], M().lights.filter((l) => l.sala === 0 && l.i > 0).length, M().lights.filter((l) => l.sala === 1 && l.i > 0).length]); ok(l[0] === 1 && !l[1] && l[2] > 0, 'apagou a luz só deste cômodo ' + l); await foto('25-interruptor-apagado');
    await aperta(); await p.waitForTimeout(200); ok(await p.evaluate(() => !MAPA.VIDA.est().off[0] && M().lights.some((l) => l.sala === 0 && l.i > 0)), 'acendeu de novo');
    await anda(880); await p.waitForTimeout(400); t = await vis(); ok(/TRANCADA/i.test(t), 'porta trancada avisa: ' + t); await aperta(); await p.waitForTimeout(200); await aperta(); await p.waitForTimeout(200); ok(await p.evaluate(() => !S.opened.d0), 'porta trancada não abre pagando');
    await anda(500); await p.waitForTimeout(400); t = await vis(); ok(/ALAVANCA/i.test(t), 'aviso da alavanca: ' + t); await aperta(); await p.waitForTimeout(300); await foto('26-alavanca'); await aperta(); await p.waitForTimeout(300); ok(await p.evaluate(() => S.opened.d0 === 1), 'alavanca abriu a porta');
    await volta();
    j.salas[1].itens.push(j.salas[0].itens.splice(4, 1)[0]);
    const e = await p.evaluate((j) => MAPA.confere(MAPA.limpa(j)).filter((q) => q.nivel === 'erro').map((q) => q.msg), j); ok(e.length === 1 && /trancada/.test(e[0]), 'conferência acusa alavanca do lado de lá: ' + e);
    await abre(base([{ k: 'chave', t: 'alavanca', x: 400, y: 278 }]));
    await p.evaluate(() => { MAPA.editor.E.sel = { k: 'item', s: 0, i: 3 }; }); await aba('PEÇA');
    const g = await p.evaluate(() => { const E = MAPA.editor.E; const s = [...document.querySelectorAll('#mzProp select')][1]; s.value = '0'; s.onchange(); return [E.j.portas[0], E.j.salas[0].itens[3]]; });
    ok(g[0].id && g[0].trava && g[1].porta === g[0].id, 'editor liga a alavanca na porta ' + JSON.stringify(g)); await p.waitForTimeout(300); await foto('27-alavanca-editor');
  };
  PARTES.mexe = async () => {
    const G = 322; await joga(base([{ k: 'obj', t: 'vaso', x: 300, y: G, mec: 'ambos' }, { k: 'obj', t: 'sofa', x: 500, y: G, mec: 'empurra' }, { k: 'obj', t: 'arquivo', x: 660, y: G, mec: 'quebra' }, { k: 'obj', t: 'garrafao', x: 660, y: 200 }, { k: 'obj', t: 'janela', x: 780, y: 180, mec: 'quebra' }, { k: 'obj', t: 'neon', x: 420, y: 160, mec: 'quebra' }], { periodo: 'dia' }));
    await parado(); await p.waitForTimeout(2200);
    const P = () => p.evaluate(() => MAPA.VIDA.est().P.map((e) => [e.d.o.t, Math.round(e.x - M().rooms[0].x0), Math.round(e.y), e.vivo]));
    const a = await P(); ok(a.length === 6, 'peças que se mexem (o garrafão em cima da caixa entra junto) ' + JSON.stringify(a)); await anda(430); await p.waitForTimeout(300); await foto('28-pecas-antes');
    await anda(440); await passa(120, 'p.vx=90;p.onGround=true;p.x+=1.5;'); const b = await P(); ok(b[1][1] > a[1][1] + 25, 'empurrou o sofá ' + a[1][1] + ' -> ' + b[1][1]);
    await chuta(270, 1); await passa(90); const c = await P(); ok(c[0][1] > a[0][1] + 40 || !c[0][3], 'chute joga o vaso ' + a[0][1] + ' -> ' + c[0][1]);
    await chuta(610, 8); await passa(5); await p.waitForTimeout(60); await foto('29-quebrando'); await passa(120); const d = await P(); ok(!d[2][3] && d[3][2] >= G - 3, 'caixa quebrou e o garrafão caiu no chão ' + JSON.stringify(d.slice(2, 4)));
    const l = await p.evaluate(() => { const E = MAPA.VIDA.est(), e = E.P.find((q) => q.d.o.t === 'neon'); explode(e.x, e.y, 60, 500); render(); return [e.vivo, M().lights.filter((l) => l.peca != null).map((l) => l.i)]; }); ok(!l[0] && l[1].every((v) => v === 0), 'explosão quebra o letreiro e a luz dele apaga ' + JSON.stringify(l));
    const t = await p.evaluate(() => { const E = MAPA.VIDA.est(), e = E.P.find((q) => q.d.o.t === 'janela'), h = e.hp; MAPA.VIDA.tiro(e.x - 100, e.y - 10, 1, 0, 400, 30); return [h, e.hp]; }); ok(t[1] === t[0] - 30, 'tiro machuca a janela ' + t);
    await anda(560); await p.waitForTimeout(400); await foto('30-pecas-depois');
    // encostada na parede não prende o jogador
    const w = await p.evaluate(() => { const E = MAPA.VIDA.est(), e = E.P[1], p = S.player, r = M().rooms[0]; e.x = r.x1 - e.d.w / 2 + 2; p.x = e.x - e.d.w / 2 - 10; p.y = p.gy = G0; const x0 = p.x; for (let i = 0; i < 90; i++) { p.vx = 90; p.onGround = true; p.x += 1.5; MAPA.VIDA.tique(1 / 60); } return [x0, p.x, e.x]; }); ok(w[1] > w[0] + 60, 'peça presa na parede deixa passar ' + w.map(Math.round));
    await volta();
  };
  PARTES.minimo = async () => {
    await p.evaluate(() => { const E = MAPA.editor; E.abre(); }); await abre(await p.evaluate(() => MAPA.comeco()));
    const f = () => p.evaluate(() => { const E = MAPA.editor.E, q = MAPA.falta(E.j); return { lojas: q.lojas, perks: q.perks.length, er: MAPA.confere(E.j).filter((e) => e.nivel === 'erro').length, av: MAPA.confere(E.j).filter((e) => e.nivel === 'aviso').length, b: $('mzErrB').textContent }; });
    await p.waitForTimeout(900); const a = await f(); ok(a.lojas === 1 && a.perks === 6 && !a.er && a.b === 'FALTA PÔR', 'mapa novo acusa o que falta sem impedir o teste ' + JSON.stringify(a));
    await p.evaluate(() => { [...document.querySelectorAll('#mzPAbas button')].pop().click(); }); await p.waitForTimeout(300); await foto('34-falta-por');
    const t = await p.evaluate(() => { const t0 = performance.now(); [...document.querySelectorAll('#mzProp button')].find((b) => b.textContent === 'PÔR O QUE FALTA').click(); return Math.round(performance.now() - t0); });
    await p.waitForTimeout(900); const d = await f(); ok(!d.lojas && !d.perks && !d.er && d.av <= a.av, 'PÔR O QUE FALTA completa lojas e os 9 perks sem aviso novo, em ' + t + ' ms ' + JSON.stringify(d)); await foto('35-completo');
  };
  // ---- v29.58: profundidade e simetria
  const naTela = (x, y) => p.evaluate(([x, y]) => { const c = document.getElementById('mzCv'), r = c.getBoundingClientRect(), E = MAPA.editor.E, D = c.width / r.width, z = E.cam.z; return [r.left + (x + E.mm.rooms[0].x0 - E.cam.x) * z / D, r.top + (Math.round((c.height - VH * z) / 2) + y * z) / D]; }, [x, y]);
  const arrasta = async (ps) => { const q = []; for (const a of ps) q.push(await naTela(...a)); await p.evaluate((ps) => { const c = document.getElementById('mzCv'), m = (t, q) => c.dispatchEvent(new PointerEvent(t, { clientX: q[0], clientY: q[1], pointerId: 1, pointerType: 'touch', button: 0, bubbles: true })); m('pointerdown', ps[0]); for (let i = 1; i < ps.length; i++) for (let k = 1; k <= 6; k++) m('pointermove', [0, 1].map((n) => ps[i - 1][n] + (ps[i][n] - ps[i - 1][n]) * k / 6)); m('pointerup', ps[ps.length - 1]); }, q); await p.waitForTimeout(250); };
  const pecas = (de = 3) => p.evaluate((de) => MAPA.editor.E.j.salas[0].itens.slice(de).map((o) => [o.t || o.k, Math.round(o.x), o.y, o.pf || 0, o.vira || 0]), de);
  PARTES.fundo = async () => {
    const G = 322, foco = () => p.evaluate(() => { const E = MAPA.editor.E; E.sala = 0; E.multi = 0; document.getElementById('mzZa').click(); });
    await abre(base([{ k: 'obj', t: 'sofa', x: 500, y: G }, { k: 'obj', t: 'vaso', x: 300, y: G }])); await foco(); await p.waitForTimeout(300);
    await arrasta([[500, 310], [560, 325], [600, 334]]); let q = await pecas(); ok(q[0][3] >= 20 && q[0][2] === G && q[1][3] === 0, 'arrastar para baixo da linha traz o sofá para a frente ' + JSON.stringify(q));
    const c = await p.evaluate(() => { const E = MAPA.editor.E, e = E.mm.frentes[0], z = E.cam.z, meio = E.cam.x + document.getElementById('mzCv').width / z / 2; return [E.mm.frentes.length, e.o.pf]; }); ok(c[0] === 1, 'uma peça na frente ' + c);
    await p.waitForTimeout(300); await foto('36-na-frente-editor');
    // pega de novo onde ela aparece na tela e devolve para a linha
    const onde = await p.evaluate(() => { const E = MAPA.editor.E, e = E.mm.frentes[0], c = document.getElementById('mzCv'), z = E.cam.z; return Math.round(MAPA.noFundo(e.x, e.o.pf, E.cam.x + c.width / z / 2, PROF.CFG.K * Math.min(1, VW * z / c.width)) - E.mm.rooms[0].x0); });
    await arrasta([[onde, 322], [onde, 305], [onde, 290 + 8]]); q = await pecas(); ok(q[0][3] === 0 && Math.abs(q[0][1] - onde) < 8, 'pega a peça onde ela aparece e volta para a linha ' + JSON.stringify([onde, q[0]]));
    // em cima de uma peça da frente, a outra vai junto na profundidade
    const h = await p.evaluate(() => { const s = MAPA.limpaSala({ nome: 'X', w: 800, itens: [{ k: 'obj', t: 'arquivo', x: 300, y: 322, pf: 20 }, { k: 'obj', t: 'garrafao', x: 300, y: 200 }, { k: 'obj', t: 'led', x: 200, y: 100, pf: 9 }, { k: 'obj', t: 'quadro', x: 200, y: 100, pf: 9 }, { k: 'obj', t: 'sofa', x: 600, y: 322, pf: 900, mec: 'empurra' }, { k: 'obj', t: 'mesa-sinuca', x: 600, y: 322, pf: 900 }].filter((o) => MAPA.O[o.t]) }), a = MAPA.assentada ? 0 : 0, m = MAPA.compila(MAPA.limpa({ qzmapa: 2, salas: [s, { nome: 'Y', w: 600 }] })); return { f: m.frentes.map((e) => [e.o.t, e.o.pf]), l: s.itens.map((o) => [o.t, o.pf || 0]) }; });
    ok(h.f.some((e) => e[0] === 'garrafao' && e[1] === 20) && h.l.find((e) => e[0] === 'led')[1] === 0 && h.l.find((e) => e[0] === 'quadro')[1] === 3 && h.l.find((e) => e[0] === 'sofa')[1] === 0, 'profundidade é limpa e vale para o que está em cima ' + JSON.stringify(h));
    // peça que se mexe (v29.60) também vai para a frente, e continua se mexendo
    await joga(base([{ k: 'obj', t: 'v-fogueira', x: 420, y: G, pf: 20 }, { k: 'obj', t: 'v-fogueira', x: 600, y: G }], { periodo: 'noite' })); await parado(); await anda(420); await p.waitForTimeout(500); await foto('42-fogueira-na-frente');
    const viva = await p.evaluate(async () => { const m = M(), e = m.frentes[0], t = () => { const [c, x] = mkCanvas(200, VH); MAPA.poeFrente(x, e, 100, 0); return c.toDataURL(); }, a = t(); await new Promise((f) => setTimeout(f, 400)); return [m.frentes.length, m.vivos.length, a !== t()]; });
    ok(viva[0] === 1 && viva[1] === 1 && viva[2], 'fogueira na frente do personagem continua acesa e a outra fica atrás ' + JSON.stringify(viva)); await volta();
    for (const [per, n] of [['dia', '37-na-frente-dia'], ['noite', '38-na-frente-noite']]) {
      await joga(base([{ k: 'obj', t: 'sofa', x: 420, y: G, pf: 26 }, { k: 'obj', t: 'vaso', x: 330, y: G, pf: 12 }, { k: 'obj', t: 'arquivo', x: 620, y: G }, { k: 'obj', t: 'arquivo', x: 540, y: G, pf: 18 }, { k: 'obj', t: 'garrafao', x: 540, y: 200 }, { k: 'obj', t: 'poste', x: 700, y: G, pf: 20 }, { k: 'obj', t: 'quadro', x: 250, y: 200, pf: 1 }], { periodo: per }));
      await parado(); await anda(470); await p.waitForTimeout(2500); await foto(n);
      const d = await p.evaluate(() => { const e = M().frentes.find((e) => e.o.t === 'arquivo'), x = () => MAPA.noFundo(e.x - S.camX, e.o.pf, VW / 2); return { n: M().frentes.length, al: M().frentes.map((e) => +(e.al || 0).toFixed(2)), solto: M().soltos.length, passa: !M().plats.some((q) => q.y < 300 && e.x > q.x1 && e.x < q.x2) }; });
      ok(d.n === 6 && d.solto === 0, 'no jogo as peças da frente ficam fora do cenário ' + JSON.stringify(d));
      await p.evaluate(() => { const e = M().frentes.find((e) => e.o.t === 'sofa'), p = S.player; p.x = e.x; p.y = p.gy = G0; }); await p.waitForTimeout(1200);
      // para bem atrás do arquivo, que é da altura do personagem
      await p.evaluate(() => { const e = M().frentes.find((e) => e.o.t === 'arquivo'); window.__segue = setInterval(() => { S.player.x += (MAPA.noFundo(e.x - S.cam.x, e.o.pf, VW / 2) + S.cam.x - S.player.x) * 0.3; }, 30); }); await p.waitForTimeout(2500); await p.evaluate(() => clearInterval(window.__segue)); await p.waitForTimeout(300); await foto(n + '-atras');
      const al = await p.evaluate(() => M().frentes.filter((e) => /arquivo|sofa/.test(e.o.t)).map((e) => [e.o.t, +e.al.toFixed(2)])); ok(al.find((e) => e[0] === 'arquivo')[1] < 0.7, 'peça alta na frente fica translúcida com o personagem atrás ' + JSON.stringify(al)); await volta();
    }
  };
  PARTES.simetria = async () => {
    const G = 322, bt = (t) => p.evaluate((t) => { const b = [...document.querySelectorAll('#mzProp button, #mzScr .mzZoom button')].find((b) => b.textContent === t); if (!b) throw new Error('sem botão ' + t); b.click(); }, t);
    await abre(base([{ k: 'obj', t: 'cadeira', x: 200, y: G }])); await p.evaluate(() => { const E = MAPA.editor.E; E.sala = 0; E.multi = 0; document.getElementById('mzZa').click(); }); await p.waitForTimeout(300);
    await arrasta([[200, 312], [200, 312]]); await aba('PEÇA'); await bt('CÓPIA ESPELHADA'); let q = await pecas(); ok(q.length === 2 && q[1][1] === 700 && q[1][4] === 1, 'cópia espelhada do outro lado ' + JSON.stringify(q));
    await bt('SIMETRIA'); await arrasta([[200, 312], [240, 312], [300, 334]]); q = await pecas(); ok(q.length === 2 && q[0][1] + q[1][1] === 900 && q[0][3] === q[1][3] && q[0][3] > 5, 'simetria ligada: as duas andam juntas ' + JSON.stringify(q)); await p.waitForTimeout(300); await foto('39-simetria');
    await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }))); q = await pecas(); ok(!q.length, 'apagar uma apaga a gêmea ' + JSON.stringify(q));
    await p.evaluate(() => { const E = MAPA.editor.E; E.mao = { k: 'obj', t: 'vaso' }; }); const a = await naTela(150, 322); await p.evaluate((a) => { const c = document.getElementById('mzCv'); for (const t of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(t, { clientX: a[0], clientY: a[1], pointerId: 1, pointerType: 'touch', button: 0, bubbles: true })); }, a); await p.waitForTimeout(200);
    q = await pecas(); ok(q.length === 2 && Math.abs(q[0][1] + q[1][1] - 900) < 2, 'pôr uma peça põe a gêmea ' + JSON.stringify(q));
    await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }))); q = await pecas(); ok(!q.length, 'desfazer tira as duas'); await bt('SIMETRIA');
    await abre(base([{ k: 'obj', t: 'sofa', x: 150, y: G }, { k: 'obj', t: 'vaso', x: 260, y: G, pf: 14 }, { k: 'escada', x: 300, y: 214, w: 140, lado: 'dir' }, { k: 'obj', t: 'cartaz', x: 200, y: 150, txt: 'VENDE' }, { k: 'obj', t: 'arquivo', x: 700, y: G }])); await p.evaluate(() => { const E = MAPA.editor.E; E.sala = 0; E.sel = null; }); await aba('CÔMODO');
    await bt('ESQUERDA → DIREITA'); q = await pecas(0); ok(q.filter((o) => o[0] === 'sofa').length === 2 && !q.some((o) => o[0] === 'arquivo') && q.filter((o) => o[0] === 'cartaz').every((o) => !o[4]), 'repete o lado esquerdo no direito, sem virar texto ' + JSON.stringify(q)); await p.waitForTimeout(400); await foto('40-comodo-simetrico');
    await p.evaluate(() => { MAPA.editor.E.sel = null; }); await aba('CÔMODO'); const antes = JSON.stringify((await pecas(0)).map((o) => o[1]).sort()); await bt('ESPELHAR CÔMODO'); ok(JSON.stringify((await pecas(0)).map((o) => o[1]).sort()) === antes, 'espelhar um cômodo simétrico não muda nada de lugar');
    await p.evaluate(() => { const E = MAPA.editor.E, L = E.j.salas[0].itens; E.sel = { k: 'item', s: 0, i: 3 }; E.grp = { s: 0, L: [3, 4, 5] }; }); await aba('PEÇA'); await foto('41-alinhar'); await bt('ALINHAR ◀'); await bt('NO MEIO DO CÔMODO');
  };
  PARTES.clima = async () => {
    for (const [w, n] of [['tempestade', 'storm'], ['limpo', 'clear'], ['areia', 'sand']]) { await joga(base([], { clima: w }, w === 'tempestade' ? { fora: 1, som: 'praia' } : {})); const q = await p.evaluate(() => [FXV.st.wx, FXV.st.plan.slice(1).every((x) => x === FXV.st.plan[1])]); ok(q[0] === n && q[1], 'clima ' + w + ' ' + q); if (w === 'tempestade') { await parado(); await p.waitForTimeout(700); await foto('31-tempestade'); } await volta(); }
    const j = base([], { neblina: 1, periodo: 'noite' }, { som: 'cao', nev: 3 }); j.salas[1].som = 'nada'; await joga(j); await parado(); await anda(500); await p.waitForTimeout(500); await foto('32-neblina');
    const s = await p.evaluate(() => [0, 1].map((i) => MAPA.VIDA.som(M().rooms[i]))); ok(s[0][1] === 'longe_cao' && s[1][0] === 'nada', 'som escolhido por cômodo ' + JSON.stringify(s));
    await p.evaluate(() => { try { SOM.log.length = 0; } catch (e) {} }); await volta();
    const f = await p.evaluate((j) => JSON.stringify(MAPA.limpa(MAPA.limpa(j))) === JSON.stringify(MAPA.limpa(j)), Object.assign(j, { id: 'mabcd', ondas: { qtd: 50, tipos: { cao: 0 } } })); ok(f, 'arquivo salvo e aberto de novo fica igual');
    const r = await p.evaluate(() => { const o = MAPA.limpa({ qzmapa: 2, clima: '<x>', neblina: 99, ondas: { qtd: 'a', tipos: { x: 1, cao: 9 }, final: -4 }, portas: [{ id: '<b>', trava: 'x' }], salas: [{ som: '__proto__', nev: -3, itens: [{ k: 'chave', x: 5, t: 'z', alvo: 'q', porta: 'x' }, { k: 'obj', t: 'led', x: 9, anim: 'constructor', mec: 'quebra' }, { k: 'obj', t: 'balcao', x: 9, anim: 'pisca', mec: 'zzz' }] }, {}] }); return [o.clima, o.neblina, o.ondas, o.portas[0].id, o.salas[0].som, o.salas[0].nev, o.salas[0].itens]; });
    ok(r[0] === undefined && r[1] === 3 && r[3] === undefined && r[4] === undefined && r[6][0].t === 'interruptor' && !r[6][1].anim && !r[6][1].mec && !r[6][2].mec, 'campos estragados são limpos ' + JSON.stringify(r).slice(0, 260));
    await abre(j); await aba('MAPA'); await p.waitForTimeout(300); await foto('33-clima-editor');
  };
  //PARTES
  for (const k of Object.keys(PARTES)) if (!SO.length || SO.includes(k)) { console.log('-- ' + k); try { await PARTES[k](); } catch (e) { ok(false, k + ': ' + e.message.split('\n')[0]); await foto('erro-' + k); } }
  ok(!erros.length, 'sem erro de página ' + [...new Set(erros)].slice(0, 4).join(' || '));
  console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
  await b.close();
  process.exit(falhas ? 1 : 0);
})();
