// QA v29.89: no app de PC (navegador do Electron) o menu, a tela de entrar e a pausa têm o botão de fechar o jogo;
// no navegador comum e no celular eles não aparecem.
// Uso: node tools/qa/sair-pc.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
const UA_PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) QuebradaZ/1.1.0 Chrome/140.0.0.0 Electron/45.7.0 Safari/537.36';
(async () => {
  const b = await chromium.launch();
  for (const vp of ['app', 'navegador', 'celular']) {
    const cel = vp === 'celular', app = vp === 'app';
    const ctx = await b.newContext(Object.assign({ viewport: cel ? { width: 844, height: 390 } : { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: cel, isMobile: cel }, app ? { userAgent: UA_PC } : {}));
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(3000);
    const tem = () => p.evaluate(() => ['bSairPc0', 'bSairPc', 'bSairPc2'].map((i) => { const e = document.getElementById(i); return e ? e.textContent : null; }));
    const t = await tem();
    if (!app) { ok(t.every((x) => x === null), vp + ': nenhum botão de fechar o jogo ' + JSON.stringify(t)); await ctx.close(); continue; }
    ok(t[0] === 'SAIR DO JOGO' && t[1] === 'SAIR DO JOGO' && t[2] === 'FECHAR JOGO', 'app: botões na tela de entrar, no menu e na pausa ' + JSON.stringify(t));
    // tela de entrar com Google
    await p.evaluate(() => { const s = document.getElementById('bLogin'); let e = s; while (e && !e.classList.contains('screen')) e = e.parentElement; if (e) UI.show(e.id); });
    await T(800);
    ok(await p.isVisible('#bSairPc0'), 'app: SAIR DO JOGO aparece na tela de entrar');
    await p.screenshot({ path: `${OUT}/app-entrar.png` });
    // menu
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} UI.show('title'); });
    await T(1500);
    ok(await p.isVisible('#bSairPc'), 'app: SAIR DO JOGO aparece no menu, do lado de AJUSTES');
    await p.screenshot({ path: `${OUT}/app-menu.png` });
    // pausa
    await p.evaluate(() => { $('hud').classList.add('hidden'); S.mi = 0; roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    await p.evaluate(() => $('pauseBtn').onclick());
    await T(800);
    ok(await p.isVisible('#bSairPc2'), 'app: FECHAR JOGO aparece na pausa, do lado de SAIR');
    await p.screenshot({ path: `${OUT}/app-pausa.png` });
    // o botão fecha a janela (o Electron devolve o launcher)
    const fechou = await p.evaluate(() => { let f = 0; const o = window.close; window.close = () => { f = 1; }; document.getElementById('bSairPc2').click(); window.close = o; return f; });
    ok(fechou === 1, 'app: tocar em FECHAR JOGO fecha a janela do jogo');
    await ctx.close();
  }
  await b.close();
  console.log(bad ? `${bad} FALHA(S)` : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
