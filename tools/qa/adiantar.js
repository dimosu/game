// QA da v30.44: ADIANTAR ONDA funciona em toda pausa, com missão aberta e com alguém chamando no rádio, e o capítulo continua dando para terminar.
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
  if (vai('adega')) { await ini(0); mal = [];
  for (let n = 0; n <= 16; n++) { await pausa(n); const e = await est(); if (n === 7) { ok(e.segura && e.fase === 'antena', 'cap 1: a missão da onda 7 segura o relógio ' + JSON.stringify(e)); await p.evaluate(() => { S.buyPhase.t = S.buyPhase.duration + 1; }); await esp(400); ok((await est()).pausa, 'cap 1: o relógio sozinho não passa por cima da missão'); await p.screenshot({ path: `${OUT}/${nome}-missao.png` }); }
    if (!await aperta()) { mal.push(n); console.log(JSON.stringify(await est())); await p.evaluate((n) => { S.buyPhase.active = false; startRound(n + 1); }, n); }
    const d = await est(); if (n === 7) ok(d.fase === 'antena' && !d.segura, 'cap 1: a missão adiada continua aberta e solta o relógio'); if (n === 14) ok(d.fase === 'tecnico', 'cap 1: a onda 15 começa a perseguição ' + d.fase); }
  ok(!mal.length, 'cap 1: o botão adianta nas pausas 0 a 16 ' + mal);
  // chamado do rádio: espera a pessoa ser chamada e adianta sem ir até lá
  await ini(0); await pausa(2); await p.evaluate(() => { for (let i = 0; i < 40; i++) MOTIVO.passo(.1); }); e = await est(); ok(e.vou, 'cap 1: chamaram no rádio'); await esp(300); await p.screenshot({ path: `${OUT}/${nome}-chamado.png` }); ok(await aperta(), 'cap 1: adianta sem ir até quem chamou'); ok(!(await est()).vou, 'cap 1: o chamado não volta');
  await pausa(13); await p.evaluate(() => { const r = M().rooms[1]; S.player.x = (r.x0 + r.x1) / 2; for (let i = 0; i < 40; i++) MOTIVO.passo(.1); }); ok(await aperta(), 'cap 1: adianta a do Ademir de dentro da adega'); ok(await p.evaluate(() => S.player.x < M().rooms[0].x1), 'cap 1: a pessoa está na rua para a luta'); await esp(2500); await p.screenshot({ path: `${OUT}/${nome}-ademir.png` });

  }
  for (const [i, id] of [[1, 'lava'], [2, 'quadra'], [3, 'laje'], [4, 'cristo'], [5, 'copa'], [6, 'lapa']]) { if (!vai(id)) continue;
    await ini(i); await pausa(7); const a = await est(); ok(a.at && a.k === 700, id + ': missão da onda 7 abriu'); if (a.pausa) ok(await aperta(), id + ': adianta com a missão da onda 7 aberta'); e = await est(); ok(e.at && e.k === a.k, id + ': a missão continua aberta na horda');
    await pausa(8); const t0 = (await est()).t; await esp(700); ok((await est()).t > t0 && !(await est()).segura || (await est()).vou, id + ': na pausa seguinte o relógio anda'); ok(await aperta(), id + ': adianta de novo');
    // termina a parte da onda 7 só na pausa da 14: a da 14 tem que vir
    await pausa(14); await p.evaluate(() => { const x = HIST.h.mx, L = x.d.atos[7]; x.k = 700 + L.length - 1; x.at = 1; const s = L[L.length - 1]; if (s.t === 'segs') x.pts = s.pts.map(() => 1); else if (s.t === 'leva' || s.t === 'trilha') x.its = (s.itens || []).map((o) => ({ k: o[0], x: 0, y: 0, c: -1, ok: 1 })); else x.pr = 1; }); await esp(500); e = await est(); ok(e.k >= 1400 && e.k < 1500 && e.at, id + ': a missão da onda 14 vem depois da atrasada ' + e.k);
    if (e.pausa) ok(await aperta(), id + ': adianta a da onda 14'); else await p.evaluate(() => startRound(15)); e = await est(); ok(e.r === 15 && e.k === 1500 && e.at, id + ': a onda 15 abre a parte final ' + e.k);
  }
  const er = await p.evaluate(() => TT.err); ok(!er.length, 'sem erro no jogo ' + er.slice(0, 3).join(' | '));
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
