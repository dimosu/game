// LUTA: o repertório de golpes dos chefes. Cada golpe tem um tipo (baixo, médio, alto, agarra, especial) e um jeito de escapar:
// baixo = pule; alto = abaixe; médio = role ou saia do alcance; especial = leia o aviso. Cada chefe tem três conjuntos e troca
// de conjunto quando perde vida: o que se aprendeu no começo não serve no fim. As regras próprias de cada um continuam onde estavam.
// O minigame de luta de um contra um, no futuro, sai desta mesma lista (ver LUTA.G e LUTA.DE).
"use strict";
window.LUTA = (() => {
  const K = 90 / 62, CH = 322, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v, um = (l) => l[R() * l.length | 0];
  let RIS = []; const mm = (q) => q._lim || M().inner, toca = (n) => GOLPES.toca(n), som = (n, x, v) => GOLPES.som(n, x, v), chao = (q) => q.gy != null ? q.gy : CH, diz = (q, t) => { try { HIST.X.diz(q, t, 1); } catch (e) {} };
  const treme = (n) => { S.cam.shake = Math.max(S.cam.shake, n); }, vira = (q) => { q.face = Math.sign(S.player.x - q.x) || q.face || 1; }, prende = (q, x) => cl(x, mm(q)[0] + 16, mm(q)[1] - 16);
  const move = (q, v, dt) => { const x = q.x, a = prende(q, x + v * dt); q.x = wallBetween(x, a + Math.sign(v) * 10, q.y) ? x : a; q.anim = Math.abs(v) > 110 ? "Run" : "Walk"; return Math.abs(q.x - x) < Math.abs(v * dt) * .4; };
  /** o golpe pega? tipo decide o que salva quem joga */
  function pega(q, alc, tipo, atras = 12) { const p = S.player, d = (p.x - q.x) * q.face; if (p.dead || p.dodgeT > 0 || d < -atras || d > alc || Math.abs(p.y - chao(q)) > 74) return false; const ar = chao(q) - p.y > 15; return tipo === "baixo" ? !ar : tipo === "alto" ? !p.duck : !(ar && chao(q) - p.y > 46); }
  /** brilho que avisa a altura do golpe, no lugar de onde ele vem */
  const avisa = (q, tipo, k = 1) => { const y = { baixo: 9, medio: 58, alto: 96 }[tipo] || 70; RIS.push({ st: 1, x: q.x * K + q.face * 16, y: (CH - chao(q)) * K + y, t: 0, T: .2 * k, d: q.face, c: tipo === "baixo" ? [3, 6, 9] : tipo === "alto" ? [9, 4, 1.4] : [8, 7, 5] }); };
  const risco = (q, tipo, alc) => RIS.push({ x: q.x * K, y: (CH - chao(q)) * K, d: q.face, a: alc * K, tipo, t: 0, T: .17 });
  const acerta = (q, o, forte = 1) => { const p = S.player; hurtPlayer(Math.round(o.d * forte), q.face * (o.kb || 200)); if (o.lanca) { p.vy = -o.lanca; p.onGround = false; } treme(o.kb > 300 ? 9 : 5); toca("batida"); };

  // ---------- moldes. Cada um devolve { tipo, r: [de, até], p(s, dt) } e p devolve true quando acaba ----------
  /** um ou mais golpes de corpo. seq = lista de { tipo, d, alc, kb, a (aviso), lanca } */
  const golpe = (seq, o = {}) => ({ tipo: seq[seq.length - 1].tipo, r: o.r || [0, 86], p(s, dt) {
    const q = s.q, g = seq[s.k]; if (!g) { q.anim = "Idle"; q.agach = .6; s.pose(10); return s.u > (o.fim || .5); } const a = (g.a || (s.k ? .26 : .46)) / s.v; q.anim = "Attack";
    if (s.u < a) { if (s.u < a * .7) vira(q); s.pose(g.prep == null ? 8 : g.prep); if (!s.av) { s.av = 1; avisa(q, g.tipo); } if ((S.player.x - q.x) * q.face > g.alc * .7) move(q, q.face * (o.corre || 120), dt), q.anim = "Attack"; }
    else { s.pose(g.pose == null ? g.tipo === "baixo" ? 10 : 9 : g.pose); if (!s.bt) { s.bt = 1; q.x = prende(q, q.x + q.face * (g.passo || 9)); risco(q, g.tipo, g.alc); som(g.som || "vulto", q.x, .8); if (g.faz) g.faz(q); if (pega(q, g.alc, g.tipo)) acerta(q, g); } if (s.u > a + (g.dep || .2)) { s.k++; s.u = 0; s.av = s.bt = 0; } } } });
  /** corrida com o corpo na frente. Bateu na parede: fica tonto */
  const investe = (o) => ({ tipo: o.tipo || "medio", r: o.r || [90, 340], p(s, dt) {
    const q = s.q; if (!s.k) { vira(q); q.agach = .5; s.pose(10); if (!s.av) { s.av = 1; avisa(q, o.tipo || "medio", 2); som(o.som || "arrasta", q.x, .9); } GOLPES.poeira(q.x, R() < dt * 30 ? 2 : 0, -q.face); if (s.u > (o.a || .6) / s.v) { s.k = 1; s.u = 0; } return; }
    if (s.k === 1) { s.pose(o.pose == null ? 9 : o.pose); const b = move(q, q.face * o.v * s.v, dt); if (R() < dt * 40) GOLPES.poeira(q.x, 1, -q.face); if (!s.bt && pega(q, o.alc || 34, o.tipo || "medio", 16)) { s.bt = 1; acerta(q, o); } if (b) { treme(12); toca("batida"); GOLPES.estilhaco(q.x + q.face * 12, chao(q) - 34, 18, [6, 5, 3]); s.k = 3; s.u = 0; } else if (s.u > (o.dur || .7)) { s.k = 2; s.u = 0; if (o.faz) o.faz(q, s); } return; }
    q.anim = "Idle"; q.agach = .6; s.pose(s.k === 3 ? 13 : 10); return s.u > (s.k === 3 ? 1.5 : o.fim || .5); } });
  /** salto em cima do alvo marcado no chão */
  const salta = (o) => ({ tipo: "especial", r: o.r || [40, 330], p(s, dt) {
    const q = s.q, T = (o.T || .72) / s.v; if (!s.k) { vira(q); q.agach = .8; s.pose(10); if (s.u > (s.n ? .24 : .42) / s.v) { s.k = 1; s.u = 0; s.x0 = q.x; const x = prende(q, S.player.x + (S.player.vx || 0) * .2); s.x1 = wallBetween(q.x, x, q.y) ? q.x : x; GOLPES.marca(s.x1, T, 34, null, { c: o.c }); som("vulto", q.x, 1); } return; }
    if (s.k === 1) { const u = cl(s.u / T, 0, 1); q.x = s.x0 + (s.x1 - s.x0) * u; q.alto = (o.alt || 130) * 4 * u * (1 - u); q.anim = "Jump"; s.pose(11); if (u < 1) return; q.alto = 0; s.k = 2; s.u = 0; s.n = (s.n || 0) + 1; PONTE.pousa(q); treme(13); toca("batida"); GOLPES.poeira(q.x, 20); if (Math.abs(S.player.x - q.x) < 36 && pega(q, 36, "medio", 36)) acerta(q, { d: o.d, kb: 320 }); for (const l of [-1, 1]) GOLPES.onda(q.x + l * 16, l, Math.round(o.d * .7), 250, o.alc || 200, null, Object.assign({ dono: q }, o.onda)); return; }
    q.agach = .85; s.pose(10); if (s.n < (o.n || 1)) { if (s.u > .2) { s.k = 0; s.u = 0; } return; } return s.u > (o.fim || .9); } });
  /** coisas que caem do alto. Cada uma marca o chão antes; sempre sobra lugar para ficar */
  const chove = (o) => ({ tipo: "especial", r: o.r || [0, 420], p(s, dt) {
    const q = s.q; vira(q); q.anim = "Attack"; s.pose(s.u < .5 ? 8 : 12); if (!s.av) { s.av = 1; avisa(q, "alto", 2); som(o.som || "k_corta", q.x, 1); } const n = o.n + (s.fase > 2 ? 2 : 0), a = .55, i = o.i || .26;
    if (s.k < n && s.u > a + s.k * i) { const k = s.k++, alvo = k % 3 === 0 ? S.player.x + (S.player.vx || 0) * .3 : S.player.x + (k % 2 ? 1 : -1) * rnd(54, 150), x = prende(q, alvo), T = .85; GOLPES.marca(x, T, 17, null, { c: o.c }); GOLPES.joga(o.k, x, chao(q) - 260, 0, 258 / T - (GRAV[o.k] || 0) * T / 2, o.d, { dono: q, kb: 90 }); } return s.u > a + n * i + .9; } });
  const GRAV = { ferro: 620, agua: 430, chave: 520, garrafa: 560, placa: 70 };
  /** leque: vários de uma vez, com vãos entre eles */
  const leque = (o) => ({ tipo: "especial", r: o.r || [90, 380], p(s) {
    const q = s.q; if (!s.k) vira(q); q.anim = "Attack"; s.pose(s.u < .5 / s.v ? 8 : 12); if (!s.av) { s.av = 1; avisa(q, "medio", 2); } const V = o.vezes || 1; if (s.k < V && s.u > .5 / s.v + s.k * .5) { const m = s.k++ % 2; for (let i = 0; i < o.n; i++) { const a = (i - (o.n - 1) / 2 + (m ? .5 : 0)) * (o.ab || .2) - (o.sobe || 0), v = o.vel || 290; GOLPES.joga(o.k, q.x + q.face * 16, chao(q) - 50, q.face * Math.cos(a) * v, Math.sin(a) * v, o.d, { dono: q }); } som(o.som || "k_corta", q.x, .9); s.pose(12); } return s.u > .5 + V * .5 + .4; } });
  /** vai e volta. baixo: pule duas vezes. alto: abaixe duas vezes */
  const volta = (o) => ({ tipo: o.baixo ? "baixo" : "alto", r: [90, 360], p(s) {
    const q = s.q; q.anim = "Attack"; if (!s.k) { vira(q); s.pose(8); if (!s.av) { s.av = 1; avisa(q, o.baixo ? "baixo" : "alto", 2); } if (s.u > .5 / s.v) { s.k = 1; const f = q.face, v = 340; s.o = GOLPES.joga(o.k, q.x + f * 16, chao(q) - (o.baixo ? 12 : 50), f * v, 0, o.d, { dono: q, acerta: null, guia: (b, d) => { b.vx -= f * v * 1.05 * d; b.vy = 0; if (b.t > .3 && (b.x - q.x) * f < 14 && b.vx * f < 0 || q.state === "dead") b.fim = 1; } }); som("vulto", q.x, 1); } return; } s.pose(12); return s.o.fim || s.u > 3.2; } });
  /** ondas rentes ao chão, uma atrás da outra */
  const ondas = (o) => ({ tipo: "baixo", r: o.r || [50, 380], p(s) {
    const q = s.q, n = o.n || 2; if (!s.k) vira(q); q.anim = "Attack"; const a = .55 / s.v, i = o.i || .55, u = s.u - a - (s.k - 1) * i; s.pose(s.u < a || u > i * .5 && s.k < n ? 8 : 10); if (!s.av) { s.av = 1; avisa(q, "baixo", 2); } if (s.k < n && s.u > a + s.k * i) { s.k++; treme(8); toca("batida"); for (const l of o.dois ? [-1, 1] : [q.face]) GOLPES.onda(q.x + l * 20, l, o.d, o.vel || 265, o.alc || 330, null, Object.assign({ dono: q }, o.o)); GOLPES.poeira(q.x + q.face * 20, 8); } return s.u > a + n * i + .4; } });
  /** puxa quem joga para perto e emenda um golpe. Correr para longe ou rolar solta */
  const puxa = (o) => ({ tipo: "agarra", r: [90, 260], p(s, dt) {
    const q = s.q, p = S.player; vira(q); q.anim = "Attack"; if (s.u < .5) { s.pose(8); if (!s.av) { s.av = 1; avisa(q, "medio", 2.4); som(o.som || "k_liga", q.x, 1); if (o.fala) diz(...o.fala); } return; } s.pose(9);
    if (s.u < 1.5) { const d = q.x - p.x; if (!(p.dodgeT > 0) && Math.abs(d) < 270 && Math.abs(d) > 24) p.x = cl(p.x + Math.sign(d) * 118 * dt, mm(q)[0] + 10, mm(q)[1] - 10); for (let i = 0; i < 2; i++) if (R() < dt * 40) { const u = R(); PONTE.G.part.push({ x: (q.x + q.face * (30 + u * 190)) * K, y: rnd(16, 90), z: rnd(4, 24), s: rnd(.8, 1.8), c: o.c || [.8, .76, .66], a: .9, vx: -q.face * rnd(180, 320), vy: rnd(-20, 20), g: 0, vida: .4 }); } if (Math.abs(d) < 40) s.u = Math.max(s.u, 1.5); return; }
    if (!s.bt) { s.bt = 1; risco(q, "medio", 56); som("vulto", q.x, 1); if (pega(q, 56, "medio")) acerta(q, { d: o.d, kb: 380 }); } return s.u > 2.1; } });
  /** some e volta pelo outro lado, já batendo */
  const some = (o) => ({ tipo: "especial", r: [60, 420], p(s, dt) {
    const q = s.q, p = S.player, f = o.agua; if (!s.k) { q.anim = "Idle"; q.agach = .7; s.pose(10); if (f) q.afunda = 110 * cl(s.u / .55, 0, 1); if (s.u > .55) { s.k = 1; s.u = 0; if (!f) nuvem(q); s.x1 = prende(q, p.x - (p.face || 1) * (f ? 0 : 46)); if (wallBetween(p.x, s.x1, p.y)) s.x1 = p.x; GOLPES.marca(s.x1, .8, 24, null, { c: f ? [.4, .7, 1] : o.c }); q.alto = f ? 0 : 400; q.emerge = .5; som(o.som || "vulto", q.x, 1); } return; }
    if (s.k === 1) { q.vx = 0; if (s.u > .8) { q.x = s.x1; q.alto = 0; q.afunda = 0; q.emerge = 0; vira(q); if (f) for (let i = 0; i < 5; i++) GOLPES.estilhaco(q.x + rnd(-14, 14), CH - rnd(4, 60), 8, [.5, .75, .8]); else nuvem(q); s.k = 2; s.u = 0; } else if (f) q.afunda = 110; else q.alto = 400; return; }
    q.anim = "Attack"; const a = f ? .02 : .34 / s.v; s.pose(s.u < a ? 8 : 9); if (!s.av) { s.av = 1; avisa(q, "alto"); } if (s.u > a && !s.bt) { s.bt = 1; treme(8); risco(q, "alto", 58); if (f) for (const l of [-1, 1]) GOLPES.onda(q.x + l * 14, l, 11, 240, 170, null, { agua: 1, dono: q }); if (pega(q, f ? 40 : 58, f ? "medio" : "alto", f ? 40 : 14)) acerta(q, { d: o.d, kb: 160, lanca: f ? 240 : 0 }); } if (s.u > a + .7) { if ((s.n = (s.n || 0) + 1) < (o.n || 1)) { s.k = 0; s.u = 0; s.av = s.bt = 0; return; } return true; } } });
  const nuvem = (q) => { for (let i = 0; i < 20; i++) PONTE.G.part.push({ x: q.x * K + rnd(-18, 18), y: (CH - chao(q)) * K + rnd(4, 96), z: rnd(4, 22), s: rnd(5, 10), c: [.13, .13, .14], a: .6, vx: rnd(-34, 34), vy: rnd(6, 34), vida: rnd(.4, .9), cres: 12 }); };
  /** roda de projéteis em volta do corpo, que estoura para todos os lados */
  const estoura = (o) => ({ tipo: "especial", r: [0, 300], p(s, dt) {
    const q = s.q; q.anim = "Idle"; q.agach = .5; s.pose(s.u < 1 ? 10 : 9); if (!s.av) { s.av = 1; avisa(q, "alto", 3); som(o.som || "k_liga", q.x, 1); } if (s.u < 1) { for (let i = 0; i < 3; i++) if (R() < dt * 50) { const a = R() * 6.28; PONTE.G.part.push({ x: q.x * K + Math.cos(a) * 60, y: 56 + Math.sin(a) * 44, z: 12, s: 1.6, c: o.c || [.85, .82, .74], a: .9, vx: -Math.cos(a) * 130, vy: -Math.sin(a) * 100, g: 0, vida: .38 }); } return; }
    const N = o.vezes || 1; if (s.k < N && s.u > 1 + s.k * .55) { const m = s.k++; treme(8); toca("batida"); for (let i = 0; i < 9; i++) { const a = Math.PI + (i + (m % 2 ? .5 : 0)) * Math.PI / 8; GOLPES.joga(o.k, q.x, chao(q) - 44, Math.cos(a) * 250, Math.sin(a) * 250 * .8 + (i === 0 || i === 8 ? 10 : 0), o.d, { dono: q }); } } return s.u > 1 + N * .55 + .5; } });
  /** poças de choque pelo piso */
  const choque = (o) => ({ tipo: "baixo", r: [40, 380], p(s) { const q = s.q; vira(q); q.anim = "Attack"; s.pose(s.u < .5 ? 8 : 10); if (!s.av) { s.av = 1; avisa(q, "baixo", 2); som("k_liga", q.x, 1); } if (!s.k && s.u > .5) { s.k = 1; treme(7); toca("batida"); const x = S.player.x; for (let i = 0; i < o.n; i++) GOLPES.poca(prende(q, x + (i - (o.n - 1) / 2) * 92), .95, 30, 1.5, o.d, { dono: q }); } return s.u > 1.6; } });
  const B = (tipo, d, alc, kb, o = {}) => Object.assign({ tipo, d, alc, kb }, o);

  // ---------- os golpes ----------
  const G = {
    // Toninho: chama, empurra e carimba. Quanto mais a verdade chega perto, mais ele se descontrola
    carimbo: golpe([B("medio", 14, 58, 220)]), pranchetada: golpe([B("alto", 11, 60, 90), B("alto", 14, 62, 260)]), fila: { tipo: "baixo", r: [90, 380], p(s) { const q = s.q; q.anim = "Attack"; if (!s.k) vira(q); s.pose(s.u < .45 ? 8 : 12); if (!s.av) { s.av = 1; avisa(q, "baixo", 2); } if (s.k < 4 && s.u > .5 + s.k * .34) { s.k++; GOLPES.joga("papel", q.x + q.face * 16, chao(q) - 9, q.face * 262, 0, 9, { dono: q }); som("k_lasca", q.x, .5); } return s.u > 2.3; } },
    chuvaPapel: chove({ k: "papel", n: 6, d: 9, c: [1, .9, .6] }), chamada: puxa({ d: 17 }), empurraFila: investe({ v: 300, d: 16, kb: 340 }), papelada: estoura({ k: "papel", d: 9, vezes: 2 }), carimbao: salta({ d: 18, n: 2 }), descontrole: golpe([B("medio", 9, 58, 60), B("alto", 9, 60, 60), B("medio", 9, 60, 60), B("baixo", 15, 66, 300)], { corre: 190 }),
    // Moacir: ferro, graxa e fogo
    chaveDupla: golpe([B("medio", 12, 64, 90, { som: "porrada" }), B("alto", 16, 66, 280, { som: "porrada" })]), rasteiraFerro: golpe([B("baixo", 14, 78, 180, { a: .55 })]), sucata: { tipo: "especial", r: [110, 380], p(s) { const q = s.q; vira(q); q.anim = "Attack"; s.pose(s.u % .4 < .2 ? 8 : 9); if (!s.av) { s.av = 1; avisa(q, "alto", 2); } if (s.k < 4 && s.u > .5 + s.k * .32) { const k = s.k++; GOLPES.arco("ferro", q.x + q.face * 12, chao(q) - 66, S.player.x + (k - 1.5) * 46, CH - 8, .75, 12, { dono: q }); som("ferro", q.x, .7); } return s.u > 2.3; } },
    calota: volta({ k: "disco", d: 15, baixo: 1 }), pisaoOficina: salta({ d: 20, onda: { brasa: 1 } }), guincho: puxa({ d: 20, som: "motor", c: [1.4, 1.1, .7] }), arrancada: investe({ v: 370, d: 22, kb: 420, som: "motor" }), chuvaSucata: chove({ k: "ferro", n: 6, d: 14, som: "ferro" }), pisaoTriplo: salta({ d: 18, n: 3, onda: { brasa: 1 } }), pancadaria: golpe([B("medio", 10, 64, 60, { som: "porrada" }), B("medio", 10, 64, 60, { som: "porrada" }), B("baixo", 12, 74, 80), B("alto", 20, 66, 200, { lanca: 260, a: .42 })], { corre: 200 }), linhaDeFogo: ondas({ n: 2, d: 15, dois: 1, o: { brasa: 1 } }),
    // Afogado: o corpo é a água
    bracada: golpe([B("medio", 11, 62, 80), B("alto", 13, 62, 240)]), maoNoChao: golpe([B("baixo", 13, 74, 200, { a: .55 })]), jorro: leque({ k: "agua", n: 4, ab: .2, sobe: .45, d: 8, vel: 330 }), mergulho: some({ agua: 1, d: 18 }), chuvaMar: chove({ k: "agua", n: 7, d: 9, c: [.4, .7, 1] }), correnteza: puxa({ d: 17, c: [.42, .62, .66], som: "agua" }), mergulhoTriplo: some({ agua: 1, d: 16, n: 3 }), ressaca: ondas({ n: 3, d: 13, dois: 1, o: { agua: 1 } }), afoga: golpe([B("medio", 10, 62, 50), B("baixo", 10, 70, 50), B("medio", 10, 62, 50), B("alto", 18, 64, 340)], { corre: 180 }), saltoPeixe: salta({ d: 17, onda: { agua: 1 } }),
    // Ademir: ferramenta na mão, portão na cabeça
    cotovelo: golpe([B("alto", 12, 54, 200)]), chutaPorta: golpe([B("medio", 15, 60, 380, { a: .5 })]), chavesLonge: { tipo: "especial", r: [120, 380], p(s) { const q = s.q; vira(q); q.anim = "Attack"; s.pose(s.u % .5 < .28 ? 8 : 9); if (!s.av) { s.av = 1; avisa(q, "alto", 2); } if (s.k < 3 && s.u > .5 + s.k * .4) { const k = s.k++; GOLPES.arco("chave", q.x + q.face * 12, chao(q) - 74, S.player.x + [0, 50, -50][k], CH - 20, .75, 12, { dono: q }); som("vulto", q.x, .7); } return s.u > 2; } },
    rasteiraAdemir: golpe([B("baixo", 13, 74, 180, { a: .5 })]), ombrada: investe({ v: 340, d: 19, kb: 400 }), marretada: salta({ d: 20 }), chuvaChave: chove({ k: "chave", n: 6, d: 12, som: "k_chaves" }), naoPara: golpe([B("medio", 9, 60, 50), B("medio", 9, 60, 50), B("alto", 10, 62, 60), B("baixo", 16, 76, 320)], { corre: 200 }), marretadaDupla: salta({ d: 18, n: 2, onda: { brasa: 1 } }),
    // Rei Momo: peso, corda e brilho
    tapao: golpe([B("alto", 20, 70, 320, { a: .6, som: "porrada" })]), pisoteio: ondas({ n: 3, d: 14, dois: 1, i: .5 }), chuvaGarrafa: chove({ k: "garrafa", n: 6, d: 11, som: "vidro" }), abraco: puxa({ d: 24, c: [1.6, 1, .5] }), samba: golpe([B("baixo", 11, 72, 60), B("alto", 11, 68, 60), B("baixo", 11, 72, 60), B("medio", 20, 70, 420, { a: .4 })], { corre: 210 }), quicada: salta({ d: 19, n: 3, alt: 150 }),
    // Maquinista: alavanca, trilho e corrente elétrica
    alavanca: golpe([B("medio", 13, 66, 220)]), alavancaBaixa: golpe([B("baixo", 13, 80, 180, { a: .5 })]), apito: leque({ k: "ferro", n: 3, ab: .3, sobe: .5, d: 11, som: "assobio2" }), trilho: choque({ n: 3, d: 13 }), locomotiva: investe({ v: 390, d: 22, kb: 440, som: "motor" }), trilhoVivo: choque({ n: 5, d: 13 }), ultimaVolta: golpe([B("medio", 10, 66, 60), B("alto", 10, 66, 60), B("baixo", 11, 78, 60), B("medio", 20, 68, 420)], { corre: 200 }), freio: ondas({ n: 3, d: 14, o: { brasa: 1 } }),
    // Observador: garra, sombra e olho
    garra: golpe([B("alto", 11, 60, 80), B("medio", 13, 62, 220)]), rasteiraSombra: golpe([B("baixo", 13, 76, 160, { a: .5 })]), pelasCostas: some({ d: 18, c: [1, .1, .06] }), bote: investe({ v: 420, d: 18, kb: 260, dur: .5 }), pelasCostas2: some({ d: 16, n: 2, c: [1, .1, .06] }), retalho: golpe([B("medio", 8, 60, 40), B("alto", 8, 60, 40), B("baixo", 9, 70, 40), B("alto", 9, 62, 40), B("medio", 15, 64, 320)], { corre: 230 }),
    // Capitão: coronha, bota e ordem
    coronhada: golpe([B("alto", 14, 58, 240, { som: "porrada" })]), rasteiraTatica: golpe([B("baixo", 13, 74, 160, { a: .48 })]), arromba: investe({ v: 350, d: 20, kb: 420 }), chuteBota: golpe([B("medio", 17, 62, 460, { a: .5 })]), dominio: golpe([B("medio", 10, 58, 50), B("alto", 10, 58, 50), B("baixo", 11, 72, 60), B("medio", 18, 62, 420)], { corre: 210 }), execucao: some({ d: 20 }),
    // Dono do Escuro: tudo isso, com propulsor
    rasteiraDono: golpe([B("baixo", 14, 80, 170, { a: .46 })]), gancho: golpe([B("medio", 16, 58, 90, { lanca: 300 })]), sombraDono: some({ d: 20, c: [.3, .6, 1] }), curto: choque({ n: 3, d: 13 }), tempestade: choque({ n: 5, d: 14 }), quebraTudo: golpe([B("medio", 9, 60, 40), B("alto", 9, 60, 40), B("baixo", 10, 76, 40), B("medio", 9, 60, 40), B("medio", 18, 62, 120, { lanca: 300, a: .36 })], { corre: 240 }), sombraDupla: some({ d: 18, n: 2, c: [.3, .6, 1] })
  };
  /** três conjuntos por chefe, na ordem em que a vida cai */
  const DE = {
    quadra: [["carimbo", "pranchetada", "fila"], ["chuvaPapel", "chamada", "empurraFila", "pranchetada"], ["papelada", "carimbao", "descontrole", "chuvaPapel"]],
    lava: [["chaveDupla", "rasteiraFerro", "sucata"], ["calota", "pisaoOficina", "guincho", "rasteiraFerro"], ["arrancada", "chuvaSucata", "pisaoTriplo", "pancadaria", "linhaDeFogo"]],
    copa: [["bracada", "maoNoChao", "jorro"], ["mergulho", "chuvaMar", "correnteza", "maoNoChao"], ["mergulhoTriplo", "ressaca", "afoga", "saltoPeixe"]],
    adega: [["cotovelo", "chutaPorta", "chavesLonge"], ["rasteiraAdemir", "ombrada", "marretada"], ["chuvaChave", "naoPara", "marretadaDupla", "ombrada"]],
    lapa: [["tapao", "pisoteio"], ["chuvaGarrafa", "abraco", "tapao"], ["samba", "quicada", "pisoteio", "chuvaGarrafa"]],
    trem: [["alavanca", "alavancaBaixa"], ["apito", "trilho", "locomotiva"], ["trilhoVivo", "ultimaVolta", "freio", "locomotiva"]],
    obs: [["garra", "rasteiraSombra"], ["pelasCostas", "bote", "garra"], ["pelasCostas2", "retalho", "bote", "rasteiraSombra"]],
    cap: [["coronhada", "rasteiraTatica"], ["arromba", "chuteBota", "rasteiraTatica"], ["dominio", "execucao", "arromba"]],
    dono: [["rasteiraDono", "gancho"], ["sombraDono", "curto", "rasteiraDono"], ["tempestade", "quebraTudo", "sombraDupla", "gancho"]]
  };
  const FALA = {
    copa: [["CLÁUDIO", "A água tá subindo."]] // luta não tem conversa: aqui só entra aviso do que vai acontecer
  };
  const quem = (q) => q.vil === "agente" || q.vil === "mecha" ? "" : q.vil && DE[q.vil] ? q.vil : q.vil ? "" : q.cap ? "cap" : q.bs === "dono" || window.HIST && HIST.camp() && M().id === "lapa" ? "dono" : "obs", fase = (q) => { const f = q.hp / (q.maxHp || 1); return f > .66 ? 1 : f > .33 ? 2 : 3; };
  const TROCA = { tipo: "especial", r: [0, 9e3], p(s, dt) { const q = s.q; q.anim = "Idle"; if (s.u < .5) { s.pose(13); return; } if (!s.k) { s.k = 1; vira(q); treme(9); toca("batida"); try { SFX.roar(0); } catch (e) {} GOLPES.poeira(q.x, 24); const p = S.player; if (Math.abs(p.x - q.x) < 70 && !(p.dodgeT > 0)) hurtPlayer(4, (Math.sign(p.x - q.x) || 1) * 420); const l = FALA[s.id]; if (l && l[s.fase - 2]) diz(...l[s.fase - 2]); } s.pose(s.u < 1 ? 8 : 9); q.anim = "Attack"; return s.u > 1.35; } };
  const fim = (q, m) => { m.g = null; m.cd = rnd(1.1, 2.1) / (1 + .18 * (m.fase - 1)); q.alto = 0; q.afunda = 0; q.agach = 0; q.emerge = 0; if (q.ex) q.ex.pose = null; };
  /** true = o corpo é meu neste passo. pode = o chefe está livre para começar um golpe daqui */
  function toma(q, dt, pode = 1) {
    const id = quem(q); if (!id || q.state === "dead" || !S.player) return false; const m = q.mv || (q.mv = { g: null, cd: 2.4, fase: 1, ult: "" }), p = S.player;
    if (!m.g) { if (q.ex && q.ex.pose != null && m.usou) { q.ex.pose = null; m.usou = 0; } m.cd -= dt; if (!pode || p.dead || CINE.on || q.stun > 0 || q.emerge > .1 || q.alto > 2 || q.queda || window.ARENA && ARENA.preso && ARENA.preso(q)) return false; const f = fase(q); if (f > m.fase && (id === "obs" || id === "cap")) m.fase = f; /* a virada deles já é a do próprio jogo */ if (f > m.fase) { m.fase = f; m.g = TROCA; m.n = "troca"; } else { if (m.cd > 0) return false; const d = Math.abs(p.x - q.x), C = PONTE.G.cam; if (C && Math.abs(q.x * K - C.x) > C.mh * innerWidth / innerHeight - 34) { if (d > 700 || wallBetween(q.x, p.x, q.y)) return false; vira(q); q.vx = 0; q.agach = 0; move(q, q.face * 118, dt); if (q.ex) q.ex.pose = null; return true; } /* golpe só começa com o chefe à vista: ele chega mais perto antes */ if (Math.abs(p.y - chao(q)) > 70 || wallBetween(q.x, p.x, q.y)) { m.cd = .4; return false; } const l = DE[id][m.fase - 1].filter((n) => n !== m.ult && d >= G[n].r[0] && d <= G[n].r[1] && !(id === "quadra" && n === "chamada" && window.VILOES && VILOES.V && VILOES.V.quebra >= 3)); if (!l.length) { m.cd = .25; return false; } m.ult = m.n = um(l); m.g = G[m.n]; } m.s = { q, id, u: 0, k: 0, fase: m.fase, v: 1 + .14 * (m.fase - 1), pose: (k) => { (q.ex = q.ex || { st: "", t: 0, cd: 3 }).pose = k; m.usou = 1; } }; m.t = 0; }
    q.vx = 0; q.agach = 0; q.stun = 0; m.s.u += dt; m.t += dt; if (m.g.p(m.s, dt) || m.t > 9) { const era = m.g; fim(q, m); if (era !== TROCA && m.fase > 1 && R() < (m.fase === 3 ? .5 : .28) && !m.eme) { m.eme = 1; m.cd = .12; } else m.eme = 0; } return true;
  }
  const ocupa = (q) => !!(q && q.mv && q.mv.g);
  function desenha(dt) {
    const L = PONTE.G.linha; for (const z of S.zs) if (z.mv && z.mv.g && z.state === "dead") fim(z, z.mv); for (const o of RIS) { o.t += dt; const u = o.t / o.T; if (u >= 1) continue; if (o.st) { const r = 13 * Math.sin(u * 3.14); for (const [dx, dy] of [[r * 2, 0], [0, r * 1.5]]) L.push({ x: o.x, y: o.y, z: 22, s: .9, c: o.c, a: .95, dx, dy: dy || .01 }); continue; }
      const N = 9, a0 = o.tipo === "alto" ? 1.35 : o.tipo === "baixo" ? .42 : .8, a1 = o.tipo === "alto" ? -.1 : o.tipo === "baixo" ? .02 : -.62, cy = o.y + (o.tipo === "baixo" ? 6 : 50), pt = (v) => { const a = a0 + (a1 - a0) * v; return [o.x + o.d * Math.cos(a) * o.a * .92, cy + Math.sin(a) * o.a * (o.tipo === "baixo" ? .35 : .62)]; }; for (let i = 0; i < N; i++) { const v = i / N; if (v > u * 2.4) break; const [x, y] = pt(v), [x2, y2] = pt(v + 1 / N); L.push({ x: (x + x2) / 2, y: (y + y2) / 2, z: 18, s: 1.5 * (.4 + v), c: [2.2, 2.1, 1.9], a: .6 * (1 - u) * (.3 + v), dx: x2 - x, dy: y2 - y }); } }
    RIS = RIS.filter((o) => o.t < o.T);
  }
  return { G, DE, toma, ocupa, fase, desenha };
})();
