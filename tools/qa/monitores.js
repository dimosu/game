// QA das telas em todo formato de monitor (v29.98): abre cada menu do jogo em 4:3, 5:4, 16:10, 16:9, 21:9, 32:9, monitor em pé,
// com a janela do navegador, com a escala do Windows (125% e 150%) e no celular, e confere que:
//  - todo botão visível cabe na tela ou dá para chegar nele rolando;
//  - nenhum botão fica embaixo de outra coisa;
//  - nenhum botão corta o próprio texto.
// O que manda é o tamanho da área do jogo em px de CSS (resolução / escala), não a marca nem o tipo do painel.
// A conta imitada é admin e o navegador finge ser o app de PC: é o menu com mais botões possível.
// Uso: node tools/qa/monitores.js <pasta-saida> [index.html] [--so=uw-3440x1440,...] [--telas=menu,loja,...] [--ui=p|m|g] [--sem-print]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2).filter((a) => !a.startsWith('--')), op = (n) => { const a = process.argv.find((x) => x.startsWith('--' + n + '=')); return a ? a.split('=')[1].split(',') : null; };
const OUT = A[0] || 'out', HTML = path.resolve(A[1] || 'index.html'), ROOT = path.dirname(HTML), html = fs.readFileSync(HTML);
const UI_T = (op('ui') || ['m'])[0], FOTO = !process.argv.includes('--sem-print');
fs.mkdirSync(OUT, { recursive: true });
const TAM = {
  // 16:9 (a maioria: LG, Samsung, OLED, QLED, notebook)
  'fhd-1920x1080': [1920, 1080], 'fhd-janela-1920x945': [1920, 945], 'fhd-125-1536x730': [1536, 730], 'fhd-150-1280x585': [1280, 585], 'hd-1366x768': [1366, 768], 'hd-janela-1366x641': [1366, 641], 'qhd-2560x1440': [2560, 1440], '4k-3840x2160': [3840, 2160],
  // 16:10, 4:3, 5:4
  '16x10-1920x1200': [1920, 1200], '16x10-1280x800': [1280, 800], '4x3-1024x768': [1024, 768], '5x4-1280x1024': [1280, 1024],
  // ultrawide 21:9
  'uw-2560x1080': [2560, 1080], 'uw-janela-2560x945': [2560, 945], 'uw-125-2048x730': [2048, 730], 'uw-150-1707x585': [1707, 585], 'uw-3440x1440': [3440, 1440], 'uw-janela-3440x1305': [3440, 1305], 'uw-150-2293x825': [2293, 825],
  // super ultrawide 32:9
  'suw-3840x1080': [3840, 1080], 'suw-janela-3840x945': [3840, 945], 'suw-5120x1440': [5120, 1440], 'suw-150-2560x585': [2560, 585], 'suw-150-3413x825': [3413, 825],
  // monitor em pé
  'pe-1080x1920': [1080, 1920],
  // celular deitado e tablet
  'cel-844x390': [844, 390, 1], 'cel-667x375': [667, 375, 1], 'tab-1180x820': [1180, 820, 1],
};
const T = (ms) => new Promise((r) => setTimeout(r, ms));
const MEMB = [['Alfa', 0], ['Bravo', 1], ['Charlie', 2]].map(([name, slot]) => ({ slot, name, ready: true, me: slot === 0, friend: slot > 0, level: 9, best: 12, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: { chest: 'moletom_capuz', legs: 'calca_moletom', feet: 'tenis_preto' } }));
const SALA = { id: 'L1', code: 'QZX7K', secret: 's', state: 'open', map: 'adega', camp: 0, seed: null, gen: 0, max: 3, me: 0, members: MEMB, signals: [] };
const RPC = { studio_is_admin: true, map_can_create: true, lobby_create: { id: 'L1', code: 'QZX7K' }, lobby_state: SALA, arm_weapon_catalog: [], arm_catalog: [], online_ping: { invites: [], lobby: null },
  friends_online: ['Bravo', 'Charlie', 'Delta', 'Eco'].map((name) => ({ name, online: true, state: 'menu' })), get_friends: ['Bravo', 'Charlie', 'Delta', 'Eco'].map((name) => ({ name, kind: 'amigo', best_wave: 9, kills: 900, matches: 12, played_ago_days: 1 })),
  player_profile: { name: 'Bravo', me: false, friend: true, since: '2026-11-20T12:00:00Z', online: true, state: 'sala', level: 7, look: MEMB[1].look, eq: MEMB[1].eq, stats: { matches: 12, wins: 0, kills: 640, best_wave: 9 }, players: 7, maps: [{ map: 'adega', best_wave: 9, best_kills: 410, matches: 20, wins: 1 }], items: [{ id: 'moletom_capuz', r: null, k: null, own: 71.4, drop: null }] } };
// cada tela: [nome, abrir (roda na página), espera em ms]. Quem devolve false não existe nesta versão e é pulada.
const TELAS = [
  ['menu', () => UI.show('title')],
  ['campanhas', () => $('bPlay').click()],
  ['mapas', () => { buildSelect(); UI.show('select'); }],
  ['mapa-zoom', () => { buildSelect(); UI.show('select'); COOP.openMap(0, document.querySelector('#mapCards .card')); }, 1100],
  ['roleta', () => UI.show('roulette')],
  ['entrar', () => { $('bOffline').classList.remove('hidden'); UI.show('login'); }],
  ['nome', () => { $('bNameBack').classList.remove('hidden'); UI.show('nameScr'); }],
  ['perfil', () => $('bProfile').click()],
  ['ranking', () => $('bRank').click()],
  ['amigos', () => $('bFriends').click()],
  ['sala', () => $('bOnline').click(), 1200],
  ['perfil-outro', () => PROFILE.open('Bravo'), 900],
  ['passe', () => { UI.show('ecoScr'); $('ecTabs').querySelector('[data-t=pass]').click(); }],
  ['missoes', () => { UI.show('ecoScr'); $('ecTabs').querySelector('[data-t=mis]').click(); }],
  ['baus', () => { UI.show('ecoScr'); $('ecTabs').querySelector('[data-t=box]').click(); }],
  ['zcoin', () => ZPAY.open()],
  ['minhas-compras', () => { ZPAY.open(); ZLIM.open('lim'); }],
  ['loja', () => { msTab = 'skin'; showMShop(); }],
  ['loja-lendarios', () => { msTab = 'lend'; showMShop(); }],
  ['loja-zcoin', () => { msTab = 'zc'; showMShop(); }],
  ['personagem', () => LOOK.open('edit', 'title')],
  ['inventario', () => LOOK.open('edit', 'title', 'inv')],
  ['habilidades', () => LOOK.open('edit', 'title', 'skill')],
  ['vestiario', () => VST.open('title'), 1500],
  ['vestiario-gaveta', () => { VST.open('title'); setTimeout(() => document.querySelector('#vstScr .vsCol.R .vsSlot').click(), 700); }, 2600],
  ['armario', () => ARM.abrir('title'), 900],
  ['estudio-armas', () => ARM.estudio(), 1200],
  ['estudio', () => STUDIO.open(), 900],
  ['criador-mapas', () => $('mzOpen').click(), 1800],
  ['ajuda-botoes', () => showHelp('title')],
  ['ajuda-ondas', () => { showHelp('title'); document.querySelector('#hlTabs [data-p="1"]').click(); }],
  ['feedback', () => $('bFeed').click()],
  ['ajustes', () => { UI.show('title'); $('bSet').click(); }],
  ['notificacoes', () => NOTIF.show()],
  ['diaria', () => DAILY.open(), 700],
  ['desafio', () => $('dsPlaca').click(), 700],
  ['jogo', async () => { UI.show('title'); hurtPlayer = () => {}; S.mi = 0; S.period = 'dia'; startGame(); }, 1800],
  ['pausa', () => $('pauseBtn').onclick()],
  ['pausa-ajustes', () => $('bSet2').click()],
  ['editar-hud', () => HUDE.open('pause'), 700],
  ['jogo-loja', () => { S.player.cash = 30000; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = 60; S.shopOpen = true; UI.shopOpen(); }, 1600],
  ['jogo-loja-armario', () => { S.shopOpen = true; UI.shopOpen(); $('shArm').click(); }, 1700],
  ['okia', () => { $('shop').classList.add('hidden'); S.shopOpen = false; UI.phoneOpen(); }, 900],
  ['fim', () => { UI.phoneClose(); S.mode = 'play'; S.round = 12; UI.over(false); $('lootFx').classList.add('hidden'); }, 1500],
  ['fim-compartilhar', () => { UI.show('over'); $('bShare').click(); }, 1500],
];
// fecha tudo antes da tela seguinte
const FECHA = () => {
  const t = (f) => { try { f(); } catch (e) {} };
  t(() => $('phone').classList.contains('hidden') || UI.phoneClose()); t(() => VST.ui.on && VST.close()); t(() => ARM.ui.on && ARM.fechar()); t(() => AEST.fecha()); t(() => STUDIO.close()); t(() => MAPA.editor.E.on && MAPA.editor.fecha()); t(() => NOTIF.hide && NOTIF.hide()); t(() => DAILY.close()); t(() => DESAFIO.close()); t(() => SHARE.close()); t(() => ONL.inLobby() && ONL.leave());
  t(() => PROFILE.close()); t(() => HUDE.on && HUDE.close()); t(() => COOP.closeMap && COOP.closeMap());
  for (const s of ['pfOther', 'ntScr', 'zhOv', 'zpOv', 'phone', 'mapZoom', 'hudEdit', 'lootFx', 'chestFx', 'onInv', 'perkMenu', 'tutTip', 'onToast', 'ntPop', 'mzFim']) t(() => $(s).classList.add('hidden'));
  for (const s of ['dyOv', 'dsOv', 'shOv', 'mzScr', 'arEst', 'stuScr']) t(() => { const e = $(s); if (e && !e.classList.contains('hidden') && s.endsWith('Ov')) e.remove(); });
};
const CONFERE = () => {
  document.querySelectorAll('.rolaB').forEach((b) => { b.style.pointerEvents = 'none'; }); // as setas ficam na beira e saem ao rolar
  const ruins = [], vistos = new Set(), W = innerWidth, H = innerHeight;
  const nome = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className.baseVal || e.className || '').trim().split(/\s+/).slice(0, 2).join('.')) + ' "' + (e.textContent || e.value || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 26) + '"';
  const vis = (e) => { if (!e.getClientRects().length || e.classList.contains('rolaB') || e.checkVisibility && !e.checkVisibility()) return false; for (let x = e; x && x !== document; x = x.parentElement) { const c = getComputedStyle(x); if (c.visibility === 'hidden' || c.display === 'none' || (+c.opacity < 0.05 && x !== e) || c.pointerEvents === 'none' && x === e) return false; } return true; };
  // a camada que está na frente: só confere o que dá para tocar agora
  const noTopo = (e) => { const cam = (x) => { let r = null; for (; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).position === 'fixed') r = x; return r; }; const m = document.elementFromPoint(W / 2, H / 2), a = cam(e), b = m && cam(m); return { a, b }; };
  const meio = noTopo(document.body).b, topo = meio && (() => { const r = meio.getBoundingClientRect(); return r.width > W * 0.9 && r.height > H * 0.9 ? meio : null; })();
  const zoom = document.getElementById('mapZoom'), forcado = zoom && !zoom.classList.contains('hidden') && zoom.getClientRects().length ? zoom : null;
  const cheia = forcado || (topo && !['gameWrap', 'game'].includes(topo.id) ? topo : null);
  for (const e of document.querySelectorAll('button,a[href],input,select,textarea,[role=button],[role=radio]')) {
    if (!vis(e) || cheia && !cheia.contains(e) || e.closest('.vsDrawer') && !e.closest('.edit')) continue;
    if (e.closest('#mapCards')) continue; // trilho com setas próprias
    const pais = []; for (let x = e.parentElement; x; x = x.parentElement) pais.push([x, x.scrollTop, x.scrollLeft]);
    e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    // rolagem que o jogador não consegue fazer (overflow hidden) não vale
    // botões presos no pé do painel: conta o que o jogador vê rolando mais um pouco
    { const r = e.getBoundingClientRect(), m = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!m || m !== e && !e.contains(m)) e.scrollIntoView({ block: 'center', inline: 'nearest' }); }
    for (const [x, t, l] of pais) { const c = getComputedStyle(x); if (!/auto|scroll/.test(c.overflowY)) x.scrollTop = t; if (!/auto|scroll/.test(c.overflowX)) x.scrollLeft = l; }
    const r = e.getBoundingClientRect(), n = nome(e);
    let q = '';
    if (r.width < 2 || r.height < 2) q = 'sem tamanho';
    else {
      const px = 3, foraX = e.closest('.zcRail') ? 0 : Math.max(-r.left, r.right - W), foraY = Math.max(-r.top, r.bottom - H);
      if (foraX > px || foraY > px) q = 'fora da tela ' + Math.round(Math.max(foraX, foraY)) + 'px';
      else {
        let livre = 0; const quem = [];
        for (const [fx, fy] of [[0.5, 0.5], [0.15, 0.5], [0.85, 0.5], [0.5, 0.2], [0.5, 0.8]]) { const m = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); if (m && (m === e || e.contains(m) || m.contains(e) && getComputedStyle(m).cursor !== 'default' && m.tagName === 'LABEL')) livre++; else if (m && m.id === 'zoneR') livre++; /* a área de mira repassa o toque */ else quem.push(m ? nome(m) : 'nada'); }
        const tr = e.closest('.zcRail'), rt = tr && tr.getBoundingClientRect(); // fileira que encaixa de cartão em cartão, com setas próprias
        if (rt && (r.left < rt.left || r.right > rt.right)) q = '';
        else if (livre < 4) q = (livre ? 'meio coberto' : 'coberto') + ' por ' + quem[0].slice(0, 44);
        else if (e.tagName === 'BUTTON' && getComputedStyle(e).overflow !== 'visible' && (e.scrollWidth > e.clientWidth + 3)) q = 'texto cortado';
      }
    }
    for (const [x, t, l] of pais) { x.scrollTop = t; x.scrollLeft = l; }
    if (q && !vistos.has(n + q)) { vistos.add(n + q); ruins.push(n + ': ' + q); }
  }
  return ruins;
};
module.exports = { TAM, TELAS, RPC };
if (require.main !== module) return;
(async () => {
  const b = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }), fila = Object.keys(TAM).filter((k) => !op('so') || op('so').some((s) => k.startsWith(s))), rel = {};
  let ruim = 0;
  const um = async (k) => {
    const [w, h, cel] = TAM[k], R = rel[k] = {};
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: !!cel, isMobile: !!cel });
    await ctx.addInitScript(([ui, cel]) => {
      window.__pc = !cel; if (!cel) window.qzDesktop = { v: 'qa' };
      try {
        localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 12, xp: 900, coins: 9999, tut: 1, tutDone: 1, name: 'NORDUK QA', ui, won: { adega: 1, lava: 1 } }));
        localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 }));
      } catch (e) {}
      try { navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {}
    }, [UI_T, cel]);
    await ctx.route('**/*', (r) => {
      const u = new URL(r.request().url()), J = (x) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(x) });
      if (u.hostname === 'localhost') { if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); }
      if (/\/rpc\//.test(u.pathname)) { const f = u.pathname.split('/rpc/')[1]; return J(f in RPC ? RPC[f] : null); }
      if (/\/profiles/.test(u.pathname)) return J([{ id: 'id-qa', name: 'NORDUK QA', show_photo: false }]);
      if (/\/rest\/v1\//.test(u.pathname)) return J([]);
      return r.fulfill({ status: 404, body: '' });
    });
    await ctx.routeWebSocket(/realtime/, () => {});
    const p = await ctx.newPage();
    p.setDefaultTimeout(15000);
    p.on('pageerror', (e) => { if (/reading 'items'/.test(e.message)) return; // já existe na main: resposta vazia do servidor falso
      (R.erros = R.erros || []).push(e.message.slice(0, 120)); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForFunction(() => !document.getElementById('qzLoad'), null, { timeout: 30000 }).catch(() => {});
    await T(2000);
    await p.evaluate(() => {
      try { TUT.on = 0; TUT.start = () => {}; } catch (e) {}
      ECO.refresh = () => Promise.resolve(null);
      const rar = ['zc_chifres_ouro', 'zc_cangaceiro_ouro', 'zc_aureola_neon', 'zc_visor_ouro', 'zc_gas_ouro', 'zc_caveira_ouro', 'zc_prancha_ouro', 'zc_violao_neon', 'zc_taco_ouro', 'zc_asas_fenix'];
      ECO.data = { pass: null, wallet: { chips: 3, zcoin: 700 }, items: [], shop: rar.map((id) => ({ id, price: 600, rarity: 3, kind: 'item' })), missions: [], boxes: 1 };
      ECO.ready = 1; ECO.chips = 3; ECO.zcoin = 700; ECO.items = [];
      ECO.paint();
      ONL.st.pollT = 1e12;
    });
    for (const [n, abre, ms] of TELAS) {
      if (op('telas') && !op('telas').includes(n) && !(n === 'jogo' && op('telas').some((t) => /^jogo|pausa|okia|fim|hud/.test(t)))) continue;
      try {
        await p.evaluate(FECHA);
        if (await p.evaluate(abre) === false) { (R.pulou = R.pulou || []).push(n); continue; }
        await T((ms || 450) * 1.6);
        if (FOTO) await p.screenshot({ path: `${OUT}/${k}--${n}.jpg`, type: 'jpeg', quality: 80 });
        const c = await p.evaluate(CONFERE);
        if (c.length) { R[n] = c; ruim += c.length; }
      } catch (e) { R[n] = ['ERRO ' + e.message.split('\n')[0].slice(0, 160)]; ruim++; }
    }
    await ctx.close();
    console.log((Object.keys(R).length ? 'FALHOU ' : 'ok  ') + k + (Object.keys(R).length ? ' ' + JSON.stringify(R, null, 1) : ''));
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (fila.length) await um(fila.shift()); }));
  fs.writeFileSync(`${OUT}/relatorio.json`, JSON.stringify(rel, null, 1));
  await b.close();
  console.log(ruim ? ruim + ' problema(s)' : 'TUDO OK');
  process.exit(ruim ? 1 : 0);
})();
