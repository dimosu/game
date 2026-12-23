/* ==== ESTÚDIO DE ARMAS v29.68 (núcleo): skin de arma e arma nova feitas no jogo ====
   Só admin cria e publica (o banco decide: studio_is_admin / crm_admins). A tela fica no bloco AEST, no fim do arquivo.
   Um desenho serve para duas coisas:
   - SKIN: receita guardada em arm_skins. A antiga (v29.43) é cor em cima da arte de fábrica; a nova leva a arte inteira em receita.arte.
   - ARMA NOVA: ficha guardada em arm_weapons (arte + números). Entra em WEAP/GUNS (fogo) ou MELEE/ICONS (branca) e a partir daí é uma
     arma como outra qualquer: loja, geladeira, mesa de upgrade, XP, ARMÁRIO e online (a rede manda o id; quem não conhece busca o catálogo).
   arte = { w, h, d, pal: ["#rrggbb"], px: ["linha", ...], pega, ponta, apoio }
     d = 1: 1 pixel do desenho = 1 pixel do jogo. d = 2: o desenho tem o dobro do detalhe (loja mostra inteiro, na mão sai pela metade).
     px: uma letra por pixel (posição na paleta, "." = vazio). pega = mão, ponta = boca do cano ou ponta da lâmina, apoio = segunda mão.
   Tudo que chega de arquivo ou do servidor passa por limpaArte / limpaArma.
   Banco: supabase/migrations/v29_43_estudio_armas.sql e v29_68_arma_nova.sql. */
(function () {
  "use strict";
  const ARM = window.ARM;
  if (!ARM) return;
  const CAT_LS = "qz_arm_cat", ARMAS_LS = "qz_arm_novas";
  const AB = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const clampN = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const tela = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };

  // ---------- cor por grupo de tom (mesma conta de tools/armas/gerar.py) ----------
  function h32() { let x = 2166136261; for (let i = 0; i < arguments.length; i++) x = Math.imul((x ^ arguments[i]) >>> 0, 16777619) >>> 0; return x; }
  function ruido(x, y, esc, sem) {
    const gx = x / esc, gy = y / esc, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const v = (i, j) => (h32(i, j, sem) % 1000) / 1000;
    const a = v(x0, y0) * (1 - fx) + v(x0 + 1, y0) * fx, b = v(x0, y0 + 1) * (1 - fx) + v(x0 + 1, y0 + 1) * fx;
    return a * (1 - fy) + b * fy;
  }
  function rgb2hls(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, l, 0];
    const d = mx - mn, s = l <= 0.5 ? d / (mx + mn) : d / (2 - mx - mn);
    let hh = mx === r ? (g - b) / d : mx === g ? 2 + (b - r) / d : 4 + (r - g) / d;
    hh = (hh / 6) % 1;
    if (hh < 0) hh += 1;
    return [hh, l, s];
  }
  function grupo(r, g, b, ct) {
    const [hh, l, s] = rgb2hls(r, g, b);
    if (l < ct) return null;
    if (s < 0.22 && (hh > 0.6 || s < 0.1)) return "corpo";
    if (hh > 0.3 && hh < 0.6) return "mira";
    if (hh > 0.12 && hh < 0.3 && s > 0.25) return "mata";
    if (s > 0.75 && l > 0.5) return hh > 0.05 ? "detalhe" : "mira";
    if (hh < 0.05 && s > 0.4) return "tijolo";
    return "madeira";
  }
  const lum = (r, g, b) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  /** Pinta por cima de um bloco de pixels RGBA: rampa por grupo de tom e padrão. arma escolhe os ajustes da folha ("" = nenhum). */
  ARM.pinta = function (d, w, hh, rc, arma, esc, pode) {
    const M = ARM.meta, T = M.tons || {};
    const sl = Object.assign({}, rc.slots || {}), sg = (T.segue || {})[arma] || {};
    for (const k in sg) if (!sl[k] && sl[sg[k]]) sl[k] = sl[sg[k]];
    const alvo = { corpo: sl.corpo, madeira: sl.acento || sl.cabo, tijolo: sl.cabo || sl.acento, mata: sl.mata || sl.acento, detalhe: sl.detalhe, mira: sl.mira };
    const nome = { corpo: "corpo", madeira: "acento", tijolo: "acento", mata: "mata", detalhe: "detalhe", mira: "mira" };
    const pad = rc.padrao, em = pad ? pad.em : [], ct = (T.contorno || {})[arma] || 0.09, F = T.faixa || {}, RA = M.rampas;
    for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < w; xx++) {
      const o = (yy * w + xx) * 4;
      if (d[o + 3] <= 40 || pode && !pode(xx, yy)) continue;
      const g = grupo(d[o], d[o + 1], d[o + 2], ct);
      if (!g || !F[g]) continue;
      let rampa = alvo[g];
      const lo = ct >= 0.09 ? F[g][0] : 0, hi = F[g][1];
      let t = (lum(d[o], d[o + 1], d[o + 2]) - lo) / Math.max(1e-6, hi - lo);
      if (g === "detalhe") t = 0.55 + 0.45 * t;
      if (pad && em.indexOf(nome[g]) >= 0) {
        const xs = Math.floor(xx / esc), ys = Math.floor(yy / esc), cs = pad.cores;
        let k = null;
        if (pad.tipo === "camo") { const v = ruido(xs, ys, 3.2, 11); k = v < 0.42 ? null : cs[v < 0.62 ? 0 : 1 % cs.length]; }
        else if (pad.tipo === "grafite") { if (ruido(xs, ys, 2.2, 5) > 0.6) k = cs[h32(xs / 3 | 0, ys / 3 | 0, 9) % cs.length]; }
        else if (pad.tipo === "listras") { const i = Math.floor((xs + ys) / 2) % (cs.length + 1); k = i < cs.length ? cs[i] : null; }
        else if (pad.tipo === "confete") { if (h32(xs, ys, 3) % 9 === 0) { k = cs[h32(xs, ys, 4) % cs.length]; t = 0.85; } }
        rampa = k || rampa || (g === "corpo" ? "polimero" : null);
      }
      if (!rampa || !RA[rampa]) continue;
      const R = RA[rampa], topo = R.length - (t > 0.92 ? 1 : 2), i = Math.min(R.length - 1, Math.max(0, Math.round(t * topo))), cc = hex(R[i]);
      d[o] = cc[0]; d[o + 1] = cc[1]; d[o + 2] = cc[2];
    }
  };

  // ---------- arte livre ----------
  const LIM = { w: 128, h: 64, cores: 62 };
  /** Confere a arte e devolve uma cópia limpa, ou null se não presta. */
  function limpaArte(a) {
    if (!a || typeof a !== "object" || !Array.isArray(a.pal) || !Array.isArray(a.px)) return null;
    const w = a.w | 0, hh = a.h | 0;
    if (w < 4 || w > LIM.w || hh < 4 || hh > LIM.h || a.px.length !== hh || !a.pal.length || a.pal.length > LIM.cores) return null;
    const pal = a.pal.map((c) => String(c).toLowerCase());
    if (pal.some((c) => !/^#[0-9a-f]{6}$/.test(c))) return null;
    let n = 0;
    for (const r of a.px) {
      if (typeof r !== "string" || r.length !== w) return null;
      for (const ch of r) { if (ch === ".") continue; const i = AB.indexOf(ch); if (i < 0 || i >= pal.length) return null; n++; }
    }
    if (n < 6) return null;
    const pt = (p, d) => Array.isArray(p) && p.length === 2 ? [Math.round(clampN(p[0], 0, w - 1, d[0])), Math.round(clampN(p[1], 0, hh - 1, d[1]))] : d;
    return { w, h: hh, d: a.d === 2 ? 2 : 1, pal, px: a.px.slice(), pega: pt(a.pega, [w >> 2, hh >> 1]), ponta: pt(a.ponta, [w - 1, hh >> 2]), apoio: Array.isArray(a.apoio) ? pt(a.apoio, [w >> 1, hh >> 1]) : null };
  }
  function arteCanvas(a) {
    const [c, x] = tela(a.w, a.h), id = x.createImageData(a.w, a.h), d = id.data, P = a.pal.map(hex);
    a.px.forEach((r, y) => { for (let i = 0; i < a.w; i++) if (r[i] !== ".") { const p = P[AB.indexOf(r[i])], o = (y * a.w + i) * 4; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255; } });
    x.putImageData(id, 0, 0);
    return c;
  }
  /** Metade do tamanho sem borrar: em cada bloco de 2x2 fica uma cor que já existe no desenho (a do meio por brilho, sem o contorno). */
  function metade(c) {
    const w = Math.ceil(c.width / 2), hh = Math.ceil(c.height / 2), s = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, [o, x] = tela(w, hh), id = x.createImageData(w, hh);
    for (let y = 0; y < hh; y++) for (let i = 0; i < w; i++) {
      const L = [];
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const X = i * 2 + a, Y = y * 2 + b, q = (Y * c.width + X) * 4;
        if (X < c.width && Y < c.height && s[q + 3] > 40) L.push([lum(s[q], s[q + 1], s[q + 2]), q]);
      }
      if (L.length < 2) continue;
      const claro = L.filter((q) => q[0] > 0.08), U = claro.length >= 2 ? claro : L;
      U.sort((a, b) => a[0] - b[0]);
      const q = U[claro.length >= 2 ? U.length >> 1 : 0][1], k = (y * w + i) * 4;
      id.data[k] = s[q]; id.data[k + 1] = s[q + 1]; id.data[k + 2] = s[q + 2]; id.data[k + 3] = 255;
    }
    x.putImageData(id, 0, 0);
    return o;
  }
  function dobro(c) { const [o, x] = tela(c.width * 2, c.height * 2); x.drawImage(c, 0, 0, o.width, o.height); return o; }
  /** Arte -> { um: tamanho do jogo, dois: o dobro (loja e armário), pt: pontos no tamanho do jogo }. */
  function figuras(a) {
    const c = arteCanvas(a), d = a.d, um = d === 2 ? metade(c) : c;
    let dois = d === 2 ? c : dobro(c);
    if (d === 2 && (c.width & 1 || c.height & 1)) { const [o, x] = tela(um.width * 2, um.height * 2); x.drawImage(c, 0, 0); dois = o; }
    const p = (q) => q && [Math.min(um.width - 1, Math.round(q[0] / d)), Math.min(um.height - 1, Math.round(q[1] / d))];
    return { um, dois, cheio: c, pt: { grip: p(a.pega), muz: p(a.ponta), fore: p(a.apoio) } };
  }
  const FIG = new WeakMap();
  const figurasDe = (rc) => { let f = FIG.get(rc); if (!f) { const a = limpaArte(rc.arte); f = a ? figuras(a) : null; FIG.set(rc, f); } return f; };

  /** Receita da skin -> imagem (esc 1 = na mão, 2 = loja e armário). */
  ARM.receita = function (arma, rc, esc) {
    if (rc.arte) { const f = figurasDe(rc); if (f) return esc === 2 ? f.dois : f.um; }
    const base = ARM.corta(arma + ".padrao" + (esc === 2 ? "@2" : ""));
    if (!base) return null;
    const [c, x] = tela(base.width, base.height);
    x.drawImage(base, 0, 0);
    const id = x.getImageData(0, 0, c.width, c.height), d = id.data;
    ARM.pinta(d, c.width, c.height, rc, arma, esc);
    // pixels pintados à mão (coordenada da arte 1x; "x" apaga)
    for (const k in rc.px || {}) {
      const p = k.split(","), v = rc.px[k];
      for (let j = 0; j < esc; j++) for (let i = 0; i < esc; i++) {
        const X = +p[0] * esc + i, Y = +p[1] * esc + j;
        if (X >= c.width || Y >= c.height) continue;
        const o = (Y * c.width + X) * 4;
        if (v === "x") { d[o + 3] = 0; continue; }
        const cc = hex(v);
        d[o] = cc[0]; d[o + 1] = cc[1]; d[o + 2] = cc[2]; d[o + 3] = 255;
      }
    }
    x.putImageData(id, 0, 0);
    return c;
  };
  // acessório é posicionado na arte de fábrica: na skin de arte livre ele acompanha a boca do cano (cano) ou a mão (resto)
  ARM.accPos = function (m, t, im) {
    const v = im && im.__acc;
    if (!v) return m;
    const q = t === "silenciador" ? v.cano : v.mao, r = Object.assign({}, m, { o: [m.o[0] + q[0], m.o[1] + q[1]] });
    if (m.muz) r.muz = [m.muz[0] + q[0], m.muz[1] + q[1]];
    return r;
  };

  // ---------- arma nova ----------
  const CLASSE = { pistol: "pistolas", smg: "smg", shotgun: "escopetas", rifle: "fuzis", sniper: "precisao" };
  const SEM_MODELO = { deus: 1, rojao: 1 };
  const DE_FABRICA = Object.keys(WEAP), BRANCAS = Object.keys(MELEE).filter((k) => k !== "soco");
  const modelos = () => Object.keys(WEAP).filter((k) => !SEM_MODELO[k] && !WEAP[k].estudio);
  // campo: [nome na tela, menor, maior, passo]
  const CAMPOS = {
    fogo: { dmg: ["Dano por tiro", 1, 1500, 1], rate: ["Segundos entre tiros", 0.03, 3, 0.005], pellets: ["Chumbos por tiro", 1, 16, 1], mag: ["Pente", 1, 500, 1], res: ["Muni\xE7\xE3o reserva", 0, 2000, 1],
      rel: ["Recarga (segundos)", 0.2, 8, 0.1], spread: ["Espalhamento", 0, 0.4, 0.002], pierce: ["Atravessa zumbis", 0, 12, 1], shake: ["Coice na tela", 0, 8, 0.5], range: ["Alcance (px)", 80, 720, 10] },
    branca: { dmg: ["Dano", 10, 1000, 5], reach: ["Alcance", 30, 110, 1], time: ["Segundos por golpe", 0.2, 1.2, 0.01], cleave: ["Zumbis por golpe", 1, 6, 1], knock: ["Empurr\xE3o", 0, 400, 5] }
  };
  const nomeLimpo = (t) => String(t == null ? "" : t).toUpperCase().replace(/[^A-Z0-9\xC0-\xDD .,\-'/+\xBA\xAA!]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
  /** Ficha com os números do modelo (arma do jogo que ela imita). */
  function fichaDe(modelo) {
    const M = MELEE[modelo], W = WEAP[modelo], o = {};
    if (M) { for (const k in CAMPOS.branca) o[k] = M[k]; return { tipo: "branca", modelo, preco: M.price, n: o }; }
    for (const k in CAMPOS.fogo) o[k] = W[k] == null ? (k === "range" ? 720 : 0) : W[k];
    return { tipo: "fogo", modelo, preco: W.price || 3000, n: o };
  }
  function limpaArma(o) {
    if (!o || typeof o !== "object" || !/^n[a-z0-9]{2,11}$/.test(o.id)) return null;
    const branca = o.tipo === "branca", ok = branca ? BRANCAS.indexOf(o.modelo) >= 0 : DE_FABRICA.indexOf(o.modelo) >= 0 && !SEM_MODELO[o.modelo];
    const arte = limpaArte(o.arte), nome = nomeLimpo(o.nome);
    if (!ok || !arte || !nome) return null;
    const base = fichaDe(o.modelo), n = {}, C = CAMPOS[base.tipo], src = o.n && typeof o.n === "object" ? o.n : {};
    for (const k in C) { const v = clampN(src[k], C[k][1], C[k][2], base.n[k]); n[k] = C[k][3] >= 1 ? Math.round(v) : Math.round(v * 1e4) / 1e4; }
    return { id: o.id, nome, tipo: base.tipo, modelo: o.modelo, preco: Math.round(clampN(o.preco, 50, 35000, base.preco)), loja: o.loja ? 1 : 0, geladeira: !branca && o.geladeira ? 1 : 0, n, arte, status: o.status === "publicado" || o.status === "fora" ? o.status : "rascunho" };
  }
  const novas = {}; // id -> ficha limpa
  /** Põe a arma no jogo. Vale na hora, sem recarregar. */
  function poe(o) {
    const f = figuras(o.arte), id = o.id, venda = o.status !== "fora" && o.loja;
    novas[id] = o;
    if (o.tipo === "branca") {
      const M = MELEE[o.modelo], p = f.pt.grip, q = f.pt.muz;
      MELEE[id] = Object.assign({}, M, o.n, { name: o.nome, price: o.preco, icon: id, modelo: o.modelo, estudio: 1, fora: venda ? 0 : 1,
        mao: { im: f.um, pega: p, ang: Math.atan2(q[1] - p[1], q[0] - p[0]), len: Math.max(6, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]))) } });
      ICONS[id] = f.dois;
      SLASH_COL[id] = SLASH_COL[o.modelo];
      return;
    }
    const B = WEAP[o.modelo], W = WEAP[id] = Object.assign({}, o.n, { name: o.nome, slot: B.slot, cat: venda ? (B.cat === "box" ? "special" : B.cat) : "fora", price: o.preco, kind: B.kind, modelo: o.modelo, estudio: 1 });
    if (W.range >= 720) delete W.range;
    if (B.proj) W.proj = B.proj;
    if (B.splash) W.splash = B.splash;
    if (ARM.BASE) delete ARM.BASE[id]; // números de fábrica que o ARMÁRIO usa para somar acessório
    if (MF_KIND[o.modelo]) MF_KIND[id] = MF_KIND[o.modelo];
    const set = new Set(), d = f.um.getContext("2d").getImageData(0, 0, f.um.width, f.um.height).data;
    for (let j = 0; j < f.um.height; j++) for (let i = 0; i < f.um.width; i++) if (d[(j * f.um.width + i) * 4 + 3] > 40) set.add(i + "," + j);
    GUNS[id] = { img: f.um, hd: f.dois, w: f.um.width, h: f.um.height, grip: f.pt.grip, muz: f.pt.muz, fore: f.pt.fore, set, name: o.nome, skin: "padrao" };
    noArmario(id, f, B);
  }
  function noArmario(id, f, B) {
    if (!ARM.ok) return;
    const k = id + ".padrao";
    ARM.q[k] = [0, 0, f.um.width, f.um.height];
    ARM.cut[k] = f.um; ARM.cut[k + "@2"] = f.dois; ARM.pts[k] = f.pt;
    if (ARM.GF) for (const g in ARM.GF) if (g.indexOf(id + ".") === 0) delete ARM.GF[g];
    const L = ARM.meta.classes[CLASSE[B.kind] || "pesadas"].armas;
    if (novas[id].status === "rascunho") return;
    if (L.indexOf(id) < 0) L.push(id);
  }
  function tira(id) {
    delete novas[id]; delete WEAP[id]; delete GUNS[id]; delete MELEE[id]; delete ICONS[id];
    if (ARM.q) { delete ARM.q[id + ".padrao"]; delete ARM.pts[id + ".padrao"]; }
    delete ARM.cut[id + ".padrao"]; delete ARM.cut[id + ".padrao@2"];
    if (ARM.meta) for (const c in ARM.meta.classes) { const L = ARM.meta.classes[c].armas, i = L.indexOf(id); if (i >= 0) L.splice(i, 1); }
  }
  ARM.naGeladeira = () => Object.values(novas).filter((o) => o.geladeira && o.status === "publicado" && WEAP[o.id]).map((o) => o.id);

  // ---------- catálogos publicados ----------
  let catalogo = [], armas = [];
  const emJogo = () => typeof S !== "undefined" && (S.mode === "play" || S.mode === "pause") && !S.attract;
  function usaArmas(lista, daRede) {
    if (!Array.isArray(lista)) return;
    const L = lista.map((o) => { try { return limpaArma(Object.assign({}, o.def, { id: o.id, nome: o.nome, status: o.status })); } catch (e) { return null; } }).filter((o) => o && o.status !== "rascunho");
    if (daRede) try { localStorage.setItem(ARMAS_LS, JSON.stringify(lista)); } catch (e) {}
    armas = L;
    // no meio da partida só entra arma que faltava: os números das que estão em uso não mudam
    for (const o of L) if (!novas[o.id] || !emJogo()) try { poe(o); } catch (e) { console.warn("arma nova", o.id, e); }
  }
  function usa(lista, daRede) {
    if (!Array.isArray(lista)) return;
    catalogo = lista.filter((o) => o && /^wsk_[a-z0-9]+_e-/.test(o.id) && o.receita);
    if (daRede) try { localStorage.setItem(CAT_LS, JSON.stringify(catalogo)); } catch (e) {}
    monta();
  }
  /** Deixa a arte de uma skin pronta para a mão, a loja e o armário. */
  function poeSkin(arma, skin, receita) {
    const k = arma + "." + skin, B = ARM.pts[arma + ".padrao"];
    delete ARM.pts[k];
    if (ARM.GF) delete ARM.GF[k];
    const f = receita.arte && figurasDe(receita);
    ARM.cut[k] = ARM.receita(arma, receita, 1);
    ARM.cut[k + "@2"] = ARM.receita(arma, receita, 2);
    if (!f) return;
    ARM.pts[k] = f.pt;
    const v = (a, b) => a && b ? [a[0] - b[0], a[1] - b[1]] : [0, 0];
    f.um.__acc = f.dois.__acc = { cano: v(f.pt.muz, B.muz), mao: v(f.pt.grip, B.grip) };
  }
  function monta() {
    if (!ARM.ok) return;
    for (const id in novas) if (!ARM.q[id + ".padrao"] && WEAP[id]) noArmario(id, figuras(novas[id].arte), WEAP[id]);
    for (const k in ARM.cut) if (/\.e-/.test(k)) delete ARM.cut[k];
    ARM.est = [];
    for (const o of catalogo) {
      if (!ARM.q[o.arma + ".padrao"]) continue;
      try { poeSkin(o.arma, o.skin, o.receita); } catch (e) { continue; }
      // à venda só se publicada; "fora" continua valendo pra quem já tem
      ARM.est.push({ arma: o.arma, skin: o.skin, n: o.n, r: o.r | 0, preco: o.status === "publicado" ? o.preco | 0 : 0, fora: o.status !== "publicado" });
    }
    ARM.aplicar();
    ARM.repinta && ARM.repinta();
  }
  try { catalogo = JSON.parse(localStorage.getItem(CAT_LS) || "[]"); if (!Array.isArray(catalogo)) catalogo = []; } catch (e) {}
  try { usaArmas(JSON.parse(localStorage.getItem(ARMAS_LS) || "[]"), false); } catch (e) {}
  ARM.onLoad = monta;
  function pub(fn) {
    if (NET.logged) return NET.rpc(fn, {});
    return fetch(NET.URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: NET.KEY, "Content-Type": "application/json" }, body: "{}" }).then((r) => r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)));
  }
  let baixaT = -1e9;
  function baixa() {
    baixaT = performance.now();
    const p = (fn, u) => { try { return pub(fn).then((l) => { u(l, true); }, () => {}); } catch (e) { return Promise.resolve(); } };
    return p("arm_weapon_catalog", usaArmas).then(() => p("arm_catalog", usa));
  }
  setTimeout(baixa, 1500);
  /** Chegou pela rede uma arma ou skin que este aparelho não conhece: busca o catálogo de novo (no máximo a cada 10 s e 4 vezes por nome). */
  const faltou = {};
  ARM.falta = (id) => { if (performance.now() - baixaT < 1e4 || (faltou[id] | 0) >= 4) return; faltou[id] = (faltou[id] | 0) + 1; baixa(); };
  // sala online: confere o catálogo ao entrar, para os dois terem as mesmas armas
  let naSala = false;
  setInterval(() => { let s = false; try { s = ONL.inLobby(); } catch (e) {} if (s && !naSala) baixa(); naSala = s; }, 1000);

  // ---------- quem pode ----------
  let admin = null;
  ARM.admin = () => {
    if (typeof NET === "undefined" || !NET.logged) return Promise.resolve(false);
    if (admin !== null) return Promise.resolve(admin);
    return NET.rpc("studio_is_admin", {}).then((v) => (admin = v === true), () => false);
  };
  ARM.NOVA = { AB, LIM, CAMPOS, limpaArte, limpaArma, nomeLimpo, fichaDe, modelos, brancas: () => BRANCAS.slice(), figuras, metade, dobro, tela, poe, tira, poeSkin, novas, baixa, monta, catalogo: () => catalogo };
})();
