/* ==== AEST v29.73: a tela do ESTÚDIO DE ARMAS ====
   Editor de pixel com cor livre, camadas, zoom, seleção, paletas, peças tiradas das armas do jogo e três marcas (mão, segunda mão, ponta).
   ANIMAÇÃO: st.P.nq quadros; cada camada guarda um desenho por quadro (Cam.q) ou o mesmo para todos (Cam.fx). st.F = quadro aberto.
   Ghost: os quadros vizinhos aparecem transparentes, vermelho = antes, azul = depois; a arma original também pode ficar de ghost.
   O mesmo desenho sai como SKIN DE ARMA ou como ARMA NOVA (painel da direita). Só admin entra. Núcleo e formato: ARM.NOVA. */
(function () {
  "use strict";
  const ARM = window.ARM, N = ARM && ARM.NOVA;
  if (!N) return;
  const EXTRAS = /*EXTRAS*/[];
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const bot = (txt, fn, cls, dica) => { const b = h("button", cls || "", txt); b.type = "button"; if (dica) b.title = dica; b.onclick = fn; return b; };
  const sfx = (n) => { try { SFX[n] && SFX[n](); } catch (e) {} };
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const { AB, CAMPOS } = N;

  // ---------- os jogos de som, clarão e pose seguem a arma modelo ----------
  const mod = (id) => { const W = WEAP[id]; return W && W.estudio ? W.modelo : id; };
  try { const s0 = SFX.shot; SFX.shot = function (id, pan) { return s0.call(this, ARM.silenciada && ARM.silenciada(id) ? "usp" : mod(id), pan); }; } catch (e) {}
  try { const p0 = SFX.prof; if (p0) SFX.prof = function (id) { return p0.call(this, mod(id)); }; } catch (e) {}
  const mm = (k) => MELEE[k] && MELEE[k].modelo || k;
  try { const p0 = meleePose; meleePose = function (k, ph) { return p0(mm(k), ph); }; } catch (e) {}
  try { const p0 = ANIM.prox; if (p0) ANIM.prox = function (k) { const a = Array.from(arguments); a[0] = mm(k); return p0.apply(this, a); }; } catch (e) {}

  // ---------- cor ----------
  // cor de um pixel na camada: 0 = vazio, senão 0x1000000 | rgb
  const deHex = (s) => 0x1000000 | parseInt(s.slice(1), 16);
  const praHex = (c) => "#" + (c & 0xffffff).toString(16).padStart(6, "0");
  function hsv(c) { const r = (c >> 16 & 255) / 255, g = (c >> 8 & 255) / 255, b = (c & 255) / 255, mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); let k = 0; if (d) k = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(k * 60 + 360) % 360, mx ? d / mx : 0, mx]; }
  function deHsv(k, s, v) { k = ((k % 360) + 360) % 360; s = lim(s, 0, 1); v = lim(v, 0, 1); const f = (n) => { const q = (n + k / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(q, 4 - q, 1)))); }; return 0x1000000 | f(5) << 16 | f(3) << 8 | f(1); }
  // tom de pixel art: a sombra puxa pro azul, a luz pro amarelo
  function tom(c, n) {
    let [k, s, v] = hsv(c);
    for (let i = 0; i < Math.abs(n); i++) { const a = n < 0 ? 250 : 55, dk = ((a - k + 540) % 360) - 180; if (s > 0.06) k += dk * (n < 0 ? 0.08 : 0.06); s = lim(s + (n < 0 ? 0.05 : -0.06), 0, 1); v = n < 0 ? v * 0.78 : v * 1.12 + 0.04; }
    return deHsv(k, s, v);
  }
  // rampas medidas nos 9 sprites do dono; as outras vêm da folha de armas do jogo (ARM.meta.rampas)
  const RAMPAS = [["A\xC7O", ["#010101", "#2a2a28", "#434546", "#595c5e", "#727476", "#878889", "#9c9d9d", "#babdbb"]], ["MADEIRA", ["#2c2219", "#372d25", "#463428", "#594432", "#624b38", "#705a43", "#7e6952"]], ["FERRUGEM", ["#2c221c", "#463428", "#533d30", "#664d3f", "#745746", "#86604a", "#9a6a4c"]]];
  const NOME_RAMPA = { vidroVerde: "VIDRO VERDE", vidroMarrom: "VIDRO MARROM", polimero: "POL\xCDMERO", aco: "A\xC7O AZUL", metal: "METAL", madeira: "MADEIRA CLARA", ferrugem: "FERRUGEM VIVA" };

  // ---------- estado ----------
  const novoId = () => "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  // Os desenhos (q) nunca são mudados sem guarda() antes: ela troca o do quadro aberto por uma cópia, e os outros podem ser divididos com o desfazer.
  class Cam {
    constructor(n, q, o) { this.n = n; this.vis = 1; this.op = 4; this.tr = 0; this.fx = 0; this.q = q; if (o) for (const k of ["vis", "op", "tr", "fx"]) this[k] = o[k]; }
    em(f) { return this.q[this.fx ? 0 : f] || this.q[0]; }
    get px() { return this.em(st.F); }
    set px(v) { this.q[this.fx ? 0 : st.F] = v; }
    clone() { return new Cam(this.n, this.q.slice(), this); }
  }
  const camada = (n, w, hh, px) => new Cam(n, [px || new Uint32Array(w * hh)]);
  const camNova = (n, q) => new Cam(n, q || Array.from({ length: NQ() }, () => new Uint32Array(W() * H())));
  const st = { P: null, L: 0, F: 0, vF: 0, toca: 0, ghost: 1, gA: 1, gD: 1, gF: 0, todos: 0, tempo: innerWidth > 900 && innerHeight > 500 ? 1 : 0, cor: deHex("#727476"), ferr: "lapis", tam: 1, z: 0, grade: 1, marcas: 1, sel: null, solto: null, clip: null, undo: [], redo: [], lista: [], armas: [], aba: "desenho", fant: "", hov: null, on: 0, srv: "" };
  const W = () => st.P.w, H = () => st.P.h, NQ = () => st.P.nq, cam = () => st.P.cam[st.L];
  const dentro = (x, y) => x >= 0 && y >= 0 && x < W() && y < H();
  const naSel = (x, y) => !st.sel || x >= st.sel.x && y >= st.sel.y && x < st.sel.x + st.sel.w && y < st.sel.y + st.sel.h;
  const skinNova = (alvo) => ({ alvo: alvo || "rifle", n: "", r: 1, preco: 600, slug: "", id: null, status: "rascunho" });
  const armaNova = (modelo) => Object.assign({ nome: "", id: "", srv: 0, loja: 1, geladeira: 0, status: "rascunho" }, N.fichaDe(modelo || "rifle"));
  function projeto(o) { return Object.assign({ id: novoId(), nome: "SEM NOME", modo: "skin", w: 48, h: 20, d: 1, cam: [camada("Desenho", 48, 20)], pega: [12, 10], ponta: [46, 5], apoio: [30, 9], nq: 1, an: animNova(), skin: skinNova(), arma: armaNova() }, o); }
  const animNova = () => ({ ms: 120, modo: "sempre", t: [1] });

  // ---------- canvas <-> camada ----------
  function deCanvas(c, corte) {
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, o = new Uint32Array(c.width * c.height);
    for (let i = 0; i < o.length; i++) if (d[i * 4 + 3] >= (corte || 128)) o[i] = 0x1000000 | d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2];
    return o;
  }
  function pinta(px, w, hh) {
    const [c, x] = N.tela(w, hh), id = x.createImageData(w, hh), d = id.data;
    for (let i = 0; i < px.length; i++) if (px[i]) { d[i * 4] = px[i] >> 16 & 255; d[i * 4 + 1] = px[i] >> 8 & 255; d[i * 4 + 2] = px[i] & 255; d[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0);
    return c;
  }
  const mescla = (a, b, k) => { const m = (d) => Math.round((a >> d & 255) * (1 - k) + (b >> d & 255) * k); return 0x1000000 | m(16) << 16 | m(8) << 8 | m(0); };
  /** As camadas visíveis (ou todas) de um quadro num desenho só. */
  function junto(tudo, f) {
    const o = new Uint32Array(W() * H());
    if (f == null) f = st.F;
    st.P.cam.forEach((L, i) => {
      if (!L.vis && !tudo) return;
      const px = L.em(f), k = L.op / 4;
      for (let j = 0; j < o.length; j++) if (px[j]) o[j] = k < 1 && o[j] ? mescla(o[j], px[j], k) : px[j];
      if (st.solto && i === st.L && (f === st.F || L.fx)) cola(o, st.solto);
    });
    return o;
  }
  function cola(o, f) { for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const c = f.px[j * f.w + i], X = f.x + i, Y = f.y + j; if (c && dentro(X, Y)) o[Y * W() + X] = c; } }
  // no máximo 62 cores por arte: as mais raras viram a parecida
  function enxuga(px, max) {
    const q = new Map();
    for (const c of px) if (c) q.set(c, (q.get(c) || 0) + 1);
    if (q.size <= max) return px;
    const L = [...q].sort((a, b) => b[1] - a[1]).map((e) => e[0]), fica = L.slice(0, max), troca = new Map(), dd = (a, b) => ((a >> 16 & 255) - (b >> 16 & 255)) ** 2 * 3 + ((a >> 8 & 255) - (b >> 8 & 255)) ** 2 * 5 + ((a & 255) - (b & 255)) ** 2 * 2;
    for (const c of L.slice(max)) { let m = fica[0], md = 1e9; for (const f of fica) { const v = dd(c, f); if (v < md) { md = v; m = f; } } troca.set(c, m); }
    return px.map((c) => troca.get(c) || c);
  }
  /** O desenho como arte do jogo: junta as camadas visíveis de cada quadro e corta a sobra (a mesma para todos). */
  function arte() {
    const w = W(), hh = H(), n = NQ(), d = st.P.d, tudo = new Uint32Array(w * hh * n);
    for (let f = 0; f < n; f++) tudo.set(junto(0, f), f * w * hh);
    const px = enxuga(tudo, N.LIM.cores), Q = Array.from({ length: n }, (_, f) => px.subarray(f * w * hh, (f + 1) * w * hh));
    let x0 = w, y0 = hh, x1 = -1, y1 = -1;
    for (const q of Q) for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (q[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) return null;
    if (d === 2) { x0 -= x0 & 1; y0 -= y0 & 1; }
    const cw = Math.max(4, x1 - x0 + 1), ch = Math.max(4, y1 - y0 + 1);
    if (x0 + cw > w) x0 = Math.max(0, w - cw);
    if (y0 + ch > hh) y0 = Math.max(0, hh - ch);
    const pal = [], ix = new Map();
    const linhas = (q) => { const L = []; for (let y = y0; y < y0 + ch; y++) { let r = ""; for (let x = x0; x < x0 + cw; x++) { const c = x < w && y < hh ? q[y * w + x] : 0; if (!c) { r += "."; continue; } if (!ix.has(c)) { ix.set(c, pal.length); pal.push(praHex(c)); } r += AB[ix.get(c)]; } L.push(r); } return L; };
    const T = Q.map(linhas), an = st.P.an, p = (q) => q && [lim(q[0] - x0, 0, cw - 1), lim(q[1] - y0, 0, ch - 1)];
    const anim = n > 1 ? { ms: an.ms, modo: an.modo === "recarga" && branca() ? "tiro" : an.modo, t: an.t, q: T.slice(1).map((L) => L.map((r, y) => r === T[0][y] ? "=" : r)) } : null;
    return N.limpaArte({ w: cw, h: ch, d, pal, px: T[0], anim, pega: p(st.P.pega), ponta: p(st.P.ponta), apoio: p(st.P.apoio) });
  }
  const branca = () => st.P.modo === "arma" && st.P.arma.tipo === "branca";
  /** Projeto a partir de uma arte, com folga em volta para desenhar. */
  function deArte(a, extra) {
    const L = N.figuras(a).quadros, F = a.d === 2 ? 8 : 6, w = lim(a.w + F * 2, 24, N.LIM.w), hh = lim(a.h + F * 2, 20, N.LIM.h), ox = Math.floor((w - a.w) / 2), oy = Math.floor((hh - a.h) / 2);
    const Q = L.map((c) => { const [t, x] = N.tela(w, hh); x.drawImage(c, ox, oy); return deCanvas(t); });
    const p = (q) => q && [q[0] + ox, q[1] + oy];
    return projeto(Object.assign({ w, h: hh, d: a.d, cam: [new Cam("Desenho", Q)], nq: Q.length, an: a.anim ? { ms: a.anim.ms, modo: a.anim.modo, t: a.anim.t.slice() } : animNova(), pega: p(a.pega), ponta: p(a.ponta), apoio: p(a.apoio) }, extra));
  }
  /** Arte de uma arma do jogo (com a skin pedida) no formato do estúdio. */
  function arteDoJogo(id, skin) {
    const c = ARM.corta(id + "." + (skin || "padrao")), pt = ARM.pts[id + "." + (skin || "padrao")] || ARM.pts[id + ".padrao"];
    if (!c) return null;
    const px = deCanvas(c, 41), pal = [], L = [];
    for (let y = 0; y < c.height; y++) { let r = ""; for (let x = 0; x < c.width; x++) { const v = px[y * c.width + x]; if (!v) { r += "."; continue; } const k = praHex(v); let i = pal.indexOf(k); if (i < 0) i = pal.push(k) - 1; r += AB[Math.min(61, i)]; } L.push(r); }
    return N.limpaArte({ w: c.width, h: c.height, d: 1, pal: pal.slice(0, 62), px: L, pega: pt.grip, ponta: pt.muz || [c.width - 1, pt.grip[1]], apoio: pt.fore });
  }
  function arteBranca(id) {
    const c = ICONS[MELEE[id].icon];
    if (!c) return null;
    const [t, x] = N.tela(c.width, Math.max(4, c.height)); x.drawImage(c, 0, 0);
    const px = deCanvas(t, 41), pal = [], L = [];
    for (let y = 0; y < t.height; y++) { let r = ""; for (let i = 0; i < t.width; i++) { const v = px[y * t.width + i]; if (!v) { r += "."; continue; } const k = praHex(v); let q = pal.indexOf(k); if (q < 0) q = pal.push(k) - 1; r += AB[Math.min(61, q)]; } L.push(r); }
    return N.limpaArte({ w: t.width, h: t.height, d: 1, pal: pal.slice(0, 62), px: L, pega: [3, c.height >> 1], ponta: [c.width - 1, c.height >> 1], apoio: null });
  }

  // ---------- desfazer ----------
  const foto = () => ({ w: st.P.w, h: st.P.h, d: st.P.d, L: st.L, F: st.F, nq: st.P.nq, an: Object.assign({}, st.P.an, { t: st.P.an.t.slice() }), pega: st.P.pega.slice(), ponta: st.P.ponta.slice(), apoio: st.P.apoio && st.P.apoio.slice(), cam: st.P.cam.map((c) => c.clone()) });
  function guarda() { st.undo.push(foto()); if (st.undo.length > 60) st.undo.shift(); st.redo.length = 0; solo(); }
  const solo = () => st.P.cam.forEach((c) => { c.px = c.px.slice(); });
  function volta(de, pra) { if (st.solto) { fixa(); if (de === st.redo) return; } const f = de.pop(); if (!f) return; pra.push(foto()); const z = f.w !== W() || f.h !== H(); Object.assign(st.P, { w: f.w, h: f.h, d: f.d, nq: f.nq, an: f.an, pega: f.pega, ponta: f.ponta, apoio: f.apoio, cam: f.cam }); st.L = Math.min(f.L, f.cam.length - 1); st.F = Math.min(f.F, f.nq - 1); st.sel = null; if (z) cabe(1); mudou(1); }

  // ---------- guardar no aparelho (sozinho, a cada mudança) ----------
  const LS = "qz_aest";
  const rle = (px) => { const o = []; let i = 0; while (i < px.length) { let n = 1; while (i + n < px.length && px[i + n] === px[i]) n++; o.push(n, px[i]); i += n; } return o; };
  const unrle = (o, n) => { const px = new Uint32Array(n); let i = 0; for (let k = 0; k + 1 < o.length && i < n; k += 2) { const q = Math.min(n - i, Math.max(0, o[k] | 0)), c = o[k + 1] ? 0x1000000 | o[k + 1] & 0xffffff : 0; px.fill(c, i, i + q); i += q; } return px; };
  const empacota = (P) => Object.assign({ qzarma: 1 }, P, { cam: P.cam.map((c) => ({ n: c.n, vis: c.vis, op: c.op, tr: c.tr, fx: c.fx, q: c.q.map((p, i) => i && igual(p, c.q[i - 1]) ? 0 : rle(p)) })) }); // 0 = igual ao quadro anterior
  const igual = (a, b) => { if (a === b) return true; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  function desempacota(o) {
    if (!o || o.qzarma !== 1 || !Array.isArray(o.cam) || !o.cam.length) throw new Error("Este arquivo n\xE3o \xE9 do est\xFAdio de armas.");
    const w = o.w | 0, hh = o.h | 0, nq = lim(o.nq | 0 || 1, 1, N.LIM.quadros), an = o.an || {};
    if (w < 4 || hh < 4 || w > N.LIM.w || hh > N.LIM.h) throw new Error("Tamanho de desenho inv\xE1lido.");
    const pt = (p, d) => Array.isArray(p) ? [lim(p[0] | 0, 0, w - 1), lim(p[1] | 0, 0, hh - 1)] : d, sk = skinNova(), ar = armaNova(), s = o.skin || {}, a = o.arma || {};
    if (WEAP[s.alvo]) sk.alvo = s.alvo;
    Object.assign(sk, { n: String(s.n || "").slice(0, 30), r: lim(s.r | 0, 0, 2), preco: lim(s.preco | 0, 0, 100000), slug: slug(s.slug || ""), id: /^wsk_[a-z0-9]{2,12}_e-[a-z0-9-]{2,30}$/.test(s.id) ? s.id : null, status: /^(publicado|fora)$/.test(s.status) ? s.status : "rascunho" });
    const branca = a.tipo === "branca" && N.brancas().indexOf(a.modelo) >= 0;
    if (branca || N.modelos().indexOf(a.modelo) >= 0) {
      Object.assign(ar, N.fichaDe(a.modelo));
      for (const k in CAMPOS[ar.tipo]) { const v = a.n && Number(a.n[k]); if (Number.isFinite(v)) ar.n[k] = lim(v, CAMPOS[ar.tipo][k][1], CAMPOS[ar.tipo][k][2]); }
      Object.assign(ar, { nome: N.nomeLimpo(a.nome), id: /^n[a-z0-9]{2,11}$/.test(a.id) ? a.id : "", srv: a.srv ? 1 : 0, preco: lim(a.preco | 0, 50, 35000), loja: a.loja ? 1 : 0, geladeira: a.geladeira ? 1 : 0, status: /^(publicado|fora)$/.test(a.status) ? a.status : "rascunho" });
    }
    return projeto({ id: /^d[a-z0-9]{4,20}$/.test(o.id) ? o.id : novoId(), nome: N.nomeLimpo(o.nome) || "SEM NOME", modo: o.modo === "arma" ? "arma" : "skin", w, h: hh, d: o.d === 2 ? 2 : 1, cam: o.cam.slice(0, 8).map((c, i) => {
      const L = Array.isArray(c.q) && c.q.length ? c.q : [c.px], q = [], fx = nq > 1 && c.fx ? 1 : 0; // arquivo da v29.68 tem só px
      for (let f = 0; f < (fx ? 1 : nq); f++) q.push(Array.isArray(L[f]) ? unrle(L[f], w * hh) : f ? q[f - 1] : new Uint32Array(w * hh));
      return new Cam(String(c.n || "Camada " + (i + 1)).slice(0, 24), q, { vis: c.vis ? 1 : 0, op: lim(c.op == null ? 4 : c.op | 0, 1, 4), tr: c.tr ? 1 : 0, fx });
    }), nq, an: { ms: lim(an.ms | 0 || 120, N.LIM.ms[0], N.LIM.ms[1]), modo: N.MODOS.indexOf(an.modo) >= 0 ? an.modo : "sempre", t: Array.from({ length: nq }, (_, i) => lim((an.t || [])[i] | 0 || 1, 1, 9)) }, pega: pt(o.pega, [w >> 2, hh >> 1]), ponta: pt(o.ponta, [w - 1, hh >> 2]), apoio: pt(o.apoio, null), skin: sk, arma: ar });
  }
  const guardados = () => { try { const o = JSON.parse(localStorage.getItem(LS) || "{}"); return o && o.p ? o : { cur: "", p: {} }; } catch (e) { return { cur: "", p: {} }; } };
  let salvaT = 0;
  function salvaLocal() {
    clearTimeout(salvaT);
    if (!st.P || !st.sujo) return;
    const g = guardados();
    g.p[st.P.id] = Object.assign(empacota(st.P), { t: Date.now() });
    g.cur = st.P.id;
    try { localStorage.setItem(LS, JSON.stringify(g)); st.sujo = 0; } catch (e) { diz("O aparelho est\xE1 sem espa\xE7o. Baixe o arquivo para n\xE3o perder.", 1); }
  }
  function sujou() { st.sujo = 1; clearTimeout(salvaT); salvaT = setTimeout(() => { salvaLocal(); if (st.on) uiMeus(); }, 700); }

  // ---------- tela ----------
  let E = null, cv, cx, cw, pv;
  const q = (s) => E.querySelector(s);
  const ERR = { SEM_ACESSO: "S\xF3 admin publica.", SEM_LOGIN: "Entre na sua conta.", ID_INVALIDO: "Nome inv\xE1lido (use letras e n\xFAmeros).", PRECO_INVALIDO: "Ponha um pre\xE7o para publicar.", SKIN_VAZIA: "O desenho est\xE1 vazio.", JA_PUBLICADO: "J\xE1 publicada n\xE3o apaga: tire de venda.", ARTE_INVALIDA: "Desenho inv\xE1lido.", FICHA_INVALIDA: "N\xFAmeros inv\xE1lidos.", NOME_INVALIDO: "D\xEA um nome (2 letras ou mais).", NOME_USADO: "J\xE1 existe uma arma com esse nome.", RECEITA_INVALIDA: "Desenho inv\xE1lido.", REDE: "Sem conex\xE3o." };
  const falha = (e) => { const m = String(e && (e.code || "") + " " + (e.message || e.msg || "") || e || ""); if (/PGRST202|could not find the function|404/i.test(m)) return "O banco ainda n\xE3o tem a parte de armas novas (SQL v29.68). O desenho est\xE1 guardado neste aparelho."; for (const k in ERR) if (m.indexOf(k) >= 0) return ERR[k]; return "N\xE3o deu agora: " + m.trim().slice(0, 80); };
  function diz(t, ruim) { if (!E) return; const m = q(".aeMsg"); m.textContent = t || ""; m.classList.toggle("ruim", !!ruim); if (ruim) sfx("deny"); }
  const slug = (n) => String(n).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
  // id curto: começo do nome + sorteio, para dois nomes parecidos não baterem
  const idArma = (n) => "n" + slug(n).replace(/-/g, "").slice(0, 7) + Math.floor(Math.random() * 1679616).toString(36).padStart(4, "0");

  const FERR = [["lapis", "L\xC1PIS", "B"], ["borracha", "BORRACHA", "E"], ["balde", "BALDE", "G"], ["gota", "CONTA-GOTAS", "I"], ["linha", "LINHA", "N"], ["ret", "RET\xC2NGULO", "R"], ["elipse", "ELIPSE", "C"], ["pont", "PONTILHADO", "D"], ["luz", "LUZ", "L"], ["sombra", "SOMBRA", "S"], ["troca", "TROCAR COR", "T"], ["sel", "SELECIONAR", "M"]];
  const MARCA = [["pega", "M\xC3O", "#8be04e"], ["apoio", "2\xAA M\xC3O", "#3ea6ff"], ["ponta", "PONTA", "#ff5a5a"]];
  function monta() {
    if (E) return;
    E = h("div", "hidden"); E.id = "arEst";
    E.innerHTML = '<div class="aeTop"><b>EST\xDADIO DE ARMAS</b><span class="aeNome"></span><span class="aeMsg" role="status"></span><button type="button" class="aeAj" title="Atalhos">?</button><button type="button" class="aeX">FECHAR</button></div>' +
      '<div class="aeAbas"><button type="button" data-a="meus">ABRIR</button><button type="button" data-a="desenho">DESENHAR</button><button type="button" data-a="sai">EXPORTAR</button></div>' +
      '<div class="aeBody"><aside class="aeCol aeEsq"></aside><main class="aeCol aeMeio"><div class="aeFerr"></div><div class="aeTela"><div class="aePad"><canvas class="aeCv"></canvas></div></div><div class="aeTempo"></div><div class="aeAcoes aeAc0"></div><div class="aeCor"></div></main><aside class="aeCol aeDir"></aside></div>' +
      '<input type="file" class="aeFile" accept="image/png,image/*,.json,application/json" multiple hidden>';
    document.body.append(E);
    cv = q(".aeCv"); cx = cv.getContext("2d"); cw = q(".aeTela");
    q(".aeX").onclick = fecha;
    q(".aeAj").onclick = ajuda;
    E.querySelectorAll(".aeAbas button").forEach((b) => b.onclick = () => aba(b.dataset.a));
    q(".aeFile").onchange = (e) => { const L = [...e.target.files]; e.target.value = ""; importa(L); };
    // desenho com mouse, dedo ou caneta
    let baixo = 0;
    cv.addEventListener("pointerdown", (e) => { if (e.button === 1 || st.espaco || dedos > 1) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); baixo = 1; comeca(e); });
    cv.addEventListener("pointermove", (e) => { if (baixo) move(e); else { const p = cel(e); if (!st.hov || p[0] !== st.hov[0] || p[1] !== st.hov[1]) { st.hov = dentro(p[0], p[1]) ? p : null; desenha(); } } });
    const solta = (e) => { if (baixo) { baixo = 0; termina(e); } };
    cv.addEventListener("pointerup", solta); cv.addEventListener("pointercancel", solta);
    cv.addEventListener("pointerleave", () => { if (!baixo) { st.hov = null; desenha(); } });
    cv.addEventListener("contextmenu", (e) => e.preventDefault());
    cw.addEventListener("wheel", (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1, e.clientX, e.clientY); }, { passive: false });
    let arr = null;
    cw.addEventListener("pointerdown", (e) => { if (e.button === 1 || st.espaco) { e.preventDefault(); arr = [e.clientX, e.clientY, cw.scrollLeft, cw.scrollTop]; } });
    addEventListener("pointermove", (e) => { if (arr) { cw.scrollLeft = arr[2] - e.clientX + arr[0]; cw.scrollTop = arr[3] - e.clientY + arr[1]; } });
    addEventListener("pointerup", () => { arr = null; });
    // pinça no celular: dois dedos dão zoom e arrastam; o risco que começou com o primeiro dedo é desfeito
    let dedos = 0, pin = null;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), meio = (t) => [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
    cw.addEventListener("touchstart", (e) => { dedos = e.touches.length; if (dedos === 2) { if (baixo) { baixo = 0; cancela(); } pin = [dist(e.touches), ...meio(e.touches)]; } }, { passive: true });
    cw.addEventListener("touchmove", (e) => { if (!pin || e.touches.length !== 2) return; e.preventDefault(); const d = dist(e.touches), m = meio(e.touches); cw.scrollLeft -= m[0] - pin[1]; cw.scrollTop -= m[1] - pin[2]; pin[1] = m[0]; pin[2] = m[1]; if (Math.abs(d - pin[0]) > 28) { zoom(d > pin[0] ? 1 : -1, m[0], m[1]); pin[0] = d; } }, { passive: false });
    const fimT = (e) => { dedos = e.touches.length; if (dedos < 2) pin = null; };
    cw.addEventListener("touchend", fimT); cw.addEventListener("touchcancel", fimT);
    addEventListener("keydown", teclas, true);
    addEventListener("keyup", (e) => { if (e.code === "Space") st.espaco = 0; if (st.on) e.stopPropagation(); }, true);
    addEventListener("resize", () => { if (st.on) { cabe(1); desenha(); } });
    addEventListener("paste", (e) => { if (!st.on || /INPUT|SELECT/.test(e.target.tagName)) return; const f = [...(e.clipboardData && e.clipboardData.items || [])].find((i) => /^image/.test(i.type)); if (f) { e.preventDefault(); imagem(f.getAsFile(), 1); } });
    E.addEventListener("dragover", (e) => e.preventDefault());
    E.addEventListener("drop", (e) => { e.preventDefault(); importa([...e.dataTransfer.files]); });
  }
  function aba(a) { st.aba = a; E.dataset.aba = a; E.querySelectorAll(".aeAbas button").forEach((b) => b.classList.toggle("on", b.dataset.a === a)); if (a === "desenho" && st.P) { cabe(1); desenha(); } }

  // ---------- teclado ----------
  const TEC = {}; FERR.forEach((f) => { TEC[f[2].toLowerCase()] = f[0]; });
  function teclas(e) {
    if (!st.on) return;
    if (document.getElementById("aeJan")) { if (e.key === "Escape") { e.preventDefault(); fechaJan(); } e.stopImmediatePropagation(); return; }
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== "range") { e.stopImmediatePropagation(); if (e.key === "Escape") e.target.blur(); return; }
    e.stopImmediatePropagation();
    const k = e.key.toLowerCase(), C = e.ctrlKey || e.metaKey, sim = () => e.preventDefault();
    if (e.code === "Space") { st.espaco = 1; return sim(); }
    if (C) {
      if (k === "z") { sim(); e.shiftKey ? volta(st.redo, st.undo) : volta(st.undo, st.redo); } else if (k === "y") { sim(); volta(st.redo, st.undo); }
      else if (k === "c") { sim(); copia(0); } else if (k === "x") { sim(); copia(1); } else if (k === "v" && st.clip) { sim(); colar(); }
      else if (k === "a") { sim(); fixa(); st.sel = { x: 0, y: 0, w: W(), h: H() }; st.ferr = "sel"; uiFerr(); desenha(); } else if (k === "d") { sim(); fixa(); st.sel = null; desenha(); } else if (k === "s") { sim(); st.sujo = 1; salvaLocal(); uiMeus(); diz("Guardado neste aparelho."); }
      return;
    }
    if (k === "," || k === ".") return vaiQ(st.F + (k === "." ? 1 : -1));
    if (k === "p") return toca(!st.toca);
    if (k === "o") { st.ghost = st.ghost ? 0 : 1; desenha(); return uiTempo(); }
    if (TEC[k]) { fixa(); st.ferr = TEC[k]; uiFerr(); return desenha(); }
    if (e.key === "Escape") { sim(); if (st.solto) { st.solto.tirado ? volta0() : st.solto = null; return mudou(); } if (st.sel) { st.sel = null; return desenha(); } return fecha(); }
    if (e.key === "Enter") { sim(); return fixa(); }
    if (e.key === "Delete" || e.key === "Backspace") { sim(); if (st.solto) { st.solto = null; mudou(); } else apagaSel(); return; }
    if (k === "[" || k === "]") { st.tam = lim(st.tam + (k === "]" ? 1 : -1), 1, 4); return uiFerr(); }
    if (k === "+" || k === "=") return zoom(1); if (k === "-") return zoom(-1); if (k === "0") { cabe(1); return desenha(); }
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (m) { sim(); if (st.solto) { st.solto.x += m[0]; st.solto.y += m[1]; mudou(); } else desloca(m[0], m[1]); }
  }
  const volta0 = () => { st.solto = null; volta(st.undo, []); };

  // ---------- zoom ----------
  const cel = (e) => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * W()), Math.floor((e.clientY - r.top) / r.height * H())]; };
  function cabe(forca) { const r = cw.getBoundingClientRect(); if (r.width < 10) return; const z = Math.max(2, Math.floor(Math.min((r.width - 12) / W(), (r.height - 12) / H()))); if (forca || !st.z) st.z = Math.min(z, 40); tamanho(); }
  function tamanho() { cv.width = W() * st.z; cv.height = H() * st.z; cv.style.width = cv.width + "px"; cv.style.height = cv.height + "px"; }
  function zoom(d, X, Y) {
    const P = [2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 40], z0 = st.z, z = d > 0 ? P.find((v) => v > z0) || z0 : [...P].reverse().find((v) => v < z0) || z0;
    if (z === z0 || z * W() > 4096) return;
    const r = cv.getBoundingClientRect(), x = X == null ? r.left + r.width / 2 : X, y = Y == null ? r.top + r.height / 2 : Y, fx = (x - r.left) / r.width, fy = (y - r.top) / r.height;
    st.z = z; tamanho(); desenha();
    const b = cv.getBoundingClientRect();
    cw.scrollLeft += b.left + fx * b.width - x; cw.scrollTop += b.top + fy * b.height - y;
  }

  // ---------- ferramentas ----------
  let ar = null;
  const bota = (x, y, c) => { if (dentro(x, y) && naSel(x, y)) cam().px[y * W() + x] = c; };
  function pincel(x, y, f) { const o = (st.tam - 1) >> 1; for (let j = 0; j < st.tam; j++) for (let i = 0; i < st.tam; i++) { const X = x - o + i, Y = y - o + j; if (dentro(X, Y) && naSel(X, Y)) f(X, Y); } }
  function reta(a, b, f) { let [x, y] = a; const dx = Math.abs(b[0] - x), dy = -Math.abs(b[1] - y), sx = x < b[0] ? 1 : -1, sy = y < b[1] ? 1 : -1; let e = dx + dy; for (;;) { f(x, y); if (x === b[0] && y === b[1]) return; const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; } } }
  function traco(a, b) {
    const f = ar.ferr, px = cam().px, w = W();
    reta(a, b, (x, y) => pincel(x, y, (X, Y) => {
      const i = Y * w + X;
      if (f === "borracha") px[i] = 0;
      else if (f === "lapis") px[i] = st.cor;
      else if (f === "pont") { if ((X + Y) & 1) px[i] = st.cor; }
      else if (px[i] && !ar.feito.has(i)) { ar.feito.add(i); px[i] = tom(px[i], f === "luz" ? 1 : -1); }
    }));
  }
  function comeca(e) {
    const p = cel(e), dir = e.button === 2;
    if (st.toca) toca(0);
    // marcas: arrastar o quadradinho colorido
    if (st.marcas && !dir) for (const [k] of MARCA) { const m = st.P[k]; if (m && Math.abs(m[0] - p[0]) <= (st.z < 9 ? 1 : 0) && Math.abs(m[1] - p[1]) <= (st.z < 9 ? 1 : 0) && st.ferr === "marca") { guarda(); ar = { marca: k }; return; } }
    if (st.ferr === "marca") { if (!dentro(p[0], p[1])) return; guarda(); ar = { marca: st.marca }; st.P[st.marca] = p; return mudou(); }
    if (st.ferr === "gota" || e.altKey) return gota(p);
    const f = dir ? "borracha" : st.ferr;
    if (f === "sel") {
      const s = st.solto;
      if (s && p[0] >= s.x && p[1] >= s.y && p[0] < s.x + s.w && p[1] < s.y + s.h) { ar = { mv: [p[0] - s.x, p[1] - s.y] }; return; }
      if (s) { fixa(); st.sel = null; }
      if (st.sel && naSel(p[0], p[1])) { if (!livre()) return; levanta(); ar = { mv: [p[0] - st.solto.x, p[1] - st.solto.y] }; return mudou(); }
      ar = { sel: p, p1: p }; st.sel = null; return desenha();
    }
    fixa();
    if (!dentro(p[0], p[1]) && !/linha|ret|elipse/.test(f)) { if (!/lapis|pont|borracha|luz|sombra/.test(f)) return; }
    if (!livre()) return;
    guarda();
    if (f === "balde") { balde(p); return mudou(); }
    if (f === "troca") { const c = dentro(p[0], p[1]) && cam().px[p[1] * W() + p[0]]; if (c) cadaQ(() => { const px = cam().px; for (let i = 0; i < px.length; i++) if (px[i] === c && naSel(i % W(), Math.floor(i / W()))) px[i] = st.cor; }); return mudou(1); }
    ar = { ferr: f, ult: p, p0: p, feito: new Set(), base: /linha|ret|elipse/.test(f) ? cam().px.slice() : null };
    move(e);
  }
  function move(e) {
    if (!ar) return;
    const p = cel(e);
    if (ar.marca) { st.P[ar.marca] = [lim(p[0], 0, W() - 1), lim(p[1], 0, H() - 1)]; return mudou(); }
    if (ar.mv) { st.solto.x = p[0] - ar.mv[0]; st.solto.y = p[1] - ar.mv[1]; return mudou(); }
    if (ar.sel) { ar.p1 = p; return desenha(); }
    if (ar.base) {
      cam().px.set(ar.base);
      const c = e.button === 2 ? 0 : st.cor;
      if (ar.ferr === "linha") reta(ar.p0, p, (x, y) => pincel(x, y, (X, Y) => bota(X, Y, c)));
      else if (ar.ferr === "elipse") {
        const x0 = Math.min(p[0], ar.p0[0]), y0 = Math.min(p[1], ar.p0[1]), a = (Math.abs(p[0] - ar.p0[0]) + 1) / 2, b = (Math.abs(p[1] - ar.p0[1]) + 1) / 2;
        for (let y = 0; y < b * 2; y++) for (let x = 0; x < a * 2; x++) if (((x + 0.5 - a) / a) ** 2 + ((y + 0.5 - b) / b) ** 2 <= 1) bota(x0 + x, y0 + y, c);
      } else for (let y = Math.min(p[1], ar.p0[1]); y <= Math.max(p[1], ar.p0[1]); y++) for (let x = Math.min(p[0], ar.p0[0]); x <= Math.max(p[0], ar.p0[0]); x++) bota(x, y, c);
      return mudou();
    }
    traco(ar.ult, p); ar.ult = p; mudou();
  }
  function termina() {
    const a = ar; ar = null;
    if (a && a.sel) { const x0 = lim(Math.min(a.sel[0], a.p1[0]), 0, W() - 1), y0 = lim(Math.min(a.sel[1], a.p1[1]), 0, H() - 1), x1 = lim(Math.max(a.sel[0], a.p1[0]), 0, W() - 1), y1 = lim(Math.max(a.sel[1], a.p1[1]), 0, H() - 1); st.sel = x0 === x1 && y0 === y1 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; return desenha(); }
    if (a) mudou(1);
  }
  function cancela() { const a = ar; ar = null; if (a && !a.sel && !a.mv) volta(st.undo, []); else desenha(); }
  function gota(p) { if (!dentro(p[0], p[1])) return; const c = junto()[p[1] * W() + p[0]]; if (c) { st.cor = c; if (st.ferr === "gota") st.ferr = "lapis"; uiFerr(); uiCor(); } }
  function balde(p) {
    if (!dentro(p[0], p[1])) return;
    const px = cam().px, w = W(), de = px[p[1] * w + p[0]], F = [p];
    if (de === st.cor) return;
    while (F.length) { const [x, y] = F.pop(); if (!dentro(x, y) || !naSel(x, y) || px[y * w + x] !== de) continue; px[y * w + x] = st.cor; F.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  }
  // camada escondida ou trancada não muda
  function livre() { if (!cam().vis) return diz("A camada est\xE1 escondida: mostre antes de desenhar.", 1), false; if (cam().tr) return diz("A camada est\xE1 trancada: toque em TRANCADA para soltar.", 1), false; return true; }
  /** Faz a mudança no quadro aberto ou, com TODOS OS QUADROS ligado, em cada um deles. Chamar depois de guarda(). */
  function cadaQ(fn) {
    if (!st.todos || NQ() < 2 || cam().fx) return fn();
    const f0 = st.F;
    for (st.F = 0; st.F < NQ(); st.F++) { cam().px = cam().px.slice(); fn(); }
    st.F = f0;
  }
  // ---------- seleção ----------
  function recorta(s) { const px = new Uint32Array(s.w * s.h); for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) px[j * s.w + i] = cam().px[(s.y + j) * W() + s.x + i]; return px; }
  function limpaSel() { const px = cam().px; for (let i = 0; i < px.length; i++) if (naSel(i % W(), Math.floor(i / W()))) px[i] = 0; }
  function levanta() { guarda(); const s = st.sel; st.solto = Object.assign({}, s, { px: recorta(s), tirado: 1 }); limpaSel(); st.sel = null; }
  function fixa() { const s = st.solto; if (!s) return; if (!s.tirado) guarda(); cola(cam().px, s); st.solto = null; mudou(1); }
  function copia(corta) {
    if (st.solto) { st.clip = Object.assign({}, st.solto); if (corta) st.solto = null; diz("Copiado."); return mudou(); }
    const s = st.sel || { x: 0, y: 0, w: W(), h: H() };
    st.clip = Object.assign({}, s, { px: recorta(s) });
    if (corta && livre()) { guarda(); limpaSel(); mudou(1); }
    diz(corta ? "Recortado." : "Copiado.");
  }
  function solta(px, w, hh, x, y) { fixa(); st.sel = null; st.solto = { px, w, h: hh, x: x == null ? (W() - w) >> 1 : x, y: y == null ? (H() - hh) >> 1 : y }; st.ferr = "sel"; uiFerr(); mudou(); diz("Arraste para o lugar. Enter ou FIXAR prende."); }
  function colar() { const c = st.clip; if (!c) return diz("Nada copiado ainda.", 1); solta(c.px.slice(), c.w, c.h, lim(c.x, 0, W() - 1), lim(c.y, 0, H() - 1)); }
  function apagaSel() { if (!st.sel || !livre()) return; guarda(); cadaQ(limpaSel); mudou(1); }
  function desloca(dx, dy) { if (!livre()) return; guarda(); if (st.sel) { levanta(); st.undo.pop(); st.solto.x += dx; st.solto.y += dy; return mudou(); } cadaQ(() => { const a = cam().px, b = new Uint32Array(a.length); for (let y = 0; y < H(); y++) for (let x = 0; x < W(); x++) if (dentro(x - dx, y - dy)) b[y * W() + x] = a[(y - dy) * W() + x - dx]; cam().px = b; }); mudou(1); }
  // vira ou gira o que está solto, o selecionado ou o desenho todo (com as marcas)
  function transforma(tipo) {
    const f = (px, w, hh) => { const g = tipo === "gira", nw = g ? hh : w, nh = g ? w : hh, o = new Uint32Array(px.length); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const [X, Y] = tipo === "h" ? [w - 1 - x, y] : tipo === "v" ? [x, hh - 1 - y] : [hh - 1 - y, x]; o[Y * nw + X] = px[y * w + x]; } return [o, nw, nh]; };
    if (st.sel) { if (!livre()) return; levanta(); }
    if (st.solto) { const s = st.solto; [s.px, s.w, s.h] = f(s.px, s.w, s.h); return mudou(); }
    if (tipo === "gira" && (H() > N.LIM.w || W() > N.LIM.h)) return diz("Largo demais para girar: selecione s\xF3 a parte.", 1);
    guarda();
    const w = W(), hh = H(), p = (m) => m && (tipo === "h" ? [w - 1 - m[0], m[1]] : tipo === "v" ? [m[0], hh - 1 - m[1]] : [hh - 1 - m[1], m[0]]);
    st.P.cam.forEach((c) => { c.q = c.q.map((px) => f(px, w, hh)[0]); }); // as marcas são uma só: o desenho vira em todos os quadros
    if (tipo === "gira") { st.P.w = hh; st.P.h = w; }
    for (const [k] of MARCA) st.P[k] = p(st.P[k]);
    cabe(1); mudou(1);
  }
  // contorno de 1 pixel em volta da silhueta
  function contorno() {
    fixa(); if (!livre()) return; guarda();
    let n = 0;
    cadaQ(() => { const a = junto(), w = W(), k = deHex("#050403"), px = cam().px;
    for (let y = 0; y < H(); y++) for (let x = 0; x < w; x++) { if (a[y * w + x]) continue; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = dentro(x + i, y + j) && a[(y + j) * w + x + i]; if (c && c !== k) { px[y * w + x] = k; n++; break; } } } });
    mudou(1); diz(n ? "Contorno posto." : "J\xE1 tem contorno em volta.");
  }
  function redimensiona(w, hh) {
    w = lim(w | 0, 8, N.LIM.w); hh = lim(hh | 0, 8, N.LIM.h);
    fixa(); guarda();
    const ox = (w - W()) >> 1, oy = (hh - H()) >> 1, W0 = W(), H0 = H();
    st.P.cam.forEach((c) => { c.q = c.q.map((px) => { const o = new Uint32Array(w * hh); for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const X = x + ox, Y = y + oy; if (X >= 0 && Y >= 0 && X < w && Y < hh) o[Y * w + X] = px[y * W0 + x]; } return o; }); });
    st.P.w = w; st.P.h = hh;
    for (const [k] of MARCA) if (st.P[k]) st.P[k] = [lim(st.P[k][0] + ox, 0, w - 1), lim(st.P[k][1] + oy, 0, hh - 1)];
    st.sel = null; cabe(1); mudou(1);
  }

  // ---------- desenho do editor ----------
  function desenha() {
    if (!E || !st.on) return;
    const z = st.z || 8, w = W(), hh = H(), x = cx;
    x.imageSmoothingEnabled = false;
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { x.fillStyle = (i + j) & 1 ? "#4b525c" : "#535b66"; x.fillRect(i * z, j * z, z, z); }
    if (st.fant && ARM.corta(st.fant + ".padrao")) { const c = ARM.corta(st.fant + ".padrao"), d = st.P.d, g = ARM.pts[st.fant + ".padrao"].grip; x.globalAlpha = 0.35; x.drawImage(c, (st.P.pega[0] - g[0] * d) * z, (st.P.pega[1] - g[1] * d) * z, c.width * d * z, c.height * d * z); x.globalAlpha = 1; }
    const f = st.toca ? Math.min(st.vF, NQ() - 1) : st.F, vis = () => x.drawImage(pinta(junto(0, f), w, hh), 0, 0, w * z, hh * z);
    if (st.gF) vis();
    // ghost: quanto mais longe do quadro aberto, mais fraco
    if (st.ghost && !st.toca) for (const [n, s, cor] of [[st.gA, -1, "#ff4a4a"], [st.gD, 1, "#4a9bff"]]) for (let k = n; k > 0; k--) {
      const g = f + s * k;
      if (g < 0 || g >= NQ()) continue;
      const c = pinta(junto(0, g), w, hh), y = c.getContext("2d");
      y.globalCompositeOperation = "source-atop"; y.globalAlpha = 0.55; y.fillStyle = cor; y.fillRect(0, 0, w, hh);
      x.globalAlpha = 0.5 / k; x.drawImage(c, 0, 0, w * z, hh * z); x.globalAlpha = 1;
    }
    if (!st.gF) vis();
    if (st.grade && z >= 6) { x.fillStyle = "rgba(0,0,0,.16)"; for (let i = 1; i < w; i++) x.fillRect(i * z, 0, 1, hh * z); for (let j = 1; j < hh; j++) x.fillRect(0, j * z, w * z, 1); x.fillStyle = "rgba(0,0,0,.28)"; for (let i = 8; i < w; i += 8) x.fillRect(i * z, 0, 1, hh * z); for (let j = 8; j < hh; j += 8) x.fillRect(0, j * z, w * z, 1); }
    if (st.marcas && !st.toca) for (const [k, , cor] of MARCA) { const m = st.P[k]; if (!m) continue; x.strokeStyle = "#000"; x.lineWidth = 4; x.strokeRect(m[0] * z + 1, m[1] * z + 1, z - 2, z - 2); x.strokeStyle = cor; x.lineWidth = 2; x.strokeRect(m[0] * z + 1, m[1] * z + 1, z - 2, z - 2); }
    const caixa = (s, c) => { x.setLineDash([4, 3]); x.lineWidth = 1.5; x.strokeStyle = "#000"; x.strokeRect(s.x * z + 1, s.y * z + 1, s.w * z - 2, s.h * z - 2); x.strokeStyle = c; x.lineDashOffset = 3.5; x.strokeRect(s.x * z + 1, s.y * z + 1, s.w * z - 2, s.h * z - 2); x.lineDashOffset = 0; x.setLineDash([]); };
    if (ar && ar.sel) caixa({ x: Math.min(ar.sel[0], ar.p1[0]), y: Math.min(ar.sel[1], ar.p1[1]), w: Math.abs(ar.sel[0] - ar.p1[0]) + 1, h: Math.abs(ar.sel[1] - ar.p1[1]) + 1 }, "#fff");
    else if (st.solto) caixa(st.solto, "#8be04e"); else if (st.sel) caixa(st.sel, "#fff");
    if (st.hov && !ar && !st.toca) { const s = /lapis|pont|borracha|luz|sombra|linha/.test(st.ferr) ? st.tam : 1, o = (s - 1) >> 1; x.strokeStyle = "#fff"; x.lineWidth = 1; x.strokeRect((st.hov[0] - o) * z + 0.5, (st.hov[1] - o) * z + 0.5, s * z - 1, s * z - 1); }
  }
  let miT = 0;
  function mudou(fim) { desenha(); st.previa = null; sujou(); if (fim) { clearTimeout(miT); miT = setTimeout(() => { uiCamadas(); uiUsadas(); uiTamanho(); uiTempo(); }, 60); } }

  // ---------- animação: quadros ----------
  /** Abre um quadro (dá a volta nas pontas). */
  function vaiQ(f) { if (st.toca) toca(0); fixa(); st.F = (f + NQ()) % NQ(); desenha(); uiCamadas(); uiUsadas(); uiTempo(); }
  function maisQ(vazio) {
    if (NQ() >= N.LIM.quadros) return diz("No m\xE1ximo " + N.LIM.quadros + " quadros.", 1);
    if (st.toca) toca(0);
    fixa(); guarda();
    for (const c of st.P.cam) if (!c.fx) c.q.splice(st.F + 1, 0, vazio ? new Uint32Array(W() * H()) : c.px.slice());
    st.P.an.t.splice(st.F + 1, 0, 1); st.P.nq++; st.F++; mudou(1);
    if (NQ() === 2) diz("Quadro 2 criado. Mude alguma coisa nele e aperte TOCAR.");
  }
  function tiraQ() {
    if (NQ() < 2) return diz("Este \xE9 o \xFAnico quadro.", 1);
    if (st.toca) toca(0);
    fixa(); guarda();
    for (const c of st.P.cam) if (!c.fx) c.q.splice(st.F, 1);
    st.P.an.t.splice(st.F, 1); st.P.nq--; st.F = Math.min(st.F, NQ() - 1);
    if (NQ() < 2) st.P.cam.forEach((c) => { c.fx = 0; });
    mudou(1);
  }
  function moveQ(d) {
    const a = st.F, b = a + d;
    if (b < 0 || b >= NQ()) return;
    if (st.toca) toca(0);
    fixa(); guarda();
    for (const L of st.P.cam.filter((c) => !c.fx).map((c) => c.q).concat([st.P.an.t])) [L[a], L[b]] = [L[b], L[a]];
    st.F = b; mudou(1);
  }
  let t0 = 0;
  function toca(on) {
    if (on && NQ() < 2) return diz("Crie outro quadro com + QUADRO, ou use uma ANIMA\xC7\xC3O PRONTA.", 1);
    fixa(); st.toca = on ? 1 : 0; t0 = performance.now(); st.vF = st.F; desenha(); uiTempo();
  }
  function passo(t) {
    const an = st.P.an, n = NQ(), seq = Array.from({ length: n }, (_, i) => i);
    if (an.modo === "vaivem") for (let i = n - 2; i > 0; i--) seq.push(i);
    let tot = 0; const fim = seq.map((i) => tot += an.ms * an.t[i]), f = N.quadroEm({ seq, fim, total: tot }, t - t0);
    if (f === st.vF) return;
    st.vF = f; desenha();
    E.querySelectorAll(".aeQd").forEach((b, i) => b.classList.toggle("on", i === f));
  }
  const MODO = () => branca() ? [["sempre", "SEMPRE"], ["vaivem", "VAI E VOLTA"], ["tiro", "S\xD3 NO GOLPE"]] : [["sempre", "SEMPRE"], ["vaivem", "VAI E VOLTA"], ["tiro", "QUANDO ATIRA"], ["recarga", "QUANDO RECARREGA"]];
  function uiTempo() {
    const B = E && q(".aeTempo");
    if (!B) return;
    B.classList.toggle("fora", !st.tempo);
    const antes = B.querySelector(".aeQs"), rol = antes ? antes.scrollLeft : 0, an = st.P.an;
    if (B.contains(document.activeElement) && document.activeElement.type === "range") return pintaQs();
    B.innerHTML = "";
    if (!st.tempo) return;
    const L = h("div", "aeQs"), C = h("div", "aeAcoes"), g = (...b) => { const d = h("span", "aeGr"); d.append(...b); C.append(d); };
    g(bot(st.toca ? "PARAR" : "TOCAR", () => toca(!st.toca), st.toca ? "on" : "go", "P"), bot("+ QUADRO", () => maisQ(0), "", "Copia o quadro aberto para o seguinte"), bot("+ VAZIO", () => maisQ(1)), bot("APAGAR QUADRO", tiraQ));
    if (NQ() > 1) {
      g(bot("\u25C0", () => moveQ(-1), "", "Mover o quadro para antes"), bot("\u25B6", () => moveQ(1), "", "Mover o quadro para depois"), bot("DURA " + an.t[st.F] + "x", () => { guarda(); an.t[st.F] = an.t[st.F] % 9 + 1; mudou(1); }, an.t[st.F] > 1 ? "on" : "", "Quanto tempo este quadro fica na tela"));
      const m = h("select"); MODO().forEach(([k, n]) => { const o = h("option", "", n); o.value = k; m.append(o); }); m.value = an.modo === "recarga" && branca() ? "tiro" : an.modo; m.setAttribute("aria-label", "Quando a anima\xE7\xE3o toca"); m.onchange = () => { guarda(); st.P.an.modo = m.value; m.blur(); mudou(1); };
      const v = h("input"), r = h("small", "", Math.round(1000 / an.ms) + " por segundo"); v.type = "range"; v.min = 1; v.max = 20; v.value = Math.round(1000 / an.ms); v.title = "Velocidade"; v.setAttribute("aria-label", "Quadros por segundo"); v.oninput = () => { st.P.an.ms = lim(Math.round(1000 / v.value), N.LIM.ms[0], N.LIM.ms[1]); r.textContent = v.value + " por segundo"; st.previa = null; sujou(); }; v.onchange = () => v.blur();
      g(m, v, r);
      g(bot("GHOST", () => { st.ghost = st.ghost ? 0 : 1; desenha(); uiTempo(); }, st.ghost ? "on" : "", "Mostra os quadros vizinhos transparentes (O)"));
      if (st.ghost) g(bot("ANTES " + st.gA, () => { st.gA = (st.gA + 1) % 4; desenha(); uiTempo(); }, "gA", "Quantos quadros de antes (vermelho)"), bot("DEPOIS " + st.gD, () => { st.gD = (st.gD + 1) % 4; desenha(); uiTempo(); }, "gD", "Quantos quadros de depois (azul)"), bot(st.gF ? "NA FRENTE" : "ATR\xC1S", () => { st.gF = st.gF ? 0 : 1; desenha(); uiTempo(); }, "", "Ghost na frente ou atr\xE1s do desenho"));
      g(bot("MEXER EM TODOS", () => { st.todos = st.todos ? 0 : 1; uiTempo(); }, st.todos ? "on" : "", "Trocar cor, contorno, pintura r\xE1pida, empurrar com as setas e apagar sele\xE7\xE3o valem em todos os quadros"));
    }
    B.append(L, C); pintaQs(); L.scrollLeft = rol;
    if (st.tinhaQ !== NQ() > 1) { st.tinhaQ = NQ() > 1; cabe(1); desenha(); } // a linha do tempo cresceu ou encolheu
    const on = L.children[st.F]; if (on && (on.offsetLeft + on.offsetWidth > L.scrollLeft + L.clientWidth || on.offsetLeft < L.scrollLeft)) L.scrollLeft = on.offsetLeft - 20;
  }
  function pintaQs() {
    const L = q(".aeQs"); if (!L) return;
    L.innerHTML = "";
    for (let f = 0; f < NQ(); f++) { const b = bot("", () => vaiQ(f), "aeQd" + (f === (st.toca ? st.vF : st.F) ? " on" : ""), "Quadro " + (f + 1)); b.append(mini(pinta(junto(0, f), W(), H()), 84, 34), h("small", "", (f + 1) + (st.P.an.t[f] > 1 ? " \xB7 " + st.P.an.t[f] + "x" : ""))); L.append(b); }
  }

  // ---------- animação pronta: cria uma camada com o efeito; com seleção, só mexe dentro dela ----------
  const semente = (x, y, k) => { let v = Math.imul(x * 73 + y * 179 + k * 283 + 11, 2654435761) >>> 0; v ^= v >>> 15; return (Math.imul(v, 2246822519) >>> 0) / 4294967296; };
  const claro = (c) => ((c >> 16 & 255) * 0.299 + (c >> 8 & 255) * 0.587 + (c & 255) * 0.114) / 255;
  const PRONTAS = {
    brilho: { n: "BRILHO QUE PASSA", q: 8, ms: 70, modo: "sempre", t: [9, 1, 1, 1, 1, 1, 1, 1], f: (c, x, y, k, B) => { if (!k || claro(c) < 0.09) return 0; const d = Math.abs(x + (B.y1 - y) * 0.6 - B.x0 + 4 - (k - 0.5) / 7 * (B.x1 - B.x0 + (B.y1 - B.y0) * 0.6 + 8)); return d < 1.6 ? tom(c, 4) : d < 3.4 ? tom(c, 2) : 0; } },
    cores: { n: "ARCO-\xCDRIS", q: 8, ms: 110, modo: "sempre", f: (c, x, y, k, B, n) => { const v = hsv(c)[2]; /* 12 cores x 4 tons: cabe na paleta */ return claro(c) < 0.09 ? 0 : deHsv(Math.round((x * 7 + y * 4 - k * 360 / n) / 30) * 30, 0.72, Math.min(1, Math.ceil(v * 4) / 4 * 0.85 + 0.15)); } },
    pulsar: { n: "PULSAR", q: 4, ms: 130, modo: "vaivem", f: (c, x, y, k) => k && claro(c) >= 0.09 ? tom(c, k) : 0 },
    faisca: { n: "FA\xCDSCAS", q: 6, ms: 110, modo: "sempre", f: (c, x, y, k, B, n) => { const v = semente(x, y, 1); if (v > 0.035 || claro(c) < 0.09) return 0; const fase = (Math.floor(semente(x, y, 2) * n) - k + n) % n; return fase === 0 ? 0x1ffffff : fase === 1 ? 0x1ffe9a0 : 0; } },
    energia: { n: "ENERGIA CORRENDO", q: 6, ms: 80, modo: "sempre", f: (c, x, y, k, B, n) => { if (claro(c) < 0.09) return 0; const d = (((x - B.x0) - k * 12 / n) % 12 + 12) % 12, [kk, s] = hsv(st.cor); return d < 2 ? tom(st.cor, 2) : d < 5 ? deHsv(kk, s, Math.max(0.35, hsv(c)[2])) : 0; } }
  };
  function pronta(id) {
    const E0 = PRONTAS[id], P = st.P;
    if (P.cam.length >= 8) return diz("No m\xE1ximo 8 camadas: junte ou apague uma.", 1);
    if (st.toca) toca(0);
    fixa();
    if (!junto(0, 0).some((c) => c)) return diz("Desenhe a arma primeiro.", 1);
    guarda();
    if (NQ() < 2) { // o desenho fica parado em todos os quadros e só a camada do efeito anda
      P.nq = E0.q; P.an = { ms: E0.ms, modo: E0.modo, t: (E0.t || Array(E0.q).fill(1)).slice() };
      P.cam.forEach((c) => { c.fx = 1; });
    }
    const n = NQ(), w = W(), S0 = st.sel, B = { x0: w, y0: H(), x1: 0, y1: 0 }, bases = Array.from({ length: n }, (_, f) => junto(0, f));
    for (const b of bases) b.forEach((c, i) => { const x = i % w, y = Math.floor(i / w); if (c && naSel(x, y)) { B.x0 = Math.min(B.x0, x); B.x1 = Math.max(B.x1, x); B.y0 = Math.min(B.y0, y); B.y1 = Math.max(B.y1, y); } });
    const q0 = bases.map((b, f) => b.map((c, i) => c && naSel(i % w, Math.floor(i / w)) ? E0.f(c, i % w, Math.floor(i / w), f * E0.q / n | 0, B, E0.q) : 0));
    P.cam.push(camNova(E0.n, q0)); st.L = P.cam.length - 1; st.tempo = 1;
    mudou(1); uiFerr(); cabe(1); toca(1);
    diz(S0 ? "Pronto, s\xF3 na parte selecionada. DESFAZER volta." : "Pronto numa camada nova. Selecione uma parte antes para animar s\xF3 ela.");
  }
  function uiProntas() {
    const B = q(".aeProntas"); if (!B) return;
    B.innerHTML = "";
    const g = h("div", "aeBts"); for (const k in PRONTAS) g.append(bot(PRONTAS[k].n, () => { pronta(k); if (innerWidth <= 900 || innerHeight <= 500) aba("desenho"); })); B.append(g);
    B.append(h("p", "aeNota", "Entra numa camada nova: d\xE1 para retocar quadro por quadro. ENERGIA usa a cor escolhida."), bot("ABRIR FOLHA DE QUADROS (PNG)", janFolha));
  }

  // ---------- prévia: o personagem de verdade segurando a arma ----------
  let raf = 0;
  const PV = "aeprev";
  function previa(t) {
    if (!st.on) return;
    raf = requestAnimationFrame(previa);
    if (t - (previa.t || 0) < 33) return;
    previa.t = t;
    if (st.toca) passo(t);
    if (!pv || !pv.isConnected || pv.offsetWidth < 10) return;
    try {
      if (!st.previa) {
        const a = arte();
        if (!a) { st.previa = { vazio: 1 }; }
        else {
          const ar0 = st.P.modo === "arma" ? st.P.arma : { tipo: "fogo", modelo: WEAP[st.P.skin.alvo] && WEAP[st.P.skin.alvo].estudio ? WEAP[st.P.skin.alvo].modelo : st.P.skin.alvo };
          N.tira(PV);
          const o = N.limpaArma({ id: "nprev", nome: "PREVIA", tipo: ar0.tipo, modelo: ar0.modelo, n: ar0.n, arte: a });
          o.id = PV; N.poe(o); if (WEAP[PV]) WEAP[PV].cat = "fora"; if (MELEE[PV]) MELEE[PV].fora = 1;
          st.previa = { branca: ar0.tipo === "branca", kind: WEAP[PV] && WEAP[PV].kind, time: MELEE[PV] && MELEE[PV].time, rate: WEAP[PV] && WEAP[PV].rate, rel: WEAP[PV] && WEAP[PV].rel, an: a.anim && (GUNS[PV] ? GUNS[PV].img : MELEE[PV].mao.im).__an };
        }
      }
      const x = pv.getContext("2d"), w = pv.width, hh = pv.height, p = st.previa, s = t / 1000;
      x.imageSmoothingEnabled = false;
      x.fillStyle = "#39404a"; x.fillRect(0, 0, w, hh); x.fillStyle = "#2a2f37"; x.fillRect(0, hh - 8, w, 8);
      if (p.vazio) return;
      const c = Math.max(0.9, (p.time || 0.4) + 0.6), f = s % c, tiro = Math.max(0.35, p.rate || 0.3, p.an && p.an.modo === "tiro" ? p.an.total / 1000 + 0.4 : 0), g = s % tiro;
      const rm = Math.max(0.6, p.rel || 1), rg = p.an && p.an.modo === "recarga" ? s % (rm + 0.8) : -1, relT = rg >= 0 && rg < rm ? rm - rg : 0;
      const j = { x: 34, y: hh - 8, gy: hh - 8, vx: 0, vy: 0, onGround: true, face: 1, aim: p.branca ? 0 : p.kind === "pistol" ? 0.1 : 0.04, anim: "Idle", at: s * 7, ws: [null, { id: p.branca ? "pistol" : PV, mag: 1, res: 0, rk: "blue" }], cur: p.branca ? 2 : 1, melee: PV, melT: p.branca && f < p.time ? p.time - f : 0, melMax: p.time || 1, relT, relMax: rm, aniT: g * 1000, swapT: 0, kick: !p.branca && !relT && g < 0.08 ? 2 : 0, flashT: 0, land: 0, dead: false, hurtT: 0, armor: 0, maxArmor: 100, preview: 1, perks: {}, nades: {} };
      drawPlayer(x, j);
    } catch (e) { if (!previa.erro) { previa.erro = 1; console.warn("est\xFAdio de armas: pr\xE9via", e); } }
  }

  // ---------- painéis ----------
  const mini = (c, mw, mh) => { const o = h("canvas"); o.width = c.width; o.height = c.height; o.getContext("2d").drawImage(c, 0, 0); const s = Math.min(mw / c.width, mh / c.height), k = s >= 1 ? Math.floor(s) : s; o.style.width = Math.round(c.width * k) + "px"; o.style.height = Math.round(c.height * k) + "px"; return o; };
  function uiFerr() {
    const F = q(".aeFerr"); F.innerHTML = "";
    for (const [k, n, t] of FERR) F.append(bot(n, () => { fixa(); st.ferr = k; uiFerr(); desenha(); }, st.ferr === k ? "on" : "", n + " (" + t + ")"));
    F.append(h("i"));
    for (const [k, n, c] of MARCA) { if (k === "apoio" && st.P.modo === "arma" && st.P.arma.tipo === "branca") continue; const b = bot(n, () => { fixa(); if (k === "apoio" && st.ferr === "marca" && st.marca === k && st.P.apoio) { guarda(); st.P.apoio = null; mudou(1); diz("Sem segunda m\xE3o: a arma \xE9 segurada com uma s\xF3."); st.ferr = "lapis"; return uiFerr(); } st.ferr = "marca"; st.marca = k; st.marcas = 1; uiFerr(); desenha(); diz({ pega: "Toque onde a m\xE3o segura.", apoio: "Toque onde a segunda m\xE3o apoia. Toque no bot\xE3o de novo para tirar.", ponta: "Toque na boca do cano (ou na ponta da l\xE2mina)." }[k]); }, "marca" + (st.ferr === "marca" && st.marca === k ? " on" : "")); b.style.setProperty("--m", c); F.append(b); }
    const A = q(".aeAc0"); A.innerHTML = "";
    const g = (...b) => { const d = h("span", "aeGr"); d.append(...b); A.append(d); };
    g(bot("DESFAZER", () => volta(st.undo, st.redo), "", "Ctrl+Z"), bot("REFAZER", () => volta(st.redo, st.undo), "", "Ctrl+Y"));
    if (/lapis|pont|borracha|linha|luz|sombra/.test(st.ferr)) g(...[1, 2, 3, 4].map((s) => bot(s + "px", () => { st.tam = s; uiFerr(); }, st.tam === s ? "on" : "", "Tamanho do pincel")));
    if (st.ferr === "sel") g(bot("COPIAR", () => copia(0)), bot("COLAR", colar), bot("FIXAR", fixa), bot("APAGAR", () => { if (st.solto) { st.solto = null; mudou(1); } else apagaSel(); }));
    g(bot("ESPELHAR", () => transforma("h")), bot("VIRAR", () => transforma("v")), bot("GIRAR", () => transforma("gira")), bot("CONTORNO", contorno, "", "P\xF5e a linha preta em volta"));
    g(bot("\u2212", () => zoom(-1), "", "Diminuir zoom"), bot("+", () => zoom(1), "", "Aumentar zoom"), bot("CABER", () => { cabe(1); desenha(); }), bot("GRADE", () => { st.grade = !st.grade; uiFerr(); desenha(); }, st.grade ? "on" : ""));
    g(bot("ANIMAR", () => { st.tempo = st.tempo ? 0 : 1; if (st.toca) toca(0); uiFerr(); uiTempo(); cabe(1); desenha(); }, st.tempo ? "on" : "", "Quadros da anima\xE7\xE3o"));
    const mo = st.P.modo === "skin" ? st.P.skin.alvo : st.P.arma.modelo;
    if (!branca() && ARM.q[mo + ".padrao"]) g(bot("GHOST DA ORIGINAL", () => { st.fant = st.fant ? "" : mo; uiFerr(); desenha(); }, st.fant ? "on" : "", "A arma do jogo transparente atr\xE1s, encaixada pela marca M\xC3O"));
    if (st.fant && st.fant !== mo) st.fant = branca() ? "" : mo;
  }
  function uiCor() {
    const C = q(".aeCor"); C.innerHTML = "";
    const L1 = h("div", "aeC1"), at = h("input"); at.type = "color"; at.value = praHex(st.cor); at.title = "Escolher qualquer cor";
    const hx = h("input", "aeHex"); hx.value = praHex(st.cor); hx.maxLength = 7; hx.setAttribute("aria-label", "C\xF3digo da cor");
    at.oninput = () => { st.cor = deHex(at.value); hx.value = at.value; tons(); marcaCor(); };
    hx.onchange = () => { const v = hx.value.trim().replace(/^#?/, "#").toLowerCase(); if (/^#[0-9a-f]{6}$/.test(v)) { st.cor = deHex(v); uiCor(); } else hx.value = praHex(st.cor); };
    const T = h("span", "aeTons"), tons = () => { T.innerHTML = ""; for (let i = -3; i <= 3; i++) T.append(am(i ? tom(st.cor, i) : st.cor, "tom " + i)); };
    const usa = h("span", "aeUsadas");
    L1.append(at, hx, h("small", "", "TONS"), T, h("small", "", "NO DESENHO"), usa);
    const L2 = h("div", "aeRps"), M = ARM.meta.rampas;
    const linha = (n, cs) => { const d = h("div", "aeRp"); d.append(h("small", "", n)); cs.forEach((c) => d.append(am(deHex(c), n))); L2.append(d); };
    RAMPAS.forEach((r) => linha(r[0], r[1]));
    for (const k in M) linha(NOME_RAMPA[k] || k.toUpperCase(), M[k]);
    C.append(L1, L2);
    tons(); uiUsadas(); marcaCor();
  }
  function am(c, dica) { const b = bot("", () => { st.cor = c; if (!/lapis|pont|balde|linha|ret|elipse|troca/.test(st.ferr)) { fixa(); st.ferr = "lapis"; uiFerr(); } uiCor(); }, "aeAm", dica + " " + praHex(c)); b.dataset.c = c; b.style.background = praHex(c); return b; }
  const marcaCor = () => E.querySelectorAll(".aeAm").forEach((b) => b.classList.toggle("on", +b.dataset.c === st.cor));
  function uiUsadas() { const U = q(".aeUsadas"); if (!U) return; const n = new Map(); for (const c of junto(1)) if (c) n.set(c, (n.get(c) || 0) + 1); U.innerHTML = ""; [...n].sort((a, b) => hsv(a[0])[2] - hsv(b[0])[2]).slice(0, 40).forEach((e) => U.append(am(e[0], "usada " + e[1] + "x"))); marcaCor(); }

  // ---------- esquerda: abrir, peças, camadas ----------
  const secao = (n, aberta) => { const d = h("details", "aeSec"); d.open = !!aberta; d.append(h("summary", "", n)); return d; };
  function classes(modo) { const M = ARM.meta.classes, o = []; for (const c in M) o.push([M[c].n, M[c].armas.filter((a) => ARM.q[a + ".padrao"] && WEAP[a] && !(typeof NADES !== "undefined" && NADES[a]) && (modo !== "fabrica" || !WEAP[a].estudio))]); return o; }
  function uiEsq() {
    const L = q(".aeEsq"); L.innerHTML = "";
    const nv = h("div", "aeBts"); nv.append(bot("+ NOVO", janNovo, "go"), bot("ABRIR ARQUIVO", () => q(".aeFile").click(), "", "PNG ou arquivo do est\xFAdio (.json)"));
    L.append(nv);
    const a = secao("MEUS DESENHOS", 1), b = h("div", "aeMeus"); a.append(b); L.append(a);
    const c = secao("CAMADAS", 1), d = h("div", "aeCam"); c.append(d); L.append(c);
    const an = secao("ANIMA\xC7\xC3O PRONTA", 1), ab = h("div", "aeProntas"); an.append(ab); L.append(an);
    const e = secao("PE\xC7AS PARA MONTAR", 0), f = h("div", "aePecas"); e.append(f); e.ontoggle = () => { if (e.open && !f.children.length) uiPecas(); }; L.append(e);
    const g = secao("PINTURA R\xC1PIDA", 0), i = h("div", "aeRap"); g.append(i); g.ontoggle = () => { if (g.open) uiRapida(); }; L.append(g);
    const t = secao("TAMANHO DO QUADRO", 0), u = h("div", "aeTam"); t.append(u); L.append(t);
    uiMeus(); uiCamadas(); uiTamanho(); uiProntas();
  }
  function uiMeus() {
    const B = q(".aeMeus"); if (!B) return;
    B.innerHTML = "";
    const G = guardados(), L = Object.values(G.p).sort((a, b) => b.t - a.t);
    for (const o of L) {
      const r = h("div", "aeIt" + (o.id === st.P.id ? " on" : "")), b = bot("", () => { salvaLocal(); try { carrega(desempacota(guardados().p[o.id])); } catch (e) { diz(e.message, 1); } }, "aeItB");
      try { const P = desempacota(o), px = new Uint32Array(P.w * P.h); P.cam.forEach((c) => { if (c.vis) c.q[0].forEach((v, i) => { if (v) px[i] = v; }); }); b.append(mini(pinta(px, P.w, P.h), 76, 34)); } catch (e) { continue; }
      const t = h("span"); t.append(h("b", "", o.nome), h("small", "", (o.modo === "arma" ? "ARMA NOVA" : "SKIN") + (o.nq > 1 ? " \xB7 " + o.nq + " QUADROS" : ""))); b.append(t);
      const x = bot("\xD7", () => { if (!x.dataset.ok) { x.dataset.ok = 1; x.textContent = "APAGAR?"; setTimeout(() => { if (x.isConnected) { delete x.dataset.ok; x.textContent = "\xD7"; } }, 2500); return; } const g = guardados(); delete g.p[o.id]; try { localStorage.setItem(LS, JSON.stringify(g)); } catch (e) {} if (o.id === st.P.id) { st.sujo = 0; clearTimeout(salvaT); carrega(padrao()); } else uiMeus(); }, "aeXis", "Apagar deste aparelho");
      r.append(b, x); B.append(r);
    }
    if (!L.length) B.append(h("p", "aeNota", "O que voc\xEA desenhar fica guardado aqui sozinho."));
    const S = st.armas.map((o) => ["arma", o]).concat(st.lista.map((o) => ["skin", o]));
    if (S.length) B.append(h("small", "aeSub", "NA CONTA (publicados e rascunhos)"));
    for (const [k, o] of S) {
      const b = bot("", () => { salvaLocal(); k === "arma" ? abreArma(o) : abreSkin(o); }, "aeIt aeItB");
      try { const im = k === "arma" ? N.figuras(N.limpaArte(o.def.arte)).dois : ARM.receita(o.arma, o.receita || {}, 1); if (im) b.append(mini(im, 76, 34)); } catch (e) { continue; }
      const t = h("span"); t.append(h("b", "", k === "arma" ? o.nome : o.n), h("small", "st-" + o.status, (k === "arma" ? "ARMA NOVA" : "SKIN " + ((WEAP[o.arma] || {}).name || o.arma)) + " \xB7 " + { publicado: "NO JOGO", fora: "FORA DE VENDA", rascunho: "RASCUNHO" }[o.status])); b.append(t);
      B.append(b);
    }
  }
  function uiCamadas() {
    const B = q(".aeCam"); if (!B) return;
    B.innerHTML = "";
    const P = st.P;
    for (let i = P.cam.length - 1; i >= 0; i--) {
      const c = P.cam[i], r = h("div", "aeCm" + (i === st.L ? " on" : ""));
      const olho = bot(c.vis ? "VER" : "OFF", (e) => { e.stopPropagation(); fixa(); c.vis = c.vis ? 0 : 1; mudou(1); }, c.vis ? "" : "off", "Mostrar ou esconder (escondida n\xE3o sai no jogo)");
      const n = bot(c.n, () => { fixa(); st.L = i; uiCamadas(); }, "aeCn"); n.prepend(mini(pinta(c.px, P.w, P.h), 40, 18));
      n.ondblclick = () => { const f = h("input"); f.value = c.n; f.maxLength = 24; n.replaceWith(f); f.focus(); f.onblur = () => { c.n = f.value.trim() || c.n; sujou(); uiCamadas(); }; f.onkeydown = (e) => { if (e.key === "Enter") f.blur(); }; };
      const sobe = (d) => { const j = i + d; if (j < 0 || j >= P.cam.length) return; fixa(); guarda(); [P.cam[i], P.cam[j]] = [P.cam[j], P.cam[i]]; st.L = j; mudou(1); };
      r.append(olho, n, bot("\u25B2", () => sobe(1), "", "Subir"), bot("\u25BC", () => sobe(-1), "", "Descer"));
      B.append(r);
      if (i !== st.L) { if (c.tr) n.append(h("small", "", "TRANCADA")); continue; }
      const m = h("div", "aeCmO");
      m.append(bot(c.tr ? "TRANCADA" : "TRANCAR", () => { fixa(); c.tr = c.tr ? 0 : 1; sujou(); uiCamadas(); }, c.tr ? "on" : "", "Trancada n\xE3o muda sem querer"),
        bot("FOR\xC7A " + c.op * 25 + "%", () => { fixa(); guarda(); cam().op = cam().op % 4 + 1; mudou(1); }, c.op < 4 ? "on" : "", "Mistura com as camadas de baixo"));
      if (NQ() > 1) m.append(bot(c.fx ? "IGUAL EM TODOS" : "POR QUADRO", () => {
        fixa(); guarda(); const k = cam(), px = k.px;
        if (k.fx) { k.fx = 0; k.q = Array.from({ length: NQ() }, () => px); } else { k.q = [px]; k.fx = 1; }
        solo(); mudou(1); diz(cam().fx ? "O desenho deste quadro agora vale para todos nesta camada." : "Cada quadro tem o seu desenho nesta camada.");
      }, c.fx ? "on" : "", "Camada com o mesmo desenho em todos os quadros, ou um desenho por quadro"));
      B.append(m);
    }
    const g = h("div", "aeBts");
    g.append(bot("+ CAMADA", () => { if (P.cam.length >= 8) return diz("No m\xE1ximo 8 camadas.", 1); fixa(); guarda(); P.cam.splice(st.L + 1, 0, camNova("Camada " + (P.cam.length + 1))); st.L++; mudou(1); }),
      bot("DUPLICAR", () => { if (P.cam.length >= 8) return diz("No m\xE1ximo 8 camadas.", 1); fixa(); guarda(); const c = cam().clone(); c.n = (c.n + " 2").slice(0, 24); c.tr = 0; P.cam.splice(st.L + 1, 0, c); st.L++; solo(); mudou(1); }),
      bot("JUNTAR", () => { if (!st.L) return diz("N\xE3o tem camada embaixo desta.", 1); fixa(); if (P.cam[st.L].tr || P.cam[st.L - 1].tr) return diz("Solte a camada trancada antes de juntar.", 1); guarda(); const a = P.cam[st.L], b = P.cam[st.L - 1], fx = a.fx && b.fx, k = a.op / 4; b.q = Array.from({ length: fx ? 1 : NQ() }, (_, f) => { const o = b.em(f).slice(); a.em(f).forEach((v, i) => { if (v) o[i] = k < 1 && o[i] ? mescla(o[i], v, k) : v; }); return o; }); b.fx = fx ? 1 : 0; P.cam.splice(st.L, 1); st.L--; mudou(1); }, "", "Junta com a de baixo"),
      bot("APAGAR", () => { fixa(); if (cam().tr) return livre(); guarda(); if (P.cam.length < 2) cam().px.fill(0); else { P.cam.splice(st.L, 1); st.L = Math.max(0, st.L - 1); } mudou(1); }));
    B.append(g);
  }
  // peças: coronha, corpo e cano tirados das armas do jogo e dos sprites extras
  function parte(a, qual) {
    const c = N.figuras(a).cheio, d = a.d, g = a.pega[0], m = a.apoio ? Math.max(g + 4 * d, a.apoio[0] - 3 * d) : Math.round(g + (a.w - g) * 0.45), [x0, x1] = qual === "coronha" ? [0, Math.max(0, g - 2 * d)] : qual === "corpo" ? [Math.max(0, g - 2 * d), m] : qual === "cano" ? [m, a.w] : [0, a.w];
    if (x1 - x0 < 3) return null;
    const [o, x] = N.tela(x1 - x0, a.h); x.drawImage(c, -x0, 0);
    return naEscala(o, d);
  }
  const naEscala = (c, d) => d === st.P.d ? c : d === 1 ? N.dobro(c) : N.metade(c);
  let pecaQ = "cano";
  function uiPecas() {
    const B = q(".aePecas"); if (!B) return;
    B.innerHTML = "";
    const T = h("div", "aeBts"); [["coronha", "CORONHA"], ["corpo", "CORPO"], ["cano", "CANO"], ["tudo", "INTEIRA"]].forEach(([k, n]) => T.append(bot(n, () => { pecaQ = k; uiPecas(); }, pecaQ === k ? "on" : ""))); B.append(T);
    const G = h("div", "aePg"), por = (n, a) => { const c = a && parte(a, pecaQ); if (!c) return; const b = bot("", () => { solta(deCanvas(c), c.width, c.height); if (innerWidth < 900) aba("desenho"); }, "aePc", n); b.append(mini(c, 92, 34), h("small", "", n)); G.append(b); };
    EXTRAS.forEach((e) => { if (pecaQ === "tudo" || !MELEE[e.modelo]) por(e.nome, e.arte); });
    for (const [, L] of classes()) for (const a of L) por(WEAP[a].name, arteDoJogo(a));
    B.append(G);
  }
  // cor por parte (corpo, madeira...) e padrão, como no estúdio antigo; vale na camada atual ou só na seleção
  const RAP = { slots: {}, padrao: "", cores: ["rosa", "ciano"] };
  function uiRapida() {
    const B = q(".aeRap"); if (!B) return;
    B.innerHTML = "";
    const RA = ARM.meta.rampas, sel = (n, v, op, f) => { const l = h("label", "", n), s = h("select"); op.forEach(([k, t]) => { const o = h("option", "", t); o.value = k; s.append(o); }); s.value = v; s.onchange = () => f(s.value); l.append(s); B.append(l); }, R = Object.keys(RA).map((k) => [k, NOME_RAMPA[k] || k.toUpperCase()]);
    [["corpo", "METAL"], ["acento", "MADEIRA E CORONHA"], ["mata", "OLIVA"], ["detalhe", "LARANJA"], ["mira", "VIDRO DA MIRA"]].forEach(([k, n]) => sel(n, RAP.slots[k] || "", [["", "n\xE3o mexer"]].concat(R), (v) => { if (v) RAP.slots[k] = v; else delete RAP.slots[k]; }));
    sel("DESENHO POR CIMA DO METAL", RAP.padrao, [["", "nenhum"], ["camo", "camuflado"], ["grafite", "grafite"], ["listras", "listras"], ["confete", "confete"]], (v) => { RAP.padrao = v; });
    sel("COR 1 DO DESENHO", RAP.cores[0], R, (v) => { RAP.cores[0] = v; }); sel("COR 2 DO DESENHO", RAP.cores[1], R, (v) => { RAP.cores[1] = v; });
    B.append(bot("PINTAR A CAMADA", () => {
      if (!Object.keys(RAP.slots).length && !RAP.padrao) return diz("Escolha uma cor primeiro.", 1);
      fixa(); if (!livre()) return; guarda();
      cadaQ(() => { const [w, hh] = [W(), H()], c = pinta(cam().px, w, hh), x = c.getContext("2d"), id = x.getImageData(0, 0, w, hh);
      ARM.pinta(id.data, w, hh, { slots: RAP.slots, padrao: RAP.padrao ? { tipo: RAP.padrao, em: ["corpo"], cores: RAP.cores } : null }, st.P.modo === "skin" ? st.P.skin.alvo : "", st.P.d, naSel);
      x.putImageData(id, 0, 0); cam().px = deCanvas(c); }); mudou(1); diz("Pintado. DESFAZER volta.");
    }, "go"));
  }
  function uiTamanho() {
    const B = q(".aeTam"); if (!B || B.contains(document.activeElement)) return;
    B.innerHTML = "";
    const a = h("input"), b = h("input"); for (const [i, v, n] of [[a, W(), "LARGURA"], [b, H(), "ALTURA"]]) { i.type = "number"; i.min = 8; i.max = n === "LARGURA" ? N.LIM.w : N.LIM.h; i.value = v; const l = h("label", "", n); l.append(i); B.append(l); }
    B.append(bot("MUDAR", () => { a.blur(); b.blur(); redimensiona(a.value, b.value); uiTamanho(); }), h("p", "aeNota", "At\xE9 " + N.LIM.w + " x " + N.LIM.h + ". O vazio em volta n\xE3o conta."));
  }

  // ---------- direita: prévia e exportar ----------
  function uiDir() {
    const D = q(".aeDir"); D.innerHTML = "";
    pv = h("canvas", "aePv"); pv.width = 116; pv.height = 78;
    D.append(pv);
    const P = st.P, t = h("div", "aeBts aeDens"); t.append(h("small", "", "TAMANHO NA M\xC3O"), bot("INTEIRO", () => dens(1), P.d === 1 ? "on" : "", "1 pixel do desenho = 1 pixel do jogo"), bot("METADE", () => dens(2), P.d === 2 ? "on" : "", "A loja mostra todo o detalhe; na m\xE3o a arma sai com metade do tamanho"));
    D.append(t);
    D.append(h("h4", "", "EXPORTAR COMO"));
    const m = h("div", "aeModo"); m.append(bot("SKIN DE ARMA", () => modo("skin"), P.modo === "skin" ? "on" : ""), bot("ARMA NOVA", () => modo("arma"), P.modo === "arma" ? "on" : "")); D.append(m);
    const F = h("div", "aeForm"); D.append(F);
    (P.modo === "arma" ? formArma : formSkin)(F);
    F.append(bot("\u25B6 TESTAR NO JOGO", testa, "testar"));
    const st0 = P.modo === "arma" ? P.arma : P.skin, B = h("div", "aeBts");
    const pb = bot(st0.status === "publicado" ? "ATUALIZAR NO JOGO" : "PUBLICAR NO JOGO", () => { if (!pb.dataset.ok) { pb.dataset.ok = 1; pb.textContent = "PRA TODOS OS JOGADORES?"; setTimeout(() => { if (pb.isConnected) { delete pb.dataset.ok; pb.textContent = "PUBLICAR NO JOGO"; } }, 3500); return; } envia("publicado"); }, "go");
    B.append(pb);
    if (st0.status === "publicado") B.append(bot("TIRAR DE VENDA", () => envia("fora"), "", "Quem j\xE1 tem continua usando")); else B.append(bot("RASCUNHO NA CONTA", () => envia(st0.status === "fora" ? "fora" : "rascunho"), "", "Guarda na conta para abrir em outro aparelho"));
    if (P.modo === "skin" && P.skin.id && P.skin.status !== "rascunho") B.append(bot("GANHAR A SKIN", ganha, "", "P\xF5e a skin na sua conta"));
    if (st0.status === "rascunho" && (P.modo === "arma" ? P.arma.srv : P.skin.id)) B.append(bot("APAGAR DA CONTA", apagaConta));
    F.append(B);
    D.append(h("h4", "", "ARQUIVO"));
    const A = h("div", "aeBts"); A.append(bot("BAIXAR ARQUIVO", baixaArq, "", "Com camadas e n\xFAmeros: abre de novo aqui"), bot("BAIXAR PNG", () => baixaPng(1)), bot("PNG GRANDE", () => baixaPng(8), "", "8 vezes maior, sem borrar")); if (NQ() > 1) A.append(bot("FOLHA DE QUADROS", baixaFolha, "", "PNG com os quadros lado a lado")); D.append(A);
  }
  function dens(d) { if (st.P.d === d) return; guarda(); st.P.d = d; mudou(1); uiDir(); uiPecas(); }
  function modo(m) { if (st.P.modo === m) return; if (st.toca) toca(0); st.P.modo = m; mudou(1); uiFerr(); uiDir(); }
  const campo = (F, n, el) => { const l = h("label", "", n); l.append(el); F.append(l); return el; };
  const texto = (v, max, f) => { const i = h("input"); i.value = v; i.maxLength = max; i.oninput = () => { f(i.value); sujou(); }; return i; };
  function escolhe(v, grupos, f) { const s = h("select"); for (const [n, L] of grupos) { const g = document.createElement("optgroup"); g.label = n; for (const [k, t] of L) { const o = h("option", "", t); o.value = k; g.append(o); } if (L.length) s.append(g); } s.value = v; s.onchange = () => { f(s.value); st.previa = null; sujou(); }; return s; }
  const titulo = (n) => { st.P.nome = N.nomeLimpo(n) || "SEM NOME"; q(".aeNome").textContent = st.P.nome; };
  function formSkin(F) {
    const s = st.P.skin;
    campo(F, "PARA QUAL ARMA", escolhe(s.alvo, classes().map(([n, L]) => [n, L.map((a) => [a, WEAP[a].name])]), (v) => { s.alvo = v; s.id = null; s.status = "rascunho"; uiDir(); }));
    campo(F, "NOME DA SKIN", texto(s.n, 30, (v) => { s.n = v.toUpperCase(); if (!s.id) s.slug = slug(v); titulo(v); })).placeholder = "EX.: FERRUGEM DO MORRO";
    campo(F, "RARIDADE", escolhe(String(s.r), [["", [["0", "COMUM"], ["1", "RARA"], ["2", "LEND\xC1RIA"]]]], (v) => { s.r = +v; }));
    const p = campo(F, "PRE\xC7O NO ARM\xC1RIO (moedas)", texto(s.preco, 6, (v) => { s.preco = lim(v | 0, 0, 100000); })); p.type = "number";
    F.append(h("p", "aeNota", (s.id ? "J\xE1 na conta. " : "") + "A skin muda s\xF3 o visual. Os acess\xF3rios da arma acompanham as marcas."));
  }
  const dpsDe = (n) => n.dmg * (n.pellets || 1) / (n.rate || n.time);
  function formArma(F) {
    const a = st.P.arma, C = CAMPOS[a.tipo];
    campo(F, "NOME DA ARMA", texto(a.nome, 24, (v) => { a.nome = v.toUpperCase(); titulo(v); })).placeholder = "EX.: GARRUCHA DO MARC\xC3O";
    const br = N.brancas().map((k) => [k, MELEE[k].name]);
    campo(F, "FUNCIONA COMO (som, tiro e jeito de segurar)", escolhe(a.modelo, classes("fabrica").map(([n, L]) => [n, L.map((k) => [k, WEAP[k].name])]).concat([["CORPO A CORPO", br]]), (v) => { const era = a.tipo; Object.assign(a, N.fichaDe(v)); if (a.tipo !== era) { if (a.tipo === "branca") { a.geladeira = 0; st.P.apoio = null; } uiFerr(); desenha(); } uiDir(); }));
    const x = h("p", "aeDps"), conta = () => { const b = N.fichaDe(a.modelo), d = dpsDe(a.n), e = dpsDe(b.n), k = d / e; x.textContent = "DANO POR SEGUNDO " + Math.round(d) + " \xB7 " + (MELEE[a.modelo] || WEAP[a.modelo]).name + " " + Math.round(e); x.classList.toggle("ruim", k > 1.6); if (k > 1.6) x.textContent += " \xB7 bem mais forte que a original"; };
    F.append(x);
    for (const k in C) {
      if (k === "range" && (WEAP[a.modelo] || {}).kind !== "shotgun") continue;
      const [n, mi, ma, ps] = C[k], l = h("label", "aeNum", n), r = h("input"), i = h("input"), exp = ma / Math.max(ps, mi || ps) > 300;
      r.type = "range"; i.type = "number"; i.min = mi; i.max = ma; i.step = ps;
      // faixa larga anda em curva, para o começo não ficar espremido
      const pra = (v) => exp ? Math.sqrt((v - mi) / (ma - mi)) * 1000 : (v - mi) / (ma - mi) * 1000, de = (t) => { t /= 1000; const v = mi + (exp ? t * t : t) * (ma - mi); return Math.round(v / ps) * ps; };
      r.min = 0; r.max = 1000; r.value = pra(a.n[k]); i.value = +a.n[k].toFixed(4);
      r.oninput = () => { a.n[k] = lim(+de(+r.value).toFixed(4), mi, ma); i.value = a.n[k]; conta(); st.previa = null; sujou(); };
      i.oninput = () => { const v = parseFloat(i.value); if (!Number.isFinite(v)) return; a.n[k] = lim(v, mi, ma); r.value = pra(a.n[k]); conta(); st.previa = null; sujou(); };
      i.onblur = () => { i.value = a.n[k]; };
      l.append(r, i); F.append(l);
    }
    conta();
    const p = campo(F, "PRE\xC7O NA LOJA DA PARTIDA (R$)", texto(a.preco, 5, (v) => { a.preco = lim(v | 0, 50, 35000); })); p.type = "number"; p.onblur = () => { p.value = a.preco; };
    const chk = (n, k) => { const l = h("label", "aeChk"), c = h("input"); c.type = "checkbox"; c.checked = !!a[k]; c.onchange = () => { a[k] = c.checked ? 1 : 0; sujou(); }; l.append(c, h("span", "", n)); F.append(l); };
    chk("Vende na loja da partida", "loja");
    if (a.tipo === "fogo") chk("Pode sair na geladeira", "geladeira");
    F.append(bot("VOLTAR OS N\xDAMEROS DO MODELO", () => { a.n = N.fichaDe(a.modelo).n; sujou(); uiDir(); }));
  }

  // ---------- novo ----------
  function fechaJan() { const j = document.getElementById("aeJan"); if (j) j.remove(); }
  function janela(t) { fechaJan(); const j = h("div"); j.id = "aeJan"; const c = h("div", "aeJc"), k = h("div", "aeJt"); k.append(h("b", "", t), bot("FECHAR", fechaJan)); c.append(k); j.append(c); j.onclick = (e) => { if (e.target === j) fechaJan(); }; E.append(j); return c; }
  function comecaCom(a, nome, modelo, branca) {
    salvaLocal();
    const P = deArte(a, { nome, modo: branca ? "arma" : st.P ? st.P.modo : "skin" });
    P.arma = armaNova(modelo);
    if (!branca) P.skin = skinNova(modelo);
    fechaJan(); carrega(P); st.sujo = 1; sujou(); aba("desenho");
  }
  function janNovo() {
    const J = janela("COME\xC7AR DE ONDE?"), g = (t) => { J.append(h("h4", "", t)); const d = h("div", "aePg"); J.append(d); return d; };
    const v = g("DO ZERO"); [["PEQUENA", 32, 24, "quadrada"], ["M\xC9DIA", 56, 24, "smg"], ["GRANDE", 96, 32, "rifle"]].forEach(([n, w, hh, m]) => { const b = bot("", () => { salvaLocal(); fechaJan(); carrega(projeto({ w, h: hh, cam: [camada("Desenho", w, hh)], pega: [w >> 2, hh >> 1], ponta: [w - 4, hh >> 2], apoio: w > 40 ? [Math.round(w * 0.6), hh >> 1] : null, modo: "arma", arma: armaNova(m), skin: skinNova(m) })); aba("desenho"); }, "aePc"); b.append(h("b", "", n), h("small", "", w + " x " + hh)); v.append(b); });
    const poe = (G, n, a, f) => { if (!a) return; const b = bot("", f, "aePc", n); b.append(mini(N.figuras(a).cheio, 120, 40), h("small", "", n)); G.append(b); };
    const e = g("EXTRAS (os 9 sprites)"); EXTRAS.forEach((x) => poe(e, x.nome, x.arte, () => comecaCom(x.arte, x.nome, x.modelo, !!MELEE[x.modelo])));
    for (const [n, L] of classes()) { if (!L.length) continue; const G = g(n); for (const a of L) { const A = arteDoJogo(a); poe(G, WEAP[a].name, A, () => comecaCom(A, WEAP[a].name, WEAP[a].estudio ? WEAP[a].modelo : a)); } }
    const m = g("CORPO A CORPO"); N.brancas().forEach((k) => { const A = arteBranca(k); poe(m, MELEE[k].name, A, () => comecaCom(A, MELEE[k].name, k, 1)); });
  }
  function ajuda() {
    const J = janela("ATALHOS"), t = h("table");
    [["B  E  G  I", "l\xE1pis, borracha, balde, conta-gotas"], ["N  R  C", "linha, ret\xE2ngulo, elipse"], ["D", "pontilhado (um pixel sim, um n\xE3o)"], [",  .", "quadro anterior, quadro seguinte"], ["P", "tocar ou parar a anima\xE7\xE3o"], ["O", "ghost: quadros vizinhos transparentes"], ["L  S", "clarear, escurecer"], ["T", "troca uma cor pela atual na camada toda"], ["M", "selecionar (arraste dentro para mover)"], ["[  ]", "tamanho do pincel"], ["Ctrl+Z / Y", "desfazer, refazer"], ["Ctrl+C / X / V", "copiar, recortar, colar (cola imagem do computador tamb\xE9m)"], ["Enter / Esc", "fixar, cancelar"], ["Setas", "empurra a sele\xE7\xE3o ou a camada"], ["Roda / + \u2212 0", "zoom; espa\xE7o + arrastar move a vista"], ["Bot\xE3o direito", "apaga"], ["Alt + clique", "pega a cor"]].forEach(([a, b]) => { const r = h("tr"); r.append(h("td", "", a), h("td", "", b)); t.append(r); });
    J.append(t);
  }

  // ---------- arquivos ----------
  function baixaBlob(b, nome) { const a = h("a"); a.href = URL.createObjectURL(b); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  const nomeArq = () => "quebrada-z-" + (st.P.modo === "arma" ? "arma-" : "skin-") + (slug(st.P.nome) || "sem-nome");
  function baixaArq() { fixa(); baixaBlob(new Blob([JSON.stringify(empacota(st.P))], { type: "application/json" }), nomeArq() + ".json"); diz("Arquivo baixado. Ele abre de novo em ABRIR ARQUIVO."); }
  function baixaPng(k) { fixa(); const a = arte(); if (!a) return diz("O desenho est\xE1 vazio.", 1); const c = N.figuras(a).cheio, [o, x] = N.tela(c.width * k, c.height * k); x.drawImage(c, 0, 0, o.width, o.height); o.toBlob((b) => baixaBlob(b, nomeArq() + (k > 1 ? "-" + k + "x" : "") + ".png"), "image/png"); }
  function baixaFolha() { fixa(); const a = arte(); if (!a) return diz("O desenho est\xE1 vazio.", 1); const L = N.figuras(a).quadros, [o, x] = N.tela(a.w * L.length, a.h); L.forEach((c, i) => x.drawImage(c, i * a.w, 0)); o.toBlob((b) => baixaBlob(b, nomeArq() + "-" + L.length + "-quadros.png"), "image/png"); }
  // folha de quadros: PNG com os quadros do mesmo tamanho lado a lado vira um desenho novo animado
  function janFolha() {
    const J = janela("FOLHA DE QUADROS"), n = h("input"), f = h("input"), l = h("label", "", "QUANTOS QUADROS LADO A LADO");
    n.type = "number"; n.min = 2; n.max = N.LIM.quadros; n.value = 4; l.append(n); f.type = "file"; f.accept = "image/png,image/*"; f.className = "aeFolha";
    J.append(h("p", "aeNota", "Uma imagem com os quadros em fila, todos da mesma largura. Cada um at\xE9 " + N.LIM.w + " x " + N.LIM.h + "."), l, f);
    f.onchange = () => { const a = f.files[0]; if (a) folha(a, lim(n.value | 0, 2, N.LIM.quadros)); };
  }
  function folha(arq, n) {
    const u = URL.createObjectURL(arq), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(u); diz("N\xE3o consegui abrir a imagem.", 1); };
    im.onload = () => {
      URL.revokeObjectURL(u); fechaJan();
      const w = im.width / n;
      if (w % 1) return diz("A largura da imagem (" + im.width + ") n\xE3o divide por " + n + " quadros iguais.", 1);
      if (w < 4 || im.height < 4 || w > N.LIM.w || im.height > N.LIM.h) return diz("Cada quadro tem " + w + " x " + im.height + ": o m\xE1ximo \xE9 " + N.LIM.w + " x " + N.LIM.h + ".", 1);
      const W2 = lim(w + 8, 24, N.LIM.w), H2 = lim(im.height + 8, 20, N.LIM.h), ox = (W2 - w) >> 1, oy = (H2 - im.height) >> 1, Q = [];
      for (let i = 0; i < n; i++) { const [c, x] = N.tela(W2, H2); x.drawImage(im, i * w, 0, w, im.height, ox, oy, w, im.height); Q.push(deCanvas(c)); }
      if (!Q[0].some((v) => v)) return diz("O primeiro quadro est\xE1 vazio.", 1);
      salvaLocal();
      const P = st.P, dobra = w > 64 ? 2 : 1;
      carrega(projeto({ nome: N.nomeLimpo(arq.name.replace(/\.\w+$/, "").replace(/[_-]+/g, " ")) || "ANIMADA", modo: P.modo, w: W2, h: H2, d: dobra, cam: [new Cam("Desenho", Q)], nq: n, an: { ms: 120, modo: "sempre", t: Array(n).fill(1) }, pega: [ox + Math.round(w * 0.25), oy + (im.height >> 1)], ponta: [ox + w - 1, oy + Math.round(im.height * 0.25)], apoio: w > 40 ? [ox + Math.round(w * 0.6), oy + (im.height >> 1)] : null, skin: skinNova(P.skin.alvo), arma: Object.assign(armaNova(P.arma.modelo)) }));
      st.tempo = 1; uiFerr(); uiTempo(); st.sujo = 1; sujou(); aba("desenho"); diz(n + " quadros abertos. Confira as marcas M\xC3O e PONTA.");
    };
    im.src = u;
  }
  function importa(L) {
    for (const f of L) {
      if (/json$/i.test(f.name) || f.type === "application/json") { if (f.size > 8e6) { diz("Arquivo grande demais.", 1); continue; } f.text().then((t) => { const P = desempacota(JSON.parse(t)); salvaLocal(); if (guardados().p[P.id] && P.id !== st.P.id) P.id = novoId(); carrega(P); st.sujo = 1; sujou(); diz("Arquivo aberto."); }).catch((e) => diz(e instanceof SyntaxError ? "Este arquivo n\xE3o \xE9 do est\xFAdio de armas." : e.message, 1)); }
      else if (/^image\//.test(f.type)) imagem(f, 0);
      else diz("Use uma imagem PNG ou um arquivo do est\xFAdio.", 1);
    }
  }
  // imagem de fora: corta a sobra, acha o tamanho real se ela veio ampliada e entra como desenho novo (ou colada no atual)
  function imagem(f, colada) {
    const u = URL.createObjectURL(f), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(u); diz("N\xE3o consegui abrir a imagem.", 1); };
    im.onload = () => {
      URL.revokeObjectURL(u);
      if (im.width * im.height > 16e6) return diz("Imagem grande demais.", 1);
      let [c, x] = N.tela(im.width, im.height); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data, w = c.width, hh = c.height, v = new Uint32Array(d.buffer), op = (i) => d[i * 4 + 3] >= 128;
      let x0 = w, y0 = hh, x1 = -1, y1 = -1;
      for (let y = 0; y < hh; y++) for (let i = 0; i < w; i++) if (op(y * w + i)) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) return diz("A imagem est\xE1 vazia.", 1);
      // escala: maior passo em que toda troca de cor cai na mesma grade
      const mdc = (a, b) => b ? mdc(b, a % b) : a; let k = 0;
      const cor = (i) => op(i) ? v[i] : 0;
      for (let y = y0; y <= y1 && k !== 1; y++) for (let i = x0 + 1; i <= x1; i++) if (cor(y * w + i) !== cor(y * w + i - 1)) k = mdc(k, i - x0);
      for (let i = x0; i <= x1 && k !== 1; i++) for (let y = y0 + 1; y <= y1; y++) if (cor(y * w + i) !== cor((y - 1) * w + i)) k = mdc(k, y - y0);
      k = Math.max(1, k); k = mdc(k, mdc(x1 - x0 + 1, y1 - y0 + 1));
      let nw = (x1 - x0 + 1) / k, nh = (y1 - y0 + 1) / k, aviso = k > 1 ? "Imagem ampliada " + k + "x: voltei ao tamanho original. " : "";
      const mais = Math.max(nw / (N.LIM.w - 4), nh / (N.LIM.h - 4));
      if (mais > 1) { nw = Math.max(4, Math.floor(nw / mais)); nh = Math.max(4, Math.floor(nh / mais)); aviso = "Imagem maior que o quadro: diminu\xED para " + nw + " x " + nh + ". Confira os detalhes. "; }
      const [o, z] = N.tela(nw, nh); z.drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, nw, nh);
      const px = enxuga(deCanvas(o), N.LIM.cores);
      if (colada) { solta(px, nw, nh); return diz(aviso + "Imagem colada: arraste e fixe."); }
      salvaLocal();
      const F = 8, W2 = lim(nw + F * 2, 24, N.LIM.w), H2 = lim(nh + F * 2, 20, N.LIM.h), ox = (W2 - nw) >> 1, oy = (H2 - nh) >> 1, L = new Uint32Array(W2 * H2);
      for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) L[(j + oy) * W2 + i + ox] = px[j * nw + i];
      const nome = N.nomeLimpo(f.name ? f.name.replace(/\.\w+$/, "").replace(/[_-]+/g, " ") : "") || "IMPORTADA";
      const diag = nw / nh < 1.25; // sprite na diagonal quase sempre é arma branca
      carrega(projeto({ nome, w: W2, h: H2, d: !diag && nw > 33 && nw < 60 ? 1 : 2, cam: [camada("Desenho", W2, H2, L)], modo: "arma", pega: diag ? [ox + Math.round(nw * 0.15), oy + Math.round(nh * 0.82)] : [ox + Math.round(nw * 0.2), oy + Math.round(nh * 0.5)], ponta: diag ? [ox + nw - 3, oy + 2] : [ox + nw - 1, oy + Math.round(nh * 0.2)], apoio: !diag && nw > 36 ? [ox + Math.round(nw * 0.65), oy + Math.round(nh * 0.4)] : null, arma: Object.assign(armaNova(diag ? "taco" : nw > 60 ? "awp" : nw > 36 ? "shotgun" : "quadrada"), { nome }), skin: Object.assign(skinNova(nw > 60 ? "awp" : nw > 36 ? "shotgun" : "quadrada"), { n: nome, slug: slug(nome) }) }));
      st.sujo = 1; sujou(); diz(aviso + "Confira as marcas M\xC3O e PONTA.");
    };
    im.src = u;
  }

  // ---------- conta ----------
  function abreSkin(o) {
    const rc = o.receita || {}, B = arteDoJogo(o.arma);
    let a = rc.arte && N.limpaArte(rc.arte);
    if (!a && B) { const c = ARM.receita(o.arma, rc, 1), px = deCanvas(c, 41), P0 = deArte(B); a = null; const P = projeto({ nome: o.n, modo: "skin", w: P0.w, h: P0.h, d: 1, pega: P0.pega, ponta: P0.ponta, apoio: P0.apoio, cam: [camada("Desenho", P0.w, P0.h)] }), ox = P0.pega[0] - B.pega[0], oy = P0.pega[1] - B.pega[1]; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) P.cam[0].q[0][(y + oy) * P.w + x + ox] = px[y * c.width + x]; return fim(P); }
    if (!a) return diz("N\xE3o consegui abrir essa skin.", 1);
    fim(deArte(a, { nome: o.n, modo: "skin" }));
    function fim(P) { P.skin = { alvo: o.arma, n: o.n, r: o.r | 0, preco: o.preco | 0, slug: o.skin.replace(/^e-/, ""), id: o.id, status: o.status }; if (WEAP[o.arma] && !WEAP[o.arma].estudio) P.arma = armaNova(o.arma); carrega(P); }
  }
  function abreArma(o) {
    const l = N.limpaArma(Object.assign({}, o.def, { id: o.id, nome: o.nome, status: o.status }));
    if (!l) return diz("N\xE3o consegui abrir essa arma.", 1);
    const P = deArte(l.arte, { nome: l.nome, modo: "arma" });
    P.arma = { nome: l.nome, id: l.id, srv: 1, tipo: l.tipo, modelo: l.modelo, preco: l.preco, loja: l.loja, geladeira: l.geladeira, status: l.status, n: l.n };
    if (l.tipo === "fogo") P.skin = skinNova(l.modelo);
    carrega(P);
  }
  function listas() {
    NET.rpc("arm_studio_list", {}).then((l) => { st.lista = Array.isArray(l) ? l : []; uiMeus(); }, (e) => diz(falha(e), 1));
    NET.rpc("arm_weapon_list", {}).then((l) => { st.armas = Array.isArray(l) ? l : []; uiMeus(); }, () => { st.armas = []; });
  }
  function envia(status) {
    fixa();
    const a = arte(), P = st.P;
    if (!a) return diz("O desenho est\xE1 vazio.", 1);
    if (status === "publicado" && !P.cam.every((c) => c.vis)) diz("Aten\xE7\xE3o: camada escondida n\xE3o sai no jogo.");
    if (P.modo === "skin") {
      const s = P.skin;
      if (s.slug.length < 2) return diz("D\xEA um nome para a skin.", 1);
      diz("Enviando...");
      return NET.rpc("arm_studio_save", { p: { arma: s.alvo, slug: s.slug, n: s.n, r: s.r, preco: s.preco, status, receita: { arte: a } } }).then((o) => {
        if (!o || !o.receita || !o.receita.arte) return diz("O banco ainda n\xE3o guarda skin de desenho livre (SQL v29.68). O desenho est\xE1 guardado neste aparelho.", 1);
        s.id = o.id; s.status = o.status; feito(status, "A skin", a.anim && !o.receita.arte.anim);
      }, (e) => diz(falha(e), 1));
    }
    const r = P.arma, nome = N.nomeLimpo(r.nome), id = r.id || idArma(nome);
    if (nome.length < 2 || !/^n[a-z0-9]{2,11}$/.test(id)) return diz("D\xEA um nome para a arma (2 letras ou mais).", 1);
    const l = N.limpaArma(Object.assign({}, r, { id, nome, status, arte: a }));
    if (!l) return diz("Confira o nome e os n\xFAmeros da arma.", 1);
    diz("Enviando...");
    return NET.rpc("arm_weapon_save", { p: { id, nome, status, nova: !r.srv, def: { tipo: l.tipo, modelo: l.modelo, preco: l.preco, loja: l.loja, geladeira: l.geladeira, n: l.n, arte: l.arte } } }).then((o) => { r.id = o.id; r.srv = 1; r.status = o.status; feito(status, "A arma", a.anim && !(o.def && o.def.arte && o.def.arte.anim)); }, (e) => diz(falha(e), 1));
  }
  function feito(status, q0, semAnim) { sfx("buy"); st.sujo = 1; salvaLocal(); uiDir(); listas(); N.baixa(); diz(q0 + (status === "publicado" ? " est\xE1 no jogo, para todos." : status === "fora" ? " saiu de venda. Quem j\xE1 tem continua usando." : " ficou guardada na conta como rascunho.")); if (semAnim) diz(q0 + " foi, mas parada: o banco ainda n\xE3o guarda anima\xE7\xE3o (SQL v29.73). O desenho com os quadros est\xE1 neste aparelho.", 1); }
  function ganha() { NET.rpc("arm_studio_give_me", { p_id: st.P.skin.id }).then((r) => { try { ECO.items = Array.from(new Set((ECO.items || []).concat(r.items || []))); } catch (e) {} sfx("buy"); diz("A skin \xE9 sua: equipe no ARM\xC1RIO."); }, (e) => diz(falha(e), 1)); }
  function apagaConta() { const P = st.P, ok = () => { if (P.modo === "arma") { P.arma.srv = 0; P.arma.id = ""; } else P.skin.id = null; sujou(); uiDir(); listas(); diz("Rascunho apagado da conta. O desenho continua neste aparelho."); }; (P.modo === "arma" ? NET.rpc("arm_weapon_delete", { p_id: P.arma.id }) : NET.rpc("arm_studio_delete", { p_id: P.skin.id })).then(ok, (e) => diz(falha(e), 1)); }

  // ---------- testar: partida de teste do criador de mapas (não vale moeda, XP nem recorde) ----------
  const TESTE = "aeteste";
  function testa() {
    fixa();
    const a = arte(), P = st.P;
    if (!a) return diz("O desenho est\xE1 vazio.", 1);
    st.sujo = 1; salvaLocal();
    const e = document.getElementById("stuScr");
    if (e && !e.classList.contains("hidden")) { document.getElementById("stuX").click(); if (!e.classList.contains("hidden")) return; }
    some();
    try { ARM.fechar && ARM.fechar(); } catch (e) {}
    const arma = P.modo === "arma";
    if (arma) { const l = N.limpaArma(Object.assign({}, P.arma, { id: "nteste", nome: N.nomeLimpo(P.arma.nome) || "ARMA DE TESTE", arte: a })); l.id = TESTE; N.poe(l); }
    const da = () => {
      const p = S.player;
      p.cash = cashMax();
      if (arma) { if (MELEE[TESTE]) { p.melee = TESTE; p.cur = 2; } else { ARM.aplicar(); giveWeapon(TESTE, "blue"); } return; }
      const al = P.skin.alvo, sk = "e-aeteste";
      N.poeSkin(al, sk, { arte: a });
      SAVE.d.wsk = (SAVE.d.wsk || []).concat(ARM.item(al, sk)); (SAVE.d.weq = SAVE.d.weq || {})[al] = sk; // a cópia do save volta quando o teste acaba
      ARM.aplicar(); giveWeapon(al, "blue");
    };
    MAPA.testa(MAPA.limpa(MAPA.comeco()), { volta: () => { N.tira(TESTE); N.monta(); abre(); }, depois: da });
  }

  // ---------- abrir e fechar ----------
  const padrao = () => { const a = arteDoJogo("rifle"); return a ? deArte(a, { nome: "SEM NOME", modo: "skin", skin: skinNova("rifle"), arma: armaNova("rifle") }) : projeto(); };
  function carrega(P) {
    Object.assign(st, { P, L: 0, F: 0, vF: 0, toca: 0, fant: "", undo: [], redo: [], sel: null, solto: null, previa: null, sujo: 0 });
    if (!ARM.q[P.skin.alvo + ".padrao"]) P.skin.alvo = "rifle";
    q(".aeNome").textContent = P.nome;
    uiFerr(); uiCor(); uiEsq(); uiDir(); uiTempo(); cabe(1); desenha(); diz("");
  }
  /** Abre o estúdio. arma: começa uma skin dessa arma (se não tem nada em andamento). */
  function abre(arma) {
    return ARM.admin().then((a) => {
      if (!a) { try { UI.toast("S\xD3 ADMIN ENTRA NO EST\xDADIO", "#ff5a5a"); } catch (e) {} return; }
      if (!ARM.ok) { try { UI.toast("AS ARMAS AINDA EST\xC3O CARREGANDO", "#ffb15a"); } catch (e) {} return; }
      monta();
      st.on = 1; E.classList.remove("hidden"); document.body.classList.add("aeOn");
      aba(st.aba === "meus" ? "desenho" : st.aba);
      const g = guardados();
      let P = null;
      try { P = g.p[g.cur] && desempacota(g.p[g.cur]); } catch (e) {}
      if (!P) { P = padrao(); if (typeof arma === "string" && ARM.q[arma + ".padrao"]) { const A = arteDoJogo(arma); if (A) P = deArte(A, { modo: "skin", skin: skinNova(arma), arma: armaNova(WEAP[arma].estudio ? WEAP[arma].modelo : arma) }); } }
      carrega(P);
      listas();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(previa);
    });
  }
  function some() { fechaJan(); st.on = 0; st.toca = 0; cancelAnimationFrame(raf); N.tira(PV); E.classList.add("hidden"); document.body.classList.remove("aeOn"); }
  function fecha() { fixa(); salvaLocal(); some(); N.monta(); sfx("swap"); }
  ARM.estudio = abre;
  window.AEST = { st, abre, fecha, arte, carrega, deArte, arteDoJogo, arteBranca, desempacota, empacota, envia, testa, modo, EXTRAS, importa, folha, vaiQ, maisQ, tiraQ, moveQ, toca, pronta, junto };
})();
