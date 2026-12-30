/* CHECKPOINT: cada ambiente novo guarda a partida. Quem morre volta dali, nunca do começo do jogo.
   Vale só na campanha, sozinho. Ambiente = cômodo do mapa (portão, porta, rua) ou etapa (posto, metrô, cada vagão, teto, túnel).
   No mapa a horda em que a pessoa entrou recomeça com a pausa de compras. Na etapa, a cena remonta com marco() e volta(). */
"use strict";
window.CHECK = (() => {
  const CH = "qzCheck", clona = (o) => { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return undefined; } };
  // o que é do instante (posição, golpe, animação) não se guarda
  const NAO = /^(x|y|vx|vy|gy|zc|plat|fixo|voa|pend.*|anim|at|crouch|duck|onGround|dropT|fireT|fireT2|relT|melT|hurtT|swapT|kick.*|dodge.*|dead.*|down|pRoom|lk|bot|remote|tgt|e3|pos|corte|altB|cor|ges|throwT|butT|face|aim|running|iT|trail|agacha|jumpBuf|coyote|_.*)$/;
  const mala = (p) => { const o = {}; for (const k of Object.keys(p)) if (!NAO.test(k) && typeof p[k] !== "function") { const v = clona(p[k]); if (v !== undefined) o[k] = v; } return o; };
  let c = null, dono = null, et = null, marca = "", tela = 0;
  const net = () => { try { return !!ONL.live(); } catch (e) { return false; } };
  const etapa = () => !!(window.ETAPA && ETAPA.on), avulsa = () => !!(window.MISSOES && (MISSOES.van || MISSOES.A || MISSOES.q));
  const mapaOk = () => !etapa() && !avulsa() && !S.lab && !S.attract && window.HIST && HIST.camp() && !!HIST.h;
  const sala = () => { const m = M(), x = S.player.x, r = m.rooms.find((q) => x >= q.x0 + 26 && x < q.x1 - 26); return r ? m.rooms.indexOf(r) : -1; };
  const nome = (i) => { try { return PONTE.F.DEF[M().id].salas[i].nome || ""; } catch (e) { return ""; } };
  const ETN = { jurema: "A SAÍDA DA JUREMA", posto: "O POSTO", metro: "O METRÔ", trem: "O TREM", tunel: "O TÚNEL", prologo: "A FESTA", van: "A AVENIDA" };

  // ---------- telas ----------
  const st = document.createElement("style"); st.textContent = `
#ckAviso{position:fixed;z-index:22;left:50%;bottom:17vh;transform:translateX(-50%);display:flex;align-items:center;gap:1.1em;font:400 clamp(11px,1.7vh,16px)/1.3 var(--hf,Jost,"Century Gothic","Segoe UI",sans-serif);letter-spacing:.3em;color:#e6d3a4;text-shadow:0 1px 4px #000,0 0 10px #000;opacity:0;transition:opacity .5s;pointer-events:none;white-space:nowrap}#ckAviso.on{opacity:1}#ckAviso i{width:.7em;height:.7em;background:#d99a34;transform:rotate(45deg)}#ckAviso small{font-size:.86em;letter-spacing:.14em;color:#b59a62}body.emCena #ckAviso{opacity:0}
#ckMorte{position:fixed;inset:0;z-index:80;display:none;flex-direction:column;align-items:center;justify-content:center;gap:2.6vh;text-align:center;padding:24px;background:#050506;color:#e9dfc8;font-family:var(--hf,Jost,"Century Gothic","Segoe UI",sans-serif);animation:ckEntra .9s}#ckMorte.on{display:flex}@keyframes ckEntra{from{opacity:0}}
#ckMorte h2{margin:0;font-size:clamp(28px,6.4vh,64px);font-weight:600;letter-spacing:.16em}#ckMorte p{margin:0 0 2vh;max-width:44ch;font-size:clamp(14px,2.1vh,20px);line-height:1.5;color:#c2b594}#ckMorte p b{color:#f0c25a;font-weight:600}
#ckMorte button{font:inherit;font-size:clamp(14px,2.1vh,20px);letter-spacing:.12em;min-height:48px;padding:10px 40px;cursor:pointer;color:#d8cdb4;background:none;border:1px solid #5d4f35}#ckMorte button.v{background:#c98a2e;border-color:#c98a2e;color:#140d04;font-weight:700}#ckMorte button:hover,#ckMorte button:focus-visible{outline:2px solid #f3dca6;outline-offset:3px}
body.ckCaiu #hiRadio,body.ckCaiu #wt,body.ckCaiu #wt *{visibility:hidden!important}#bContinua{margin-bottom:6px}@media(prefers-reduced-motion:reduce){#ckMorte{animation:none}}`; document.head.append(st);
  const av = document.createElement("div"); av.id = "ckAviso"; av.setAttribute("role", "status"); av.innerHTML = "<i></i><span>CHECKPOINT</span><small></small>"; document.body.append(av); let avT = 0;
  const avisa = (n) => { av.children[2].textContent = n; av.classList.add("on"); clearTimeout(avT); avT = setTimeout(() => av.classList.remove("on"), 3000); };
  const el = document.createElement("div"); el.id = "ckMorte"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Você caiu"); el.innerHTML = '<h2></h2><p>Você volta do último checkpoint: <b></b></p><button class="v" type="button">VOLTAR</button><button type="button">MENU</button>'; document.body.append(el);
  const [bV, bM] = el.querySelectorAll("button");
  bV.onclick = () => { fecha(); volta(); }; bM.onclick = () => { fecha(); limpaEtapa(); toMenu(); };
  const fecha = () => { tela = 0; document.body.classList.remove("ckCaiu"); el.classList.remove("on"); };
  addEventListener("keydown", (e) => { if (!tela) return; if (/^(Tab|F\d+)$/.test(e.key)) return; e.stopImmediatePropagation(); if (e.repeat) return e.preventDefault(); if (/^(Enter| )$/.test(e.key) && document.activeElement === bM) return; e.preventDefault(); if (/^(e|E|Enter| )$/.test(e.key)) bV.onclick(); }, true);

  // ---------- guardar ----------
  const grava = () => { try { if (c && (c.etapa ? c.etapa !== "prologo" && ETN[c.etapa] /* fase de São Paulo não é da campanha: gravar aqui apagava o CONTINUAR de quem jogava o Rio */ : c.r > 0 || c.salas.length > 1)) localStorage.setItem(CH, JSON.stringify(Object.assign({ v: 1 }, c))); } catch (e) {} botao(); };
  const apaga = () => { c = null; try { localStorage.removeItem(CH); } catch (e) {} botao(); };
  const le = () => { try { const q = JSON.parse(localStorage.getItem(CH) || "null"); return q && q.v === 1 && (q.etapa ? ETN[q.etapa] : MAPS.some((m) => m.id === q.m)) ? q : null; } catch (e) { return null; } };
  /** ondas já vencidas e passo da missão. Horda pela metade não conta: ela recomeça */
  function ponto() {
    const x = HIST.h.mx, luta = !S.buyPhase.active && !(S.endT > 0) && !(S.inter > 0); let r = S.round, k = x ? x.k : 0, at = x ? x.at : 0;
    if (r >= 15) { r = 14; if (k >= 1500) { k = 1499; at = 0; } } else if (luta && (!at || r > (k / 100 | 0))) r = Math.max(0, r - 1); return { r, k, at };
  }
  /** partida aberta no servidor e há quantos segundos: quem volta do checkpoint continua nela, e o que já fez conta no fim do capítulo */
  const conta = () => { try { const n = NET.st; return n.run ? { run: n.run, seg: Math.round((performance.now() - n.t0) / 1e3) } : null; } catch (e) { return null; } };
  function guarda(i, primeiro) {
    const p = S.player, q = ponto(), salas = primeiro ? [i] : [...new Set([...c.salas, i])];
    c = { m: M().id, conta: conta() || (primeiro ? null : c.conta), sala: i, nome: nome(i), salas, r: q.r, k: q.k, at: q.at, x: Math.round(p.x), y: Math.round(p.y), eu: mala(p), op: clona(S.opened), got: clona(HIST.h.got), pet: S.petTier || null, aj: window.AJUDA ? AJUDA.foto() : null, visto: window.CINE ? clona(CINE.estado.X.feito) : {}, tot: { earned: S.earned, stats: clona(S.stats), bought: clona(S.bought), shopBuys: clona(S.shopBuys), papAmmo: clona(S.papAmmo), goldGot: clona(S.goldGot), reviveUsed: S.reviveUsed, secondUsed: S.secondUsed, matchSeed: S.matchSeed } };
    grava(); if (!primeiro) avisa(c.nome);
  }
  function passo() {
    if (tela || S.mode !== "play" || !S.player || net()) return; const p = S.player; if (p.dead || p.hp <= 0 || window.CINE && CINE.on) return;
    if (etapa()) { if (!et || avulsa() || !et.c.marco) return; const m = et.c.marco(); if (!m) return; const q = m.k + "|" + (m.fase || ""); if (q === marca) return; const novo = marca.split("|")[0] !== String(m.k); marca = q; c.marco = clona(m); grava(); if (novo && m.k !== 0) avisa(m.nome || ETN[c.etapa]); return; }
    if (!mapaOk() || window.DESPEDIDA && DESPEDIDA.c) return; const i = sala(); if (i < 0 || !p.onGround || window.CASAS && (CASAS.at || CASAS.tr)) return;
    if (dono !== p) { dono = p; return guarda(i, 1); }
    if (i === c.sala) return; const q = ponto(); if (!c.salas.includes(i) || q.r > c.r || q.k > c.k) guarda(i);
  }
  setInterval(() => { try { passo(); } catch (e) { console.error("checkpoint", e); } }, 200);
  /** a etapa acabou de abrir: ela inteira é um ambiente */
  function abriu(id, mapa, cena, fim) { if (ETAPA.curta) id = "jurema"; et = { id, mapa, c: cena, fim }; if (refaz || avulsa()) return; marca = "0|"; dono = null; const m = c && c.cap || null; c = { etapa: id, cap: CAP[id] || m, nome: ETN[id] || "" }; grava(); }
  const CAP = { jurema: "quadra", van: "cristo", posto: "cristo", metro: "lapa", trem: "lapa", tunel: "lapa" };
  const limpaEtapa = () => { try { if (etapa()) { ETAPA.fim = null; ETAPA.sai(); } } catch (e) { console.error(e); } };

  // ---------- voltar ----------
  let refaz = 0;
  function marcoDe(q) { ETAPA.zeraFila && ETAPA.zeraFila(); if (q.marco && et && et.c.volta) { ETAPA.zeraFila(); marca = q.marco.k + "|" + (q.marco.fase || ""); et.c.volta(clona(q.marco)); } else marca = "0|"; if (window.SOCORRO) SOCORRO.volta(); }
  function volta() {
    if (!c) return toMenu(); tela = 0; try { HIST.X.cala(); } catch (e) {} if (window.CINE) CINE.pula && CINE.on && CINE.pula();
    if (c.etapa) { const q = c, e = et; refaz = 1; try { ETAPA.zeraFila && ETAPA.zeraFila(); ETAPA.lente = null; ETAPA.barra(); ETAPA.entraEm(e.id, e.mapa, e.c, e.fim); marcoDe(q); } finally { refaz = 0; } return; }
    const q = c, X = window.CINE && CINE.estado.X, visto = X && X.id ? X.feito : q.visto || {}; S.mi = MAPS.findIndex((m) => m.id === q.m); if (HIST.escolhe) HIST.escolhe("camp"); const ct = dono && dono === S.player && conta() || q.conta; NET.st.volta = ct ? { map: q.m, run: ct.run, seg: ct.seg } : null; startGame(); q.conta = ct; if (window.AJUDA) AJUDA.poe(q.aj);
    const p = S.player; Object.assign(p, clona(q.eu)); p.hp = p.maxHp; p.x = q.x; p.y = p.gy = q.y; p.vx = p.vy = 0; S.cam.x = Math.max(0, Math.min(M().w - VW, p.x - VW / 2)); S.opened = clona(q.op) || {}; Object.assign(S, clona(q.tot)); S.round = q.r;
    // ninguém renasce de mãos vazias
    for (const w of p.ws) if (w && WEAP[w.id] && w.res != null) { const b = WEAP[w.id]; w.mag = Math.max(w.mag || 0, b.mag || 0); w.res = Math.max(w.res, Math.min(b.res || 48, (b.mag || 6) * 4)); }
    if (q.pet && typeof PET !== "undefined" && PET.poe) PET.poe(q.pet);
    const h = HIST.h; if (h) { Object.assign(h.got, q.got); const x = h.mx; if (x) { x.k = q.k; x.at = 0; if (q.at) { MIS.abre(q.k / 100 | 0, q.k % 100); } } }
    if (X) { X.id = S.runId + "|" + M().id; X.r = q.r; X.feito = visto; } S.buyPhase.duration = q.r ? CONFIG.waves.pause : CONFIG.waves.firstPause; UI.last = {}; UI.perks(); try { HIST.X.objetivo(); } catch (e) {}
    dono = p; c = q; avisa(q.nome); if (window.SOCORRO) SOCORRO.volta();
  }
  /** fim de partida: devolve true quando a campanha continua do checkpoint */
  function fim(ganhou) {
    if (net() || avulsa()) return false; if (ganhou) { if (!etapa() && mapaOk()) apaga(); return false; } if (!c || !(etapa() ? et && c.etapa : mapaOk() && dono === S.player)) return false;
    try { HIST.X.cala(); } catch (e) {} S.mode = "over"; tela = 1; document.body.classList.add("ckCaiu"); const caiu = S.player && S.player.dead; el.querySelector("h2").textContent = caiu ? PAPEL.eu() + " CAIU" : "A DEFESA CAIU"; el.querySelector("b").textContent = c.marco && c.marco.nome || c.nome || "onde entrou"; el.classList.add("on"); bV.focus(); return true;
  }
  /** botão CONTINUAR da tela de título */
  const bc = document.createElement("button"); bc.id = "bContinua"; bc.className = "bigPlay yo"; bc.type = "button"; bc.textContent = "CONTINUAR"; { const pl = document.getElementById("bPlay"); if (pl) pl.before(bc); }
  // sem checkpoint, mas com a história no meio: CONTINUAR abre o capítulo da vez
  const daVez = () => window.CONTINUA ? CONTINUA.parou() : -1;
  function botao() { const q = le(), v = q ? -1 : daVez(), on = q || v >= 0; bc.hidden = !on; bc.style.display = on ? "" : "none"; if (on) bc.title = q ? q.nome || "" : "Capítulo " + HIST.CAP[MAPS[v].id].n; }
  bc.onclick = () => {
    const q = le(); if (!q) { const v = daVez(); return v >= 0 ? CONTINUA.joga(v) : botao(); } if (window.PONTE && PONTE.falta(() => bc.onclick())) return; if (!(window.PONTE && PONTE.pronto)) return; try { SFX.init(); SFX.resume(); } catch (e) {} if (window.MISSOES) MISSOES.larga(); c = q; if (!q.etapa) return volta();
    const i = MAPS.findIndex((m) => m.id === q.cap); S.mi = i; if (HIST.escolhe) HIST.escolhe("camp"); refaz = 1; try { ETAPA.retoma(q.etapa, q.cap); marcoDe(q); } finally { refaz = 0; }
  };
  botao();
  return { fim, botao, limpaEtapa, volta, abriu, passo, avisa, get c() { return c; }, get tela() { return tela; } };
})();
