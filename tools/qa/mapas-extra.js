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
    q = await p.evaluate(() => { const E = MAPA.editor.E, B = (t) => [...document.querySelectorAll('#mzProp button')].find((b) => b.textContent === t).click(); B('DUPLICAR'); const a = E.j.salas[0].itens.length; B('COPIAR'); E.sala = 1; E.cam.x = E.mm.rooms[1].x0; E.passa = null; [...document.querySelectorAll('#mzPAbas button')].find((b) => b.textContent === 'CÔMODO').click(); B('COLAR'); const c = E.j.salas.map((s) => s.itens.length), g = E.grp.L.length; B('ESPELHAR'); B('POUSAR AGORA'); const y = E.j.salas[c[1] > 1 ? 1 : 0].itens.slice(-3).map((o) => o.y); document.getElementById('mzDes').click(); document.getElementById('mzDes').click(); B; return { a, c, g, y }; });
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
    ok(h.f.some((e) => e[0] === 'garrafao' && e[1] === 20) && h.l.find((e) => e[0] === 'led')[1] === 3 && h.l.find((e) => e[0] === 'quadro')[1] === 3 && h.l.find((e) => e[0] === 'sofa')[1] === 0, 'profundidade é limpa e vale para o que está em cima ' + JSON.stringify(h));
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
  // ---- v29.63: tamanho, fio, peça virada, camadas e luz
  const seleciona = (i) => p.evaluate((i) => { const E = MAPA.editor.E; E.sala = 0; E.multi = 0; E.grp = null; E.sel = { k: 'item', s: 0, i }; document.getElementById('mzZa').click(); MAPA.editor.pinta(1); }, i);
  /** Puxa o ponto id da peça escolhida dx, dy (px do mapa) com o ponteiro, como a pessoa faz. */
  const puxa = (id, dx, dy) => p.evaluate(([id, dx, dy]) => { const q = MAPA.editor.puxadores().find((q) => q.id === id), c = document.getElementById('mzCv'), T = MAPA.editor.tela, m = (t, a) => c.dispatchEvent(new PointerEvent(t, { clientX: a[0], clientY: a[1], pointerId: 1, pointerType: 'mouse', button: 0, bubbles: true })); m('pointerdown', T(q.x, q.y)); m('pointermove', T(q.x + dx / 2, q.y + dy / 2)); m('pointermove', T(q.x + dx, q.y + dy)); m('pointerup', T(q.x + dx, q.y + dy)); }, [id, dx, dy]);
  const caixa1 = (i) => p.evaluate((i) => { const o = MAPA.editor.E.j.salas[0].itens[i], f = MAPA.figObj(o), y = MAPA.topoObj(o, f); return { x0: Math.round(o.x - f.w / 2), x1: Math.round(o.x + f.w / 2), y0: Math.round(y), y1: Math.round(y + f.h), w: f.w, h: f.h, o }; }, i);
  const perto = (a, b, d = 3) => Math.abs(a - b) <= d;
  PARTES.tamanho = async () => {
    const G = 322;
    await abre(base([{ k: 'obj', t: 'poste', x: 200, y: G }, { k: 'obj', t: 'vaso', x: 330, y: G }, { k: 'obj', t: 'cartaz', x: 450, y: 150, txt: 'VENDE' }, { k: 'obj', t: 'sofa', x: 620, y: G }, { k: 'obj', t: 'vaso', x: 760, y: 200, fis: 0 }]));
    for (const [i, id, dx, dy, nome, conf] of [
      [3, 'alto', 0, -60, 'poste mais alto com o pé no lugar', (a, b) => perto(b.h - a.h, 60) && a.y1 === b.y1], [4, 'd', 30, 0, 'vaso mais largo para a direita', (a, b) => perto(b.w - a.w, 30) && perto(a.x0, b.x0)],
      [5, 'base', 0, 50, 'base da placa desce e o topo fica', (a, b) => perto(b.h - a.h, 50) && perto(a.y0, b.y0)], [5, 'e', -40, 0, 'placa cresce para a esquerda', (a, b) => perto(b.w - a.w, 40) && perto(a.x1, b.x1)],
      [6, 'canto', 40, -20, 'canto aumenta o sofá por igual', (a, b) => b.w > a.w + 10 && perto(b.w / a.w, b.h / a.h, 0.05) && a.y1 === b.y1], [7, 'base', 0, 60, 'base da peça no ar desce e o topo fica', (a, b) => perto(b.h - a.h, 60) && perto(a.y0, b.y0)]]) {
      await seleciona(i); await p.evaluate((i) => { const E = MAPA.editor.E; E.cam.z = Math.min(3, E.cam.z * 3); E.cam.x = E.mm.rooms[0].x0 + E.j.salas[0].itens[i].x - document.getElementById('mzCv').width / E.cam.z / 2; }, i); await p.waitForTimeout(120); const a = await caixa1(i); await puxa(id, dx, dy); const b = await caixa1(i);
      ok(conf(a, b), nome + ' ' + JSON.stringify([[a.x0, a.y0, a.w, a.h], [b.x0, b.y0, b.w, b.h], b.o.ew, b.o.eh]));
    }
    await seleciona(3); await aba('PEÇA'); await p.waitForTimeout(300); await foto('50-tamanho');
    const m = await p.evaluate(() => { const o = MAPA.limpaItem({ k: 'obj', t: 'poste', x: 100, y: G0 }, 800), f = MAPA.figNu(o); return [f.h, MAPA.miolo(f, 1)]; }); ok(!!m[1], 'poste cresce pelo cano, sem deformar a ponta ' + JSON.stringify(m));
    // tudo que existe aguenta ser esticado; onde se pisa acompanha o tamanho
    const t = await p.evaluate(() => { const L = [], T = []; for (const D of Object.values(MAPA.O)) { if (D.linha || D.vivo && D.w) continue; try { const o = MAPA.limpaItem({ k: 'obj', t: D.id, x: 400, y: 250 }, 900), a = MAPA.figObj(o), q = MAPA.comTamanho(o, a.w * 1.7, a.h * 1.4, 900), b = MAPA.figObj(q); const foge = (n, v, k) => Math.abs(n / v - k) > 0.12 && Math.abs(n - v * k) > 2; if (foge(b.w, a.w, 1.7) || foge(b.h, a.h, 1.4)) L.push([D.id, a.w, b.w, a.h, b.h]); } catch (e) { L.push([D.id, e.message]); } } const s = MAPA.limpaSala({ nome: 'X', w: 800, itens: [{ k: 'obj', t: 'sofa', x: 300, y: G0, ew: 2000, eh: 2000 }] }); return { n: Object.keys(MAPA.O).length, L, piso: G0 - MAPA.pisos(s, 300)[0], topo: MAPA.O.sofa.topo }; });
    ok(!t.L.length, t.n + ' peças: todas aumentam ' + JSON.stringify(t.L).slice(0, 400)); ok(!t.topo || perto(t.piso, t.topo * 2, 4), 'o assento do sofá sobe junto ' + t.topo + ' para ' + t.piso);
    await joga(await p.evaluate(() => JSON.parse(JSON.stringify(MAPA.editor.E.j)))); await parado(); await anda(400); await p.waitForTimeout(400); await foto('51-tamanho-no-jogo'); await volta();
  };
  PARTES.fio = async () => {
    const G = 322, v = ['v-ventilador-teto', 'v-ventilador', 'tv-parede'], tem = await p.evaluate(() => Object.values(MAPA.O).filter((D) => D.vivo).map((D) => [D.id, D.nome])); console.log('    vivas ' + JSON.stringify(tem));
    const L = tem.map((q) => q[0]).filter((q) => /vent|cano/.test(q)).slice(0, 4).concat('tv-parede');
    const it = []; L.forEach((t, i) => { it.push({ k: 'obj', t, x: 130 + i * 150, y: 170, fio: i % 2 ? 'cano' : 'corrente', vira: i % 2, s: 5 }); });
    await abre(base(it)); let n = await p.evaluate(() => MAPA.editor.E.j.salas[0].itens.slice(3).map((o) => [o.t, MAPA.fios(o)])); ok(n.every((q) => q[1] === (/varal|roupa/.test(q[0]) ? 2 : 1)), 'peça comum fica presa por um fio no meio ' + JSON.stringify(n));
    await seleciona(3); await aba('PEÇA'); await p.waitForTimeout(300); await foto('52-fio-unico');
    await p.evaluate(() => { const s = [...document.querySelectorAll('#mzProp .mzCampo')].find((c) => /Quantos fios/.test(c.textContent)).querySelector('select'); s.value = '2'; s.onchange(); }); n = await p.evaluate(() => MAPA.editor.E.j.salas[0].itens[3].nf); ok(n === 2, 'dá para trocar para dois fios'); await p.waitForTimeout(200); await foto('53-fio-duplo');
  };
  PARTES.virada = async () => {
    // cada peça que se mexe, virada, tem que aparecer na partida igual à virada do criador
    await abre(base([])); const q = await p.evaluate(() => { const R = []; for (const D of Object.values(MAPA.O)) if (D.vivo) { const s = (v, e) => MAPA.limpa({ qzmapa: 2, visual: 'adega', salas: [{ nome: 'X', w: 600, itens: [Object.assign({ k: 'obj', t: D.id, x: 300, y: 250, vira: v, s: 3 }, e)] }] }), foto = (v, e) => { const m = MAPA.compila(s(v, e)), o = m.vivos[0], [c, x] = mkCanvas(800, 500); o.fn(x, Math.round(o.x), Math.round(o.y), o.it, 2.4, o.w); return [x.getImageData(0, 0, 800, 500).data, o, MAPA.figObj(o.it)]; };
      const [a, o, f] = foto(0), [b] = foto(1), x0 = Math.round(o.x + f.ox), S = 2 * x0 + f.w; let dif = 0, n = 0; for (let y = 0; y < 500; y++) for (let x = 0; x < 800; x++) { const X = S - 1 - x; if (X < 0 || X >= 800) continue; const i = (y * 800 + x) * 4, j = (y * 800 + X) * 4; if (a[i + 3] > 40 || b[j + 3] > 40) { n++; if (Math.abs(a[i] - b[j]) + Math.abs(a[i + 3] - b[j + 3]) > 40) dif++; } } R.push([D.id, n, dif]); } return R; });
    ok(q.length > 5 && q.every((r) => r[2] <= r[1] * 0.02), q.length + ' peças que se mexem viram na partida ' + JSON.stringify(q.filter((r) => r[2] > r[1] * 0.02)));
    const L = q.map((r) => r[0]).filter((t) => /cano|vent|fog/.test(t)).slice(0, 3); await joga(base([].concat(...L.map((t, i) => [{ k: 'obj', t, x: 180 + i * 250, y: 250 }, { k: 'obj', t, x: 270 + i * 250, y: 250, vira: 1, ew: i === 1 ? 1800 : 1000, eh: i === 1 ? 1800 : 1000 }])))); await parado(); await anda(450); await p.waitForTimeout(500); await foto('54-virada-no-jogo'); await volta();
  };
  PARTES.camada = async () => {
    const G = 322, itens = [{ k: 'perk', t: 'jug', x: 300, y: G }, { k: 'obj', t: 'sofa', x: 320, y: G }, { k: 'obj', t: 'vaso', x: 470, y: G }, { k: 'obj', t: 'led', x: 600, y: 270, w: 160 }, { k: 'obj', t: 'cadeira', x: 720, y: G, mec: 'ambos' }].filter(Boolean);
    await abre(base(itens)); const cam = async (i, k) => { await seleciona(i); await aba('PEÇA'); await p.evaluate((k) => document.querySelector('.mzCamadas [data-cam="' + k + '"]').click(), k); }, ve = () => p.evaluate(() => MAPA.editor.E.j.salas[0].itens.slice(3).map((o) => o.k === 'obj' ? [o.t, MAPA.camada(o)] : 0).filter(Boolean));
    await cam(4, 'coisas'); await cam(5, 'gente'); await cam(6, 'gente'); let q = await ve(); ok(JSON.stringify(q.slice(0, 3)) === JSON.stringify([['sofa', 'coisas'], ['vaso', 'gente'], ['led', 'gente']]), 'escolhe a camada de cada peça ' + JSON.stringify(q));
    if (q[3]) { await cam(7, 'gente'); q = await ve(); ok(q[3][1] === 'gente', 'peça que empurra também vai para a frente'); }
    await p.waitForTimeout(300); await foto('55-camadas');
    await arrasta([[470, 312], [500, 312], [520, 314]]); q = await ve(); ok(q[1][1] === 'gente', 'arrastar não perde a camada ' + JSON.stringify(q)); await cam(5, 'fundo'); q = await ve(); ok(q[1][1] === 'fundo', 'atrás de tudo'); await cam(5, ''); q = await ve(); ok(q[1][1] === '', 'volta ao normal'); await cam(5, 'gente');
    await joga(await p.evaluate(() => JSON.parse(JSON.stringify(MAPA.editor.E.j)))); await parado(); await anda(320); await p.waitForTimeout(3600); await foto('56-camadas-no-jogo');
    // confere pela ordem de pintura: quem chama o desenho de quem primeiro
    const o = await p.evaluate(() => { const L = [], g0 = [drawPlayer], P0 = MAPA.drawMeios, F0 = MAPA.drawFrentes; drawPlayer = function () { L.push('gente'); return g0[0].apply(this, arguments); }; MAPA.drawMeios = function () { L.push('meio'); return P0.apply(this, arguments); }; MAPA.drawFrentes = function () { L.push('frente'); return F0.apply(this, arguments); }; render(); drawPlayer = g0[0]; MAPA.drawMeios = P0; MAPA.drawFrentes = F0; const m = M(); return [L, m.meios.map((e) => e.o.t), m.frentes.map((e) => e.o.t), m.moveis.map((d) => d.o.cam || 0)]; });
    ok(o[0].join() === 'meio,gente,frente' && o[1].join() === 'sofa' && o[2].join() === 'vaso,led' || o[2].join() === 'led,vaso', 'sofá tapa a máquina e fica atrás do personagem; vaso e LED na frente dele ' + JSON.stringify(o)); await volta();
  };
  PARTES.pilha = async () => {
    // pegar a peça certa, lista de camadas e trocar de cômodo sem puxar outra junto
    const G = 322, sa = (it) => ({ nome: 'B', w: 700, itens: it }), j = base([{ k: 'obj', t: 'sofa', x: 320, y: G }, { k: 'obj', t: 'vaso', x: 330, y: G }, { k: 'obj', t: 'quadro', x: 330, y: 200 }, { k: 'obj', t: 'led', x: 330, y: 200, w: 160 }]);
    j.salas[1] = (sa([{ k: 'saida', x: 60 }, { k: 'obj', t: 'vaso', x: 200, y: G }, { k: 'obj', t: 'vaso', x: 260, y: G }, { k: 'obj', t: 'vaso', x: 320, y: G }, { k: 'obj', t: 'vaso', x: 380, y: G }]));
    await abre(j); await seleciona(3);
    const xs = (i) => p.evaluate((i) => MAPA.editor.E.j.salas[i].itens.map((o) => [o.t, o.x, o.y]), i), sel = () => p.evaluate(() => { const E = MAPA.editor.E; return E.sel && E.sel.k === 'item' ? E.j.salas[E.sel.s].itens[E.sel.i].t : null; }), solta = () => p.evaluate(() => { const E = MAPA.editor.E; E.sel = null; E.fixa = 0; E.painel = 'comodo'; MAPA.editor.pinta(1); });
    await solta(); const a = await xs(0); await arrasta([[330, 304], [380, 304], [420, 304]]); let b = await xs(0);
    ok(b[4][1] > a[4][1] + 60 && b[3][1] === a[3][1], 'arrastar o vaso na frente do sofá leva só o vaso ' + JSON.stringify([a[4], b[4], a[3], b[3]]));
    await abre(j); await solta(); const toca = (x, y) => arrasta([[x, y], [x, y]]); await toca(330, 304); const s1 = await sel(); await toca(330, 304); const s2 = await sel(); ok(s1 === 'vaso' && s2 === 'sofa', 'tocar de novo pega a de trás ' + s1 + ' ' + s2);
    await arrasta([[330, 304], [400, 304], [430, 304]]); b = await xs(0); ok(b[3][1] > a[3][1] + 60 && b[4][1] === a[4][1], 'a escolhida de trás anda, mesmo com outra na frente ' + JSON.stringify([b[3], b[4]]));
    // leva o sofá para o cômodo do lado: nenhum vaso de lá pode sair do lugar
    await abre(j); await solta(); await p.evaluate(() => { const E = MAPA.editor.E; E.cam.z = E.cam.z / 2.4; E.cam.x = 300; }); await p.waitForTimeout(200); const v0 = await xs(1);
    await arrasta([[300, 300], [700, 300], [1000, 300], [1450, 300]]); const v1 = await xs(1); ok(v1.length === 6 && v1[5][0] === 'sofa' && JSON.stringify(v1.slice(0, 5)) === JSON.stringify(v0), 'mudar de cômodo não puxa outra peça ' + JSON.stringify(v1));
    // lista
    await abre(j); await seleciona(3); await aba('CAMADAS'); await p.waitForTimeout(250); await foto('66-lista-de-camadas');
    const bt = (t) => p.evaluate((t) => { [...document.querySelectorAll('#mzProp button')].find((b) => b.textContent === t).click(); }, t), lista = () => p.evaluate(() => [...document.querySelectorAll('.mzPilha>*')].map((q) => q.tagName === 'H4' ? '#' + q.dataset.c : q.querySelector('span').textContent)), ord = () => p.evaluate(() => MAPA.ordem(MAPA.editor.E.j.salas[0].itens).filter((o) => o.k === 'obj').map((o) => o.t + (MAPA.camada(o) ? ':' + MAPA.camada(o) : '')).join());
    console.log('    ' + (await lista()).join(' | ')); const o0 = await ord(); await bt('PRA FRENTE'); const o1 = await ord(); ok(o0.indexOf('sofa') < o0.indexOf('vaso') && o1.indexOf('sofa') > o1.indexOf('vaso'), 'PRA FRENTE passa o sofá na frente do vaso ' + o0 + ' > ' + o1);
    await bt('PRA FRENTE'); ok(/sofa:coisas/.test(await ord()), 'no fim da camada, sobe para a próxima'); await bt('PRA TRÁS'); await bt('PRA TRÁS'); ok(await ord() === o0, 'PRA TRÁS volta tudo ' + await ord());
    for (let i = 0; i < 6; i++) await bt('PRA TRÁS'); ok(/sofa:fundo/.test(await ord()), 'chega atrás de tudo'); for (let i = 0; i < 9; i++) await bt('PRA FRENTE'); ok(/sofa:gente/.test(await ord()), 'chega na frente do personagem ' + await ord());
    // arrastar na lista: o LED para baixo do quadro
    const puxa = (de, para) => p.evaluate(([de, para]) => { const L = [...document.querySelectorAll('.mzCam')], rola = L.find((l) => l.querySelector('span').textContent === para).scrollIntoView({ block: 'center' }), q = (t) => L.find((l) => l.querySelector('span').textContent === t), a = q(de).querySelector('i'), r = q(para).getBoundingClientRect(), ra = a.getBoundingClientRect(), m = (t, y) => a.dispatchEvent(new PointerEvent(t, { clientX: ra.left + 4, clientY: y, pointerId: 1, bubbles: true, cancelable: true })); m('pointerdown', ra.top + 5); m('pointermove', r.bottom - 3); m('pointerup', r.bottom - 3); }, [de, para]), nomes = await p.evaluate(() => [MAPA.O.led.nome, MAPA.O.quadro.nome]);
    await puxa(...nomes); const o2 = await ord(); ok(o2.indexOf('led') < o2.indexOf('quadro') && o2.indexOf('led') >= 0, 'arrastar na lista muda a ordem ' + o2);
    // trancar
    await abre(j); await seleciona(4); await aba('CAMADAS'); await p.evaluate(() => document.querySelector('.mzCam.on button').click()); await solta(); await toca(330, 304); ok(await sel() === 'sofa', 'peça trancada não é pega ' + await sel());
    const t = await p.evaluate(() => { const E = MAPA.editor.E, L = MAPA.limpa(JSON.parse(JSON.stringify(E.j))); return L.salas[0].itens[4].tranca; }); ok(t === 1, 'a tranca fica guardada no mapa');
    // no jogo: peça parada na frente de uma que se mexe
    const viva = await p.evaluate(() => Object.values(MAPA.O).find((D) => D.vivo && D.parede && /vent/.test(D.id)).id); const m = await p.evaluate((viva) => { const m = MAPA.compila(MAPA.limpa({ qzmapa: 2, visual: 'adega', salas: [{ nome: 'X', w: 600, itens: [{ k: 'obj', t: viva, x: 300, y: 250 }, { k: 'obj', t: 'quadro', x: 300, y: 250, z: 1 }, { k: 'obj', t: 'quadro', x: 500, y: 250, z: 1 }] }] })); return [m.vivos.length, m.acima.map((e) => e.o.t + e.o.x)]; }, viva); ok(m[0] === 1 && m[1].join() === 'quadro300', 'peça na frente de uma animada continua na frente na partida ' + JSON.stringify(m));
  };
  PARTES.fogo = async () => {
    // fogo nunca fica no ar: nem peça do criador, nem o que nasce de explosão
    const G = 322, UP = 220, it = [{ k: 'piso', t: 'laje', x: 200, y: UP, w: 260 }, { k: 'obj', t: 'v-fogo', x: 160, y: 120, fis: 0, fio: 'corda' }, { k: 'obj', t: 'v-fogo', x: 480, y: 120 }, { k: 'obj', t: 'sofa', x: 620, y: G }, { k: 'obj', t: 'v-fogueira', x: 620, y: 150, fis: 0 }, { k: 'luz', t: 'vela', x: 760, y: 150 }, { k: 'luz', t: 'vela', x: 250, y: 120 }];
    await abre(base(it)); const pes = () => p.evaluate(() => { const s = MAPA.editor.E.j.salas[0]; return s.itens.slice(3).map((o) => o.k === 'luz' ? [o.t, o.y + 9] : o.k === 'obj' ? [o.t, o.y + MAPA.pe(o), o.fio || ''] : [o.k, o.y]); }), a = await pes(), so = a[4][1];
    ok(a[1][1] === UP && !a[1][2] && a[2][1] === G && so < G - 4 && so > G - 40 && a[5][1] === G && a[6][1] === UP, 'fogo e vela descem até o andar, o chão e o assento ' + JSON.stringify(a));
    await arrasta([[480, 310], [500, 200], [520, 140]]); const b = await pes(); ok(b[2][1] === G, 'solto no ar, volta para o chão ' + JSON.stringify(b[2])); await foto('67-fogo-criador');
    await joga(await p.evaluate(() => JSON.parse(JSON.stringify(MAPA.editor.E.j)))); await parado(); await anda(420); await p.waitForTimeout(3600);
    const q = await p.evaluate(async (UP) => { const X = M().rooms[0].x0; S.fires.push({ x: X + 330, y: UP, w: 60, t: 6, tick: 9 }, { x: X + 520, y: 100, w: 45, t: 6, tick: 9 }); await new Promise((r) => setTimeout(r, 1300)); return S.fires.map((f) => { const n = {}; for (const c of f.c) n[Math.round(c.y)] = (n[Math.round(c.y)] || 0) + 1; return n; }); }, UP);
    ok(q[0][G] > 5 && Object.values(q[0]).reduce((x, y) => x + y) === 20 && q[1][G] === 15, 'fogo de explosão passa da beira do andar e cai no chão ' + JSON.stringify(q)); await foto('68-fogo-no-jogo');
    const d = await p.evaluate(() => { const X = M().rooms[0].x0, h0 = S.player.hp; S.player.x = X + 520; S.player.y = S.player.gy = G0; S.fires[1].tick = 0; S.player.inv = 0; updateNades(0.016); return h0 - S.player.hp; }); ok(d > 0, 'o fogo que caiu queima quem está no chão ' + d); await volta();
  };
  PARTES.luzes = async () => {
    const T = await p.evaluate(() => Object.keys(MAPA.LUZES.TIPOS)), C = await p.evaluate(() => MAPA.LUZES.CLIMAS.map((c) => c.id));
    await abre(base([])); await p.evaluate(() => { const E = MAPA.editor.E; E.sala = 0; document.getElementById('mzZa').click(); [...document.querySelectorAll('#mzAbas button')].find((b) => b.textContent === 'LUZ').click(); }); await p.waitForTimeout(3500); await foto('60-hub-de-luz');
    const lim = await p.evaluate(() => { const o = MAPA.limpaItem({ k: 'luz', t: 'canhao', x: 100, y: 100, ang: 999, ab: -5, r: 9999, f: 900, cor: 'red', vel: 77, so: 1, lixo: 1 }, 500), v = MAPA.limpaItem({ k: 'luz', t: 'lampada', x: 170, y: 206 }, 500), s = MAPA.limpaSala({ w: 500, esc: 500, tom: 'x' }); return [o, v, s.esc, s.tom]; });
    ok(lim[0].ang === 180 && lim[0].ab === 8 && lim[0].r === 600 && lim[0].f === 150 && lim[0].cor === '#ff3d8b' && lim[0].vel === 5 && !lim[0].lixo && JSON.stringify(lim[1]) === '{"k":"luz","t":"lampada","x":170,"y":206,"r":100,"cor":"#ffd58a","fio":""}' && lim[2] === 100 && lim[3] === undefined, 'campos da luz são conferidos ' + JSON.stringify(lim));
    // nenhum tipo pisca mais que 2,6 vezes por segundo, nem na velocidade 5
    const hz = await p.evaluate((T) => { const R = {}; for (const t of T) { const o = MAPA.limpaItem({ k: 'luz', t, x: 100, y: 100, vel: 5 }, 500), l = Object.assign(MAPA.LUZES.doMapa(o)); if (!l.lz) continue; const [c, x] = mkCanvas(1, 1); let ant = 0, n = 0, max = 0, min = 9; const V = []; for (let k = 0; k < 600; k++) { let s = 0; const g = new Proxy(x, { get: (a, b) => b === 'drawImage' || b === 'fill' || b === 'fillRect' ? () => { s += a.globalAlpha; } : typeof a[b] === 'function' ? a[b].bind(a) : a[b], set: (a, b, v) => { a[b] = v; return true; } }); MAPA.LUZES.forma(g, l, 100, l.i, k / 60, '', null); V.push(s); } const hi = Math.max(...V), lo = Math.min(...V), mei = (hi + lo) / 2; if (hi - lo > hi * 0.5) for (let k = 1; k < 600; k++) if (V[k] > mei && V[k - 1] <= mei) n++; R[t] = n / 10; } return R; }, T);
    ok(Object.values(hz).every((v) => v <= 2.7), 'nada pisca rápido demais ' + JSON.stringify(hz));
    for (const [n, L] of [['61', T.slice(3, 10)], ['62', T.slice(10)]]) { await joga(base(L.map((t, i) => ({ k: 'luz', t, x: 70 + i * 125, y: t === 'chao' ? 316 : t === 'vela' ? 262 : 150 })), { periodo: 'noite' }, { esc: 78 })); await parado(); await anda(450); await p.waitForTimeout(500); await foto(n + '-tipos-de-luz'); const ms = await p.evaluate(() => { const t = performance.now(); for (let i = 0; i < 40; i++) { S.t += 0.05; render(); } return (performance.now() - t) / 40; }); console.log('    quadro ' + ms.toFixed(1) + ' ms'); await volta(); }
    await abre(base([{ k: 'obj', t: 'sofa', x: 320, y: 322 }, { k: 'obj', t: 'balcao', x: 600, y: 322 }, { k: 'chave', t: 'interruptor', x: 760, y: 278, alvo: 'luz' }]));
    const antes = await p.evaluate(() => MAPA.editor.E.j.salas[0].itens.length);
    for (const c of ['baile', 'luar', 'sangue', 'boteco', 'palco', 'globo']) {
      const q = await p.evaluate((c) => { const E = MAPA.editor.E; E.sala = 0; if (E.aba !== 'luz') [...document.querySelectorAll('#mzAbas button')].find((b) => b.textContent === 'LUZ').click(); document.querySelector('#mzLista [data-clima="' + c + '"]').click(); document.getElementById('mzZa').click(); return [E.luz, E.j.salas[0].esc, E.j.salas[0].itens.filter((o) => o.k === 'luz').length, E.j.salas[0].itens.filter((o) => o.k !== 'luz').length]; }, c);
      ok(q[0] === 1 && q[1] > 0 && q[2] > 0 && q[3] === antes - 1, 'clima ' + c + ' troca só as luzes ' + q); await p.waitForTimeout(300); await foto('63-clima-' + c + '-criador');
      await joga(await p.evaluate(() => JSON.parse(JSON.stringify(MAPA.editor.E.j)))); await parado(); await anda(450); await p.waitForTimeout(3600); await foto('64-clima-' + c + '-jogo');
      if (c === 'sangue') { const a = await p.evaluate(async () => { const k = M().chaves[0]; const n = () => M().lights.filter((l) => l.lz && l.sala === 0 && l.i > 0).length, x = n(); S.mz.off[0] = 1; await new Promise((r) => setTimeout(r, 200)); const y = n(); S.mz.off[0] = 0; return [x, y]; }); ok(a[0] > 0 && a[1] === 0, 'interruptor apaga as luzes novas ' + a); }
      await volta();
    }
    // apontar puxando o ponto azul
    await abre(base([{ k: 'luz', t: 'refletor', x: 400, y: 120 }])); await seleciona(3); await aba('PEÇA'); await puxa('mira', -160, 0); const r1 = await p.evaluate(() => MAPA.editor.E.j.salas[0].itens[3]); ok(r1.ang < 0 || r1.ang == null && false, 'puxar o ponto azul aponta o refletor ' + JSON.stringify(r1)); await p.evaluate(() => { if (!MAPA.editor.E.luz) document.getElementById('mzLuz').click(); }); await p.waitForTimeout(300); await foto('65-apontar');
    const e = await p.evaluate(() => { const E = MAPA.editor.E, t = performance.now(); for (let i = 0; i < 20; i++) { const [c, x] = mkCanvas(10, 10); MAPA.LUZES.pinta(x, E.mm, E.j, 0, E.mm.w, i); } return (performance.now() - t) / 20; }); console.log('    luz no criador ' + e.toFixed(1) + ' ms');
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
  // v29.74: criador sem música, cor em toda peça, grafites e peças novas
  const CORB = (q, k) => p.evaluate(([q, k]) => { const c = [...document.querySelectorAll('#mzProp .mzCampo')].find((d) => d.firstChild.textContent.trim().toLowerCase() === q.toLowerCase()); if (!c) return 'sem campo ' + q; const b = [...c.querySelectorAll('.mzCor')].find((b) => k ? b.title === k : b.textContent === 'ORIGINAL'); b.click(); return 1; }, [q, k]);
  PARTES.musica = async () => {
    const pede = () => p.evaluate(async () => { const o = SFX.mus; let v = 'nada'; SFX.mus = function (k) { v = k; return o.apply(SFX, arguments); }; await new Promise((r) => setTimeout(r, 1300)); SFX.mus = o; return v; });
    await abre(base([])); ok(await pede() === null, 'tela do criador não toca música');
    await joga(base([])); ok(await pede() === null, 'partida de teste não toca música');
    await volta(); await p.evaluate(() => MAPA.editor.fecha && MAPA.editor.fecha()); await p.waitForTimeout(300);
    const m = await pede(); ok(m === 'amb', 'menu do jogo segue com a música dele: ' + m);
  };
  PARTES.cores = async () => {
    const r = await p.evaluate(async () => {
      while (!GRA.ok) await new Promise((f) => setTimeout(f, 50));
      const px = (o) => { const f = MAPA.figObj(MAPA.limpaItem(o, 4000)); return f.c.toDataURL(); }, mortas = [], instavel = [], sem = []; let n = 0;
      for (const D of Object.values(MAPA.O)) {
        if (D.vivo) continue;
        const o = { k: 'obj', t: D.id, x: 300, y: D.parede ? 200 : 322, s: 7 }, a = px(o), K = (D.cor ? ['cor'] : []).concat(MAPA.tingivel(D).filter((k) => k === 'c1')); n++;
        if (!K.length && !D.brilho && !D.semCor) sem.push(D.id);
        for (const k of K) { const b = px(Object.assign({}, o, { [k]: '#2ab0a0' })), c = px(Object.assign({}, o, { [k]: '#f0a02a' })); if (b === a || c === a || b === c) mortas.push(D.id + '.' + k); }
        if (px(o) !== a) instavel.push(D.id);
      }
      const l = MAPA.limpaItem({ k: 'obj', t: 'sofa', x: 100, y: 322, c1: 'red', c2: '#12345G' }, 900), l2 = MAPA.limpaItem({ k: 'obj', t: 'lousa', x: 100, y: 200, c1: '#ABCDEF', c2: '<b>' }, 900);
      return { n, mortas, instavel, sem, l: [l.c1, l.c2, l2.c1, l2.c2] };
    });
    ok(!r.mortas.length, r.n + ' peças: toda cor escolhida muda o desenho ' + r.mortas); ok(!r.instavel.length, 'voltar para a cor original volta o desenho de antes ' + r.instavel); ok(!r.sem.length, 'nenhuma peça parada ficou sem cor ' + r.sem);
    ok(JSON.stringify(r.l) === '[null,null,"#abcdef",null]', 'cor estragada no arquivo é jogada fora ' + JSON.stringify(r.l));
    await abre(base([{ k: 'obj', t: 'casa-bloco', x: 560, y: 322 }, { k: 'obj', t: 'cadeira', x: 400, y: 322 }, { k: 'expl', t: 'barrel', x: 330, y: 322 }]));
    const o = (i) => p.evaluate((i) => MAPA.editor.E.j.salas[0].itens[i], i);
    await seleciona(3); await aba('PEÇA'); await CORB('Cor', '#ff3d8b'); await CORB('Cor do detalhe', '#2ab0a0'); let q = await o(3); ok((q.cor || q.c1) === '#ff3d8b' && q.c2 === '#2ab0a0', 'paleta pinta a casa ' + JSON.stringify(q)); await p.waitForTimeout(300); await foto('71-paleta-na-casa');
    await CORB('Cor do detalhe', ''); q = await o(3); ok(!q.c2, 'ORIGINAL tira a cor do detalhe'); await p.evaluate(() => [...document.querySelectorAll('#mzProp button')].find((b) => b.textContent === 'SORTEAR CORES').click()); const q2 = await o(3); ok(q2.c2 && JSON.stringify(q2) !== JSON.stringify(q), 'SORTEAR CORES troca as cores');
    await seleciona(4); await aba('PEÇA'); await CORB('Cor', '#7a3df0'); ok((await o(4)).cor === '#7a3df0', 'cadeira aceita roxo');
  };
  PARTES.grafites = async () => {
    const G = ['gr-bolha', 'gr-bloco', 'gr-pincel', 'gr-gotico', 'gr-marcador'], L = G.map((t, i) => ({ k: 'obj', t, x: 160 + (i % 3) * 270, y: i < 3 ? 130 : 200, txt: ['QUEBRADA Z', 'ZONA NORTE', 'MORRO', 'FAVELA', 'É NÓIS'][i] })), F = ['zumbi', 'caveira', 'lata', 'boombox', 'coracao', 'gato', 'pombo', 'capivara'].map((t, i) => ({ k: 'obj', t: 'fig-' + t, x: 90 + i * 105, y: 220 })), M5 = ['zumbi', 'sol', 'baile', 'mar', 'fe'].map((t, i) => ({ k: 'obj', t: 'mural-' + t, x: 190 + i * 370, y: 150 }));
    const lg = await p.evaluate(() => { const o = MAPA.limpaItem({ k: 'obj', t: 'gr-bolha', x: 900, y: 150, txt: 'WWWWWWWWWWWWWWWWWWWWWWWW' }, 4000), f = MAPA.figObj(o), g = GRA.escreve(o.txt, 'bolha', o.cor, o.cor2, o.s); return [f.w, g.width]; });
    ok(lg[0] >= lg[1] - 60, 'palavra comprida não é cortada ' + lg);
    for (const [n, I, w] of [['72-letras', L, 900], ['73-figuras', F, 900], ['74-murais', M5, 1950]]) { const j = base(I, {}, { w, geral: 0 }); await abre(j); await p.waitForTimeout(500); await foto(n + '-criador'); await joga(j); await parado(); await anda(w === 1950 ? 560 : 450); await p.waitForTimeout(700); await foto(n + '-jogo'); await volta(); }
    // parede com grafite solto: igual no criador e na partida
    const a = await p.evaluate(() => { const A = GRA.atlas(); return A.r.length; }); ok(a > 30, a + ' grafites prontos para as paredes');
  };
  PARTES.pecas74 = async () => {
    const C = await p.evaluate(() => ['servico', 'musica', 'bairro', 'sobrev', 'natureza'].map((c) => [c, Object.values(MAPA.O).filter((D) => D.cat === c).map((D) => [D.id, MAPA.figObj(MAPA.limpaItem({ k: 'obj', t: D.id, x: 400, y: D.parede ? 180 : 322, s: 7 }, 4000)).w, D.parede ? 1 : 0])]));
    for (const [c, L] of C) { let x = 90; const I = L.map(([t, w, pa]) => { const o = { k: 'obj', t, x: Math.round(x + w / 2), y: pa ? 150 : 322 }; x += w + 26; return o; }), w = Math.max(900, x + 60); await joga(base(I, {}, { w, fora: c === 'natureza' || c === 'servico' ? 1 : 0 })); await parado(); for (let k = 0, X = 340; X < w - 100; X += 620, k++) { await anda(X); await p.waitForTimeout(900); await foto('75-' + c + '-' + k); } const n = await p.evaluate(() => M().criador.salas[0].itens.filter((o) => o.k === 'obj').length); ok(n >= L.length, c + ': ' + L.length + ' peças no jogo'); await volta(); }
    await abre(base([])); const T = await p.evaluate(async () => { const B = [...document.querySelectorAll('#mzAbas button')].map((b) => b.textContent); return B; }); console.log('    abas ' + T.join(' | '));
  };
  PARTES.militar = async () => {
    const q = await p.evaluate(() => { const n = Object.values(MAPA.O).filter((D) => D.cat === 'militar'), dif = n.filter((D) => new Set(['a', 'b', 'c', 'd'].map((est) => MAPA.figObj(MAPA.limpaItem({ k: 'obj', t: D.id, x: 400, y: 322, s: 7, est: est === 'a' ? undefined : est }, 4000)).c.toDataURL())).size < 3).map((D) => D.id); return { n: n.length, dif, s: CEN.SETORES.filter((q) => /militar|PM|blindados/i.test(q.nome)).map((q) => { const s = q.sala(); return [q.nome, s.itens.filter((o) => o.k === 'loja').length, s.itens.filter((o) => o.k === 'perk').length, s.itens.filter((o) => o.k === 'saida').length]; }) }; });
    ok(q.n === 27 && !q.dif.length, q.n + ' peças militares, com os estados diferentes ' + q.dif); ok(q.s.length === 3 && q.s.every((s) => s[1] === 1 && s[2] === 3 && s[3] === 2), 'três cômodos prontos ' + JSON.stringify(q.s));
    const mapa = await p.evaluate(() => MAPA.limpa({ qzmapa: 2, id: 'mmilit', nome: 'BASE', visual: 'adega', periodo: 'tarde', inicio: 0, salas: CEN.SETORES.filter((q) => /militar|PM|blindados/i.test(q.nome)).map((q) => q.sala()), portas: [{ tipo: 'gate' }, { tipo: 'gate' }] })), av = await p.evaluate((j) => MAPA.confere(j).filter((a) => a.n === 'erro' || a.n === 'falta' || a.nivel === 'erro' || a.nivel === 'falta').map((a) => JSON.stringify(a)), mapa);
    ok(!av.length, 'os três juntos já cumprem o mínimo de um mapa ' + av.slice(0, 3)); await abre(mapa); await p.waitForTimeout(900); await foto('76-militar-criador');
    await joga(mapa); await parado(); for (let i = 0, k = 0; i < 3; i++) for (const f of [0.2, 0.5, 0.8]) { await p.evaluate(([i, f]) => { const r = M().rooms[i], q = S.player; q.x = r.x0 + (r.x1 - r.x0) * f; q.y = q.gy = G0; q.vx = q.vy = 0; }, [i, f]); await p.waitForTimeout(k ? 900 : 3600); await foto('77-militar-' + k++); }
    await volta();
  };
  //PARTES
  for (const k of Object.keys(PARTES)) if (!SO.length || SO.includes(k)) { console.log('-- ' + k); try { await PARTES[k](); } catch (e) { ok(false, k + ': ' + e.message.split('\n')[0]); await foto('erro-' + k); } }
  ok(!erros.length, 'sem erro de página ' + [...new Set(erros)].slice(0, 4).join(' || '));
  console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
  await b.close();
  process.exit(falhas ? 1 : 0);
})();
