// QA da v30.23: fim de capítulo -> ITENS RECEBIDOS -> tela de CONTINUAR A HISTÓRIA -> próximo capítulo; bônus de XP da história;
// partida que continua a mesma depois do checkpoint; CONTINUAR do menu; infinito sem tela e sem bônus.
// O servidor é de mentira (as contas de verdade estão em tests/integration/historia-xp/run.sh). Uso: node tools/qa/continuar.js <saida> [--celular] [--tam=568x320] [--visita = só quem joga sem conta]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const a = process.argv.slice(2), OUT = a.find((x) => !x.startsWith('--')) || 'out', CEL = a.includes('--celular'), VIS = a.includes('--visita'), ROOT = path.join(__dirname, '../..'), TAM = ((a.find((x) => x.startsWith('--tam=')) || '').slice(6) || (CEL ? '844x390' : '1280x720')).split('x').map(Number), nome = (CEL ? 'celular-' : 'pc-') + TAM.join('x');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok ' : 'FALHOU ') + nome + ' ' + m); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: TAM[0], height: TAM[1] }, ...(CEL ? { deviceScaleFactor: 2, hasTouch: true, isMobile: true } : {}) }), rpc = []; let run = 100, nuvem = null;
  await ctx.addInitScript((vis) => { try { if (vis) { localStorage.setItem('qz_visita', '1'); localStorage.setItem('qz_entry_test', '1'); } if (!localStorage.getItem('qz_save')) { if (!vis) localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); localStorage.setItem('qz_save', JSON.stringify({ created: true, eu: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 900, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: {} })); } navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} }, VIS);
  if (!a.includes('--desenha')) await ctx.addInitScript(() => { for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear', 'blitFramebuffer', 'generateMipmap']) WebGL2RenderingContext.prototype[k] = () => {}; }); // sem placa de vídeo a partida anda a 2 quadros por segundo
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()), J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.hostname === 'localhost') { const p = decodeURIComponent(u.pathname), f = path.join(ROOT, p === '/' ? 'index.html' : p); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
    if (u.pathname.includes('/profiles')) return J([{ id: 'u1', name: 'TESTE', show_photo: false }]);
    if (u.pathname.endsWith('/progress')) return J(nuvem ? [{ data: nuvem, ts: Date.now(), imported_local: true }] : []); const f = (/\/rpc\/(\w+)/.exec(u.pathname) || [])[1]; if (!f) return J(u.pathname.includes('/auth/') ? {} : []); const q = JSON.parse(r.request().postData() || '{}');
    if (/_run$/.test(f)) rpc.push([f, q]);
    if (f === 'start_run') return J(++run); if (f === 'resume_run') return J(q.p_run);
    if (f === 'submit_run') { const x0 = q.p_wave * 45 + q.p_kills * 2, p0 = q.p_wave * 12 + 200, s = q.p_story, x = s ? Math.round(x0 * 1.25) + (s === 2 ? 250 : 0) : x0, p = s ? Math.round(p0 * 1.25) + (s === 2 ? 100 : 0) : p0; return J({ ok: true, coins: 278, char_xp: x, pass_xp: p, pass_base: p, story_xp: x - x0, story_pass: p - p0, level: 11, xp: 120, need: 1700, wallet_coins: 1178 }); }
    if (f === 'get_economy') return J({ wallet: { chips: 0, zcoin: 0, coins: 900, level: 10, xp: 900, need: 1500, imported: true }, costs: {}, owned: [], skills: {}, missions: [], boxes: [] });
    return J(/inbox|loot|box|items/.test(f) ? { items: [] } : null); });
  const p = await ctx.newPage(), erros = []; p.setDefaultTimeout(40000); p.on('pageerror', (e) => erros.push(e.message));
  const abre = async () => { await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro) && window.CONTINUA, null, { timeout: 90000 }); await p.waitForTimeout(1500); if (VIS) { await p.evaluate(() => { const e = document.getElementById('qmEntry'); if (e) e.click(); }); await p.waitForTimeout(1500); } else await p.evaluate(() => { SAVE.push = () => {}; ECO.srvOn = () => true; }); };
  const pula = async (id) => { for (let i = 0; i < 60; i++) { if (await p.evaluate((id) => { if (CINE.on) CINE.pula(); return S.mode === 'play' && M().id === id && !CINE.on && !(window.ETAPA && ETAPA.on); }, id)) return true; await p.waitForTimeout(350); } return false; };
  // o botão está inteiro na tela e é ele que recebe o toque
  const toca = (s) => p.evaluate((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.height >= 40 && (t === e || e.contains(t)); }, s);
  const vence = () => p.evaluate(() => { S.round = 15; S.stats.kills = 300; S.stats.boss = 2; CINE.on && CINE.pula(); UI.over(true); });
  await abre(); await p.evaluate(() => { SAVE.d.won = {}; SAVE.d.hist = { cap: {}, modo: {}, dif: 'normal' }; localStorage.setItem('noirPrologo', '1'); });
  if (VIS) { // v30.33: JOGAR SEM CONTA. Nada vai ao servidor; prêmio, bônus e o CONTINUAR ficam no aparelho
    await p.evaluate(() => CONTINUA.joga(0)); ok(await pula('adega'), 'sem conta: capítulo 1 abriu'); await p.waitForTimeout(800);
    await p.evaluate(() => { CHECK.passo(); S.player.x = M().rooms[1].x0 + 80; S.player.onGround = true; }); await p.waitForTimeout(700); await p.evaluate(() => { S.player.dead = true; UI.over(false); }); await p.waitForTimeout(300);
    await p.click('#ckMorte button.v'); await p.waitForTimeout(700); ok(await p.evaluate(() => S.mode === 'play' && !S.player.dead), 'sem conta: volta do checkpoint');
    const antes = await p.evaluate(() => [SAVE.d.level, SAVE.d.xp, SAVE.d.coins]); await vence(); await p.waitForFunction(() => $('lootFx').classList.contains('done')); await p.evaluate(() => $('ltGo').click()); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/${nome}-5-sem-conta.png` });
    const tx = await p.evaluate(() => document.getElementById('hiSegue').innerText), dep = await p.evaluate(() => [SAVE.d.level, SAVE.d.xp, SAVE.d.coins]);
    ok(/\+1\.844/.test(tx) && /\+569 XP/.test(tx) && await toca('#hsGo'), 'sem conta: tela com o prêmio e o bônus ' + JSON.stringify(tx)); ok(dep[0] > antes[0] || dep[1] > antes[1], 'sem conta: o XP entrou no aparelho ' + antes + ' -> ' + dep);
    await p.evaluate(() => { $('hsGo').click(); }); ok(await pula('lava') && await p.evaluate(() => HIST.modo() === 'camp'), 'sem conta: CONTINUAR A HISTÓRIA entra no capítulo 2');
    await p.evaluate(() => { toMenu(); SAVE.save(); }); await abre(); ok(await p.evaluate(() => CONTINUA.parou() === 1 && !$('bContinua').hidden), 'sem conta: fechar e abrir o jogo guarda o lugar');
    ok(!rpc.length, 'sem conta: nenhuma partida no servidor ' + JSON.stringify(rpc)); ok(!erros.filter((x) => !/reading 'items'/.test(x)).length, 'sem conta: sem erro de página ' + erros.join(' | '));
    await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
  }
  ok(await p.evaluate(() => $('bContinua').hidden), 'menu sem CONTINUAR para quem não começou');
  // ---------- capítulo 1, com uma queda ----------
  await p.evaluate(() => CONTINUA.joga(0)); ok(await pula('adega'), 'capítulo 1 abriu'); await p.waitForTimeout(800);
  const id = rpc.find((x) => x[0] === 'start_run'); ok(!!id && await p.evaluate(() => NET.st.run) === 101, 'partida aberta no servidor');
  await p.evaluate(() => { CHECK.passo(); NET.st.t0 -= 6e5; S.player.x = M().rooms[1].x0 + 80; S.player.onGround = true; }); await p.waitForTimeout(700);
  ok(await p.evaluate(() => CHECK.c && CHECK.c.conta && CHECK.c.conta.run === 101 && CHECK.c.conta.seg >= 600), 'checkpoint guarda a partida');
  await p.evaluate(() => { S.player.dead = true; UI.over(false); }); await p.waitForTimeout(300); ok(!rpc.some((x) => x[0] === 'submit_run'), 'cair não encerra a partida');
  await p.click('#ckMorte button.v'); await p.waitForTimeout(700); ok(rpc.some((x) => x[0] === 'resume_run' && x[1].p_run === 101 && x[1].p_map === 'adega') && await p.evaluate(() => NET.st.run === 101 && (performance.now() - NET.st.t0) / 1e3 >= 600), 'volta do checkpoint continua a mesma partida e o tempo dela');
  await vence(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => LOOT.on && CONTINUA.on && $('ltGo').textContent === 'CONTINUAR'), 'ITENS RECEBIDOS na frente, com CONTINUAR'); await p.waitForFunction(() => $('lootFx').classList.contains('done')); await p.waitForTimeout(600); await p.screenshot({ path: `${OUT}/${nome}-1-itens.png` });
  const e = rpc.filter((x) => x[0] === 'submit_run').pop()[1]; ok(e.p_run === 101 && e.p_story === 2 && e.p_wave === 15 && !e.p_won, 'servidor recebe capítulo completo ' + JSON.stringify(e));
  await p.evaluate(() => $('ltGo').click()); await p.waitForTimeout(800); await p.screenshot({ path: `${OUT}/${nome}-2-continuar.png` });
  const t = await p.evaluate(() => document.getElementById('hiSegue').innerText); ok(/Capítulo 1 completo/i.test(t) && /capítulo 2/i.test(t) && /MOTOR E CORAGEM/.test(t) && /\+1\.844/.test(t) && /\+575/.test(t) && /Bônus da história: \+569 XP e \+195 XP do passe/.test(t), 'tela mostra prêmios, bônus e o próximo capítulo ' + JSON.stringify(t));
  ok(await toca('#hsGo') && await toca('#hiSegue .hsRel') && await toca('#hiSegue .hsMenu'), 'os três botões inteiros na tela'); ok(await p.evaluate(() => document.activeElement.id === 'hsGo'), 'foco em CONTINUAR');
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => !CONTINUA.on && !$('over').classList.contains('hidden') && !$('bProx').classList.contains('hidden')), 'VER RELATÓRIO mostra o relatório, que também continua'); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/${nome}-3-relatorio.png` });
  // ---------- parar e voltar outro dia ----------
  await p.evaluate(() => $('bMenu').click()); await p.waitForTimeout(500); ok(await p.evaluate(() => !$('bContinua').hidden && $('bContinua').title === 'Capítulo 2'), 'menu: CONTINUAR abre o capítulo 2'); await p.screenshot({ path: `${OUT}/${nome}-4-menu.png` });
  nuvem = await p.evaluate(() => { SAVE.save(); return SAVE.d; }); await abre(); await p.waitForFunction(() => CONTINUA.parou() === 1, null, { timeout: 15000 }).catch(() => {}); /* o progresso chega da nuvem */ ok(await p.evaluate(() => !$('bContinua').hidden && CONTINUA.parou() === 1), 'depois de fechar e abrir o jogo, CONTINUAR segue lá');
  await p.evaluate(() => $('bContinua').click()); ok(await pula('lava') && await p.evaluate(() => HIST.modo() === 'camp'), 'CONTINUAR do menu entra no capítulo 2, na história');
  // ---------- pelo botão da tela ----------
  await p.waitForTimeout(700); await vence(); await p.waitForFunction(() => $('lootFx').classList.contains('done')); await p.evaluate(() => $('ltGo').click()); await p.waitForTimeout(500);
  if (CEL) await p.tap('#hsGo'); else await p.keyboard.press('Enter');
  ok(await pula('quadra') && await p.evaluate(() => HIST.modo() === 'camp' && !CONTINUA.on && !document.getElementById('hiSegue').classList.contains('on')), 'CONTINUAR A HISTÓRIA entra no capítulo 3');
  // ---------- infinito e último capítulo ----------
  await p.evaluate(() => { toMenu(); S.mi = 0; S.period = 'noite'; HIST.escolhe('inf'); startGame(); }); await p.waitForTimeout(700); const n0 = rpc.length; await p.evaluate(() => { S.round = 15; UI.over(false); }); await p.waitForTimeout(600);
  ok(await p.evaluate(() => !CONTINUA.on) && rpc.slice(n0).some((x) => x[0] === 'submit_run' && x[1].p_story === 0), 'infinito: sem tela da história e sem bônus');
  await p.evaluate(() => { LOOT.done(); LOOT.close(); toMenu(); for (const m of MAPS) SAVE.d.won[m.id] = SAVE.d.hist.cap[m.id] = 1; delete SAVE.d.hist.cap.lapa; S.mi = 6; S.period = 'noite'; HIST.escolhe('camp'); startGame(); }); await p.waitForTimeout(900); await vence(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !CONTINUA.on && !$('over').classList.contains('hidden') && CONTINUA.parou() === -1), 'último capítulo: fica o relatório, sem próximo');
  // ---------- sem conta ----------
  await p.evaluate(() => { LOOT.done(); LOOT.close(); toMenu(); ECO.srvOn = () => false; NET.endRun = () => Promise.resolve(null); S.mi = 0; S.period = 'noite'; HIST.escolhe('camp'); startGame(); }); await p.waitForTimeout(700); await vence(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => LOOT.cards.xp.a === 1844 && /\+569 XP/.test(document.querySelector('#hiSegue .hsB').textContent)), 'sem conta o aparelho faz a mesma conta');
  ok(!erros.filter((x) => !/reading 'items'/.test(x)).length, 'sem erro de página novo ' + erros.join(' | ')); // o de 'items' é a resposta vazia do servidor de mentira, igual na main
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
