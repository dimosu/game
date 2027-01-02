// ARENA: o lugar da luta entra na luta. Enquanto passa o filme do chefe, o cenário dele é montado aqui (ARENA.prepara).
// Cada chefe ganha UM objeto do lugar que serve contra ele e que conta a história dele:
//   adega  chapa de zinco pendurada por uma corda ....... atire na corda: cai em quem está embaixo
//   lava   motor na talha da oficina ..................... idem
//   quadra refletor da quadra ............................ idem, e aquele pedaço fica no escuro
//   laje   tambor de lenha ............................... atire: pega fogo. O olho dele só enxerga o que está quente
//   cristo saco de areia ................................. fique atrás: segura a rajada, até rasgar
//   copa   apito do salva-vidas .......................... encoste ou bata: ele para e procura o irmão no mar
//   lapa   surdo da bateria .............................. bata ou atire: o pé dele obedece o compasso
//   metro  luz de emergência ............................ encoste: acende. Ele viveu no escuro e não aguenta a claridade
// Regra de lugar: cada objeto fica onde ele existiria de verdade. O motor fica no canto da oficina, com a sucata do carro de onde saiu;
// a chapa, ao lado do portão que o Ademir veio consertar; o refletor, dentro da quadra; o apito, na areia. Nunca solto no meio da rua.
// sala: em que trecho do mapa a luta acontece. pts: posições em unidades a partir do começo da sala. enf: o que só compõe o lugar.
// Nada aqui decide a luta sozinho: os objetos cortam o golpe do chefe e abrem a guarda dele por poucos segundos.
"use strict";
window.ARENA = (() => {
  const K = 90 / 62, CH = 322, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
  let A = null; const diz = (q, t) => { try { HIST.X.diz(q, t, 1); } catch (e) {} }, som = (n, v = .8, x) => { try { CINE.som.grava(n, v, x); } catch (e) {} }, pt = (o) => PONTE.G.part.push(o);
  const LUGAR = { adega: "adega", lava: "lava", quadra: "quadra", obs: "laje", cap: "cristo", copa: "copa", lapa: "lapa", trem: "metro", dono: "escada" };
  // art: [antes, depois]. alvo: altura do ponto que leva o tiro. raio: até onde pega no chefe. dura: segundos que ele fica aberto
  const T = {
    adega: { sala: 0, pts: [84, [545, "ar-chapa-peca", 130]], q: "cai", art: ["ar-chapa", "ar-chapa-chao"], alto: 95, dx: 9.5, alvo: 104, pega: 46, dura: 2.6, n: 4, som: "lata", dica: ["JUNINHO", "Tem chapa pendurada na rua! Atira na corda!"], ar: { tom: [.94, .98, 1.12], solto: "faisca" } },
    lava: { q: "cai", art: ["ar-motor", "ar-motor-chao"], sala: 2, pts: [204], enf: [["ar-carcaca", 536, 0], ["ar-pecas", 290, 8], ["ar-portas", 62, 0]], alto: 82, dx: 0, alvo: 86, pega: 40, dura: 4.2, dor: .09, n: 1, som: "lata", dica: ["JUNINHO", "O motor tá pendurado no canto da oficina! Atrai ele e atira na corrente!"], ar: { tom: [1.1, .95, .86], solto: "brasa" } },
    quadra: { sala: 1, pts: [134, 460, 800], q: "cai", art: ["ar-refletor", "ar-refletor-chao"], alto: 168, dx: 0, alvo: 130, pega: 44, dura: 2.4, n: 4, som: "vidro", luz: [[.95, 1, .92], 3.4], dica: ["JUNINHO", "Ele só lê na luz! Derruba o refletor!"], ar: { tom: [.96, 1.02, 1], solto: "papel" } },
    laje: { q: "isca", art: ["ar-tambor"], alvo: 24, dura: 3.4, volta: 15, n: 4, som: "fogo", fogo: 1, dica: ["DUDA", "Ele só enxerga o que tá quente. Acende o tambor!"], ar: { tom: [1.06, .92, .96], solto: "cinza" } },
    // o Capitão luta aos pés do Cristo, o Rei Momo na frente dos Arcos e o Dono do Escuro na escadaria: o fundo de cada um é o lugar dele
    cristo: { sala: 3, q: "cobre", art: ["ar-saco", "ar-saco-chao"], alvo: 16, vida: 7, n: 4, dica: ["DUDA", "Fica atrás do saco de areia quando ele atirar!"], ar: { tom: [.95, .97, 1.1], solto: "poeira" } },
    copa: { sala: 2, pts: [96, 560, 784], q: "isca", art: ["ar-apito"], alvo: 46, toca: 1, dura: 3, volta: 14, n: 4, som: "ca_apito", dica: ["DUDA", "O apito do posto! Ele larga tudo quando escuta!"], ar: { tom: [.88, 1, 1.12], solto: "gota" } },
    escada: { sala: 4, q: "", art: [], n: 0, som: "impacto", alvo: 0, dica: ["DUDA", "Ele não vai sair dessa escada. Nem você."], ar: { tom: [.94, .98, 1.1], solto: "confete" } },
    lapa: { sala: 2, q: "isca", art: ["ar-surdo"], alvo: 26, toca: 0, dura: 2.8, volta: 14, n: 5, som: "batidao", samba: 1, dica: ["LUANA", "Bate no surdo! O pé dele obedece!"], ar: { tom: [1.06, .98, 1.04], solto: "confete" } },
    metro: { q: "isca", art: ["ar-luz", "ar-luz-acesa"], sobe: 62, alvo: 58, toca: 1, dura: 2.6, volta: 16, n: 3, som: "lampada", pasmo: 1, dica: ["DUDA", "Acende a luz de emergência! Ele não tá acostumado!"], ar: { tom: [.92, 1.02, .98], solto: "" } }
  };
  const arte = (n) => ATOR.obj(n, 34, 60, (r) => { r(2, 30, 30, 30, "#4a4640"); r(0, 28, 34, 3, "#7b7468"); });
  const vivo = (z) => z && z.state !== "dead" && S.zs.includes(z), so = () => { try { return !ONL.live(); } catch (e) { return true; } };
  /** onde cabe: espalhado em volta da luta, longe de loja, porta e mesa, nunca em cima de quem joga */
  function lugares(z, d) {
    const n = d.n, sl = d.pts && HIST.camp() && z.vil !== "trem" && M().rooms[d.sala]; if (sl) return d.pts.map((q) => q.length ? { x: sl.x0 + q[0], so: q[1], alto: q[2] } : { x: sl.x0 + q });
    const m = M(), L = z._lim || (z.vil === "trem" ? [z.x - 230, z.x + 110] : m.inner), a = L[0] + 34, b = L[1] - 34, c = cl((S.player.x + z.x) / 2, a + 200, Math.max(a + 200, b - 200)), W = Math.min(b - a, z.vil === "trem" ? 340 : 250 * n), O = [], T0 = (x) => { const q = (m.rooms || []).find((r) => x >= r.x0 && x < r.x1); return !q || q.T && q.T.out; }, rua = z.vil !== "trem" && [0, .25, .5, .75, 1].some((u) => T0(a + (b - a) * u));
    const cheio = z.vil === "trem" ? [] : [].concat(m.buys || [], m.perks || [], m.perksFull || [], m.stallSpots || [], m.box ? [m.box] : [], m.mesa ? [m.mesa] : [], (m.doors || []).map((d) => ({ x: d.x, y: d.y })), m.traps || [], (S.dynp || []).filter((d) => !d.gone && d.alive !== 0).map((d) => ({ x: d.x + (d.w || 0) / 2, y: CH }))).filter((o) => o && Math.abs(o.y - CH) < 50);
    for (let i = 0; i < n; i++) { const x0 = cl(c + W * ((i + .5) / n - .5), a, b); for (let k = 0; k < 70; k++) { const x = x0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 12; if (x < a || x > b || Math.abs(x - S.player.x) < 34 || rua && k < 60 && !(T0(x - 30) && T0(x + 30)) || cheio.some((o) => Math.abs(o.x - x) < 42) || O.some((o) => Math.abs(o - x) < 96)) continue; O.push(x); break; } }
    return O.map((x) => ({ x }));
  }
  /** enquanto o filme passa, a luta muda para o lugar que tem a ver com ele. As portas até lá ficam abertas */
  function leva(z, sl) {
    if (!sl || z._lim || !HIST.camp()) return; const p = S.player, l = Math.sign(z.x - p.x) || 1; for (const d of M().doors || []) S.opened[d.id] = 1; if (p.x < sl.x0 + 30 || p.x > sl.x1 - 30) { const c = cl((sl.x0 + sl.x1) / 2, sl.x0 + 160, sl.x1 - 160); p.x = c - l * 80; } z.x = cl(p.x + l * 150, sl.x0 + 40, sl.x1 - 40); if (Math.abs(z.x - p.x) < 80) p.x = z.x - l * 150;
    for (const q of [p, z]) { q.y = q.gy = CH; q.vx = q.vy = 0; q.plat = null; q.onGround = true; } p.face = l; z.face = -l; S.cam.x = p.x - VW / 2; z._lim = [sl.x0 + 24, sl.x1 - 24]; z.sala_ = [sl.x0, sl.x1]; /* arena fechada: nem ele nem quem joga sai da sala até acabar */ const V = window.VILOES && VILOES.V; if (V && V.z === z) { V.pl = null; V.pn = []; }
  }
  const sala = (z) => { const k = z && window.DESPEDIDA && DESPEDIDA.tipo(z), d = T[LUGAR[k]]; return d && d.sala != null && so() && window.HIST && HIST.camp() && M().rooms[d.sala] || null; };
  /** limites de tudo que é OBRIGATÓRIO na luta (câmera, antena, peça): a sala fechada ou, sem arena, o mapa inteiro. Quem espalha objeto de chefe pergunta aqui, nunca a M().inner */
  const area = (z) => { const s = z && z.sala_, r = s ? { x0: s[0], x1: s[1] } : sala(z), m = M(); return r ? { a: r.x0, b: r.x1, fecha: 1 } : { a: m.inner[0], b: m.inner[1], fecha: 0 }; };
  /** monta o lugar. Chamado quando o filme do chefe começa; sem filme, quando a luta começa */
  function prepara(z, filme) {
    const k = window.DESPEDIDA && DESPEDIDA.tipo(z), l = LUGAR[k], d = T[l]; if (!d || !so() || !z || A && A.z === z) return;
    if (filme && d.sala != null) leva(z, M().rooms[d.sala]);
    const sl = HIST.camp() && d.pts && M().rooms[d.sala]; A = { l, d, z, E: sl && d.enf ? d.enf.map(([n, x, f]) => ({ n, x: sl.x0 + x, z: -16 + f })) : [], L: lugares(z, d).map((q) => ({ ...q, st: "pe", y: 0, vy: 0, t: 0, cd: 0, g: R() < .5 ? -1 : 1, hp: d.vida || 1, hit: 0 })), t: 0, preso: 0, alvo: null, dica: 0, ar: 0, fim: 0 }; d.art.forEach(arte); for (const e of A.E) arte(e.n); if (d.alto) { arte(d.art[0] + "-base"); arte(d.art[0] + "-peca"); } try { for (const k of [d.som, "impacto", "lata"]) if (!SOM.has("n_" + k)) SOM.load("n_" + k); } catch (e) {} if (d.fogo) for (let i = 0; i < 6; i++) arte("fogo" + i);
  }
  /** poeira miúda que levanta do chão e se espalha para os dois lados */
  const po = (x, n, c = [.34, .31, .28]) => { for (let i = 0; i < n; i++) { const l = i % 2 ? 1 : -1; pt({ x: x * K + l * rnd(0, 34), y: rnd(1, 8), z: rnd(-6, 16), s: rnd(1.2, 2.6), c, a: .5, vx: l * rnd(20, 120), vy: rnd(8, 60), g: 90, vida: rnd(.5, 1.2), luz: 1 }); } };
  /** o chefe caiu: o ar volta ao normal, os objetos ficam onde estão */
  function solta() { if (A) { A.fim = 1; A.preso = 0; } }
  const aberto = () => { const z = A && A.z; return vivo(z) && !(z.alto > 4) && !z.queda && !(z.emerge > .1) && !CINE.on; };
  function abre(s, o) { if (!aberto()) return false; A.preso = s; A.p0 = s; A.alvo = o; const z = A.z; z.vx = 0; z.mira = null; z.tell = 0; if (z.ex) { z.ex.st = z.vil === "lapa" ? "anda" : ""; z.ex.t = 0; z.ex.pose = null; z.ex.cd = Math.max(z.ex.cd || 0, s + .8); } if (z.bs && z.bs !== "enter") { z.bs = "stalk"; z.bt = s + .5; z.step = 0; } z.agach = 0; const V = window.VILOES && VILOES.V; if (V && V.z === z) { if (/^(lava|adega)$/.test(V.id)) { V.st = "anda"; V.cd = Math.max(V.cd || 0, .8); } if (V.lendo > 0) V.lendo = 0; V.agarra = 0; } return true; }
  /** alguém acertou o objeto (tiro, faca, chute ou encostando) */
  function usa(o) {
    const d = A.d; if (o.cd > 0 || o.st !== "pe") return; S.cam.shake = Math.max(S.cam.shake, 3);
    if (d.q === "cai") { o.st = "cai"; o.vy = 0; o.y = (o.alto || d.alto) / K; som("lampada", .5, o.x); GOLPES.estilhaco(o.x, CH - d.alvo, 10, [6, 4.6, 2.4]); return; }
    if (d.q === "cobre") return;
    o.cd = d.volta; o.t = 0; som(d.som, 1, o.x);
    if (Math.abs(A.z.x - o.x) < 460) abre(d.dura, o);
  }
  function caiu(o) {
    const d = A.d, z = A.z, p = S.player; o.st = "chao"; o.y = 0; S.cam.shake = 10; som(d.som, 1, o.x); som("impacto", .8, o.x); po(o.x, 26); GOLPES.estilhaco(o.x, CH - 6, 12, [6, 4.6, 2.4]);
    if (aberto() && Math.abs(z.x - o.x) < d.pega) { abre(d.dura, o); hurtZ(z, Math.round(z.maxHp * (d.dor || .045)), false, "boom", Math.sign(z.x - o.x) || 1); }
    if (Math.abs(p.x - o.x) < 20 && p.y > CH - 40 && !(p.dodgeT > 0) && !p.dead) hurtPlayer(14, Math.sign(p.x - o.x || 1) * 160);
  }
  /** a bala passou por algum? mesma conta das câmeras do Observador */
  function tiro(x, y, dx, dy, ate) { if (!A || A.fim) return; const d = A.d; let b = null, t0 = 1e9; for (const o of A.L) if (o.st === "pe" && !(o.cd > 0)) { const gy = CH - (o.alto ? o.alto / K + 34 : d.alvo), t = (o.x - x) * dx + (gy - y) * dy; if (t > 0 && t < t0 && t < ate + 30 && Math.abs((o.x - x) * dy - (gy - y) * dx) < 15) { t0 = t; b = o; } } if (b) { b.hit = .12; usa(b); } }
  const boom = (x, y, r) => { if (A && !A.fim) for (const o of A.L) if (o.st === "pe" && Math.hypot(o.x - x, CH - A.d.alvo - y) < r + 20) usa(o); };
  /** atrás do saco de areia: o tiro do chefe morre no saco */
  function cobre(d) {
    if (!A || A.fim || A.d.q !== "cobre" || !vivo(A.z)) return d; const p = S.player, z = A.z; if (Math.abs(z.x - p.x) < 60) return d;
    const o = A.L.find((q) => q.st === "pe" && (q.x - p.x) * (z.x - p.x) > 0 && Math.abs(q.x - p.x) < 46); if (!o) return d;
    o.hit = .12; som("arrasta", .4, o.x); for (let i = 0; i < 9; i++) pt({ x: o.x * K + rnd(-14, 14), y: rnd(12, 44), z: 14, s: rnd(1, 2.4), c: [.62, .5, .32], a: .9, vx: rnd(-60, 60), vy: rnd(20, 110), g: 320, vida: rnd(.3, .7), luz: 1 });
    if (--o.hp <= 0) { o.st = "chao"; po(o.x, 30, [.62, .5, .32]); som("impacto", .6, o.x); } return d * .2;
  }
  /** true = o chefe está preso ao objeto agora: o golpe dele não acontece */
  function toma(q, dt) {
    if (!A || q !== A.z || !(A.preso > 0) || CINE.on) return false; if (q.state === "dead") { A.preso = 0; return false; } A.preso -= dt; const o = A.alvo, d = A.d, t = A.p0 - A.preso; q.vx = 0; q.stun = 0; q.face = Math.sign(o.x - q.x) || q.face;
    if (d.samba) { const b = Math.floor(t * 4.4); q.anim = "Walk"; q.at = b * 1.7; q.face = b % 4 < 2 ? 1 : -1; q.agach = .18 * Math.abs(Math.sin(t * 6.9)); if (b !== A.b) { A.b = b; som("batida", .35, q.x); } }
    else if (d.q === "isca" && !d.pasmo) { const m = q._lim || M().inner, longe = Math.abs(o.x - q.x) > 44; q.anim = longe ? "Walk" : "Idle"; if (longe) q.x = cl(q.x + q.face * 70 * dt, m[0] + 16, m[1] - 16); q.at = (q.at || 0) + dt * 6; }
    else { q.anim = "Idle"; q.agach = .7 + .08 * Math.sin(t * 13); } phys(q, dt); return true;
  }
  const dano = (q, d) => A && q === A.z && A.preso > 0 ? d * 1.6 : d;
  let bt = 0, run = "";
  function passo(dt) {
    const k = S.runId + "|" + S.mi; if (k !== run) { run = k; A = null; } if (!S.player || S.mode !== "play" || !so()) return;
    if (!A || A.fim && !vivo(A.z)) { const z = !CINE.on && S.zs.find((q) => (q.boss || q.vil) && q.state !== "dead" && window.DESPEDIDA && LUGAR[DESPEDIDA.tipo(q)]); if (z && !(A && A.z === z)) prepara(z); if (!A) return; }
    if (!vivo(A.z)) solta(); if (!A.fim && A.z.sala_ && S.player) { const [a, b] = A.z.sala_; for (const q of [S.player, A.z]) { const x = cl(q.x, a + 22, b - 22); if (x !== q.x) { q.x = x; if (q.vx) q.vx = 0; } } } if (CINE.on) return; A.t += dt; A.ar = cl(A.ar + (A.fim ? -dt * .6 : dt * .8), 0, 1); const p = S.player, d = A.d, bate = p.melT > 0 || p.kickT > 0 || p.butT > 0, novo = bate && !bt; bt = bate;
    if (!A.dica && !A.fim && A.t > 7) { A.dica = 1; diz(d.dica[0], d.dica[1]); }
    for (const o of A.L) { if (o.hit > 0) o.hit -= dt; if (o.cd > 0) { o.cd -= dt; o.t += dt; } if (o.st === "cai") { o.vy -= 900 * dt; o.y += o.vy * dt; if (o.y <= 0) caiu(o); }
      if (!A.fim && o.st === "pe" && !(o.cd > 0) && Math.abs(p.y - CH) < 30 && (d.toca && Math.abs(p.x - o.x) < 12 || novo && d.q !== "cobre" && Math.abs(o.x - p.x) < 44 && (o.x - p.x) * p.face > -12)) usa(o); }
    solto(dt, d.ar.solto);
  }
  /** o que voa no ar da luta. Sempre algo que sai do próprio lugar */
  function solto(dt, q) {
    if (!q || A.ar < .1 || !PONTE.G) return; const x = () => (S.cam.x + VW / 2) * K + rnd(-420, 420), v = (n) => R() < dt * n * A.ar * (window.LEVE && !LEVE.pc ? .4 : 1);
    if (q === "papel" && v(5)) pt({ x: x(), y: rnd(150, 260), z: rnd(-20, 40), s: rnd(2, 3.2), c: [.8, .78, .7], a: .95, vx: rnd(-50, -10), vy: rnd(-34, -16), vida: 5, luz: 1, dx: rnd(-2, 2), dy: 1.4 });
    if (q === "confete" && v(9)) pt({ x: x(), y: rnd(180, 280), z: rnd(-20, 40), s: 1.3, c: [[1, .3, .5], [1, .8, .2], [.3, .9, .5], [.4, .6, 1]][R() * 4 | 0], a: .9, vx: rnd(-20, 20), vy: rnd(-46, -24), vida: 5, luz: 1 });
    if (q === "brasa" && v(8)) { const o = A.L[R() * A.L.length | 0]; if (V_pneu()) pt({ x: V_pneu() * K + rnd(-20, 20), y: rnd(20, 60), z: rnd(0, 30), s: .9, c: [7, 2.8, .6], a: 1, vx: rnd(-20, 20), vy: rnd(30, 70), vida: 1.6, g: -6 }); else if (o) pt({ x: o.x * K, y: 60, z: 10, s: .7, c: [.3, .3, .3], a: .5, vx: 0, vy: -30, vida: 1 }); }
    if (q === "poeira" && v(5)) pt({ x: x(), y: rnd(6, 60), z: rnd(-10, 40), s: 1, c: [.5, .5, .58], a: .3, vx: rnd(-70, -30), vy: rnd(-4, 6), vida: 3, luz: 1 });
    if (q === "gota" && v(7)) pt({ x: x(), y: rnd(20, 150), z: rnd(-10, 40), s: .7, c: [.6, .75, .85], a: .5, vx: rnd(-60, -30), vy: rnd(-30, -10), vida: 2, luz: 1 });
  }
  const V_pneu = () => { const v = window.VILOES && VILOES.V, o = v && v.pn && v.pn[0]; return o ? o.x : 0; };
  function desenha(PL, LZ, dt, tempo) {
    if (!A) return; const d = A.d, c = S.cam.x + VW / 2;
    if (!A.fim && A.z.sala_) { /* as duas saídas estão fechadas com a grade da Operação Limpeza */ const g = PONTE.G.tex["e_grade-corrente"] || PONTE.G.tex["e_grade-tubular"]; if (g) for (const [x, l] of [[A.z.sala_[0], 1], [A.z.sala_[1], -1]]) if (Math.abs(x - c) < VW) { PL.push({ tex: g, o: [x * K + l * 8, 0, -84], u: [l * 10, 0, 118], w: [0, 112, 0], n: [l, 0, .1], uv: [0, 0, 1, 1], cor: [1, 1, 1, 0], rug: .7 }); LZ.push({ x: x * K + l * 30, y: 120, z: 10, r: 190, c: [1, .22, .12], i: 1.2 + .5 * Math.sin(tempo * 3), limpo: 1 }); } }
    for (const e of A.E) if (Math.abs(e.x - c) < VW) { const t = arte(e.n); if (t) PL.push(ATOR.quad(t, e.x * K, 0, e.z, 0, { ax: .5, ay: 0, cor: [1, 1, 1, 0], rug: .55 })); }
    for (const o of A.L) { if (Math.abs(o.x - c) > VW) continue; const x = o.x * K, tr = o.hit > 0 ? rnd(-1.4, 1.4) : 0, COR = [1.08, 1.08, 1.08, 0], poe = (n, px, y, z, a = 0, cor = COR) => { const q = arte(n); if (q) PL.push(ATOR.quad(q, px, y, z, a, { ax: .5, ay: 0, cor, rug: .6 })); return q; }, on = o.cd > 0, bal = o.so && o.st === "pe" ? Math.sin(tempo * .9 + o.x) * .035 : 0; let t;
      if (o.so) { if (o.st === "pe") t = poe(o.so, x + tr, o.alto, -20, bal); else t = o.st === "cai" ? poe(o.so, x, o.y * K, 8, o.y * .0012 * o.g) : poe(d.art[1], x, 0, 9); }
      else if (d.alto) { const bx = x - d.dx; if (o.st === "pe") t = poe(d.art[0], bx + tr, 0, -11); else { t = poe(d.art[0] + "-base", bx, 0, -11); if (o.st === "cai") poe(d.art[0] + "-peca", x, o.y * K, 8, o.y * .0012 * o.g); else poe(d.art[1], x, 0, 9); } }
      else t = poe(o.st === "chao" || on && d.pasmo ? d.art[1] : d.art[0], x + tr, d.sobe || 0, o.st === "chao" ? 9 : d.sobe ? -26 : -10, 0, on && d.pasmo ? [1.2, 1.15, 1, .35] : COR); if (!t) continue;
      if (d.luz && o.st === "pe") { const k = .94 + .06 * Math.sin(tempo * 31 + o.x) * Math.sin(tempo * 7); LZ.push({ x, y: t.h - 12, z: 40, r: 260, c: d.luz[0], i: d.luz[1] * k, dir: [.12, -.98, .1], cone: .5, som: 1 }); LZ.push({ x, y: t.h - 12, z: 30, r: 40, c: d.luz[0], i: 7 * k, limpo: 1 }); }
      if (d.pasmo && on) { const v = cl(Math.min(o.t * 6, (o.cd - (d.volta - 7)) / 2), 0, 1) * (o.t < .5 && R() < .4 ? .3 : 1); if (v > 0) { LZ.push({ x, y: d.sobe + 30, z: 34, r: 420, c: [1, .93, .78], i: 5 * v, som: 1 }, { x, y: d.sobe + 30, z: 16, r: 60, c: [1, .93, .78], i: 3 * v, limpo: 1 }); } }
      if (d.fogo && o.cd > 0) { const v = cl(o.t < .3 ? o.t / .3 : (o.cd - (d.volta - 9)) / 2, 0, 1); if (v > .02) { const f = arte("fogo" + ((tempo * 12 + o.x | 0) % 6)); if (f && f.w > 9) PL.push(ATOR.quad(f, x, t.h - 14, -8, 0, { ax: .5, ay: 0, e: Math.min(1, 34 / f.w) * (.5 + .5 * v), cor: [1, 1, 1, .6], rug: 1 })); LZ.push({ x, y: t.h + 14, z: 36, r: 260, c: [1, .52, .18], i: v * (3 + .5 * Math.sin(tempo * 17 + o.x)) }); if (R() < dt * 9) pt({ x: x + rnd(-8, 8), y: t.h + 10, z: 4, s: 1, c: [7, 2.8, .6], a: 1, vx: rnd(-14, 14), vy: rnd(30, 70), vida: 1.2, g: -6 }); } }
      // pronto para usar: um brilho curto no ponto certo, nada de seta
      if (o.st === "pe" && !(o.cd > 0) && !A.fim && d.q !== "cobre" && vivo(A.z)) { const k = Math.max(0, Math.sin(tempo * 2.2 + o.x)); if (k > .92) PONTE.G.linha.push({ x: x - 5, y: o.alto || d.alto ? (o.alto || d.alto) + 14 : d.alvo * K, z: 24, s: 1, c: [2.4, 2.1, 1.5], a: (k - .92) * 10, dx: 10, dy: 0 }); }
      if (o.t < 1.2 && o.cd > 0 && d.toca && !d.pasmo) for (let i = 0; i < 3; i++) { const u = o.t * 1.3 - i * .22; if (u > 0 && u < 1) for (const s of [-1, 1]) for (let k = -2; k < 3; k++) { const q = 8 + u * 46, a0 = k * .26 - .13, a1 = a0 + .26; PONTE.G.linha.push({ x: x + s * Math.cos(a0) * q, y: d.alvo * K + Math.sin(a0) * q, z: 24, s: .8, c: [1.5, 1.5, 1.6], a: .55 * (1 - u), dx: s * (Math.cos(a1) - Math.cos(a0)) * q, dy: (Math.sin(a1) - Math.sin(a0)) * q }); } } }
  }
  /** cor do ar durante a luta: multiplica o clima da câmera */
  const tom = () => A && A.ar > 0 ? A.d.ar.tom.map((v) => 1 + (v - 1) * A.ar) : null;
  // o golpe do chefe passa por aqui antes de doer
  { const h0 = window.hurtPlayer; if (typeof h0 === "function") { const h = function (d, ...r) { return h0.call(this, cobre(d), ...r); }; hurtPlayer = window.hurtPlayer = h; } }
  /** Capitão, Rei Momo e Dono do Escuro: antes da entrada, um piscar de olhos leva os dois para o lugar dele. Entrada, conversa e luta acontecem no mesmo fundo */
  let veu = null; function chama(z) { const k = window.DESPEDIDA && DESPEDIDA.tipo(z), d = T[LUGAR[k]]; if (!d || d.sala == null || z.sala_ || !so() || !HIST.camp()) return; const sl = M().rooms[d.sala], p = S.player; if (p.x > sl.x0 + 60 && p.x < sl.x1 - 60 && z.x > sl.x0 && z.x < sl.x1) return prepara(z, 1); if (!veu) { veu = document.createElement("div"); veu.style.cssText = "position:fixed;inset:0;background:#000;z-index:21;pointer-events:none"; document.body.append(veu); } veu.style.transition = "none"; veu.style.opacity = 1; prepara(z, 1); setTimeout(() => { veu.style.transition = "opacity .55s"; veu.style.opacity = 0; }, 260); }
  return { zera: () => { A = null; }, prepara, chama, area, solta, preso: (q) => !!(A && q === A.z && A.preso > 0), passo, desenha, tiro, boom, toma, dano, tom, T, get A() { return A; } };
})();
