// GUARDA-ROUPA: veste no corpo noir o que a pessoa tem na conta (roupa comprada, ganha no baú, no passe ou por nível).
// Cada peça da conta tem um tipo e as próprias cores; aqui ela vira a peça equivalente do ateliê, com as mesmas cores.
// Mochila, asas, cordão, violão e outros que o ateliê não tem são desenhados em aderecos.js e presos no osso certo.
// Quem a pessoa é (rosto, corpo, cabelo, barba, cores e desenho na pele) vem de MEU PERSONAGEM; o que ela veste vem sempre da conta (LOJA e VESTIÁRIO).
// Trocar de roupa não mexe no corpo, e em MEU PERSONAGEM não há roupa nenhuma para escolher (v30.14).
"use strict";
window.ROUPEIRO = (() => {
  const LS = "noirRoupaConta", K = 90 / 62, I = () => LOOK.ITEMS;
  // tipo da conta -> [lugar, peça do ateliê, quantas cores levar]
  const PECA = {
    "chest:jaqueta": ["blusa", "cortavento"], "chest:bomber": ["blusa", "colegial"], "chest:camiseta": ["camiseta", "lisa"], "chest:caveira": ["camiseta", "nv-caveira-viva"], "chest:sunset": ["camiseta", "raglan"], "chest:abada": ["camiseta", "regata"], "chest:regata": ["camiseta", "regata"],
    "chest:basquete": ["camiseta", "basquete"], "chest:moletom": ["blusa", "careca"], "chest:capuz": ["blusa", "moletom"], "chest:time": ["camiseta", "time"], "chest:havaiana": ["camiseta", "nv-mata"], "chest:social": ["camiseta", "social"], "chest:xadrez": ["camiseta", "nv-flanela"],
    "chest:listrada": ["camiseta", "listrada"], "chest:tatica": ["camiseta", "longa"], "chest:camuflada": ["camiseta", "conta-camu"],
    "legs:calca": ["calca", "lisa"], "legs:bermuda": ["calca", "bermuda"], "legs:cargo": ["calca", "cargo"], "feet:sapato": ["pe", "sapato"], "feet:tenis": ["pe", "tenis"], "feet:chuteira": ["pe", "tenis"], "feet:chinelo": ["pe", "chinelo"], "feet:bota": ["pe", "bota"],
    "head:bone": ["chapeu", "h-aba-reta"], "head:bone_virado": ["chapeu", "h-bone-tras"], "head:viseira": ["chapeu", "h-bone"], "head:bandana": ["chapeu", "h-bandana"], "head:touca": ["chapeu", "h-touca"], "head:pescador": ["chapeu", "h-pescador"], "head:panama": ["chapeu", "h-panama"], "head:capacete": ["chapeu", "h-moto"],
    "head:palha": ["chapeu", "h-palha"], "head:boina": ["chapeu", "h-boina"], "head:cangaceiro": ["chapeu", "h-cowboy"], "head:cartola": ["chapeu", "h-cartola"], "head:coroa": ["chapeu", "h-coroa"], "head:durag": ["chapeu", "h-durag"], "head:faixa": ["chapeu", "h-faixa"],
    "acc:oculos": ["oculos", "o-escuro"], "acc:redondo": ["oculos", "o-redondo"], "acc:aviador": ["oculos", "o-aviador"], "acc:y2k": ["oculos", "o-juliet"], "acc:visor": ["oculos", "o-visor"], "acc:tapa": ["oculos", "o-tapa-olho"], "acc:mascara": ["mascara", "m-pano"], "acc:lenco": ["mascara", "m-bandana"], "acc:gas": ["mascara", "m-gas"],
    "acc:caveira_m": ["mascara", "m-caveira"], "acc:hoquei": ["mascara", "m-hoquei"], "acc:fone": ["ouvido", "f-dj"]
  };
  // peças com nome próprio pedem outro desenho
  const UNICA = { jaqueta_jeans: ["blusa", "jaqueta"], jaqueta_marcos: ["blusa", "jaqueta"], jaqueta_couro: ["blusa", "couro"], lv_jaqueta_cobra: ["blusa", "couro"], calca_moletom: ["calca", "jogger"], p1_calca_rasgada: ["calca", "rasgada"], pp_calca_rasgada_preta: ["calca", "rasgada"], coturno: ["pe", "coturno"], s1_coturno_neve: ["pe", "coturno"], chapeu_malandro: ["chapeu", "h-malandro"], lv_panama_velho: ["chapeu", "h-malandro"], lv_capacete_obra: ["chapeu", "h-obra"], lv_oculos_solda: ["oculos", "o-solda"], bx_r10: ["chapeu", "h-boina-militar"],
    // o nome promete estampa ou rasgo: a peça tem de mostrar
    cx_l12: ["camiseta", "nv-caveira-viva"], p1_bermuda_camuflada: ["calca", "conta-bermuda-camu"], pp_bermuda_listras: ["calca", "conta-bermuda-listra"], bx_c05: ["calca", "nv-desfiada"], zc_bermuda_rasgada_rosa: ["calca", "nv-desfiada"], bx_r09: ["calca", "listra"], cx_r33: ["pe", "conta-camu"],
    pp_calca_camo_noite: ["calca", "conta-camu"], pp_cargo_camo: ["calca", "conta-camu"], bx_c04: ["calca", "conta-camu"], zc_calca_camo_neve: ["calca", "conta-camu"], zc_calca_camo_ouro: ["calca", "conta-camu"] };
  // cada desenho pede as cores numa ordem. a = principal, b = sombra dela, c = luz dela, d = segunda cor
  const ORDEM = { "calca:conta-bermuda-listra": "ad", "camiseta:nv-mata": "acdb", "camiseta:nv-flanela": "abd", "camiseta:nv-caveira-viva": "adb", "camiseta:conta-camu": "abdb", "calca:conta-camu": "adcb", "calca:conta-bermuda-camu": "adcb", "pe:conta-camu": "abcb" };
  // peça do tronco que vai por cima de outra (v30.40): só a aberta. eq.top1 = POR CIMA, eq.top2 = POR FORA
  const TOPO = { top1: "cima", top2: "fora" };
  /** a peça da conta pode ir por cima de outra? */
  function abre(id) { const it = I()[id]; if (!it || it.slot !== "chest") return false; if (it.px) return it.px.style === "jacket"; const q = it.nv || UNICA[id] || PECA[it.slot + ":" + it.kind]; return !!(q && ATELIE.porCima(q[0], q[1])); }
  const CABELO = ["c-curto", "c-raspado", "", "c-black-power", "c-tranca", "c-moicano", "c-topete", "c-dread-longo", "c-longo-liso", "c-rabo-alto", "c-coque-alto", "c-cacheado", "c-chanel"];
  const ok = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);
  /** cores da peça da conta, já com a tinta spray do jogador */
  function cores(id, tint) { const it = I()[id]; let c = (it.c || []).filter(ok); if (tint && ok(tint[id]) && LOOK.tintOk(id, tint[id])) { const p = LOOK.tintPal(id, tint[id]); c = p && p.base ? [p.base, p.shade || p.base, p.light || p.base] : [tint[id]]; } if (ok(it.d)) c.push(it.d); return c; }
  /** visual da conta -> visual do ateliê */
  function converte(look, eq, tint) {
    const r = ATELIE.NOVO(), l = look || {}, e = eq || {}, tom = (t, i) => (t[i] || t[0] || [])[0]; r.blusa = "sem"; r.camiseta = "lisa"; r.meia = "sem"; r.cores = {}; r.ac = []; r.au = 0;
    const pele = tom(LOOK.SKIN_TONES, l.skin | 0), olho = tom(LOOK.EYES, l.eyes | 0), pelo = tom(LOOK.HAIR_COLS, l.hairColor | 0); if (ok(pele)) r.pele = pele; if (ok(olho)) r.olho = olho; if (ok(pelo)) r.corCabelo = r.corBarba = pelo; r.cabelo = CABELO[l.hairStyle | 0] ?? "c-curto"; if (l.body === 1) { r.corpo = "mulher"; r.rosto = "moca"; }
    for (const s of Object.keys(e)) { const id = e[s], it = id && I()[id]; if (!it) { if (/^st_/.test(id) && window.PECAEST) PECAEST.falta(); continue; } const es = it.px && window.PECAEST, q0 = es ? PECAEST.lugar(it) : it.nv || UNICA[id] || PECA[it.slot + ":" + it.kind], q = TOPO[s] ? q0 && ATELIE.porCima(q0[0], q0[1]) ? [TOPO[s], ATELIE.porCima(q0[0], q0[1])] : null : q0; if (TOPO[s] && !q) continue; r.au = Math.max(r.au, it.rar === 4 ? 2 : it.rar === 3 || it.rar === 2 ? 1 : 0); if (!q) { if (r.ac.length < 4) r.ac.push(id); continue; }
      r[q[0]] = q[1]; if (es) { if (tint && ok(tint[id]) && LOOK.tintOk(id, tint[id])) r.cores[ATELIE.SLOTS.includes(q[0]) ? q[0] + ":" + q[1] : q[1]] = [tint[id]]; continue; } const c = cores(id, tint), k = ATELIE.SLOTS.includes(q[0]) ? q[0] + ":" + q[1] : q[1]; if (!c.length) continue; if (it.nv) { if (tint && ok(tint[id]) && LOOK.tintOk(id, tint[id])) r.cores[k] = [c[0]]; continue; } // roupa nova já vem com as cores dela; a tinta muda só a principal
      if (ORDEM[k] && c.length > 2) { r.cores[k] = [...ORDEM[k]].map((l) => c["abcd".indexOf(l)] || c[0]); continue; }
      const n = Math.max(1, (ATELIE.SLOTS.includes(q[0]) ? ATELIE.padrao(q[0], q[1]) : ATELIE.zonasDe(q[1])).length || 1), det = !/^(moletom|capuz|tatica|social|bermuda|abada|regata)$/.test(it.kind) && ok(it.d) ? it.d : c[1] || c[0]; // nessas a segunda cor do ateliê é a dobra do tecido
      r.cores[k] = Array.from({ length: Math.min(5, n) }, (_, i) => i === 0 ? c[0] : i === 1 ? det : c[1] || c[0]); }
    if (e.chest === "jaqueta_marcos") { r.cores["camiseta:lisa"] = ["#7e161c"]; if (!r.ouvido && l.body !== 1) r.ouvido = "f-lapis"; }
    r.cabFan = /^v-/.test(r.fantasia || "") ? ((I()[e.chest] || 0).soRoupa ? 0 : 1) : r.fantasia && (r.chapeu || r.oculos || r.mascara || r.ouvido || (I()[e.chest] || 0).soRoupa) ? 0 : 1; // com chapéu, óculos ou fone por cima da fantasia aparece o rosto da pessoa
    if (/^v-/.test(r.fantasia || "") && !r.cabFan) Object.assign(r, DOCHEFE[r.fantasia.slice(2)] || {}); // só a roupa do chefe: rosto da pessoa com a coroa, o óculos ou a máscara dele
    if (/^v-/.test(r.fantasia || "") && r.cabFan) r.chapeu = r.oculos = r.mascara = r.ouvido = ""; // skin inteira do vilão: a cabeça é a dele, sem peça da pessoa por cima
    return r;
  }
  /** o que cada chefe usa na cabeça. Moacir e Cláudio não usam nada */
  const DOCHEFE = { ademir: { chapeu: "h-v-obra", oculos: "o-v-ademir" }, toninho: { oculos: "o-v-toninho" }, momo: { chapeu: "h-v-coroa" }, dono: { mascara: "m-v-onca", chapeu: "", oculos: "" }, maquinista: { chapeu: "h-v-quepe" }, observador: { chapeu: "h-v-capuz" }, capitao: { chapeu: "h-v-boina" }, agente: { oculos: "o-v-agente" }, agente2: { oculos: "o-v-agente" } };
  /** chamado por ATELIE.limpa: só passa peça que existe na conta e tem desenho próprio */
  function limpa(o, r) { if (Array.isArray(o.ac) && window.PECAEST && o.ac.some((k) => /^st_/.test(k) && !Object.hasOwn(I(), k))) PECAEST.falta(); r.ac = Array.isArray(o.ac) ? [...new Set(o.ac)].filter((k) => typeof k === "string" && typeof LOOK !== "undefined" && Object.hasOwn(I(), k) && !PECA[I()[k].slot + ":" + I()[k].kind]).slice(0, 4) : []; r.au = o.au === 1 || o.au === 2 ? o.au : 0; }
  // ---------- o que se leva por cima da roupa: desenho de aderecos.js, preso no osso certo ----------
  const ARTE = {};
  /** pedaços da peça; p = lugar deles no atlas do boneco, dois pontos do atlas para cada ponto do desenho */
  function arte(id) {
    if (ARTE[id]) return ARTE[id]; const it = I()[id], L = (it.px && window.PECAEST ? PECAEST.pedacos(it) : ADERECOS.desenha(id, it)) || [], B = PONTE.G.B; L.forEach((q, i) => { q.id = id + i; }); if (id === "st_rascunho") return L; /* prévia do estúdio: não ocupa o atlas */ for (const q of L) { const [x, y] = B.reserva(q.w * 2, q.h * 2); B.ctx.imageSmoothingEnabled = false; B.ctx.drawImage(q.c, 0, 0, q.w, q.h, x, y, q.w * 2, q.h * 2); B.sobe(x, y, q.w * 2, q.h * 2); q.p = { c: [x, y, q.w * 2, q.h * 2], o: [q.ox * 2, q.oy * 2] }; } return ARTE[id] = L;
  }
  const pedacos = (ap) => (ap.ac || []).flatMap(arte);
  const GIRO = { cabeca: Math.PI / 2, peito: Math.PI / 2, coxaP: -Math.PI / 2 }, SOBE = { cabeca: 0, peito: 9, coxaP: 0 };
  const AURA = [null, [.72, .42, 1], [1, .78, .32]];
  function veste(v, ap, p) {
    if (!v || !ap || v.conta) return v; v.conta = 1; const TD = pedacos(ap), L = TD.filter((q) => !q.fis), M = [...(v.S || []), ...TD.filter((q) => q.fis)], B = PONTE.G.B, um = [1, 1, 1];
    const poe = (q, p, a) => { const s = SOBE[q.em]; B.peca(q.p.c, q.p.o, B.esc3, p[0] + Math.cos(a) * s, p[1] + Math.sin(a) * s, a - GIRO[q.em], um); };
    if (L.length) { const c0 = v.costas, d0 = v.depois; v.costas = function (B2, no, at) { c0.call(v, B2, no, at); for (const q of L) if (q.atras) { const p = no(0, SOBE[q.em]); B.peca(q.p.c, q.p.o, B.esc3, p[0], p[1], at, um); } }; v.depois = function (i, o, p, a) { d0.call(v, i, o, p, a); for (const q of L) if (!q.atras && o.k === q.em) poe(q, p, a); }; }
    if (M.length && p && window.BALANCO) { // o que balança: capa, bolsa, corrente, barra de casaco (noir/balanco.js)
      const s = BALANCO.pessoa(p), O = BALANCO.OSSO, onde = {}, som = [.72, .72, .74], c0 = v.costas, d0 = v.depois;
      v.costas = function (B2, no, at, P2) { c0.call(v, B2, no, at, P2); const z = no(0, 0); onde.peito = [[z[0], z[1]], at + Math.PI / 2]; for (const q of M) if (q.atras) { if (q.em === "cabeca") { const n = no(0, 20.2); BALANCO.solto(B, s, q, n, at + Math.PI / 2); } else BALANCO.solto(B, s, q, onde.peito[0], onde.peito[1]); } };
      v.depois = function (i, o, p1, a) { d0.call(v, i, o, p1, a); const g = o.t === "pe" ? a - o.plano : a; onde[o.k] = [[p1[0], p1[1]], g]; for (const q of M) { if (q.atras) continue; const e = O[q.em][0]; if (o.k === (q.apos || e)) { const w = onde[e]; if (w) BALANCO.solto(B, s, q, w[0], w[1]); } else if (/P$/.test(e) && o.k === e.slice(0, -1) + "L") BALANCO.solto(B, s, q, p1, g, som, "L"); } };
    }
    if (ap.au && v.glow) v.glow.push({ x: 0, y: 26, n: ap.au === 2 ? 30 : 16, c: AURA[ap.au] });
    return v;
  }
  const v0 = ATELIE.vest, a0 = ATELIE.vestAmigo;
  ATELIE.vest = (p, at) => veste(v0(p, at), ATELIE.AP, p); ATELIE.vestAmigo = (p) => veste(a0(p), p.noVisual, p);
  // ---------- corpo de MEU PERSONAGEM ----------
  const CORPO = ["rosto", "pele", "olho", "corpo", "alt", "cabelo", "corCabelo", "barba", "corBarba", "sombra", "corSombra"], DO_LOOK = { skin: ["pele"], eyes: ["olho"], hairStyle: ["cabelo"], hairColor: ["corCabelo", "corBarba"], body: ["corpo", "rosto"] };
  /** põe em r o corpo que a pessoa montou. O que mudou na aparência da conta (look) desde `antes` vale mais: é a criação antiga, ou a conta que chegou. Quem criou o personagem em MEU PERSONAGEM (SAVE.d.eu) tem o corpo sempre como montou */
  function corpo(r, look, antes) { const a = ATELIE.AP, muda = new Set(); if (!SAVE.d.eu) for (const k in DO_LOOK) if (((look || {})[k] | 0) !== ((antes || {})[k] | 0)) DO_LOOK[k].forEach((q) => muda.add(q)); for (const q of CORPO) if (!muda.has(q)) r[q] = a[q]; for (const k of ["corpo", "cabeca"]) if (a.des && a.des[k]) r.des[k] = a.des[k]; return r; }
  let ua = null, un = 0; /** muda quando o personagem muda: entra na chave das figuras guardadas */
  const vez = () => { if (ATELIE.AP !== ua) { ua = ATELIE.AP; un++; } return un; };
  /** o próprio jogador com outra roupa ou outra aparência, para os menus */
  const meu = (look, eq, tint) => corpo(converte(look, eq, tint), look, SAVE.d.look);
  // ---------- acompanha a conta ----------
  const marca = () => { const d = SAVE.d; return JSON.stringify([d.look, d.eq, d.tint]); };
  // o que está guardado no aparelho: "2" e a marca. Sem o "2" é de antes da v30.14, quando dava para vestir roupa sem ter
  const V = "2", guardada = () => { try { return localStorage.getItem(LS); } catch (e) { return null; } };
  /** veste a roupa da conta no corpo de MEU PERSONAGEM */
  function usa() {
    if (typeof SAVE === "undefined" || !SAVE.d || !SAVE.d.look || !SAVE.d.eq) return false; if (!SAVE.d.eu && !SAVE.d.created && !ATELIE.guardado().ap) return false; /* ninguém montou personagem ainda: fica o Marcos das cenas */ const g = guardada(), r = converte(SAVE.d.look, SAVE.d.eq, SAVE.d.tint); let antes = null; if (g) try { antes = JSON.parse(g[0] === V ? g.slice(1) : g)[0]; } catch (e) {}
    if (antes) corpo(r, SAVE.d.look, antes); ATELIE.AP = r; ATELIE.usa = true; try { localStorage.setItem(LS, V + marca()); } catch (e) {} return true;
  }
  /** a criação terminou: o que está na tela é o corpo da pessoa, e a conta veste a roupa por cima */
  function fixa() { try { localStorage.setItem(LS, V + marca()); } catch (e) {} usa(); ATELIE.salva(); }
  /** o mais parecido que a aparência da conta tem com este corpo: é o que aparece no perfil para quem não recebe o desenho todo */
  function look(ap) { const perto = (L, c) => { let m = 1e9, n = 0; const h = ATELIE.hex(c); L.forEach((q, i) => { const v = ok(q[0]) && ATELIE.hex(q[0]); if (!v) return; const d = h.reduce((s, x, k) => s + (x - v[k]) ** 2, 0); if (d < m) { m = d; n = i; } }); return n; }, f = /^mulher/.test(ap.corpo) ? 1 : 0, i = CABELO.indexOf(ap.cabelo); return { skin: perto(LOOK.SKIN_TONES, ap.pele), eyes: perto(LOOK.EYES, ap.olho), hairColor: perto(LOOK.HAIR_COLS, ap.corCabelo), hairStyle: i >= 0 ? i : f ? 9 : 0, body: f }; }
  function confere() { try { if (typeof SAVE === "undefined" || !SAVE.d || !SAVE.d.eq || !ATELIE.pronta || guardada() === V + marca()) return; usa(); } catch (e) { console.warn("guarda-roupa", e); } }
  ATELIE.pronto.then(() => { ATELIE.pronta = 1; confere(); setInterval(confere, 1500); });
  /** raridade mais alta do que está vestido: 1 raro ou exclusivo, 2 lendário */
  const raro = (eq) => { let r = 0; for (const k in eq || {}) { const v = eq[k], it = v && I()[v.id || v]; if (it) r = Math.max(r, it.rar >= 4 ? 2 : it.rar >= 2 ? 1 : 0); } return r; };
  let mEq = "", mR = 0;
  /** quem veste raro ou lendário ilumina o que está em volta: roxo ou dourado, dos dois lados do corpo. Só fora do Marcos da campanha */
  function aura(p, LZ, x, y, z, t) {
    if (!ATELIE.rigDe(p) || p.dead) return; let r = p.auT | 0; if (p === S.player) { const e = JSON.stringify(SAVE.d.eq); if (e !== mEq) { mEq = e; mR = raro(SAVE.d.eq); } r = mR; } if (!r) return;
    const c = r === 2 ? [1, .7, .18] : [.72, .4, 1], i = (r === 2 ? 1.5 : 1) * (menos() ? 1 : .88 + .12 * Math.sin(t * 2.6)); LZ.push({ x, y: y + 52, z: z - 16, r: r === 2 ? 130 : 105, c, i }, { x, y: y + 60, z: z + 24, r: 70, c, i: i * .45 });
  }
  const menos = () => typeof fxReduced === "function" && fxReduced();
  return { abre, esquece: (id) => { delete ARTE[id]; }, /** chegou peça nova do estúdio: veste de novo */ refaz: () => { try { if (guardada() === V + marca()) usa(); } catch (e) {} }, converte, limpa, CORPO, meu, vez, usa, fixa, look, confere, arte, pedacos, SOBE, raro, aura };
})();
