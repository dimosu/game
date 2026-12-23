// QA v29.88: o cursor do mouse vira mira nos menus e na partida; cursor normal no que precisa dele.
// O print do navegador não mostra o cursor: aqui a imagem do cursor em uso é colada no print, no lugar do ponteiro.
// Uso: node tools/qa/mira.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  for (const vp of ['pc', 'celular']) {
    const cel = vp !== 'pc';
    const ctx = await b.newContext({ viewport: cel ? { width: 844, height: 390 } : { width: 1366, height: 768 }, deviceScaleFactor: 2, hasTouch: cel, isMobile: cel });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    // cursor em uso no ponto x,y
    const cur = (x, y) => p.evaluate(([x, y]) => { const c = getComputedStyle(document.elementFromPoint(x, y)).cursor; for (const k in MIRA.CUR) if (window.__n(MIRA.CUR[k]) === c) return k; return c === window.__n(MIRA.MENU) ? 'menu' : c === window.__n(MIRA.BOTAO) ? 'botao' : c.slice(0, 30); }, [x, y]);
    const foto = async (nome, x, y) => {
      await p.evaluate(([x, y]) => { const c = getComputedStyle(document.elementFromPoint(x, y)).cursor, u = [...c.matchAll(/url\("([^"]+)"\)/g)].pop(); const i = document.createElement('img'); i.id = '__c'; i.src = u[1]; i.style.cssText = `position:fixed;z-index:2147483647;pointer-events:none;width:30px;height:30px;left:${x - 15}px;top:${y - 15}px`; document.body.append(i); return i.decode(); }, [x, y]);
      await p.screenshot({ path: `${OUT}/${vp}-${nome}.png` });
      await p.evaluate(() => document.getElementById('__c').remove());
    };
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(3000);
    await p.evaluate(() => { window.__n = (v) => { const d = document.createElement('div'); d.style.cursor = v; document.body.append(d); const c = getComputedStyle(d).cursor; d.remove(); return c; }; try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} UI.show('title'); });
    await T(1500);
    const bt = await p.evaluate(() => { for (const q of document.querySelectorAll('#title button')) { const r = q.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const e = r.width > 40 && document.elementFromPoint(x, y); if (e && q.contains(e)) return [x, y]; } });
    ok(await cur(...bt) === 'botao', vp + ' menu: em cima de botão a mira fecha e fica amarela');
    const cat = await p.evaluate(() => { const r = {}; for (const s of document.styleSheets) { try { const v = (R) => { for (const q of R) { if (q.style && q.style.cursor) r[q.style.cursor] = (r[q.style.cursor] || 0) + 1; if (q.cssRules) v(q.cssRules); } }; v(s.cssRules); } catch (e) {} } return Object.keys(r).filter((k) => k.length < 40).map((k) => k + ':' + r[k]).join(' '); });
    ok(!/(^| )pointer:/.test(cat), vp + ' nenhuma tela ficou com a mãozinha: ' + cat);
    if (!cel) {
      await foto('menu-botao', ...bt);
      const livre = await p.evaluate(() => { for (let y = 60; y < 700; y += 20) for (let x = 500; x < 1300; x += 20) if (getComputedStyle(document.elementFromPoint(x, y)).cursor === __n(MIRA.MENU)) return [x, y]; });
      ok(!!livre, 'pc menu: fora de botão, mira redonda');
      await foto('menu-livre', ...livre);
      const sv = await p.evaluate(() => { const r = {}, t = document.createElement('input'), q = document.createElement('button'); document.body.append(t, q); r.texto = getComputedStyle(t).cursor; for (const c of ['stuOn', 'mzOn', 'aeOn']) { document.body.classList.add(c); r[c] = getComputedStyle(document.body).cursor + ' ' + getComputedStyle(q).cursor; document.body.classList.remove(c); } t.remove(); q.remove(); return r; });
      ok(sv.texto === 'text' && ['stuOn', 'mzOn', 'aeOn'].every((c) => sv[c] === 'auto pointer'), 'pc campo de texto, estúdios e criador de mapas com o cursor normal ' + JSON.stringify(sv));
    }
    await p.evaluate(() => { $('hud').classList.add('hidden'); S.mi = 0; roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); });
    if (cel) { ok(await p.evaluate(() => S.input.touch && !cv.style.cursor), 'celular: partida no toque não mexe em cursor'); await p.screenshot({ path: `${OUT}/${vp}-partida.png` }); await ctx.close(); continue; }
    // zumbi parado na frente do jogador
    const poe = () => p.evaluate(() => { const P = S.player; S.spawnT = 999; P.hp = P.maxHp || 100; if (!S.zs[0] || S.zs[0].state === 'dead') { S.zs = []; spawnZombie({ x: P.x + 130, y: P.y, b: null }, 'in', 'ze'); } const z = S.zs[0]; S.zs = [z]; Object.assign(z, { state: 'in', emerge: 0, x: P.x + 130, y: P.y, vx: 0, hp: 99999, max: 99999, face: -1 }); const r = cv.getBoundingClientRect(), px = (x, y) => [r.left + (x - S.cam.x) / VW * r.width, r.top + y / VH * r.height], h = zHead(z); return { corpo: px(z.x, z.y - 14), cabeca: px((h[0] + h[2]) / 2, (h[1] + h[3]) / 2), longe: px(z.x - 50, z.y - 100) }; });
    await poe(); await T(700);
    for (const [k, q] of [['normal', 'longe'], ['alvo', 'corpo'], ['cabeca', 'cabeca']]) {
      let pt; for (let i = 0; i < 12; i++) { pt = (await poe())[q]; await p.mouse.move(...pt); await T(80); }
      const c = await cur(...pt); ok(c === k, `pc partida: ${q} -> ${c}`);
      const m = await p.evaluate(() => [S.input.mx, S.input.my]), r = await p.evaluate(() => { const r = cv.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, VW, VH]; });
      ok(Math.abs(r[0] + m[0] / r[4] * r[2] - pt[0]) < 1.5 && Math.abs(r[1] + m[1] / r[5] * r[3] - pt[1]) < 1.5, 'pc o centro da mira é o ponto para onde a arma aponta');
      await p.evaluate(() => { S.mode = 'foto'; }); // para o jogo no quadro do print
      await p.evaluate((k) => { cv.style.cursor = MIRA.CUR[k]; }, k); await foto('partida-' + k, ...pt); await p.evaluate(() => { S.mode = 'play'; });
    }
    const visto = new Set();
    let pt = (await poe()).corpo; await p.mouse.move(...pt);
    await p.evaluate(() => { window.__v = new Set(); const f = () => { __v.add(MIRA.estado()); window.__r = requestAnimationFrame(f); }; f(); const w = S.player.ws[S.player.cur]; w.mag = 30; });
    await p.mouse.down();
    for (let i = 0; i < 12; i++) { await poe(); await T(60); }
    await p.mouse.up();
    (await p.evaluate(() => { cancelAnimationFrame(__r); return [...__v]; })).forEach((k) => visto.add(k));
    ok([...visto].some((k) => /Acerto/.test(k)), 'pc atirando no zumbi aparece o X de acerto: ' + [...visto].join(' '));
    await p.evaluate(() => { S.zs = []; window.__v = new Set(); const f = () => { __v.add(MIRA.estado()); window.__r = requestAnimationFrame(f); }; f(); S.player.ws[S.player.cur].mag = 30; });
    await T(500); await p.mouse.down(); await T(500); await p.mouse.up();
    const v2 = await p.evaluate(() => { cancelAnimationFrame(__r); return [...__v]; });
    ok(v2.includes('normalTiro'), 'pc atirando no vazio a mira abre: ' + v2.join(' '));
    await p.evaluate(() => document.body.classList.add('gpOn'));
    ok(await p.evaluate(() => { document.body.classList.add('gpOn'); return getComputedStyle(cv).cursor; }) === 'none', 'pc com o controle a mira some da partida');
    await p.evaluate(() => document.body.classList.remove('gpOn'));
    await p.keyboard.press('Escape'); await T(600);
    const v = await p.evaluate(() => { const r = $('bResume').getBoundingClientRect(); return [S.mode, r.left + r.width / 2, r.top + r.height / 2, cv.style.cursor]; });
    ok(v[0] === 'pause' && !v[3] && await cur(v[1], v[2]) === 'botao', 'pc na pausa volta a mira de menu');
    await foto('pausa', v[1], v[2]);
    // folha com todas as miras
    fs.writeFileSync(`${OUT}/todas.png`, Buffer.from((await p.evaluate(async () => { const c = document.createElement('canvas'), L = [MIRA.MENU, MIRA.BOTAO, ...Object.values(MIRA.CUR)]; c.width = L.length * 140; c.height = 140; const x = c.getContext('2d'); x.fillStyle = '#5a5266'; x.fillRect(0, 0, c.width, 140); x.imageSmoothingEnabled = false; for (let i = 0; i < L.length; i++) { const im = new Image(); im.src = L[i].match(/url\("?([^")]+)/)[1]; await im.decode(); x.drawImage(im, i * 140 + 10, 10, 120, 120); } return c.toDataURL(); })).split(',')[1], 'base64'));
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
