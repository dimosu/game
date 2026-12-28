// LENTE: a regra do Observador. O olho infravermelho dele está ligado em todas as câmeras espalhadas pelo cenário.
// 1º tempo: enquanto houver câmera inteira ele vê tudo e nada acerta nele. 2º tempo: sem câmeras, ele só enxerga com os próprios
// olhos, e só para a frente. Quem passa para trás dele some da vista: ele se perde, e é aí que o tiro dói mais.
"use strict";
window.LENTE = (() => {
  const K = 90 / 62, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v, um = (l) => l[R() * l.length | 0];
  let L = [], z = null, id = "", n = -1, tot = 0, avT = 0, perd = 0, atento = 0, abaixa = 0, olha = 1, cegoT = 0, dica = 0; const diz = (q, t) => { try { HIST.X.diz(q, t, 1); } catch (e) {} };
  const vale = (q) => !!(q && q.boss && !q.vil && !q.cap && !q.etapa && !(window.ETAPA && ETAPA.on) && window.PONTE && PONTE.F && !(window.HIST && HIST.camp() && M().id === "lapa"));
  // cada câmera: altura da lente e do pé à lente em pixels do mundo
  const TIPO = { poste: { w: 57, h: 150, ly: .905, lx: .36 }, tripe: { w: 51, h: 72, ly: .79, lx: .42 } };
  const arte = (o) => { const t = TIPO[o.tipo], q = o.q; return ATOR.obj("camera-" + o.tipo + (q ? "-quebrada" : ""), t.w, t.h, (r) => { const m = t.w / 2; if (o.tipo === "poste") { r(m - 2, q ? 40 : 8, 4, t.h, "#3b4046"); if (!q) { r(m - 8, 2, 24, 12, "#7d858c"); r(m + 14, 4, 4, 8, "#15171a"); } } else { for (const d of [-14, 0, 14]) r(m + d, 26, 2, 46, "#24272b"); r(m - 16, q ? 18 : 4, 30, 18, "#33373c"); if (!q) r(m + 12, 8, 10, 10, "#121315"); } }); };
  /** espalha as câmeras: uma por trecho do mapa e uma em cada andar de cima, nunca na frente de quem joga nem em cima de loja ou máquina */
  function arma(xb) {
    if (L.length && L.id === id) return; const m = M(), [a, b] = m.inner, W = b - a, N = cl(Math.round(W / 330), 6, 9), pts = Array.from({ length: N }, (_, i) => [a + W * (i + .5) / N, 322]); for (const p of m.plats) if (p.andar && !p.st && p.x2 - p.x1 > 60 && pts.length < 12) pts.push([(p.x1 + p.x2) / 2, p.y]); L = []; L.id = id;
    pts.forEach(([x, y], i) => { const pl = m.plats.find((p) => p.andar && !p.st && p.y === y), cheio = [].concat(m.buys || [], m.perks || [], m.perksFull || [], m.stallSpots || [], m.box ? [m.box] : [], m.mesa ? [m.mesa] : [], (m.doors || []).map((d) => ({ x: d.x, y: d.y }))).filter((o) => o && Math.abs(o.y - y) < 50), livre = (v) => v > a + 24 && v < b - 24 && (!pl || v > pl.x1 + 16 && v < pl.x2 - 16) && !cheio.some((o) => Math.abs(o.x - v) < 46) && !(Math.abs(v - (S.cam.x + VW / 2)) < VW / 2 + 20 && y > 300) && !L.some((o) => Math.abs(o.gx - v) < 70 && o.by === y) && !(xb != null && Math.abs(v - xb) < 90); for (let k = 0; k < 60; k++) { const v = x + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 15; if (livre(v)) { const tipo = (pl ? 1 : i % 2) ? "tripe" : "poste", t = TIPO[tipo]; L.push({ gx: v, by: y, gy: y - t.h * t.ly / K, tipo, q: 0, hp: 3, d: R() < .5 ? -1 : 1, fase: rnd(0, 6), hit: 0 }); break; } } });
    tot = L.length; for (const d of m.doors || []) S.opened[d.id] = 1;
  }
  const vivas = () => { let c = 0; for (const o of L) if (!o.q) c++; return c; };
  function quebra(o, dx = 0) {
    if (o.q) return; o.q = 1; S.cam.shake = Math.max(S.cam.shake, 4); try { if (!CINE.som.grava("lampada", 1, o.gx)) FXP.som("k_lasca", o.gx, 1, { rev: 0 }); SFX.clang(); } catch (e) {}
    GOLPES.estilhaco(o.gx, o.gy, 26, [6, 4.6, 2.4]); for (let i = 0; i < 18; i++) PONTE.G.part.push({ x: o.gx * K, y: (322 - o.gy) * K, z: 14, s: rnd(.9, 2), c: i % 3 ? [.2, .21, .23] : [1.5, 1.6, 1.8], a: 1, vx: dx * 70 + rnd(-100, 100), vy: rnd(0, 130), g: 430, vida: rnd(.7, 1.4), luz: 1, ch: 1 });
  }
  function fere(o, d, dx) { o.hit = .12; if (CHEFEON.guest()) { CHEFEON.manda("cam", L.indexOf(o), d, dx); GOLPES.estilhaco(o.gx, o.gy, 7, [7, 5, 2]); try { SFX.clang(); } catch (e) {} return; } o.hp -= d; if (o.hp <= 0) return quebra(o, dx); GOLPES.estilhaco(o.gx, o.gy, 7, [7, 5, 2]); try { SFX.clang(); } catch (e) {} }
  /** o tiro passa pela câmera? Alvo generoso em volta da lente; no tripé vale o corpo todo */
  function tiro(x, y, dx, dy, ate) { if (!z) return; let b = null, d = 1e9; for (const o of L) if (!o.q) { const r = 13, ys = o.tipo === "tripe" ? [o.gy, o.gy + 14, o.gy + 28] : [o.gy]; for (const gy of ys) { const t = (o.gx - x) * dx + (gy - y) * dy; if (t > 0 && t < d && t < ate + 30 && Math.abs((o.gx - x) * dy - (gy - y) * dx) < r) { d = t; b = o; } } } if (b) fere(b, 1, dx); }
  const boom = (x, y, r) => { if (z && !CHEFEON.guest()) for (const o of L) if (!o.q && Math.hypot(o.gx - x, Math.min(Math.abs(o.gy - y), Math.abs(o.by - 12 - y))) < r + 20) quebra(o); };
  function passo(dt) {
    const k = S.runId + "|" + S.mi; if (k !== id) { id = k; z = null; L = []; }
    if (!S.player || !CHEFEON.roda() || !window.PONTE || !PONTE.F) return; for (const o of L) if (o.hit > 0) o.hit -= dt;
    if (CHEFEON.guest()) return convidado(dt); if (!z) { if (S.boss && S.boss.state !== "dead" && vale(S.boss) && !CINE.on) { z = S.boss; arma(z.x); n = -1; dica = perd = atento = 0; if (!tot) z = null; } return; }
    if (z.state === "dead" || !S.zs.includes(z)) { z = null; for (const o of L) quebra(o); L.id = ""; return; }
    golpe();
    const c = vivas(); if (c !== n) { const a = n; n = c; if (a < 0) { diz("DUDA", "O olho dele tá ligado nessas câmeras. Ele vê por todas."); setTimeout(() => z && n > 0 && diz("JUNINHO", "Tem câmera na laje inteira! Quebra todas, senão ele desvia de tudo!"), 2600); } else if (!c) { perd = 4.5; cegoT = 0; Object.assign(z, { bs: "stalk", bt: 2, step: 0, alto: 0, mira: null, emerge: 0, immune: 0 }); diz("LUANA", "Foi a última! Ele não tá vendo nada! Agora, Marcos!"); S.cam.shake = 7; GOLPES.toca("batida"); } else if (c === 1) diz("LUANA", "Só falta uma!"); else if (c === Math.ceil(tot / 2)) diz("JUNINHO", "Metade já foi! Ele tá perdendo a imagem!"); }
    if (!n) { atento = Math.max(0, atento - dt); if (perd > 0 && (perd -= dt) <= 0) { perd = 0; atento = 3.6; olha = Math.sign(CHEFEON.alvo(z).x - z.x) || 1; z.bs = "stalk"; z.bt = .7; z.step = 0; z.gT = 0; z.agach = 0; try { SFX.roar(0); } catch (e) {} if (!dica) { dica = 1; diz("DUDA", "Agora ele só tem os próprios olhos! Passa por trás dele!"); } } }
  }
  /** faca, chute e coronhada também quebram câmera */
  function golpe() { const p = S.player, g = p.melT > 0 || p.kickT > 0 || p.butT > 0; if (g && !passo.b) { passo.b = 1; for (const o of L) if (!o.q && Math.abs(o.gx - p.x) < 44 && (o.gx - p.x) * p.face > -12 && Math.abs(o.by - p.y) < 30) { fere(o, 3, p.face); break; } } else if (!g) passo.b = 0; }
  function convidado(dt) { if (z && (z.state === "dead" || !S.zs.includes(z))) { z = null; for (const o of L) quebra(o); return; } if (z) golpe(); if (perd > 0) perd -= dt; }
  /** online: o anfitrião espalha as câmeras e manda; o convidado só desenha e avisa quando acerta uma */
  function rede(s) {
    if (!s) return z && z.nid ? { z: z.nid, n, tot, p: Math.round(perd * 10) / 10, L: L.map((o) => [Math.round(o.gx), o.by, o.tipo, o.q]) } : null;
    const q = S.zs.find((b) => b.nid === s.z); if (!q) return; id = S.runId + "|" + S.mi; z = q.state === "dead" ? null : q; n = s.n; tot = s.tot; perd = s.p; if (L.length !== s.L.length || L.some((o, i) => o.gx !== s.L[i][0])) L = s.L.map(([gx, by, tipo, q]) => ({ gx, by, gy: by - TIPO[tipo].h * TIPO[tipo].ly / K, tipo, q, hp: 3, d: 1, fase: rnd(0, 6), hit: 0 })); s.L.forEach((o, i) => { if (o[3] && !L[i].q) quebra(L[i]); });
  }
  const tomou = (i, d, dx) => { if (z && L[i] && !L[i].q) fere(L[i], d, dx); };
  /** desenhos do passo do corpo. true = eu mando. Perdido: tateia, devagar, e só agarra quem encosta */
  function corpo(q, dt) {
    if (q !== z) return false; if (n !== 0) { q.lerdo = 1; return false; } const p = S.player, dx = p.x - q.x, ad = Math.abs(dx), m = M().inner; q.lerdo = 0;
    if (!(perd > 0)) { if (q.alto > 0 || atento > 0 || q.stun > 0) olha = Math.sign(dx) || 1; abaixa = p.duck && ad > 110 ? abaixa + dt : 0; if (!(q.alto > 0) && !(atento > 0) && (dx * olha < -16 || abaixa > .9)) { perd = 2.8; cegoT = 0; abaixa = 0; q.gT = 0; q.face = olha; if (R() < .5) diz("JUNINHO", um(["Ele te perdeu! Atira!", "Saiu do olho dele! Agora!"])); } else return false; }
    cegoT += dt; q.bs = "cego"; q.alto = 0; q.emerge = 0; q.mira = null; q.immune = 0; q.vx = 0; if (q.stun > 0) q.stun -= dt;
    if (q.gT > 0) { q.gT -= dt; q.anim = "Attack"; if (!q.gN && q.gT < .3) { q.gN = 1; if (Math.abs(p.x - q.x) < 48 && (p.x - q.x) * q.face > -8 && Math.abs(p.y - q.y) < 46 && !(p.dodgeT > 0)) hurtPlayer(16, q.face * 220); } phys(q, dt); return true; }
    if (ad < 34 && Math.abs(p.y - q.y) < 46 && (q.gC = (q.gC || 0) - dt) <= 0) { q.gT = .85; q.gN = 0; q.gC = 1.8; q.face = Math.sign(dx) || 1; phys(q, dt); return true; }
    if ((q.vT = (q.vT || 0) - dt) <= 0) { q.vT = rnd(1.1, 2); q.face = -q.face; } const v = Math.sin(cegoT * 3) > -.35 ? 22 : 0; q.x = cl(q.x + q.face * v * dt, m[0] + 16, m[1] - 16); q.anim = v ? "Walk" : "Idle"; q.agach = .12; phys(q, dt); return true;
  }
  /** com câmera inteira ele vê o tiro sair e tira o corpo: a luta de verdade só começa sem elas */
  function dano(q, d, src) {
    if (q !== z) return d; if (CHEFEON.guest()) return n ? 0 : d; if (window.ARENA && ARENA.preso(q)) return d; if (n === 0) return d * (perd > 0 ? 1.6 : .85); if (!(q.desvT > S.t) && src === "gun") { q.desvT = S.t + .5; const m = M().inner, l = R() < .5 ? -1 : 1; q.x = cl(q.x + l * 15, m[0] + 16, m[1] - 16); try { SFX.whoosh(); } catch (e) {} } if (S.t > avT) { avT = S.t + 8; diz("DUDA", um(["Ele viu a bala! Quebra as câmeras!", "Enquanto tiver câmera ele desvia! Segue a luz vermelha!"])); } return 0;
  }
  /** a câmera inteira mais perto de quem joga */
  const camera = () => { const p = S.player; let r = null, d = 1e9; if (z) for (const o of L) if (!o.q) { const e = Math.abs(o.gx - p.x) + Math.abs(o.by - p.y) * 2; if (e < d) { d = e; r = o; } } return r && { x: r.gx, y: r.by, alto: TIPO[r.tipo].h + 16 }; };
  /** olho com defeito: acende, engasga, apaga por um instante e volta */
  const olhoFalha = (t) => { const b = Math.floor(t * 1.6), r = Math.abs(Math.sin(b * 91.7) * 43758.5) % 1, u = t * 1.6 % 1; return r < .3 && u < .55 ? .04 : Math.sin(t * 47 + Math.sin(t * 13) * 5) > (r > .6 ? -.2 : -.8) ? 1 : .12; };
  /** um pixel de arte, e só. O brilho em volta vem da luz, não de mais pixels */
  const G_olho = (c, f, k) => PONTE.G.linha.push({ x: Math.floor(c[0]) + .5, y: Math.floor(c[1]) + .5, z: 4.4, s: .5, c: [13, .9, .5], a: k, dx: 0, dy: .5 });
  // rastro dos olhos: por onde o vermelho passou no último quarto de segundo. Parado não há rastro; o salto entre dois lugares também não deixa um
  let RAS = [], rasZ = null; const VIDA = .19;
  function rastro(c, on, dt) {
    if (rasZ !== z) { RAS = []; rasZ = z; } const u = RAS[RAS.length - 1]; if (u) { const dx = c[0] - u.x, dy = c[1] - u.y; if (Math.hypot(dx, dy) > 60) RAS = []; else if (Math.abs(dy) > 2) for (const q of RAS) q.y += dy * .8; } // a cabeça sobe e desce ao trocar de pose: o rastro acompanha em vez de fazer degrau
    for (const q of RAS) q.t += dt; RAS = RAS.filter((q) => q.t < VIDA); const v = RAS[RAS.length - 1]; if (!v || Math.hypot(c[0] - v.x, c[1] - v.y) > 1.2) RAS.push({ x: c[0], y: c[1], t: 0, on });
    const P = RAS.concat({ x: c[0], y: c[1], t: 0, on }); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y; if (Math.hypot(dx, dy) < .6) continue; const k = 1 - a.t / VIDA, g = Math.min(a.on, b.on); PONTE.G.linha.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: 4.2, s: .5, c: [7 * k + 1, .4 * k, .24 * k], a: .62 * k * k * g, dx, dy }); }
  }
  function desenha(PL, LZ, dt, tempo) {
    const G = PONTE.G, p = S.player; if (!p) return; for (const o of L) { const dx = p.x - o.gx, ad = Math.abs(dx); if (ad > 420) continue; const t = arte(o), T = TIPO[o.tipo], pe = (322 - o.by) * K; if (!t) continue; if (!o.q && Math.abs(dx) > 14) { const d = Math.sign(dx); if (d !== o.d && (o.vira = (o.vira || 0) + dt) > .5) { o.d = d; o.vira = 0; } }
      PL.push(ATOR.quad(t, o.gx * K + (o.hit > 0 ? rnd(-2, 2) : 0), pe, -12, 0, { d: o.d, ax: .5, ay: 0, cor: o.hit > 0 ? [1.8, 1.7, 1.6, 0] : [1.1, 1.1, 1.1, 0], rug: .5 }));
      if (o.q) { if (R() < dt * .8 && ad < 300) GOLPES.estilhaco(o.gx, o.gy + 10, 4, [4, 5, 8]); continue; }
      const x = o.gx * K + o.d * t.w * T.lx, y = pe + t.h * T.ly, pis = z ? Math.sin(tempo * (ad < 150 ? 12 : 5) + o.fase) > -.2 ? 1 : .2 : .6, vx = p.x * K - x, vy = (322 - p.y) * K + 50 - y, h = Math.hypot(vx, vy) || 1; G.linha.push({ x: o.tipo === "poste" ? x : x - o.d * t.w * .37, y: o.tipo === "poste" ? y : y + 7, z: 4, s: 1.6, c: [10, .7, .4], a: pis, dx: 0, dy: .5 }); LZ.push({ x: x + o.d * 4, y, z: 10, r: 60, c: [1, .1, .06], i: 2.2 * pis });
      if (z && ad < 260) LZ.push({ x, y, z: 16, r: 330, c: [1, .32, .24], i: 1.7, dir: [vx / h, vy / h, 0], cone: .94, som: 1 }); }
    if (!z || z.state === "dead") return; const c = window.FIGURA && FIGURA.ponto(z, "led") || [z.x * K + (z.face || 1) * 6, 100], cego = n === 0 && perd > 0, falha = z.figN === "observador1", on = falha ? olhoFalha(tempo) : cego ? Math.sin(tempo * 9) > .3 ? 1 : .15 : 1, f = z.face || 1; rastro(c, on, dt); if (on > .05) { G_olho(c, f, on); } LZ.push({ x: c[0] + f * 9, y: c[1], z: 11, r: cego ? 34 : 46, c: [1, .08, .05], i: 1.5 * on }); /* o vermelho fica no rosto e na borda do capuz: com raio maior ele pintava o corpo inteiro */
    if (n === 0 && !cego) LZ.push({ x: c[0] + f * 40, y: c[1], z: 20, r: 430, c: [1, .3, .2], i: 2.6 * on, dir: [f, -.08, 0], cone: .9, som: 1 }); else if (!cego) LZ.push({ x: c[0] + f * 12, y: c[1], z: 20, r: 240, c: [1, .95, .85], i: 1.6, dir: [f, -.12, 0], cone: .8 });
  }
  const html = () => !z ? "" : "<small>O OBSERVADOR</small>" + (n ? "DESTRUA AS CÂMERAS <i>" + (tot - n) + "/" + tot + '</i><em class="hiDica">Ele vê tudo por elas. ' + MOTIVO.seta(camera()) + "</em>" : perd > 0 ? 'ELE TE PERDEU<em class="hiDica">Atire agora!</em>' : 'SAIA DA VISTA DELE<em class="hiDica">Ele só vê para a frente. Passe por trás e atire.</em>');
  return { arma, rede, tomou, passo, corpo, dano, tiro, boom, desenha, html, quebra, camera, get L() { return L; }, get n() { return n; }, get z() { return z; }, get perd() { return perd; } };
})();
