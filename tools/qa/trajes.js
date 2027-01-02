// QA da v30.52: área TRAJES do vestiário, separada do TRONCO.
// node tools/qa/trajes.js <saida> [--celular] [--pequeno]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), SAI = process.argv[2], PEQ = process.argv.includes('--pequeno'), CEL = PEQ || process.argv.includes('--celular'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
const LOOK0 = { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, EQ0 = { head: 'bone_vermelho', chest: 'camiseta_preta', legs: 'jeans_escuro', feet: 'sapato_preto', acc1: null, acc2: null, acc3: null, acc4: null };
let ruim = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + m); if (!c) ruim++; };
(async () => {
  fs.mkdirSync(SAI, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: PEQ ? { width: 667, height: 375 } : CEL ? { width: 844, height: 390 } : { width: 1280, height: 720 }, hasTouch: CEL, isMobile: CEL });
  await ctx.addInitScript(([look, eq]) => { try {
    localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); navigator.serviceWorker.register = () => Promise.reject();
    if (localStorage.getItem('qz_save')) return;
    localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 9000, look, inv: ['bone_vermelho'], eq }));
  } catch (e) {} }, [LOOK0, EQ0]);
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.hostname === 'localhost') { let q = decodeURIComponent(u.pathname); if (q === '/') q = '/index.html'; const f = path.join(ROOT, q); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
    return u.pathname.includes('/profiles') ? J([{ id: 'u1', name: 'TESTE', show_photo: false }]) : u.pathname.includes('/rpc/') ? J(null) : u.pathname.includes('/auth/') ? J({}) : J([]);
  });
  const p = await ctx.newPage(), esp = (ms) => p.waitForTimeout(ms), foto = (n) => p.screenshot({ path: path.join(SAI, (PEQ ? 'pequeno-' : CEL ? 'celular-' : 'pc-') + n + '.png') }), erros = [];
  p.setDefaultTimeout(60000); p.on('pageerror', (e) => { if (!/reading 'items'/.test(e.message)) erros.push(e.message); }); /* o 'items' é da resposta vazia do servidor falso e já existe na main */
  await p.goto('http://localhost/', { waitUntil: 'load' }); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro) && MANEQUIM.lig()); await esp(2500);
  await p.evaluate(() => { const e = document.getElementById('qmEntry'); if (e) e.click(); try { acctHome(); } catch (e) {} UI.show('title'); }); await esp(1000);
  await p.evaluate(() => { const d = SAVE.d; d.inv.push('at_fantasia_pm', 'at_fantasia_dino', 'at_fantasia_astronauta', 'jaqueta_jeans', 'moletom_capuz'); ECO.items = d.inv.slice(); d.eq.chest = 'camiseta_preta'; d.inv.push('camiseta_preta'); d.eq.top1 = LOOK.camada('jaqueta_jeans') ? 'jaqueta_jeans' : null; $('bChar').click(); }); await esp(2200); await foto('1-vestiario');
  const bot = (t) => p.evaluate((t) => [...document.querySelectorAll('#vstScr .vsSlot')].find((q) => q.querySelector('.lb').textContent === t).click(), t);
  const clica = (n) => p.evaluate((n) => [...document.querySelectorAll('#vstScr .vsItem')].find((q) => q.querySelector('.nm').textContent === n).click(), n);
  const nomes = () => p.evaluate(() => [...document.querySelectorAll('#vstScr .vsItem .nm')].map((q) => q.textContent));
  const eq = () => p.evaluate(() => ({ ...VST.ui.eq })), N = (k) => p.evaluate((k) => LOOK.ITEMS[k].name, k);
  const antes = await eq(), PM = await N('at_fantasia_pm'), DINO = await N('at_fantasia_dino');
  await bot('TRONCO'); await esp(700); let l = await nomes(); ok(l.length > 2 && !l.includes(PM) && !l.includes(DINO), 'TRONCO sem traje: ' + l.join(', '));
  const todos = await p.evaluate(() => { const c = (r) => { [...document.querySelectorAll('#vstScr .vsSlot')].find((q) => q.querySelector('.lb').textContent === r).click(); [...document.querySelectorAll('#vstScr .vsChip')].pop().click(); const t = [...document.querySelectorAll('#vstScr .vsItem .nm')].map((q) => q.textContent); [...document.querySelectorAll('#vstScr .vsChip')].pop().click(); return t; }, F = Object.values(LOOK.ITEMS).filter((i) => i.nv && i.nv[0] === 'fantasia').map((i) => i.name); const t = c('TRONCO'), j = c('TRAJES'); return { mist: t.filter((n) => F.includes(n)).length, fora: j.filter((n) => n !== 'Nada' && !F.includes(n)).length, n: j.length - 1 }; });
  ok(!todos.mist && !todos.fora && todos.n >= 24, 'VER TODOS: nenhum traje no TRONCO e só traje em TRAJES ' + JSON.stringify(todos));
  await bot('TRAJES'); await esp(700); l = await nomes(); ok(l.includes('Nada') && l.includes(PM) && l.includes(DINO) && l.length === 4, 'TRAJES: ' + l.join(', '));
  await clica(PM); await esp(1200); await foto('2-trajes'); ok((await eq()).chest === 'at_fantasia_pm', 'veste o traje');
  await clica(DINO); await esp(300); await clica('Nada'); await esp(300); let e = await eq(); ok(e.chest === antes.chest && e.top1 === antes.top1 && e.top2 === antes.top2 && Object.values(e).includes('oculos_escuro'), 'tirou o traje, volta a roupa e o óculos: ' + e.chest + ', ' + e.top1);
  await clica(DINO); await p.evaluate(() => document.querySelector('#vstScr .vsX').click()); await esp(900); await foto('3-de-traje');
  ok(await p.evaluate(() => [...document.querySelectorAll('#vstScr .vsSlot')].find((q) => q.querySelector('.lb').textContent === 'TRONCO').textContent.includes('Coberto')), 'TRONCO avisa que está coberto');
  const cabe = await p.evaluate(() => [...document.querySelectorAll('#vstScr .vsCol')].map((c) => [c.children.length, c.scrollHeight, c.clientHeight])); console.log('      colunas (itens, altura, visível)', JSON.stringify(cabe));
  ok(await p.evaluate(() => { const c = document.querySelector('#vstScr .vsCol.R'), u = c.lastElementChild; c.scrollTop = 1e5; const q = u.getBoundingClientRect(), b = c.getBoundingClientRect(), ok = q.bottom <= b.bottom + 1 && q.height > 30; c.scrollTop = 0; return ok; }), 'o último lugar da coluna é alcançado');
  await p.evaluate(() => document.querySelector('#vstScr .vsOk').click()); await esp(500);
  ok(await p.evaluate((c) => SAVE.d.eq.chest === 'at_fantasia_dino' && SAVE.d.baixo[0] === c && ROUPEIRO.converte(SAVE.d.look, SAVE.d.eq, SAVE.d.tint).fantasia === 'dino', antes.chest), 'PRONTO guarda o traje e a roupa de baixo');
  await p.evaluate(() => $('bChar').click()); await esp(1500); await bot('TRONCO'); await esp(300); await clica(await N('moletom_capuz')); e = await eq(); ok(e.chest === 'moletom_capuz', 'escolher no TRONCO tira o traje');
  await bot('TRAJES'); await clica(PM); await bot('PERNAS'); await clica(await N('jeans_escuro')); e = await eq(); ok(e.chest === 'moletom_capuz' && e.legs === 'jeans_escuro', 'escolher calça tira o traje e volta o tronco de antes (' + e.chest + ')');
  await bot('TRAJES'); await p.evaluate(() => [...document.querySelectorAll('#vstScr .vsChip')].pop().click()); await p.evaluate(() => document.querySelector('#vstScr .vsItem.lock').click()); await p.evaluate(() => document.querySelector('#vstScr .vsOk').click()); await esp(400);
  ok(await p.evaluate(() => SAVE.d.eq.chest === 'moletom_capuz'), 'traje só provado não fica: volta a roupa');
  const dado = await p.evaluate(() => { $('bChar').click(); let t = 0, ruim = 0; for (let i = 0; i < 200; i++) { document.querySelector('#vstScr [data-k="dice"]').click(); const q = VST.ui.eq; if (LOOK.isFan(q.chest)) { t++; if (q.top1 || q.top2) ruim++; } if (!LOOK.owns(q.chest)) ruim++; } return [t, ruim]; }); ok(dado[0] > 5 && dado[0] < 80 && !dado[1], 'DADO sorteia traje às vezes: ' + dado[0] + ' em 200, ' + dado[1] + ' errado');
  ok(!erros.length, 'sem erro de página ' + erros.join(' | ')); await b.close(); console.log(ruim ? ruim + ' falha(s)' : 'tudo ok'); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
