// Objetivos da história nos mapas refeitos: onde cada um fica e como aparece no cenário noir.
// A regra continua no jogo (HIST e MIS); aqui só entram lugar, desenho, luz e marcador.
function HISTORIA({ tex, plano, pint, K, G0, F, tre }) {
  const u = (v) => Math.round(v / K), Y = (y) => (G0 - y) * K, yy = (y) => G0 - u(y), ZF = -88, E = F.estado;
  // ---------- lugares: [cômodo, x dentro dele, altura], na mesma medida do cenário ----------
  const q = (s, x, y) => y ? [s, u(x), yy(y)] : [s, u(x)];
  const ADEGA = { radio: q(1, 622), antena: q(2, 52, 128), gerador: q(2, 860) };
  function muda() {
    const a = CAPS.lava.atos, b = CAPS.quadra.atos;
    a[3][0].pts = [q(1, 182, 118)]; a[7][0].itens = [["bateriac", ...q(0, 908)], ["bobina", ...q(3, 300)], ["oleo", ...q(4, 925)]]; a[7][0].dest = q(2, 540); a[14][0].alvo = q(2, 550); a[15][0].de = q(2, 550); a[15][0].ate = q(4, 700);
    CAPS.lava.arma.p = q(2, 487); CAPS.lava.npcs = CAPS.lava.npcs.filter((n) => n.q === "duda"); // Juninho e vigia voltam quando tiverem corpo noir
    b[7][0].pts = [q(1, 380), q(1, 620), q(1, 1030)]; b[14][0].areas = [[1, u(450), u(970)]]; b[15][1].pts = [q(1, 470, 78)]; CAPS.quadra.npcs = CAPS.quadra.npcs.filter((n) => n.q === "duda");
  }
  // capítulos 4 a 7: mesmos objetivos, nos lugares dos mapas novos
  function muda2() {
    const l = CAPS.laje, c = CAPS.cristo, o = CAPS.copa, p = CAPS.lapa, so = (C) => C.npcs = C.npcs.filter((n) => n.q === "duda");
    l.atos[7][0].itens = [["cabo", ...q(0, 838)], ["cabo", ...q(2, 840 - 60)], ["cabo", ...q(3, 700)]]; l.atos[7][0].dest = q(1, 830); l.atos[14][0].alvo = q(1, 830); l.atos[14][0].povo = null; l.atos[15][0].areas = [[3, u(370), u(720)]]; l.arma.p = q(1, 1010); so(l); for (const n of l.npcs) n.p = q(3, 470);
    const RD = q(2, 860, 128); c.atos[7][0].pts = [q(1, 400, 116), q(3, 700, 78), q(0, 800)]; c.atos[14][0].pts = [RD]; c.atos[14][1].areas = [[2, u(330), u(720)], [3, u(420), u(980)], [1, u(560), u(1040)]]; c.atos[15][0].pts = [q(2, 1172), q(3, 1018)]; c.atos[15][1].pts = [RD]; c.arma.p = q(4, 1040); so(c);
    o.atos[7][0].pts = [q(2, 420), q(3, 340), q(3, 1070), q(2, 1060)]; o.atos[14][0].itens = [["caixa", ...q(3, 1070)]]; o.atos[14][0].dest = q(4, 120); Object.assign(o.atos[14][1], { areas: [[4, u(40), u(480)]], som: q(4, 120) }); o.atos[15][0].itens = [["marca", ...q(1, 440)], ["marca", ...q(2, 230)], ["marca", ...q(3, 330)], ["marca", ...q(3, 1070)], ["marca", ...q(4, 290)]]; o.atos[15][1].pts = [q(4, 800)]; so(o); for (const n of o.npcs) n.p = q(4, 50);
    p.atos[7][0].pts = [q(0, 864), q(2, 890), q(3, 230)]; p.atos[14][0].alvo = q(2, 920); p.atos[15][1].pts = [q(4, 630)]; Object.assign(p.atos[15][0], { obj: "ENFRENTE O DONO DO ESCURO", dica: "Ele te conhece. Descobre por quê.", av: "ELE CAIU" }); Object.assign(p.atos[15][1], { obj: "SUBA ATÉ ELE", dica: "Na escadaria. Segure AÇÃO." }); o.atos[15][0].obj = "SIGA O RASTRO DA MALETA"; p.arma.p = q(2, 1250); so(p);
  }
  const lugares = (m) => { if (m.id !== "adega" || !F.tem(m.id)) return null; const o = {}; for (const k in ADEGA) { const [s, x, y] = ADEGA[k]; o[k] = { x: m.rooms[s].x0 + x, y: y == null ? G0 : y }; } return o; };
  // ---------- peças pequenas ----------
  const T = {
    antena: () => tex.antena,
    bateria: pint(24, 18, (p) => { p(4, 0, "#8b9096", 4, 3); p(16, 0, "#a5402e", 4, 3); p(0, 3, "#0f1114", 24, 15); p(1, 4, "#4a525b", 22, 1); p(1, 5, "#262b31", 22, 12); p(1, 15, "#17191d", 22, 2); p(4, 8, "#c9a24a", 16, 5); p(4, 8, "#e6c678", 16, 1); p(6, 10, "#3b2c12", 5, 1); p(13, 10, "#3b2c12", 5, 1); }),
    bobina: pint(20, 22, (p) => { p(8, 0, "#c4cbd0", 3, 5); p(8, 0, "#7d858c", 1, 5); p(1, 4, "#0f1114", 18, 3); p(2, 4, "#4a525b", 16, 1); p(3, 7, "#6e3218", 14, 11); for (let i = 0; i < 5; i++) { p(3, 7 + i * 2, "#b5622f", 14, 1); p(4, 7 + i * 2, "#e09a58", 3, 1); } p(1, 18, "#0f1114", 18, 4); p(2, 18, "#4a525b", 16, 1); }),
    oleo: pint(18, 24, (p) => { p(3, 0, "#c9a24a", 6, 4); p(3, 0, "#e6c678", 6, 1); p(1, 4, "#1c2f42", 16, 20); p(2, 5, "#35608a", 14, 18); p(2, 5, "#5b8db8", 2, 18); p(11, 4, "#0d1822", 5, 5); p(4, 11, "#c8b98f", 10, 8); p(6, 13, "#3a2a14", 6, 1); p(6, 15, "#3a2a14", 4, 1); p(14, 5, "#24435f", 2, 18); }),
    chave: pint(18, 9, (p) => { p(0, 1, "#8a6420", 7, 7); p(1, 1, "#e6b64c", 5, 6); p(2, 3, "#2a1c08", 3, 3); p(6, 4, "#c9962e", 12, 2); p(6, 4, "#f0d080", 12, 1); p(12, 6, "#c9962e", 2, 2); p(15, 6, "#c9962e", 2, 3); }),
    placa: pint(26, 18, (p) => { p(0, 0, "#0d2417", 26, 16); p(1, 1, "#1f6a3c", 24, 14); p(1, 1, "#3f9a60", 24, 1); p(4, 4, "#101214", 8, 7); p(5, 5, "#3a4046", 6, 1); p(15, 4, "#101214", 7, 3); p(15, 9, "#101214", 7, 3); for (let i = 0; i < 8; i++) p(3 + i * 2, 16, "#d8b04a", 1, 2); p(2, 13, "#8fc7a0", 9, 1); }),
    cabo: pint(24, 20, (p) => { p(1, 0, "#0f1114", 22, 20); p(3, 2, "#4a1c3a", 18, 15); for (let i = 0; i < 5; i++) p(3, 3 + i * 3, "#9a3f78", 18, 1); p(9, 7, "#17191d", 6, 6); p(10, 8, "#4a525b", 4, 1); })
  };
  Object.assign(T, {
    caixa: pint(30, 20, (p) => { p(0, 4, "#1c0f08", 30, 16); p(1, 5, "#b0521c", 28, 14); p(1, 5, "#d8783a", 28, 2); p(1, 16, "#7a3412", 28, 3); p(9, 0, "#2b2f34", 12, 5); p(11, 2, "#0f1114", 8, 3); p(4, 9, "#e6ddc4", 9, 3); p(17, 9, "#1c0f08", 8, 6); p(18, 10, "#59656b", 6, 4); }),
    marca: pint(26, 8, (p) => { for (const [x, y] of [[1, 1], [9, 4], [17, 1]]) { p(x, y, "#4a0d0a", 6, 3); p(x + 1, y, "#7e1c14", 4, 1); p(x + 6, y + 1, "#3a0a08", 2, 1); } }),
    bloq: pint(24, 40, (p) => { p(11, 0, "#7a828a", 2, 16); p(6, 4, "#59626a", 12, 1); p(8, 8, "#59626a", 8, 1); p(2, 16, "#0f1114", 20, 24); p(3, 17, "#3a4238", 18, 22); p(3, 17, "#5c6656", 18, 2); p(6, 22, "#0b0d10", 12, 6); p(7, 23, "#8a1c14", 5, 2); p(6, 31, "#23282d", 4, 4); p(14, 31, "#23282d", 4, 4); }),
    papel: pint(18, 22, (p) => { p(0, 0, "#8a7f66", 18, 22); p(1, 1, "#cfc4a4", 16, 20); for (let i = 0; i < 5; i++) p(3, 5 + i * 3, "#5a4d38", i === 4 ? 6 : 12, 1); p(8, 0, "#8a1c14", 2, 2); }),
    monte: pint(54, 13, (p) => { for (let i = 0; i < 13; i++) { const w = Math.round(Math.sqrt(i / 12) * 26); p(27 - w, i, i < 3 ? "#b89a70" : i < 8 ? "#94795a" : "#6e5842", w * 2 || 2, 1); } p(20, 5, "#3a4046", 9, 2); p(33, 8, "#59656b", 6, 2); }),
    corda: pint(3, 96, (p) => { for (let i = 0; i < 96; i += 4) { p(0, i, "#8a6a42", 3, 2); p(0, i + 2, "#5e4628", 3, 2); } p(0, 84, "#a5402e", 3, 8); }),
    sino: pint(34, 34, (p) => { p(14, 0, "#3a2c14", 6, 5); for (let i = 0; i < 24; i++) { const w = Math.round(7 + Math.pow(i / 23, 2.2) * 9); p(17 - w, 5 + i, "#7a5a20", w * 2, 1); p(17 - w, 5 + i, "#c9a24a", 3, 1); p(17 + w - 4, 5 + i, "#4a3412", 4, 1); } p(14, 29, "#2a1c08", 6, 5); }),
    controle: pint(46, 62, (p) => { p(0, 14, "#17120c", 46, 48); p(2, 16, "#4c3a26", 42, 44); p(2, 16, "#73593a", 42, 2); p(6, 22, "#101214", 34, 16); p(8, 24, "#1f6a3c", 9, 4); p(20, 24, "#8a1c14", 5, 4); p(8, 31, "#c9a24a", 26, 2); p(30, 0, "#c4cbd0", 3, 16); p(28, 0, "#c03c28", 7, 5); p(8, 44, "#2c2015", 30, 12); })
  });
  T.bateriac = T.bateria;
  const seta = pint(9, 7, (p) => { for (let i = 0; i < 4; i++) { p(i, i, "#fff", 2, 2); p(7 - i, i, "#fff", 2, 2); } }), quadroLuz = pint(20, 34, (p) => { p(0, 0, "#0f1114", 20, 34); p(1, 1, "#7a828a", 18, 1); p(1, 2, "#4b535b", 18, 31); p(1, 2, "#626b74", 1, 31); p(3, 5, "#363d44", 14, 25); p(4, 27, "#8a4a2c", 5, 2); p(14, 30, "#8a4a2c", 3, 2); p(6, 21, "#c9a24a", 8, 6); p(9, 22, "#2a1c08", 2, 4); }), haste = pint(4, 14, (p) => { p(0, 0, "#c03c28", 4, 5); p(0, 0, "#ee7a5c", 4, 1); p(1, 5, "#c4cbd0", 2, 9); }), poste = pint(5, 30, (p) => { p(0, 0, "#23282d", 5, 30); p(1, 0, "#4b535b", 1, 30); }), estaca = pint(4, 40, (p) => { p(0, 0, "#5a3f29", 4, 40); p(0, 0, "#8a6242", 1, 40); p(0, 4, "#c8b98f", 4, 6); p(0, 16, "#a5402e", 4, 6); });
  const cabine = pint(132, 118, (p) => { p(0, 0, "#17120c", 132, 118); for (let y = 2; y < 118; y += 9) { p(2, y, y % 2 ? "#3f5a48" : "#456350", 128, 8); p(2, y, "#5f8068", 128, 1); p(2, y + 7, "#26382c", 128, 1); for (let i = 0; i < 4; i++) p(6 + (i * 37 + y * 13) % 118, y + 3, "#334a3b", 9, 1); } for (const x of [0, 128]) { p(x, 0, "#2c2015", 4, 118); p(x, 0, "#5a4129", 1, 118); } p(0, 0, "#6b4f33", 132, 3); p(10, 26, "#120e09", 20, 26); p(12, 28, "#0b0d10", 16, 22); p(19, 28, "#5a4129", 2, 22); });
  const DIG = ["111101101101111", "010110010010111", "111001111100111", "111001111001111"], placar = {};
  function placarTex(a, b) { const c = a + "x" + b; return placar[c] || (placar[c] = pint(118, 44, (p) => { p(0, 0, "#0a0b0d", 118, 44); p(1, 1, "#3b4149", 116, 1); p(2, 2, "#15181b", 114, 40); for (const [n, x] of [[a, 24], [b, 76]]) { p(x - 4, 6, "#07080a", 26, 32); [...DIG[n]].forEach((v, i) => p(x + i % 3 * 6, 8 + (i / 3 | 0) * 6, v === "1" ? "#ff6a4a" : "#2a1512", 5, 5)); } for (const y of [16, 26]) p(57, y, "#ff6a4a", 4, 4); })); }
  // ---------- desenho ----------
  let L, S_, t = 0, part_ = null;
  const luz = (x, y, z, r, c, i, o) => S_.push(Object.assign({ x, y, z, r, c, i }, o)), por = (te, x, y, z, o) => L.push(plano(te, x - te.w / 2 * (o && o.e || 1), y, z, o));
  /** marcador discreto: divisa clara em cima do objeto da vez, com brilho fraco no chão */
  const marca = (x, y, z = 14, c = [1, .82, .45]) => { const b = Math.sin(t * 4) * 3; L.push(plano(seta, x - 4.5, y + b, z, { p: { cor: [...c, .75], rug: 1 } })); };
  const barra = (x, y, w, k, c = [.55, .85, .5]) => { const z = 22; L.push(plano(tex.escora, x - w / 2 - 1, y - 1, z, { w: w + 2, h: 5, p: { cor: [.06, .05, .04, 0] } }), plano(tex.bulbo, x - w / 2, y, z + .5, { w: w * Math.max(.01, Math.min(1, k)), h: 3, p: { cor: [...c, .1], uv: [.4, .4, .6, .6] } })); };
  function item(k, x, y, solto = 1) { const te = typeof T[k] === "function" ? T[k]() : T[k]; if (!te) return; por(te, x, y + (solto ? 1 : 0), solto ? 4 : 24, { p: { cor: [1.25, 1.2, 1.12, 0], rug: .5 } }); if (solto) { luz(x, y + 26, 26, 62, [1, .85, .55], 1.1 + Math.sin(t * 3) * .25, { limpo: 1 }); marca(x, y + te.h + 14); } }
  const vista = (r) => (x, w = 60) => r(x - w, w * 2, 0);
  function adega(m, h, ve) {
    const Lg = (h && h.L) || lugares(m), R = Lg.radio, x = R.x * K, y = Y(R.y), f = h && h.fase, ligado = h && h.got.antena && h.got.bateria;
    if (ve(x)) { // rádio-amador do Marcos, na mesa dele, no salão
      const te = tex["radio-amador"]; por(te, x, y, -40); luz(x - 4, y + 60, -18, 74, ligado ? [.3, 1, .5] : [1, .5, .2], ligado ? 1.5 + Math.sin(t * 21) * .25 : .7 * tre(2, .3));
      L.push(plano(tex.bulbo, x + 2, y + 55, -39, { w: 2, h: 2, p: { cor: ligado ? [.3, 1, .5, .8] : [1, .4, .15, .5] } }));
      if (h && h.got.antena) por(tex.antena, x + 24, y + 42, -42); if (h && h.got.bateria) por(T.bateria, x + 46, y, -36);
      if (/^(instalar|entregaA|entregaB)$/.test(f)) marca(x, y + 92); if (h && h.inst > 0) barra(x, y + 84, 56, h.inst / 3);
    }
    const g = Lg.gerador, gx = g.x * K, on = h && h.gen && h.gen.on; if (ve(gx)) { por(tex["proto-gerador"], gx + (on ? Math.sin(t * 60) * .5 : 0), Y(g.y), -34, { p: { cor: h && h.gen && h.gen.hitT > 0 ? [2, 1.6, 1.4, 0] : [1, 1, 1, 0] } }); if (on) { luz(gx + 10, 30, -10, 110, [1, .8, .45], 1.6 * tre(1, .1)); if (part_ && Math.random() < .25) part_({ x: gx + 14, y: 34, z: -30, s: 2, c: [.16, .16, .17], a: .35, vx: 6, vy: 24, vida: 1.6, cres: 3, luz: 1 }); barra(gx, 48, 60, h.gen.hp / h.gen.max, h.gen.hp / h.gen.max > .4 ? [.55, .85, .5] : [.9, .3, .2]); } if (f === "gerador") marca(gx, 52); }
    if (h) for (const o of h.itens) if (!o.got && ve(o.x * K)) item(o.k, o.x * K, Y(o.y));
    if (h && (f === "entregaA" || f === "entregaB") && S.player) item(f === "entregaA" ? "antena" : "bateria", S.player.x * K - (S.player.face || 1) * 12, Y(S.player.y) + 44, 0);
    if (h && h.tec && h.tec.state !== "dead" && ve(h.tec.x * K)) { item("placa", h.tec.x * K, Y(h.tec.y) + 48, 0); marca(h.tec.x * K, Y(h.tec.y) + 108); }
  }
  const lug = (m, p) => ({ x: (m.rooms[p[0]].x0 + p[1]) * K, y: p[2] == null ? 0 : Y(p[2]) });
  function ponto(tipo, x, y, v) {
    if (tipo === "chave") { por(poste, x, y, -8); por(quadroLuz, x, y + 28, -7); L.push(plano(haste, x - 2, y + (v >= 1 ? 50 : 38), -6, v >= 1 ? {} : { p: { cor: [1, 1, 1, 0] } })); const c = v >= 1 ? [.4, 1, .5] : [1, .3, .18]; L.push(plano(tex.bulbo, x + 4, y + 56, -6, { w: 3, h: 3, p: { cor: [...c, .9] } })); luz(x + 5, y + 58, 10, 46, c, 1.2, { limpo: 1 }); }
  }
  function elevador(m, x) { // o carro do Juninho saiu do elevador: agora anda no chão
    const c = tex.carro; L.push(plano(c, x - c.w / 2, 0, -22)); luz(x + 128, 34, 0, 230, [1, .93, .72], 2.6, { dir: [.97, -.2, .1], cone: .9, som: 1, meio: 1 }); luz(x - 126, 36, -2, 60, [1, .12, .08], 1.2); }
  /** objetos fixos dos capítulos 4 a 7: existem no mapa mesmo quando não são a vez deles */
  function cenario(m, x, s, ve) {
    const k = x ? x.k : 9999, feito = (n, i) => k > n || k === n && x.pts[i] >= 1;
    if (m.id === "laje") { E.som = !x || k > 799 && k < 1500 ? 1 : 0; const l = lug(m, CAPS.laje.arma.p); if (ve(l.x)) { por(poste, l.x, 0, -20); por(quadroLuz, l.x, 28, -19); } }
    if (m.id === "cristo") {
      const r = lug(m, CAPS.cristo.atos[14][0].pts[0]), on = x && k > 1400; if (ve(r.x)) { por(tex["mesa-mapa"], r.x, r.y, -50); por(tex["radio-campanha"] || tex["radio-amador"], r.x + 30, r.y + 34, -46); luz(r.x + 30, r.y + 60, -20, 90, on ? [.3, 1, .5] : [1, .5, .2], 1.2 * tre(4, .2)); }
      CAPS.cristo.atos[15][0].pts.forEach((p, i) => { const l = lug(m, p); if (!ve(l.x)) return; const of = feito(1500, i); por(T.bloq, l.x, l.y, -26, of ? { p: { cor: [.55, .55, .55, 0] } } : {}); if (!of) luz(l.x, l.y + 18, 0, 46, [1, .2, .12], .8 + Math.sin(t * 9) * .4, { limpo: 1 }); });
      CAPS.cristo.atos[7][0].pts.forEach((p, i) => { const l = lug(m, p); if (ve(l.x) && feito(700, i)) { por(tex.antena, l.x, l.y, -24); luz(l.x, l.y + 40, 0, 50, [.3, 1, .5], 1, { limpo: 1 }); } });
      const s0 = lug(m, CAPS.cristo.arma.p); if (ve(s0.x)) { const b = x && x.tr > 0 ? Math.sin(t * 9) * 8 : 0; L.push(plano(T.sino, s0.x - 17 + b, 150, -40)); L.push(plano(T.corda, s0.x - 1.5 + b * .3, 54, -39)); }
    }
    if (m.id === "copa") {
      E.mare = x ? MIS.mare() : 0; for (const [i, p] of CAPS.copa.atos[7][0].pts.entries()) { const l = lug(m, p); if (ve(l.x) && !feito(700, i)) por(T.monte, l.x, 0, 10); }
      const b = lug(m, CAPS.copa.atos[15][1].pts[0]); if (ve(b.x)) por(T.papel, b.x, 62, ZF + 5); const c = lug(m, CAPS.copa.atos[14][0].dest); if (ve(c.x) && k > 1400) { por(T.caixa, c.x, 0, -18); if (s && s.som) luz(c.x, 24, 6, 70, [1, .3, .2], 1 + Math.sin(t * 12) * .5); }
    }
    if (m.id === "lapa") {
      CAPS.lapa.atos[7][0].pts.forEach((p, i) => { const l = lug(m, p); if (ve(l.x)) ponto("chave", l.x, l.y, feito(700, i) ? 1 : 0); }); const c = lug(m, CAPS.lapa.atos[14][0].alvo); if (ve(c.x)) { por(T.controle, c.x + 40, 0, -30); luz(c.x + 26, 40, -6, 60, k > 799 ? [.4, 1, .5] : [1, .3, .18], 1 * tre(3, .2), { limpo: 1 }); }
      const r = m.rooms[2], a = CAPS.lapa.arma, q = tex["e_bonde"] || tex.onibus, anda = x && x.tr > 0, B_ = MIS.bonde(r, x, a), bx = B_.x * K, sb = B_.v < 0 ? -1 : 1;
      // fim da linha: para-choque de trilho nas duas pontas. O bonde não sai da rua e não entra em casa
      for (const px of [r.x0 * K + 16, r.x1 * K - 34]) if (ve(px, 20)) { L.push(plano(tex.t_cimento, px + 4, 0, 4, { w: 5, h: 34, p: { cor: [.5, .42, .36, 0] } })); L.push(plano(tex.t_cimento, px - 3, 22, 5, { w: 20, h: 9, p: { cor: [1, .42, .16, 0] } })); }
      if (ve(bx, q.w)) { L.push(plano(q, bx - q.w / 2, 0, (ZF + 54) + (2 - ZF - 54) * B_.z)); if (anda) { luz(bx + sb * q.w / 2, 60, 10, 320, [1, .9, .6], 4, { dir: [.97 * sb, -.2, .1], cone: .85, som: 1 }); if (part_) for (let i = 0; i < 3; i++) part_({ x: bx - q.w / 2 + Math.random() * q.w, y: 3, z: 10, s: 1.2, c: [8, 4, 1], a: 1, vx: -sb * 120 * Math.random() * (1 + B_.freia * 3), vy: 60 * Math.random() * (1 + B_.freia), g: 300, vida: .4 }); } }
    }
  }
  function missao(m, x, ve) {
    const s = MIS.passo(), d = x && x.d;
    if (m.id === "quadra") {
      const k = x ? x.k : 9999; for (let i = 0; i < 3; i++) { const al = !x || k >= 799 ? 1 : k === 700 ? x.pts[i] || 0 : 0; E.refl[i] = al >= 1 ? 1 : 0; }
      for (const [i, p] of CAPS.quadra.atos[7][0].pts.entries()) { const l = lug(m, p); if (ve(l.x)) ponto("chave", l.x, l.y, E.refl[i]); }
      const c = lug(m, CAPS.quadra.atos[15][1].pts[0]); if (ve(c.x, 90)) { // cabine do placar, em cima da arquibancada
        const ab = !x || k > 1501 || k === 1501 && x.pts[0] >= 1, z = -72; L.push(plano(cabine, c.x - 66, c.y, z)); L.push(plano(tex.escora, c.x - 31, c.y, z + .4, { w: 62, h: 112, p: { cor: [.05, .045, .04, 0] } }));
        const g = ab ? 1.2 : 0, te = tex["porta-madeira"]; L.push({ tex: te, o: [c.x - 30.5, c.y, z + 1], u: [61 * Math.cos(g), 0, 61 * Math.sin(g)], w: [0, 110, 0], n: [-Math.sin(g), 0, Math.cos(g)], tg: [Math.cos(g), 0, Math.sin(g)], uv: [0, 0, 1, 1], cor: [1, .95, .9, 0], rug: .8 });
        const pl = placarTex(2, HIST.h && HIST.h.fim === 1 ? 3 : 2), a = tre(6, .15); L.push(plano(pl, c.x - 59, c.y + 118, z + 1, { p: { cor: [1, 1, 1, .02] } })); for (const dx of [-28, 26]) luz(c.x + dx, c.y + 138, z + 30, 70, [1, .28, .16], 1.1 * a); luz(c.x - 46, c.y + 78, z + 14, 44, [1, .85, .5], ab ? .2 : 1.3 * (Math.sin(t * 2.2) > 0 ? 1 : .15)); }
    }
    cenario(m, x, s, ve);
    E.semCarro = 0; if (m.id === "lava" && x && x.k >= 1500) { E.semCarro = 1; elevador(m, (x.cx || m.rooms[2].x0 + u(550)) * K); }
    if (!x) return;
    if (d.arma && !(x.k < (d.arma.de || 0))) { const p = lug(m, d.arma.p); if (ve(p.x)) { const ok = x.cd <= 0; por(quadroLuz, p.x, p.y + 34, -58); L.push(plano(haste, p.x - 2, p.y + (ok ? 58 : 44), -57)); luz(p.x, p.y + 66, -40, 56, ok ? [.4, .85, 1] : [1, .3, .2], 1.1, { limpo: 1 }); }
      if (x.tr > 0 && d.arma.des === "agua" && part_) { const r = m.rooms[2]; for (let i = 0; i < 5; i++) part_({ x: (r.x0 + Math.random() * (r.x1 - r.x0)) * K, y: 150 + Math.random() * 20, z: -40 + Math.random() * 90, s: .8, c: [.7, .9, 1.1], a: .6, vx: (Math.random() - .5) * 160, vy: -160, g: 420, vida: .9, luz: 1, dx: 0, dy: 5 }); } }
    if (!s) return;
    if (s.t === "segs") s.pts.forEach((p, i) => { const l = lug(m, p), v = x.pts[i] || 0; if (v >= 1 || !ve(l.x)) return; marca(l.x, l.y + 96, 20); if (v > 0) barra(l.x, l.y + 108, 50, v); luz(l.x, l.y + 50, 40, 90, [1, .82, .45], .7 + Math.sin(t * 3) * .2, { limpo: 1 }); });
    for (const o of x.its) { if (s.t === "trilha") { if (ve(o.x * K)) { L.push({ tex: T.marca, o: [o.x * K - 26, .8, 6], u: [52, 0, 0], w: [0, 0, 16], n: [0, 1, 0], uv: [0, 0, 1, 1], cor: [1.2, 1.2, 1.2, 0] }); if (!o.ok && o === x.its.find((a) => !a.ok)) marca(o.x * K, 60, 20); } continue; } if (o.ok) continue; if (o.c >= 0) { const a = S.players && S.players.find((p) => p && (p === S.player ? o.c === (p.slot || 0) : p.slot === o.c)) || S.player; item(o.k, a.x * K - (a.face || 1) * 12, Y(a.y) + 44, 0); } else if (ve(o.x * K)) item(o.k, o.x * K, Y(o.y)); }
    if (s.t === "leva") { const l = lug(m, s.dest); if (ve(l.x) && x.its.some((o) => o.c >= 0)) { marca(l.x, 96, 20); luz(l.x, 40, 40, 110, [1, .82, .45], 1.1, { limpo: 1 }); } }
    if (s.t === "foge" && HIST.h.tec && HIST.h.tec.state !== "dead") { const z = HIST.h.tec; if (ve(z.x * K)) { marca(z.x * K, Y(z.y) + 108, 20); luz(z.x * K, 60, 40, 80, [1, .82, .35], 1, { limpo: 1 }); } }
    if (s.t === "defesa") { const l = lug(m, s.alvo); if (ve(l.x)) barra(l.x, 173, 120, x.hp / (x.hpM || 1), x.hp / (x.hpM || 1) > .4 ? [.95, .7, .35] : [.9, .3, .2]); }
    if (s.t === "zona" && x.pr < 1) { const a = s.areas[Math.min(s.areas.length - 1, Math.floor(x.pr * s.areas.length + 1e-6))], r = m.rooms[a[0]], x0 = (r.x0 + a[1]) * K, x1 = (r.x0 + a[2]) * K, dn = S.player.x * K >= x0 && S.player.x * K <= x1, c = dn ? [.55, .9, .5] : [1, .75, .35]; for (const e of [x0, x1]) if (ve(e)) { por(estaca, e, 0, 26); L.push(plano(tex.bulbo, e - 2, 40, 27, { w: 4, h: 4, p: { cor: [...c, .9] } })); luz(e, 44, 34, 120, c, 1.8, { limpo: 1 }); } barra((x0 + x1) / 2, 150, 130, x.pr, c); }
    if (s.t === "defesa" && m.id === "laje") { const l = lug(m, s.alvo); luz(l.x, 60, 20, 200, [1, .3, .6], 1.4, { limpo: 1 }); }
    if (s.t === "empurra" && ve(x.cx * K, 140)) { marca(x.cx * K, 106, 20); barra(x.cx * K, 118, 90, x.pr); }
  }
  function desenha(m, L0, S0, ve0, dt) { if (!F.tem(m.id)) return; L = L0; S_ = S0; t = S.t; const ve = vista(ve0), h = HIST.camp() ? HIST.h : null; if (m.id === "adega") adega(m, h, ve); else missao(m, h && h.mx ? MIS.x : null, ve); }
  /** próximo alvo, para a seta da borda do HUD: { x, t } */
  function alvo() {
    if (!HIST.camp() || !HIST.h || !F.tem(M().id)) return null; const h = HIST.h, m = M(), NM = { antena: "ANTENA", bateria: "BATERIA", chave: "CHAVE", placa: "PLACA", bateriac: "BATERIA", bobina: "BOBINA", oleo: "ÓLEO" };
    if (!h.mx) { const o = h.itens.find((a) => !a.got); if (o) return { x: o.x, t: NM[o.k] || "PEÇA" }; if (h.fase === "gerador") return { x: h.L.gerador.x, t: "GERADOR" }; if (/^(instalar|entregaA|entregaB)$/.test(h.fase)) return { x: h.L.radio.x, t: "RÁDIO" }; if (h.tec) return { x: h.tec.x, t: "TÉCNICO" }; if (h.fase === "defesa" && h.gen) return { x: h.gen.x, t: "GERADOR" }; return null; }
    const x = MIS.x, s = MIS.passo(); if (!s) return null; const X = (p) => m.rooms[p[0]].x0 + p[1], pr = (l) => l.sort((a, b) => Math.abs(a.x - S.player.x) - Math.abs(b.x - S.player.x))[0] || null;
    if (s.t === "segs") return pr(s.pts.map((p, i) => ({ x: X(p), t: s.nome, f: x.pts[i] >= 1 })).filter((a) => !a.f)); if (s.t === "leva") return x.its.some((o) => o.c >= 0) ? { x: X(s.dest), t: s.nome } : pr(x.its.filter((o) => !o.ok).map((o) => ({ x: o.x, t: NM[o.k] || "PEÇA" })));
    if (s.t === "foge") return x.its.length ? { x: x.its[0].x, t: "CHAVE" } : h.tec ? { x: h.tec.x, t: s.nome } : null; if (s.t === "defesa") return { x: X(s.alvo), t: s.nome }; if (s.t === "zona") { const a = s.areas[Math.min(s.areas.length - 1, Math.floor(x.pr * s.areas.length + 1e-6))]; return { x: m.rooms[a[0]].x0 + (a[1] + a[2]) / 2, t: s.nome || "ÁREA" }; } if (s.t === "empurra") return { x: x.cx, t: "CARRO" }; if (s.t === "trilha") { const o = x.its.find((a) => !a.ok); return o ? { x: o.x, t: "RASTRO" } : null; } return null;
  }
  muda(); muda2();
  return { desenha, lugares, alvo, particula: (f) => part_ = f };
}
