/* ==== CONTROLE IMERSÃO v29.40: vibração por evento, HUD com os botões do controle, ícones PlayStation/Xbox ====
   Fica por cima do controle da v29.22 (window.GPAD) sem mexer nele:
   1) Vibração: cada coisa da partida tem a sua tremida (tiro por tipo de arma, dano pela força do golpe,
      explosão pela distância, coração batendo com pouca vida, trovão, chefe, recarga, abate, cabeça...).
      No Xbox (Chrome/Edge) o tiro também treme o gatilho R2. Força em AJUSTES > Controle.
   2) HUD de botões: no canto direito, os botões do controle com o que cada um faz agora. Acende o que
      importa na hora (recarrega com pouca bala, seringa com pouca vida, levantar parceiro, loja na compra)
      e afunda quando aperta. "Quando precisa" deixa tudo apagadinho depois do começo e só acende o que importa.
   3) Ícones: troca ✕○□△/L1/R1 por A B X Y/LB/RB quando o controle é de Xbox (ou pela escolha em AJUSTES).
   4) Conserta: segurar □ levanta o parceiro caído no co-op (antes só pelo toque); no Xbox, segurar VIEW abre o Okia. */
(function () {
  const G = window.GPAD;
  if (!G) return;
  const B = { X: 0, O: 1, SQ: 2, TRI: 3, L1: 4, R1: 5, L2: 6, R2: 7, CREATE: 8, OPT: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  const KEY = 'qz_gp';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  const OPT = Object.assign({ vib: 'media', hud: 'auto', ico: 'auto' }, saved);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(OPT)); } catch (e) {} };
  const VIB = { off: 0, fraca: 0.45, media: 0.75, forte: 1 };
  const CFG = { introT: 12000, beatLow: 0.3, beatCrit: 0.15 };
  G.opt = OPT;
  G.rumbleLog = [];

  // ---------- qual controle ----------
  function padNow() {
    try { const ps = [...navigator.getGamepads()]; return ps.find((q) => q && q.index === G.lastPad) || ps.find(Boolean) || null; } catch (e) { return null; }
  }
  function styleOf(p) {
    if (OPT.ico === 'ps' || OPT.ico === 'xb') return OPT.ico;
    return p && /xbox|xinput|045e|x-box/i.test(p.id || '') ? 'xb' : 'ps';
  }
  const XB = { '✕': 'A', '○': 'B', '□': 'X', '△': 'Y', L1: 'LB', R1: 'RB', L2: 'LT', R2: 'RT', CREATE: 'VIEW', OPTIONS: 'MENU', TOUCHPAD: 'VIEW (SEGURA)', L: 'LS', R: 'RS' };
  function relabel(st) {
    for (const e of document.querySelectorAll('.gpB')) {
      if (e.dataset.ps == null) e.dataset.ps = e.textContent;
      const t = st === 'xb' ? XB[e.dataset.ps] || e.dataset.ps : e.dataset.ps;
      if (e.textContent !== t) e.textContent = t;
    }
  }

  // ---------- vibração ----------
  const R = { until: 0, lvl: 0 };
  function rumble(name, ms, strong, weak, o) {
    o = o || {};
    const k = VIB[OPT.vib] || 0;
    if (!k || (!G.on && !o.force) || document.hidden) return false;
    const now = performance.now(), lvl = Math.max(strong, weak);
    if (!o.force && now < R.until && lvl < R.lvl * 0.8) return false; // não corta uma tremida mais forte no meio
    const p = padNow();
    if (!p) return false;
    const d = Math.max(16, Math.min(1500, ms | 0));
    R.until = now + d; R.lvl = lvl;
    G.rumbleLog.unshift({ name, ms: d, strong: +(strong * k).toFixed(2), weak: +(weak * k).toFixed(2), t: Math.round(now) });
    G.rumbleLog.length = Math.min(G.rumbleLog.length, 40);
    try {
      const va = p.vibrationActuator;
      if (va && va.playEffect) {
        const fx = va.effects || [va.type];
        const tr = (o.lt || o.rt) && fx && fx.indexOf && fx.indexOf('trigger-rumble') >= 0;
        const par = { startDelay: 0, duration: d, strongMagnitude: Math.min(1, strong * k), weakMagnitude: Math.min(1, weak * k) };
        if (tr) { par.leftTrigger = Math.min(1, (o.lt || 0) * k); par.rightTrigger = Math.min(1, (o.rt || 0) * k); }
        const r = va.playEffect(tr ? 'trigger-rumble' : 'dual-rumble', par);
        r && r.catch && r.catch(() => {});
      } else if (p.hapticActuators && p.hapticActuators[0] && p.hapticActuators[0].pulse) p.hapticActuators[0].pulse(Math.min(1, lvl * k), d);
    } catch (e) {}
    return true;
  }
  G.rumble = rumble;
  // a tremida genérica da v29.22 (vibe) sai do controle: agora cada evento tem a sua. No celular sem controle segue igual.
  window.vibe = function (ms) {
    try { if (!G.on && S.input.touch && navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  };
  // tiro: [ms, grave, agudo, gatilho R2]
  const SHOT = { pistol: [45, 0.18, 0.5, 0.35], smg: [32, 0.16, 0.42, 0.25], rifle: [48, 0.36, 0.45, 0.45], lmg: [48, 0.42, 0.45, 0.5], shotgun: [130, 0.9, 0.5, 0.9], sniper: [160, 0.95, 0.6, 1], rocket: [220, 1, 0.4, 1], ray: [70, 0.05, 0.75, 0.3] };
  const wrap = (o, k, after) => { const f = o && o[k]; if (typeof f !== 'function' || f.__gpw) return; const w = function () { const r = f.apply(this, arguments); try { after.apply(this, arguments); } catch (e) {} return r; }; w.__gpw = 1; o[k] = w; };
  wrap(window, 'explode', (x, y, r) => {
    const p = S.player; if (!p || !G.wasPlay) return;
    const dist = Math.hypot(x - p.x, y - (p.y - 30)), f = Math.max(0, Math.min(1, 1 - dist / ((r || 60) * 3 + 260)));
    if (f > 0.04) rumble('explosao', 180 + 320 * f, 0.35 + 0.65 * f, 0.25 + 0.5 * f);
  });
  if (typeof SFX !== 'undefined') {
    wrap(SFX, 'thunder', () => { if (G.wasPlay) rumble('trovao', 420, 0.32, 0.06); });
    wrap(SFX, 'bossGrowl', (pan, big) => { if (G.wasPlay) rumble('chefe', big ? 520 : 300, big ? 0.85 : 0.55, 0.15); });
    wrap(SFX, 'buy', () => { if (G.on) rumble('compra', 70, 0.1, 0.55); });
    wrap(SFX, 'deny', () => { if (G.on) rumble('nega', 50, 0.35, 0); });
    wrap(SFX, 'power', () => { if (G.wasPlay) rumble('poder', 180, 0.3, 0.65); });
    wrap(SFX, 'perk', () => { if (G.on) rumble('perk', 260, 0.45, 0.45); });
    wrap(SFX, 'kaboom', () => { if (G.wasPlay) rumble('nuke', 900, 1, 0.8); });
  }

  // ---------- estado da partida a cada quadro (o que mudou vira tremida) ----------
  const P = { on: false };
  function track(now) {
    const p = S.player;
    if (!p) { P.on = false; return; }
    const w = typeof curW === 'function' ? curW(p) : null;
    const st = {
      shotN: S.shotN | 0, hp: p.hp, down: p.down > 0, dead: !!p.dead, relT: p.relT || 0, mag: w ? w.mag : 0,
      kills: S.stats ? S.stats.kills | 0 : 0, head: S.stats ? S.stats.head | 0 : 0, melT: p.melT || 0, kickT: p.kickT || 0, dodgeT: p.dodgeT || 0, round: S.round | 0, p
    };
    if (P.on && P.p === p) {
      if (st.shotN > P.shotN && w) {
        const W = WEAP[w.id] || {}, s = SHOT[W.kind] || SHOT.pistol;
        rumble('tiro:' + (W.kind || '?'), s[0], s[1], s[2], { rt: s[3] });
      }
      if (st.dead && !P.dead) rumble('morreu', 900, 1, 1, { force: 0 });
      else if (st.down && !P.down) rumble('caiu', 600, 1, 0.6);
      else if (st.hp < P.hp - 0.5 && !st.dead) {
        const f = Math.max(0.25, Math.min(1, (P.hp - st.hp) / (p.maxHp || 150) * 4));
        rumble('dano', 90 + 170 * f, 0.55 + 0.45 * f, 0.4);
      }
      if (st.relT > 0 && P.relT <= 0) rumble('recarga', 26, 0.05, 0.28);
      if (st.relT <= 0 && P.relT > 0 && st.mag > P.mag) rumble('pente', 45, 0.28, 0.5);
      if (st.head > P.head) rumble('cabeca', 40, 0.12, 0.7);
      else if (st.kills > P.kills) rumble('abate', 28, 0.22, 0.35);
      if (st.melT > 0 && P.melT <= 0) rumble('golpe', 55, 0.4, 0.22);
      if (st.kickT > 0 && P.kickT <= 0) rumble('chute', 80, 0.55, 0.25);
      if (st.dodgeT > 0 && P.dodgeT <= 0) rumble('esquiva', 70, 0.12, 0.38);
      if (st.round > P.round && st.round > 0) rumble('onda', 480, 0.32, 0.12);
    }
    // coração batendo com pouca vida: tum-tum, mais rápido quando está por um fio
    const fr = p.maxHp ? p.hp / p.maxHp : 1;
    if (!st.dead && !st.down && fr < CFG.beatLow && G.wasPlay) {
      const per = fr < CFG.beatCrit ? 720 : 1050;
      if (!P.beat || now >= P.beat) { P.beat = now + per; P.beat2 = now + 170; rumble('coracao', 70, 0.42, 0); }
      if (P.beat2 && now >= P.beat2) { P.beat2 = 0; rumble('coracao', 60, 0.28, 0); }
    } else P.beat = 0;
    Object.assign(P, st, { on: true });
  }

  // ---------- HUD com os botões ----------
  const gl = (k) => ({ X: '<i class="gpB x">✕</i>', O: '<i class="gpB o">○</i>', SQ: '<i class="gpB q">□</i>', TRI: '<i class="gpB t">△</i>' }[k] || '<i class="gpB r">' + k + '</i>');
  const ENTRIES = [
    ['sh', 'L2', 'GOLPE'], ['sh', 'L1', 'GRANADA'], ['sh', 'R1', 'RECARGA'], ['sh', 'R2', 'ATIRA'],
    ['fc', 'TRI', 'TROCA'], ['fc', 'SQ', 'USA'], ['fc', 'O', 'ESQUIVA'], ['fc', 'X', 'PULA'],
    ['dp', '↑', 'SERINGA'], ['dp', 'R3', 'CHUTE']
  ];
  const BTN = { L2: B.L2, L1: B.L1, R1: B.R1, R2: B.R2, TRI: B.TRI, SQ: B.SQ, O: B.O, X: B.X, '↑': B.UP, R3: B.R3 };
  let hud = null;
  const E = {};
  function build() {
    hud = document.createElement('div');
    hud.id = 'gpHud'; hud.className = 'hidden';
    hud.innerHTML = '<div class="tip no"></div><div class="gr sh"></div><div class="fc"></div><div class="gr dp"></div>';
    for (const [g, k, t] of ENTRIES) {
      const s = document.createElement('span');
      s.className = 'gk'; s.dataset.k = k === '↑' ? 'UP' : k;
      s.innerHTML = gl(k) + '<em>' + t + '</em><b></b>';
      hud.querySelector('.' + g).appendChild(s);
      E[k] = { el: s, em: s.querySelector('em'), b: s.querySelector('b'), last: '' };
    }
    document.body.appendChild(hud);
  }
  function set(k, label, num, cls) {
    const e = E[k], key = label + '|' + num + '|' + cls;
    if (e.last === key) return;
    e.last = key;
    e.em.textContent = label;
    e.b.textContent = num == null ? '' : String(num);
    e.el.className = 'gk' + (cls ? ' ' + cls : '');
  }
  function hudPaint(now, p, pad) {
    const pl = S.player, buy = S.buyPhase && S.buyPhase.active;
    const w = curW(pl), mel = typeof melEq === 'function' && melEq(pl);
    let wm = 0;
    try { wm = mel ? 0 : wst(w).mag; } catch (e) {}
    const low = !mel && w && w.res > 0 && w.mag <= Math.max(1, Math.ceil(wm * 0.25));
    const press = (n) => !!(pad && pad.buttons[n] && (pad.buttons[n].pressed || pad.buttons[n].value > 0.35));
    const pr = (k, c) => (c || '') + (press(BTN[k]) ? ' press' : '');
    set('R2', mel ? 'BATE' : 'ATIRA', null, pr('R2'));
    set('R1', 'RECARGA', null, pr('R1', mel || !w || (w.res <= 0) ? 'off' : low ? 'hot' : ''));
    const nn = pl.nades ? pl.nades[pl.nadeSel] | 0 : 0;
    set('L1', pl.nadeSel === 'molotov' ? 'MOLOTOV' : 'GRANADA', nn, pr('L1', nn ? '' : 'off'));
    set('L2', 'GOLPE', null, pr('L2', pl.melT > 0 ? 'cd' : ''));
    set('TRI', buy ? 'LOJA' : 'TROCA', null, pr('TRI', buy ? 'hot' : ''));
    const rev = S.revNear, act = !document.getElementById('bAct').classList.contains('hidden');
    set('SQ', rev ? 'LEVANTA ' + (rev.name || '').toUpperCase().slice(0, 10) : act ? 'USA / COMPRA' : 'USA', null, pr('SQ', rev ? 'hot grn' : act ? 'hot' : ''));
    set('O', 'ESQUIVA', null, pr('O', pl.dodgeCd > 0 ? 'cd' : ''));
    set('X', 'PULA', null, pr('X'));
    const fr = pl.maxHp ? pl.hp / pl.maxHp : 1;
    set('↑', 'SERINGA', pl.syr | 0, pr('↑', !pl.syr ? 'off' : pl.syrCd > 0 ? 'cd' : fr < 0.4 ? 'hot grn' : ''));
    set('R3', 'CHUTE', null, pr('R3', pl.kickCd > 0 ? 'cd' : ''));
    const tip = buy ? gl('OPTIONS') + 'COMEÇA A ONDA' : '';
    const te = hud.firstChild;
    if (te.dataset.h !== tip) { te.dataset.h = tip; te.innerHTML = tip; te.classList.toggle('no', !tip); }
    hud.classList.toggle('gpDim', OPT.hud === 'auto' && now > G.hudUntil && !buy);
  }

  // ---------- AJUSTES > Controle ----------
  function settingsUI() {
    if (document.getElementById('gpSet')) return;
    const ref = document.getElementById('bHudEd');
    if (!ref || !ref.parentElement) return;
    const d = document.createElement('div');
    d.id = 'gpSet';
    const seg = (o, list) => '<div class="seg" data-o="' + o + '">' + list.map(([v, t]) => '<button data-v="' + v + '">' + t + '</button>').join('') + '</div>';
    d.innerHTML = '<p style="margin:10px 0 6px">Controle (PS5, Xbox, PC)</p>' +
      '<p style="margin:6px 0 6px;opacity:.85">Vibração</p>' + seg('vib', [['off', 'Desligada'], ['fraca', 'Fraca'], ['media', 'Média'], ['forte', 'Forte']]) +
      '<p style="margin:8px 0 6px;opacity:.85">Botões do controle na tela</p>' + seg('hud', [['on', 'Sempre'], ['auto', 'Quando precisa'], ['off', 'Esconder']]) +
      '<p style="margin:8px 0 6px;opacity:.85">Ícones dos botões</p>' + seg('ico', [['auto', 'Automático'], ['ps', 'PlayStation'], ['xb', 'Xbox']]) +
      '<div class="row gpTry" style="justify-content:center"><button class="btn alt" id="gpTryB">Testar vibração</button></div><p class="segNote" id="gpSetNote"></p>';
    ref.parentElement.parentElement.insertBefore(d, ref.parentElement);
    const paintSeg = () => { for (const s of d.querySelectorAll('.seg')) for (const b of s.querySelectorAll('button')) b.classList.toggle('on', OPT[s.dataset.o] === b.dataset.v); };
    for (const s of d.querySelectorAll('.seg')) for (const b of s.querySelectorAll('button')) b.onclick = () => {
      OPT[s.dataset.o] = b.dataset.v; save(); paintSeg();
      try { SFX.click && SFX.click(); } catch (e) {}
      if (s.dataset.o === 'vib' && b.dataset.v !== 'off') rumble('teste', 220, 0.6, 0.6, { force: 1 });
    };
    d.querySelector('#gpTryB').onclick = () => {
      const ok = rumble('teste', 160, 0.3, 0.7, { force: 1 });
      if (ok) setTimeout(() => rumble('teste', 380, 1, 0.4, { force: 1 }), 260);
      const n = document.getElementById('gpSetNote');
      n.textContent = !padNow() ? 'Nenhum controle conectado. Liga o controle e aperta um botão.' : OPT.vib === 'off' ? 'A vibração está desligada.' : ok ? 'Tremeu? Se não tremeu, este navegador não deixa o site vibrar o controle.' : '';
    };
    paintSeg();
  }

  // ---------- laço ----------
  G.hudUntil = 0;
  let wasPlay = false, rT = 0, stLast = '', viewT = 0, viewDone = false, viewOk = false;
  function loop(now) {
    requestAnimationFrame(loop);
    try {
      const pad = G.on ? padNow() : null, st = styleOf(pad || padNow());
      document.body.classList.toggle('gpXb', st === 'xb');
      if (st !== stLast || now - rT > 500) { rT = now; stLast = st; relabel(st); settingsUI(); }
      const play = !!G.wasPlay && typeof S !== 'undefined' && !!S.player;
      if (play && !wasPlay) G.hudUntil = now + CFG.introT;
      wasPlay = play;
      const showHud = play && G.on && OPT.hud !== 'off';
      document.body.classList.toggle('gpHudOn', showHud);
      if (showHud && !hud) build();
      if (hud) hud.classList.toggle('hidden', !showHud);
      if (play) {
        track(now);
        if (showHud) hudPaint(now, S.player, pad);
        if (pad && S.revNear) S.input.rev = !!(pad.buttons[B.SQ] && pad.buttons[B.SQ].pressed);
      } else P.on = false;
      // Xbox não tem touchpad: segurar VIEW (que abre os perks ao apertar) abre o Okia
      const v = pad && st === 'xb' && pad.buttons[B.CREATE] && pad.buttons[B.CREATE].pressed;
      if (v) {
        if (!viewT) { viewT = now; viewOk = play; }
        else if (viewOk && !viewDone && now - viewT > 550) { viewDone = true; try { UI.perkMenu(false); UI.phoneOpen(); } catch (e) {} }
      } else { viewT = 0; viewDone = false; viewOk = false; }
    } catch (e) { if (!G._ie) { G._ie = 1; console.warn('gp imersão', e); } }
  }
  requestAnimationFrame(loop);
})();
