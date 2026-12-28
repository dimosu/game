// MANEQUIM: o personagem noir nos menus de sempre (perfil, vestiário, loja, sala, miniaturas de roupa).
// Recebe o visual da conta e pinta o corpo novo no lugar do antigo. Enquanto a arte baixa, o lugar fica vazio e é pintado quando ela chega:
// o personagem antigo não aparece. Só em aparelho sem WebGL2 devolve false.
"use strict";
window.MANEQUIM = (() => {
  const FOLGA = 44, L = 120, H = 178 + FOLGA, PX = 56, PY = 171 + FOLGA, ALTO = 143, CORPO = 62; // o quadro do ateliê: meio, chão e altura do corpo; e a altura do corpo antigo
  const TIPO = { Walk: "anda", Run: "corre", Kick: "chute", JumpUp: "pulo", Melee: "golpe", Hurt: "leva", Dead: "leva", Dodge: "corre" };
  const lig = () => !!(window.PONTE && PONTE.corpo && window.ATELIE && window.ROUPEIRO && ATELIE.lig());
  const FILA = new Map(); let rel = 0;
  /** true enquanto o personagem novo ainda baixa. f roda quando ele chegar; a mesma chave guarda só o último pedido */
  function vem(f, k = f) { if (lig() || !window.PONTE || PONTE.erro > 3 && !PONTE.caiu && !PONTE.corpo) return false; if (f) FILA.set(k, f); if (!rel) rel = setInterval(() => { if (!lig()) return; clearInterval(rel); rel = 0; const L = [...FILA.values()]; FILA.clear(); for (const q of L) try { q(); } catch (e) { console.warn("boneco", e); } }, 150); return true; }
  const AP = new Map(); /** eu = 1: é o próprio jogador, com o corpo de MEU PERSONAGEM */ function visual(look, eq, tint, eu) { const k = JSON.stringify([look, eq, tint]) + (eu ? ROUPEIRO.vez() : ""); let a = AP.get(k); if (!a) { a = ATELIE.limpa(eu ? ROUPEIRO.meu(look, eq, tint) : ROUPEIRO.converte(look, eq, tint)); a.k = undefined; if (AP.size > 200) AP.clear(); AP.set(k, a); } return a; }
  const Q = new Map(); /** quadro pronto numa tela, guardado: andar e correr têm 24 passos */
  function tela(ap, tipo, t) { const n = tipo === "para" ? Math.round(t * 6) % 21 : Math.round(t * 24) % 24, k = JSON.stringify(ap) + tipo + n; let c = Q.get(k); if (c) return c; const im = ATELIE.quadro(ap, tipo, tipo === "para" ? n / 6 : n / 24 / .95, null, FOLGA); for (let i = 3; i < im.data.length; i += 4) if (im.data[i]) im.data[i] = 255; c = document.createElement("canvas"); c.width = L; c.height = H; c.getContext("2d").putImageData(im, 0, 0); if (Q.size > 160) Q.clear(); Q.set(k, c); return c; }
  /** pinta em x com o pé em (cx, by). s = quantos pontos da tela valem um ponto do corpo antigo */
  function pinta(x, cx, by, s, look, eq, tint, o = {}) {
    if (vem(() => pinta(x, cx, by, s, look, eq, tint, o), x.canvas)) return true; if (!lig()) return false; try { const tipo = TIPO[o.anim] || "para", c = tela(visual(look, eq, tint, o.eu), tipo, o.t == null ? 0 : o.t), k = s * CORPO / ALTO; x.save(); x.imageSmoothingEnabled = k < 1; x.imageSmoothingQuality = "high"; x.translate(Math.round(cx), Math.round(by)); if (o.face < 0) x.scale(-1, 1); x.drawImage(c, -PX * k, -PY * k, L * k, H * k); x.restore(); return true; } catch (e) { console.warn("boneco", e); return false; }
  }
  /** no lugar do LOOK.drawPreview. A tela ganha mais pontos (o tamanho na página vem do CSS) */
  function previa(cv, o, d) {
    if (vem(() => previa(cv, o, d), cv)) return true; if (!lig()) return false; const w = cv._w || (cv._w = cv.width), h = cv._h || (cv._h = cv.height), n = o.hd || 3, x = cv.getContext("2d"); if (cv.width !== w * n) { cv.width = w * n; cv.height = h * n; } x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
    const sc = (o.scale || 1) * n, cx = cv.width / 2, by = cv.height - 4 * sc, a = o.anim; if (o.floor !== false) { x.fillStyle = "#0006"; x.beginPath(); x.ellipse(cx, by, 17 * sc, 2.2 * sc, 0, 0, 7); x.fill(); }
    return pinta(x, cx, by - (o.jy || 0) * sc, sc, o.look || d.look, o.eq || d.eq, o.tint !== undefined ? o.tint : o.eq ? null : d.tint, { eu: 1, anim: a, face: o.face, t: o.frame != null && /Kick|Melee|Hurt|Jump|Dead/.test(a) ? o.frame / ((typeof RIG_ANIMS !== "undefined" && RIG_ANIMS[a] || {}).n || 6) : a && a !== "Idle" ? performance.now() / (a === "Run" ? 620 : 1050) % 1 : performance.now() / 1000 % 3.5 });
  }
  /** retrato: cabeça e ombros */
  function rosto(cv, look, eq, tint) { if (vem(() => rosto(cv, look, eq, tint), cv)) return true; if (!lig()) return false; const w = cv._w || (cv._w = cv.width), n = 3; cv.width = cv.height = w * n; const x = cv.getContext("2d"), s = w * n / 40; return pinta(x, w * n * .5, w * n + 26 * s, s * 1.05, look, eq, tint, { eu: look === SAVE.d.look }); }
  // ---------- de perto: a parte do corpo onde a peça fica ----------
  // lugar da peça -> [meio x, meio y, largura, altura] no quadro do ateliê
  const PERTO = { hat: [59, 34, 62, 66], face: [61, 40, 48, 48], front: [57, 66, 60, 60], chest: [56, 74, 66, 72], back: [52, 80, 100, 120], belt: [56, 98, 54, 50], legs: [56, 126, 62, 92], feet: [59, 156, 52, 40], ear: [55, 38, 42, 42], hand: [55, 108, 48, 46], elbow: [57, 87, 56, 52], knee: [58, 142, 54, 54], sock: [58, 150, 52, 50], tudo: [56, 92, 92, 170] };
  /** pinta o próprio jogador em cv chegando perto de `lugar`. O tamanho do desenho sai do tamanho na página */
  function perto(cv, look, eq, tint, lugar, face) {
    if (vem(() => perto(cv, look, eq, tint, lugar, face), cv)) return true; if (!lig()) return false; const e = Math.min(2, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * e), h = Math.round(cv.clientHeight * e); if (!w || !h) return false; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const q = PERTO[lugar] || PERTO.tudo, z = cv._z || (cv._z = q.slice()), a = typeof fxReduced === "function" && fxReduced() ? 1 : .2; for (let i = 0; i < 4; i++) z[i] = Math.abs(q[i] - z[i]) < .2 ? q[i] : z[i] + (q[i] - z[i]) * a;
    const x = cv.getContext("2d"), k = Math.min(w / z[2], h / z[3]); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = k < 1; x.translate(w / 2, h / 2); if (face < 0) x.scale(-1, 1); x.drawImage(tela(visual(look, eq, tint, 1), "para", performance.now() / 1000 % 3.5), -z[0] * k, -(z[1] + FOLGA) * k, L * k, H * k); return true;
  }
  // ---------- miniatura: manequim escuro e só a peça acesa ----------
  const MANQ = { chest: "camiseta_preta", legs: "jeans_escuro" }, TH = 192, MC = new Map();
  function mini(cv, keys, o) {
    if (vem(() => mini(cv, keys, o), cv)) return true; if (!lig()) return false; const I = LOOK.ITEMS, look = Object.assign({}, SAVE.d.look, o.look), k = JSON.stringify([look, keys, !!o.full]) + ROUPEIRO.vez(); let c = MC.get(k);
    if (!c) {
      const eq0 = {}, eq1 = {}, meia = keys.length === 1 && I[keys[0]] && I[keys[0]].spot === "sock", MAN = meia ? { ...MANQ, legs: "bermuda" } : MANQ; for (const s of ["chest", "legs"]) if (I[MAN[s]]) eq0[I[MAN[s]].slot] = eq1[I[MAN[s]].slot] = MAN[s]; for (const q of keys) if (I[q] && eq0[I[q].slot] === q) delete eq0[I[q].slot]; /* a própria roupa do manequim: compara com ele sem ela, senão nada acende */ let n = 0; for (const q of keys) if (I[q]) eq1[I[q].slot === "acc" ? "a" + n++ : I[q].slot] = q; const peca = keys.length && !o.full, a = ATELIE.quadro(visual(look, eq0, null, 1), "para", 0, null, FOLGA).data, im = ATELIE.quadro(visual(look, eq1, null, 1), "para", 0, null, FOLGA), b = im.data;
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const m = new Uint8Array(L * H); for (let i = 0; i < m.length; i++) { const j = i * 4, muda = b[j + 3] && (!a[j + 3] || a[j] !== b[j] || a[j + 1] !== b[j + 1] || a[j + 2] !== b[j + 2]); if (peca ? muda : b[j + 3]) { m[i] = 1; const X = i % L, Y = i / L | 0; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } }
      /* óculos, brinco, boné: entra o rosto (ou o pescoço) em volta, para dar para ver onde a peça fica */
      const j1 = peca && keys.length === 1 && I[keys[0]] && LOOK.RSLOT(I[keys[0]]), z = /^(hat|face|front|belt|ear|hand|elbow|knee|sock)$/.test(j1) && x1 >= 0 && PERTO[j1]; if (z) { x0 = Math.min(x0, z[0] - z[2] * .42); x1 = Math.max(x1, z[0] + z[2] * .42); y0 = Math.min(y0, z[1] + FOLGA - z[3] * .42); y1 = Math.max(y1, z[1] + FOLGA + z[3] * .42); }
      if (peca && keys.length === 1 && LOOK.isFan(keys[0])) { y1 = Math.min(y1, y0 + 78); } /* fantasia: da cabeça à cintura, senão fica pequena demais */
      if (x1 < 0) { x0 = 20; x1 = 92; y0 = 28 + FOLGA; y1 = PY; } for (let i = 0; i < m.length; i++) { const j = i * 4; if (!b[j + 3]) continue; b[j + 3] = 255; if (peca && !m[i]) { const l = (b[j] * .3 + b[j + 1] * .59 + b[j + 2] * .11) * .4 + 44; b[j] = b[j + 1] = l; b[j + 2] = l * 1.06; } }
      const t = document.createElement("canvas"); t.width = L; t.height = H; t.getContext("2d").putImageData(im, 0, 0); const lado = Math.max(x1 - x0, y1 - y0) + 12, e0 = TH / lado, e = e0 > 1 ? Math.min(4, Math.floor(e0 * 2) / 2) : e0; c = document.createElement("canvas"); c.width = c.height = TH; const x = c.getContext("2d"); x.imageSmoothingEnabled = e < 1; x.imageSmoothingQuality = "high";
      const au = keys.length === 1 && I[keys[0]] ? I[keys[0]].rar | 0 : 0; if (au >= 2) { const g = x.createRadialGradient(TH / 2, TH / 2, 8, TH / 2, TH / 2, TH * .5); g.addColorStop(0, au === 4 ? "#d9b45a55" : au === 3 ? "#a8763a40" : "#6d86a033"); g.addColorStop(1, "#0000"); x.fillStyle = g; x.fillRect(0, 0, TH, TH); }
      x.drawImage(t, Math.round(TH / 2 - (x0 + x1 + 1) / 2 * e), Math.round(TH / 2 - (y0 + y1 + 1) / 2 * e), L * e, H * e); if (MC.size > 150) { for (const v of MC.values()) v.width = v.height = 0; MC.clear(); } /* 150 miniaturas = 22 MB; 700 passavam de 100 e o iPhone parava de desenhar */ MC.set(k, c);
    }
    cv.width = cv.height = TH; cv.getContext("2d").drawImage(c, 0, 0); return true;
  }
  /** peça do estúdio nova ou redesenhada: os quadros guardados não valem mais */
  const esvazia = () => { AP.clear(); Q.clear(); MC.clear(); };
  return { esvazia, lig, vem, pinta, previa, perto, rosto, mini, visual, tela };
})();
