// QA da v30.47: ADIANTAR ONDA vale em toda pausa sem missão. Com missão ou chamado no rádio ele some, e começar a missão solta a horda na hora.
// Uso: node tools/qa/adiantar.js <saida> [--celular] [--so=inf,adega,lava,quadra,laje,cristo,copa,lapa]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const a = process.argv.slice(2), OUT = a.find((x) => !x.startsWith('--')) || 'out', CEL = a.includes('--celular'), ROOT = path.join(__dirname, '../..'), nome = CEL ? 'celular' : 'pc';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok ' : 'FALHOU ') + nome + ' ' + m); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 900, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url());
    if (u.hostname === 'localhost') { const p = decodeURIComponent(u.pathname), f = path.join(ROOT, p === '/' ? 'index.html' : p); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
    const J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.pathname.includes('/profiles')) return J([{ id: 'u1', name: 'TESTE', show_photo: false }]); if (u.pathname.includes('/rpc/')) return J(null); if (u.pathname.includes('/auth/')) return J({}); return J([]); });
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro), null, { timeout: 60000 }); await p.addScriptTag({ path: ROOT + '/noir/testes/teste.js' });
  const SO = (a.find((x) => x.startsWith('--so=')) || '').slice(5), vai = (k) => !SO || SO.split(',').includes(k);
  const esp = (ms) => p.waitForTimeout(ms), BT = CEL ? '#tqPula' : '#nhPula';
  const est = () => p.evaluate(() => ({ r: S.round, pausa: S.buyPhase.active, t: +S.buyPhase.t.toFixed(2), fase: HIST.h && HIST.h.fase, k: HIST.h && HIST.h.mx ? HIST.h.mx.k : 0, at: HIST.h && HIST.h.mx ? HIST.h.mx.at : 0, segura: HIST.segura(), vou: !!MOTIVO.vou, modo: S.mode }));
  const livre = async () => { for (let i = 0; i < 60; i++) { if (!await p.evaluate(() => { S.player.hp = S.player.maxHp; if (window.CINE && CINE.on) { CINE.toque && CINE.toque(); CINE.pula && CINE.pula(); return 1; } return 0; })) return; await esp(120); } };
  /** pausa depois da onda n, como se ela tivesse acabado agora */
  const pausa = async (n) => { await livre(); await p.evaluate((n) => { S.zs.length = 0; S.bossLvl = 0; S.boss = null; S.toSpawn = S.spawned = 0; S.endT = S.inter = 0; S.wait = 0; S.round = n; beginPause(); }, n); await esp(350); };
  /** aperta o botão da tela de verdade e devolve a onda que começou */
  const aperta = async () => { await livre(); const r = await p.evaluate(() => S.round); for (let i = 0; i < 6; i++) { try { await (CEL ? p.tap(BT, { timeout: 2500 }) : p.click(BT, { timeout: 2500 })); break; } catch (x) { await livre(); } } /* uma conversa do roteiro pode abrir bem na hora e cobrir o botão */ await esp(500); const e = await est(); return e.r === r + 1 && !e.pausa; };
  const ini = async (i, modo = 'camp') => { await p.evaluate(([i, m]) => { SAVE.d.won[MAPS[i].id] = 1; HIST.escolhe(m); return TT.ini(i); }, [i, modo]); await p.waitForFunction(() => S.mode === 'play' && S.player); await livre(); };

  let mal, e; if (vai('inf')) { await ini(0, 'inf'); mal = [];
  for (let n = 0; n <= 20; n++) { await pausa(n); if (n === 3) await p.screenshot({ path: `${OUT}/${nome}-pausa.png` }); if (!await aperta()) mal.push(n); }
  ok(!mal.length, 'infinito: o botão adianta nas pausas 0 a 20 ' + mal);
  if (!CEL) { await pausa(4); const tiros = await p.evaluate(() => S.shotN); await aperta(); ok(await p.evaluate((t) => S.shotN === t, tiros), 'clicar no botão não atira'); await pausa(5); await p.keyboard.press('n'); await esp(400); ok((await est()).r === 6, 'a tecla N continua valendo'); }

  }
  /** com missão esperando: sem botão na tela, e tecla, botão antigo e relógio não passam */
  const travado = async (m) => { await livre(); await esp(200); const e = await est(), vis = await p.isVisible(BT); await p.evaluate(() => { skipPause(); document.getElementById('bSkip').onclick(); S.buyPhase.t = S.buyPhase.duration + 1; skipPause(1); }); if (!CEL) await p.keyboard.press('n'); await esp(300); const d = await est(); ok(!vis && d.pausa && d.r === e.r, m + ': com missão não adianta ' + JSON.stringify([vis, d])); };
  /** leva a pessoa até um ponto do mapa, como se tivesse andado */
  const ir = (q) => p.evaluate((q) => { const P = S.player; P.x = q.x; P.y = P.gy = q.y; P.vx = P.vy = 0; P.plat = null; P.onGround = true; }, q);
  /** primeira ação da missão aberta (MIS): pega a peça ou segura AÇÃO no ponto. Devolve true se a horda veio junto */
  const comeca = async (q) => { await livre(); const s = await p.evaluate(() => { const s = MIS.passo(), x = HIST.h.mx; if (s.t === 'leva') { const o = x.its.find((o) => !o.ok); return { t: s.t, x: o.x, y: o.y }; } return { t: s.t }; });
    if (s.t === 'leva') await ir(s); else await p.evaluate(() => { let n = 0; const f = setInterval(() => { HIST.h.mx.hold['0:p0'] = S.t; if (++n > 12) clearInterval(f); }, 50); });
    await p.waitForFunction(() => !S.buyPhase.active, null, { timeout: 6000 }).catch(() => {}); await esp(200); return !(await est()).pausa; };
  if (vai('adega')) { await ini(0); mal = [];
  for (const n of [0, 1, 3, 4, 5, 6, 8, 9, 11, 12, 15, 16]) { await pausa(n); await p.evaluate(() => { for (let i = 0; i < 40; i++) MOTIVO.passo(.1); }); if (!await aperta()) { mal.push(n); console.log(JSON.stringify(await est())); await p.evaluate((n) => { S.buyPhase.active = false; startRound(n + 1); }, n); } }
  ok(!mal.length, 'cap 1: sem missão o botão adianta ' + mal);
  await ini(0); await pausa(7); await travado('cap 1, antena'); await p.screenshot({ path: `${OUT}/${nome}-missao.png` });
  await ir(await p.evaluate(() => HIST.h.itens[0])); await p.waitForFunction(() => S.round === 8 && !S.buyPhase.active, null, { timeout: 6000 }).catch(() => {}); let d = await est(); ok(d.r === 8 && !d.pausa && d.fase === 'entregaA', 'cap 1: pegou a antena, a onda 8 veio na hora ' + JSON.stringify(d)); await esp(600); await p.screenshot({ path: `${OUT}/${nome}-comecou.png` });
  await pausa(8); ok(!(await est()).segura, 'cap 1: missão começada não segura a pausa seguinte'); await ir(await p.evaluate(() => HIST.h.L.radio)); await esp(1600); d = await est(); ok(d.pausa && d.fase === 'ondas', 'cap 1: entregar na pausa seguinte não come o tempo da loja ' + JSON.stringify(d)); ok(await aperta(), 'cap 1: e aí adianta');
  await pausa(14); await p.evaluate(() => { HIST.h.fase = 'chave'; HIST.h.itens = [{ k: 'chave', x: S.player.x + 200, y: G0, t: 0 }]; }); await travado('cap 1, chave'); await ir(await p.evaluate(() => HIST.h.itens[0])); await esp(400); await travado('cap 1, gerador'); await p.evaluate(() => HIST.usa({ o: 'gerador' }, 'edge', 0)); await esp(300); ok(!(await est()).pausa, 'cap 1: ligou o gerador, a horda veio na hora');
  await pausa(14); await travado('cap 1, bateria'); await ir(await p.evaluate(() => HIST.h.itens[0])); await esp(400); await ir(await p.evaluate(() => HIST.h.L.radio)); await p.waitForFunction(() => S.round === 15, null, { timeout: 6000 }).catch(() => {}); d = await est(); ok(d.r === 15 && d.fase === 'tecnico', 'cap 1: entregou a bateria, vem a onda 15 ' + JSON.stringify(d));
  // chamado do rádio: também é missão. Chegou, a horda vem
  await ini(0); await pausa(2); await travado('cap 1, antes do chamado'); await livre(); await p.evaluate(() => { for (let i = 0; i < 40; i++) MOTIVO.passo(.1); }); ok((await est()).vou, 'cap 1: chamaram no rádio'); await travado('cap 1, chamado'); await p.screenshot({ path: `${OUT}/${nome}-chamado.png` });
  await ir(await p.evaluate(() => { const r = M().rooms[1]; return { x: (r.x0 + r.x1) / 2, y: G0 }; })); await p.waitForFunction(() => S.round === 3 && !S.buyPhase.active, null, { timeout: 6000 }).catch(() => {}); d = await est(); ok(d.r === 3 && !d.pausa && !d.vou, 'cap 1: chegou, a horda veio na hora ' + JSON.stringify(d));

  }
  for (const [i, id] of [[1, 'lava'], [2, 'quadra'], [3, 'laje'], [4, 'cristo'], [5, 'copa'], [6, 'lapa']]) { if (!vai(id)) continue;
    await ini(i); await pausa(1); ok(await aperta(), id + ': sem missão adianta');
    if (id === 'lava') { await pausa(3); await travado(id + ', onda 3'); ok(await comeca(), id + ': começou a missão da onda 3, a horda veio'); await p.evaluate(() => { HIST.h.mx.pts = [1]; }); await esp(300); ok((await est()).at === 0, id + ': a missão da onda 3 termina na horda'); }
    await pausa(7); const a = await est(); ok(a.at && a.k === 700, id + ': missão da onda 7 abriu'); await travado(id + ', onda 7'); ok(await comeca(), id + ': começou a missão, a horda veio na hora'); e = await est(); ok(e.r === 8 && e.at && e.k === 700 && !e.vou, id + ': a missão continua na onda 8 ' + JSON.stringify(e));
    await pausa(8); ok(!(await est()).segura && await aperta(), id + ': na pausa seguinte adianta');
    // a parte da onda 7 ficou para trás: na 14 ela segura de novo, e depois dela vem a da 14
    await pausa(14); await travado(id + ', atrasada na 14'); await p.evaluate(() => { const x = HIST.h.mx, s = MIS.passo(); if (s.t === 'segs') x.pts = s.pts.map(() => 1); else x.its = s.itens.map((o) => ({ k: o[0], x: 0, y: 0, c: -1, ok: 1 })); }); await esp(500); e = await est(); ok(e.k >= 1400 && e.k < 1500 && e.at, id + ': a missão da onda 14 vem depois da atrasada ' + e.k);
    if (e.pausa) { await travado(id + ', onda 14'); if (id === 'copa') { ok(await comeca() && (await est()).r === 14, id + ': pegou a caixa, a rodada extra veio na hora'); const c = await p.evaluate(() => HIST.h.mx.cor); ok(c === 1, id + ': o convidado é avisado da rodada extra'); await pausa(14); await travado(id + ', caixa na mão na pausa'); } else { await p.evaluate(() => { const f = setInterval(() => { if (!S.buyPhase.active || !HIST.h.mx) return clearInterval(f); HIST.h.mx.hold['0:p0'] = S.t; }, 50); }); await p.waitForFunction(() => !S.buyPhase.active, null, { timeout: 9000 }).catch(() => {}); ok(!(await est()).pausa, id + ': ligou o rádio, a horda veio'); } }
    else ok(true, id + ': a da onda 14 já abre com horda');
    await p.evaluate(() => { S.buyPhase.active = false; startRound(15); }); e = await est(); ok(e.r === 15 && e.k === 1500 && e.at, id + ': a onda 15 abre a parte final ' + e.k);
  }
  const er = await p.evaluate(() => TT.err); ok(!er.length, 'sem erro no jogo ' + er.slice(0, 3).join(' | '));
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
