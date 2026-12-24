/* CASAS: portas que dão num ambiente de verdade, com coisa para pegar. Só no modo história e só nas casas listadas aqui.
   Quem entra não muda de tela: a porta abre e o cômodo aparece no lugar da frente da casa. Saiu, o cômodo deixa de ser desenhado.
   Zumbi não usa estas portas para nascer. Se já está atrás de alguém, ele anda até a porta e entra (ou sai) por ela. */
window.CASAS = (() => {
  const K = 90 / 62, C = { at: null, k: 0, tr: null, feito: {}, foi: {}, troca: {}, aberta: {}, zz: 0 }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), F = () => PONTE.F, FUNDO = 80;
  const SALA = { "casa-varanda": "sala", "casa-pintada": "quarto", "casa-laje": "quarto", "casa-puxadinho": "cozinha", "casa-reboco": "cozinha", mercadinho: "mercado", boteco: "boteco", "oficina-motos": "oficina", igrejinha: "igreja", barbearia: "barbearia" };
  const NOME = { "casa-varanda": "CASA DA VARANDA", "casa-pintada": "CASA PINTADA", "casa-laje": "CASA DA LAJE", "casa-puxadinho": "PUXADINHO", "casa-reboco": "CASA DE REBOCO", mercadinho: "MERCADINHO", boteco: "BOTECO", "oficina-motos": "OFICINA DE MOTOS", igrejinha: "CASA DE ORAÇÃO", barbearia: "BARBEARIA" };
  const ABRE = { adega: ["casa-varanda"], lava: ["oficina-motos", "casa-pintada"], quadra: ["igrejinha", "barbearia", "casa-laje"], laje: ["mercadinho", "casa-puxadinho", "casa-reboco", "casa-laje"], lapa: ["boteco"] };
  // o que se acha em cada casa: dinheiro, munição ou arma pequena, com a posição de 0 a 1. [tipo, posição, valor ou arma]
  const COISA = { "casa-varanda": [["grana", .3, 200], ["bala", .8]], "casa-pintada": [["arma", .72, "quadrada"], ["grana", .2, 150]], "casa-laje": [["arma", .76, "glock"], ["bala", .24]], "casa-puxadinho": [["bala", .74], ["grana", .42, 200]], "casa-reboco": [["arma", .3, "uspb"], ["bala", .8]], mercadinho: [["grana", .5, 400], ["bala", .14]], boteco: [["grana", .36, 300], ["arma", .1, "deagle"]], "oficina-motos": [["arma", .5, "skorpion"], ["bala", .16]], igrejinha: [["grana", .8, 250]], barbearia: [["arma", .5, "usp"], ["grana", .14, 150]] };
  // antigos moradores que ficaram lá dentro. Casa que não está aqui está vazia
  const MORADOR = { "casa-varanda": ["ze3"], "casa-laje": ["ze3", "ze"], "casa-puxadinho": ["ze"], mercadinho: ["ze2"], boteco: ["ze3", "ze"], igrejinha: ["ze3", "ze2"] };
  const PECA = { grana: "mochila-fuga", bala: "bau-mantimento" }, ROT = { grana: ["MOCHILA", "PEGAR O DINHEIRO"], bala: ["CAIXA", "PEGAR MUNIÇÃO"] };
  let run = null, pedido = 0;
  const vale = () => !!(window.HIST && HIST.camp() && window.PONTE && PONTE.on && PONTE.F && !(window.ETAPA && ETAPA.on) && !(window.CINE && CINE.on) && !ONL.live());
  const pode = (v) => { const L = ABRE[M().id]; return L && L.includes(v.casa) && SALA[v.casa]; };
  function arte() { if (pedido) return; pedido = 1; for (const s of new Set(Object.values(SALA))) { const i = new Image(); i.onload = () => { PONTE.G.tex["e_casa-" + s] = MOTOR.textura(i); }; i.src = "prototypes/noir/pecas/etapas/casa-" + s + ".png"; } }
  const guarda = (h) => C.feito[h.id] || (C.feito[h.id] = COISA[h.n].map(() => 0)), lugar = (h, i) => h.x0 + (h.x1 - h.x0) * COISA[h.n][i][1];
  /** monta a ficha da casa a partir da porta desenhada */
  const ficha = (v) => ({ id: v.id, v, n: v.casa, sala: SALA[v.casa], porta: v.x, x0: v.cx0 + 18, x1: v.cx1 - 18 });

  /** casa sorteada para um ajudante: sem zumbi e sem nada para pegar (ajuda.js) */
  const gente = (h) => !!(window.AJUDA && AJUDA.deGente(h));
  const arma = (h, i) => { const q = C.troca[h.id + i]; return q ? q.id : COISA[h.n][i][2]; };
  /** quem morava ali: parado de costas para a porta, demora um instante para perceber. Casa com ajudante não tem zumbi */
  function moradores(h) { if (C.foi[h.id]) return; C.foi[h.id] = 1; if (gente(h)) return; const L = MORADOR[h.n] || ["ze2"], lado = h.porta > (h.x0 + h.x1) / 2 ? -1 : 1; L.forEach((v, i) => { const n = S.zs.length; spawnZombie({ x: h.porta / K, y: G0, b: null }, "in", v); const z = S.zs[n]; if (!z) return; z.x = cl(h.porta + lado * (120 + i * 62), h.x0 + 12, h.x1 - 12) / K; z.y = z.gy = G0; z.state = "in"; z.bar = z.saiu = null; z.emerge = 0; z.dropIn = 0; z.run = false; z.casa = h; z.casaZ = F().ZF - 40 - i * 9; z.face = lado; z.stun = 1.5 + i * .5; }); }

  C.perto = (p, cand) => {
    if (!vale() || C.tr || Math.abs(p.y - G0) > 20) return; const px = p.x * K;
    if (C.at) { const h = C.at, f = guarda(h); const aj = gente(h) && AJUDA.perto(h, px); if (aj) cand({ k: "casa", a: "solta", id: aj.id }, aj.d); if (!gente(h)) COISA[h.n].forEach(([k], i) => { const d = Math.abs(px - lugar(h, i)); if (!f[i] && d < 34) cand({ k: "casa", a: "pega", i, t: k, id: arma(h, i) }, d); }); const d = Math.abs(px - h.porta); if (d < 34) cand({ k: "casa", a: "sai" }, d + 6); return; }
    for (const v of F().VAOS.values()) if (v.k === "porta" && S.t - v.t < .5 && pode(v)) { const d = Math.abs(px - v.x); if (d < 30) cand({ k: "casa", a: "entra", v }, d); }
  };
  C.info = (it) => it.a === "solta" ? { icon: "hand", top: AJUDA.GENTE[it.id].nome, main: "CHAMAR PARA IR JUNTO", price: null } : it.a === "pega" ? it.t === "arma" ? { icon: it.id, top: "ARMA ESCONDIDA", main: "PEGAR " + WEAP[it.id].name, price: null, rk: "blue" } : { icon: "door", top: ROT[it.t][0], main: ROT[it.t][1], price: null } : { icon: "door", top: it.a === "sai" ? C.at ? NOME[C.at.n] : "" : NOME[it.v.casa], main: it.a === "sai" ? "SAIR PARA A RUA" : "ENTRAR", price: null };
  C.prompt = (it) => { const q = C.info(it); return q.top + " · <b>" + q.main + "</b>"; };
  C.usa = (it, held) => {
    if (held !== "edge" || C.tr) return; const p = S.player; if (it.a === "solta") return AJUDA.usa(C.at);
    if (it.a !== "pega") { const h = it.a === "sai" ? C.at : ficha(it.v); const sai = it.a === "sai", nova = !sai && !C.aberta[h.id], chute = nova /* o chute é igual nas duas: ninguém sabe o que tem atrás da porta */; C.tr = { t: 0, sai, h, fo: nova ? chute ? 1.05 : .8 : .12, nova, chute, n: 0 }; if (!sai) C.aberta[h.id] = 1; return; }
    const h = C.at, w0 = C.troca[h.id + it.i]; C.abaixa = .55;
    // arma: a que estava na mão fica no lugar da que saiu
    if (it.t === "arma") { const old = giveWeapon(it.id, w0 && w0.rk || "blue", void 0, w0 ? { mag: w0.mag, res: w0.res } : null); if (old) C.troca[h.id + it.i] = old; else guarda(h)[it.i] = 1; SFX.perk("arma"); return; }
    guarda(h)[it.i] = 1;
    if (it.t === "grana") addCash(COISA[h.n][it.i][2], false);
    else for (const w of p.ws) if (w && w.mag != null && w.res != null) { const s = wst(w); w.res = Math.min(s.res, w.res + Math.max(s.mag * 2, 12)); }
    SFX.buy && SFX.buy();
  };
  // ---------- dentro só interage com dentro, fora só com fora ----------
  /** casa em que a pessoa, o parceiro ou o zumbi está (nulo = rua) */
  const onde = (a) => a === S.player ? C.at : a && a.casa || null;
  C.onde = onde; C.junto = (a, b) => (onde(a) ? onde(a).id : "") === (onde(b) ? onde(b).id : "");
  /** dano de zumbi numa pessoa: atravessa a parede? C.agora = zumbi que está agindo neste instante */
  C.pega = (a) => C.agora ? C.junto(C.agora, a) : !onde(a);
  /** zumbi sem ninguém do lado dele: na rua perde a pessoa de vista e sai da frente da casa; dentro, fica parado de guarda */
  function solto(z, dt) {
    z.vx = 0; z.tg = null; if (z.boss) return true; if (z.casa) { z.anim = "Idle"; z.at += dt * 4; return true; }
    const h = C.at, m = (h.x0 + h.x1) / 2 / K, meia = (h.x1 - h.x0) / 2 / K + 34; if (!z.vaga || z.vagaH !== h.id) { z.vagaH = h.id; z.vaga = { l: z.x < m ? -1 : 1, d: 20 + Math.random() * 90, t: 0 }; }
    const v = z.vaga, i = M().inner; v.t -= dt; let a = m + v.l * (meia + v.d); if (a < i[0] + 10 || a > i[1] - 10) { v.l = -v.l; a = m + v.l * (meia + v.d); } const dx = a - z.x;
    if (Math.abs(dx) < 4) { if (v.t < -2) { v.d = 20 + Math.random() * 90; v.t = 1.5 + Math.random() * 2; } z.anim = "Idle"; z.at += dt * 4; return true; }
    if (v.t > 0) { z.anim = "Idle"; z.at += dt * 4; return true; } if (wallBetween(z.x, z.x + Math.sign(dx) * 14, z.y)) { v.l = -v.l; v.t = 1; return true; }
    z.face = Math.sign(dx); z.x += z.face * Math.min(Math.abs(dx), Math.max(26, (z.spd || 40) * .7) * dt); z.anim = "Walk"; z.at += dt * 6; return true;
  }
  /** saiu para a rua: os zumbis daquela casa ficam nela, fora da conta da onda, e voltam a existir quando a pessoa entrar de novo */
  function deixa(h) { const f = C.fica[h.id] = []; S.zs = S.zs.filter((z) => { if (!z.casa || z.state === "dead") return true; f.push(z); return false; }); }
  function acha(h) { for (const z of C.fica[h.id] || []) { z.casa = h; if (z._nr) z.casaZ = z._nr.z; z.stun = .4; S.zs.push(z); } C.fica[h.id] = null; }
  /** só entra junto o parceiro que estava do seu lado na porta; quem estava longe segue na rua */
  function turma(h) { const p = S.player; for (const b of S.bots || []) if (!b.out && !(b.down > 0) && Math.abs(b.x - p.x) < 80 && Math.abs(b.y - p.y) < 30) b.casa = h; else b.casa = null; }
  function parceiros(dt) {
    const p = S.player; for (const b of S.bots || []) {
      if (!C.at) b.casa = null; else if (!b.casa && p.down > 0 && !(b.down > 0) && !b.out && Math.abs(b.x - C.at.porta / K) < 24) b.casa = C.at; // você caiu lá dentro: quem está na rua entra para levantar
      if (b.casa) { b.x = cl(b.x, b.casa.x0 / K, b.casa.x1 / K); if (!(p.down > 0)) b.job = { k: "post", x: cl(p.x + (b.idx % 2 ? 40 : -40), b.casa.x0 / K, b.casa.x1 / K), y: p.y, plat: p.plat, t: 1 }; }
      b.ck = cl((b.ck || 0) + (b.casa ? dt : -dt) / .28, 0, 1); b.zc = b.ck > 0 ? (12 + (F().ZF - 42) * b.ck * b.ck * (3 - 2 * b.ck)) - (7 + b.idx * 5) * b.ck : null;
    }
  }
  /** zumbi do outro lado da parede: não vê, não bate e não apanha */
  C.z = (z, dt) => {
    C.agora = z; z.fora = 0; if (!C.at && !z.casa || z.state === "dead" || z.state === "out" || z.emerge > 0) return false; if (!C.at && !vale()) { z.casa = null; return false; }
    if ((S.players && S.players.length ? S.players : [S.player]).some((a) => !a.dead && !a.out && !(a.down > 0) && C.junto(a, z))) return false;
    if (window.HIST && HIST.camp() && HIST.alvo(z)) return false; // tem gerador ou antena para derrubar: segue nele
    return solto(z, dt);
  };
  /** corre junto com o jogo: passagem, limites do cômodo, profundidade e câmera */
  C.passo = (dt) => {
    if (run !== S.player) { run = S.player; C.at = C.tr = null; C.k = C.zz = 0; C.aberta = {}; C.feito = {}; C.foi = {}; C.fica = {}; C.agora = null; C.troca = {}; C.abaixa = 0; if (window.AJUDA) AJUDA.novo(); }
    const p = S.player; if (!p) return; if (vale() && ABRE[M().id]) arte();
    const e = C.tr; C.k += ((C.at ? 1 : 0) - C.k) * (1 - Math.exp(-dt * 4)); if (C.abaixa > 0) { C.abaixa -= dt; p.vx = 0; p.agacha = C.abaixa > .1 ? 1 : 0; }
    if (p.dead && e) { C.tr = null; p.ges = null; }
    else if (e) { // força na maçaneta ou chute. Se a arte da sala ainda está chegando, a pessoa segue forçando a porta: é o carregamento disfarçado
      e.t += dt; p.vx = 0; p.x += (e.h.porta / K - p.x) * Math.min(1, dt * 9); const v = e.h.v, tem = e.sai || PONTE.G.tex["e_casa-" + e.h.sala];
      if (!e.abriu) { p.ges = { k: "trinco", forca: 1, tr: e.nova ? 1 : 0 }; if (e.nova) v.ab = .03 + .05 * Math.abs(Math.sin(e.t * 13)); if (e.nova && e.t > e.n * .34) { e.n++; PONTE.bate(); }
        if (e.chute && e.t > e.fo - .22 && !e.pe) { e.pe = 1; p.ges = null; p.kickT = p.kickMax = .4; } if (e.pe) p.ges = null;
        if (e.t > e.fo && tem) { e.abriu = e.t; if (e.pe) { PONTE.bate(); S.cam.shake = Math.max(S.cam.shake, 5); v.ab = 1; } PONTE.ruidoPorta(0, 1); } else if (e.t > 9) { C.tr = null; p.ges = null; } else if (e.pe && !tem && e.t > e.fo + .3) { e.pe = 0; e.fo = e.t + .8; } }
      else { v.uso = S.t; if (e.t - e.abriu > .2) { C.tr = null; p.ges = null; if (e.sai) { deixa(C.at || e.h); C.at = null; } else { C.at = e.h; acha(e.h); moradores(C.at); turma(C.at); } } }
    }
    for (const z of S.zs) if (z.casaZ != null && z._nr) { z._nr.zr = 0; z._nr.zz = z.casaZ; z.casaZ = null; }
    C.zz = cl(C.zz + (C.at ? dt : -dt) / .28, 0, 1); if (C.at || C.usou && C.zz > 0) p.zc = 12 + (F().ZF - 42) * C.zz * C.zz * (3 - 2 * C.zz); if (C.at) { C.usou = 1; if (!C.tr) p.x = cl(p.x, C.at.x0 / K, C.at.x1 / K); } else if (C.usou && C.zz <= 0) { C.usou = 0; p.zc = null;  }
    parceiros(dt); if (window.AJUDA) AJUDA.passo(dt);
  };
  /** desenho das coisas do cômodo: some da mão de quem já pegou */
  C.coisas = (h) => { if (gente(h)) return []; const f = guarda(h); return COISA[h.n].map(([k], i) => ({ n: PECA[k], arma: k === "arma" ? arma(h, i) : null, x: lugar(h, i), pego: f[i] })); };
  /** móvel de rua parado na frente da casa sai do quadro junto com a parede: nada tapa o cômodo */
  C.limpa = (PL) => { const h = C.at; if (!h) return; const z0 = F().ZF + 3; for (let i = PL.length - 1; i >= 0; i--) { const q = PL[i], u = Math.abs(q.u[0]), x = q.o[0] + q.u[0] / 2, z = Math.max(q.o[2], q.o[2] + q.u[2], q.o[2] + q.w[2]); if (z > z0 && z < 70 && u < 200 && (q.w[1] > 1 || u && u < 120 && q.o[1] > 1) && x > h.x0 - 14 && x < h.x1 + 14) PL.splice(i, 1); } };
  /** lâmpada morrendo: a cada 7 s, dois ou três espasmos curtos e um respiro aceso. Acesa em cerca de um quinto do tempo */
  const FALHA = { "casa-laje": 1.3, boteco: 4.1, barbearia: 2.6, "oficina-motos": 5.7 };
  C.lampada = (h, t) => { const s = FALHA[h.n]; if (s == null) return 0; const T = t + s, c = T % 7.1, v = Math.sin(Math.floor(T * 17) * 91.7 + s) * 43758.5, r = v - Math.floor(v); return c < .5 ? (r > .5 ? .8 : 0) : c > 2.2 && c < 3.3 ? (r > .22 ? .9 : .15) : c > 5.1 && c < 5.45 ? (r > .55 ? .6 : 0) : 0; };
  /** lá dentro só entra a lanterna: luz de rua não atravessa a parede, e o facho abre para o fundo do cômodo */
  C.luzes = (LZ, A) => { const h = C.at; if (!h) return; const m = (h.x0 + h.x1) / 2, w = (h.x1 - h.x0) / 2; for (const l of A) if (!l.casa && Math.abs(l.x - m) < w + 150) l.i *= .05; for (const l of LZ) { if (l.casa || l.z > F().ZF + 60 && Math.abs(l.x - m) > w) continue; if (l.cone === .945) { const n = Math.hypot(l.dir[0], l.dir[1]) || 1; l.dir = [l.dir[0] / n * .88, l.dir[1] / n * .88, -.475]; l.cone = .82; l.r = 340; l.i = 3.5; l.z = F().ZF - 14; } else if (l.r === 190) l.i = .1; } };
  C.ar = { ceu: [.012, .018, .032], chao: [.008, .01, .015], cor: [.012, .02, .035], z0: 100, z1: 900, k: 1.2, d: .5, exp: 1.3, tom: [.98, 1, 1.03], mh: 160 };
  C.FUNDO = FUNDO; C.ABRE = ABRE; C.ficha = ficha;
  return C;
})();
