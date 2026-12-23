// QA v29.95: fontes novas, letreiro de spray na troca de rodada e na porta da loja.
// Uso: node tools/qa/fontes.js <pasta-saida> [index.html] [--so=pc|celular]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), so = (A.find((a) => a.startsWith('--so=')) || '').slice(5), [OUT = 'out', HTML = 'index.html'] = A.filter((a) => !a.startsWith('--'));
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML), RAIZ = path.dirname(path.resolve(HTML));
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
async function roda(b, vp) {
  const cel = vp !== 'pc';
  const ctx = await b.newContext({ viewport: cel ? { width: 844, height: 390 } : { width: 1366, height: 768 }, deviceScaleFactor: 2, hasTouch: cel, isMobile: cel });
  await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
  const falta = [];
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(RAIZ, decodeURIComponent(u.pathname)); if (fs.existsSync(f)) return r.fulfill({ path: f }); falta.push(u.pathname); return r.fulfill({ status: 404 }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
  const foto = (n) => p.screenshot({ path: `${OUT}/${vp}-${n}.png` });
  // tudo que está escrito dentro de sel cabe na tela
  const cabe = (sel) => p.evaluate((sel) => { const L = [...document.querySelectorAll(sel)]; return L.length > 0 && L.every((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1; }); }, sel);
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await T(2500);
  const f = await p.evaluate(async () => {
    const r = {}, ld = async (q, t) => (await document.fonts.load(q, t)).length;
    r.letreiro = await ld('48px "Quebrada Letreiro"', 'ONDA'); r.placar = await ld('16px "Quebrada Placar"', '8'); r.yo = await ld('12px Yoster', '8'); r.pz = await ld('16px Pixelzone', '8');
    const c = document.createElement('canvas').getContext('2d');
    // desenho de cada par que confundia tem que ser bem diferente (pixels que mudam, em relação à tinta)
    const pinta = (fam, s, ch) => { c.canvas.width = c.canvas.height = 80; c.font = s + 'px ' + fam; c.textBaseline = 'top'; c.fillText(ch, 4, 8); return c.getImageData(0, 0, 80, 80).data; };
    const dif = (fam, s, a, b) => { const x = pinta(fam, s, a), y = pinta(fam, s, b); let n = 0, t = 0; for (let i = 3; i < x.length; i += 4) { const A = x[i] > 127, B = y[i] > 127; if (A || B) t++; if (A !== B) n++; } return +(n / t).toFixed(2); };
    r.dif = { 'letreiro 8/G': dif('"Quebrada Letreiro"', 64, '8', 'G'), 'letreiro 8/0': dif('"Quebrada Letreiro"', 64, '8', '0'), 'placar 8/0': dif('"Quebrada Placar"', 64, '8', '0'), 'placar 8/6': dif('"Quebrada Placar"', 64, '8', '6'), 'yoster 8/G': dif('Yoster', 48, '8', 'G'), 'pixelzone 5/S': dif('Pixelzone', 32, '5', 'S') };
    r.velha = [...document.fonts].some((q) => /Gothic|Oxygene/.test(q.family));
    return r;
  });
  ok(f.letreiro && f.placar && f.yo && f.pz, vp + ' as quatro fontes novas carregam');
  ok(!f.velha, vp + ' a gótica e a Oxygene saíram do jogo');
  ok(Object.values(f.dif).every((v) => v >= 0.12), vp + ' números e letras parecidos são desenhos diferentes ' + JSON.stringify(f.dif));
  await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} $('hud').classList.add('hidden'); S.mi = 0; roulette(); });
  await T(600); await foto('1-horario');
  await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
  await T(1200);
  await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); S.zs = []; S.spawnT = 999; S.buyPhase.t = 0; S.buyPhase.duration = 999; S.player.cash = 8868; S.round = 8; });
  for (const [n, sub] of [[8, ''], [18, 'O CAPITÃO CAVEIRA VOLTOU · EM FÚRIA · ÚLTIMA ONDA']]) {
    await p.evaluate(([n, sub]) => UI.round(n, sub), [n, sub]); await T(1000);
    ok(await p.evaluate((n) => document.querySelector('#banner .ltArte').getAttribute('aria-label') === 'ONDA ' + n, n) && await cabe('#banner .ltArte,#banner .ltFita'), `${vp} entrada da onda ${n} cabe na tela`);
    await foto('2-onda-' + n);
  }
  await T(2300);
  ok(await p.evaluate(() => $('banner').innerHTML === ''), vp + ' o letreiro sai sozinho');
  for (const [n, t] of [['curto', 'MUNIÇÃO CHEIA'], ['longo', 'FULANO CAIU DE VEZ · VOLTA NA PRÓXIMA ONDA SE VOCÊS AGUENTAREM']]) { await p.evaluate((t) => UI.toast(t, '#ffd84a'), t); await T(400); ok(await cabe('#banner .toast'), `${vp} aviso ${n} cabe na tela`); await foto('3-aviso-' + n); }
  await p.evaluate(() => UI.toast('<img src=x onerror=1>', '#fff')); ok(await p.evaluate(() => !document.querySelector('#banner img')), vp + ' nome de jogador não vira código na tela');
  await p.evaluate(() => UI.roundEnd()); await T(700); ok(await cabe('#banner .stamp'), vp + ' carimbo de fim de onda'); await foto('4-fim-da-onda');
  await p.evaluate(() => UI.pauseStart()); await T(700); ok(await cabe('#banner .stamp'), vp + ' carimbo de pausa'); await foto('5-pausa');
  // porta parada embaixo para o print, com o texto que o jogo põe de verdade
  await p.evaluate(() => { $('banner').innerHTML = ''; UI.shutter = (h, cb) => { const s = $('shutter'); s.classList.remove('hidden', 'up'); s.classList.add('down'); cb && cb(); }; });
  const porta = async (n, fn) => { await p.evaluate(fn); await T(950); ok(await cabe('#shutter .ltArte,#shutter .ltFita'), `${vp} porta: ${n} cabe na tela`); await foto('6-porta-' + n); };
  await porta('fim-da-onda', () => UI.shopOpen());
  await p.evaluate(() => $('shutter').classList.add('hidden')); await T(300);
  ok(await p.evaluate(() => { const c = document.querySelector('.shCash b'); return /Placar/.test(getComputedStyle(c).fontFamily) && c.scrollWidth <= c.parentElement.clientWidth; }), vp + ' saldo da loja na fonte nova'); await foto('7-loja');
  await porta('loja-fechada', () => UI.shopExit());
  await porta('proxima-onda', () => UI.shopClose());
  await porta('antes-da-primeira', () => { S.round = 0; UI.shopOpen(); });
  await p.evaluate(() => { S.round = 8; $('shutter').classList.add('hidden'); $('shop').classList.add('hidden'); $('overT').textContent = 'fim da linha'; UI.show('over'); }); await T(400);
  ok(await cabe('#overT'), vp + ' título do fim de jogo'); await foto('8-fim-de-jogo');
  ok(!falta.some((x) => /ttf/.test(x)), vp + ' nenhuma fonte faltando');
  await ctx.close();
}
(async () => {
  const b = await chromium.launch();
  await Promise.all(['pc', 'celular'].filter((v) => !so || v === so).map((v) => roda(b, v)));
  await b.close();
  console.log(bad ? bad + ' falha(s)' : 'tudo certo');
  process.exit(bad ? 1 : 0);
})();
