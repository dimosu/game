/* ==== TINTA v29.74: troca de cor de qualquer peça do criador ====
   A peça que não nasceu com cor própria é pintada depois de desenhada: acha a família de cor que mais aparece nela (c1) e a
   segunda (c2) e troca só essas, guardando luz, sombra e contorno. A conta é feita sempre no desenho original, então a mesma
   peça troca sempre os mesmos pixels, seja qual for a cor. Também guarda a escrita: letra que ficaria da cor do fundo muda de tom. */
const TINTA = (() => {
  const CORES = ["#c0262a", "#ff6a3a", "#f0a02a", "#ffd84a", "#8ac04a", "#3f7a4e", "#2ab0a0", "#5ab8e8", "#2f6fc0", "#28407a", "#7a3df0", "#b45ac8", "#ff3d8b", "#f4b8c8", "#f2efe6", "#a8aeb6", "#5a5e68", "#23222a", "#8a5a34", "#c9a878"];
  const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; let h = 0; if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l, d]; };
  const rgb = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255); }; return [f(0), f(8), f(4)]; };
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const longe = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  const cinza = (p) => p[3] < 0.09 || p[1] < 0.13;
  /** Separa os pixels nas duas maiores famílias de cor. livre(i) diz quais entram na conta. Devolve { F: família de cada pixel (0 nenhuma), L: luz do meio de cada uma }. */
  function familias(d, n, livre) {
    const V = new Map(), F = new Uint8Array(n), L = [0, 0, 0];
    for (let i = 0; i < n; i++) if (d[i * 4 + 3] > 40 && livre(i)) { const k = d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2], q = V.get(k); if (q) q.n++; else V.set(k, { n: 1, p: hsl(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), f: 0 }); }
    const T = [...V.values()], tinta = (q) => q.p[2] < 0.13; // contorno e buraco não são cor da peça
    for (let k = 1; k < 3; k++) {
      let melhor = null, peso = 0;
      const S = T.filter((q) => !q.f && !tinta(q));
      const testa = (serve, m) => { let s = 0; for (const q of S) if (serve(q)) s += q.n; if (s * m > peso) { peso = s * m; melhor = serve; } };
      for (let h = 0; h < 360; h += 10) testa((q) => !cinza(q.p) && longe(q.p[0], h) <= 24, 1);
      testa((q) => cinza(q.p), 0.75);
      if (!melhor && k === 1) { for (const q of T) if (tinta(q)) { q.f = 1; peso += q.n; } } // peça toda preta
      if (melhor && peso >= 4) for (const q of S) if (melhor(q)) q.f = k;
      const M = T.filter((q) => q.f === k).sort((a, b) => a.p[2] - b.p[2]); let s = 0; const t = M.reduce((a, q) => a + q.n, 0);
      for (const q of M) { s += q.n; if (s >= t / 2) { L[k] = q.p[2]; break; } }
    }
    for (let i = 0; i < n; i++) if (d[i * 4 + 3] > 40 && livre(i)) F[i] = V.get(d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2]).f;
    return { F, L };
  }
  /** Troca a cor na folha c. base: o desenho original; outro: o mesmo desenho com a cor própria mudada (o que difere já tem cor própria e fica de fora). */
  function troca(c, W, H, base, outro, c1, c2) {
    const pega = (x) => x.getImageData(0, 0, W, H).data, B = pega(base), O = outro && pega(outro), n = W * H;
    const { F, L } = familias(B, n, O ? (i) => B[i * 4] === O[i * 4] && B[i * 4 + 1] === O[i * 4 + 1] && B[i * 4 + 2] === O[i * 4 + 2] && B[i * 4 + 3] === O[i * 4 + 3] : () => true);
    const id = c.getImageData(0, 0, W, H), d = id.data, A = [null, c1 && hsl(...hex(c1)), c2 && hsl(...hex(c2))], feito = new Map();
    for (let i = 0; i < n; i++) {
      const f = F[i], a = f && A[f];
      if (!a) continue;
      const k = f * 16777216 + (B[i * 4] << 16 | B[i * 4 + 1] << 8 | B[i * 4 + 2]);
      let q = feito.get(k);
      if (!q) {
        const l0 = Math.min(0.92, Math.max(0.12, a[2])), m = L[f], l = hsl(B[i * 4], B[i * 4 + 1], B[i * 4 + 2])[2];
        // a distância até o tom do meio continua a mesma, encolhida quando bate no branco ou no preto
        const t = l - m, v = t > 0 ? l0 + t * Math.min(1, Math.max(0.35, (0.98 - l0) / Math.max(0.05, 0.98 - m))) : l0 + t * Math.min(1, Math.max(0.35, (l0 - 0.03) / Math.max(0.05, m - 0.03)));
        q = rgb(a[0], a[1], Math.min(0.99, Math.max(0.03, v)));
        feito.set(k, q);
      }
      d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2];
    }
    c.putImageData(id, 0, 0);
  }
  const luz = (r, g, b) => r * 0.3 + g * 0.59 + b * 0.11;
  /** Cor de letra que dá para ler: se a escrita ficaria da cor do que está pintado embaixo, devolve um tom que contrasta. */
  function legivel(c, x, y, w, h, cor) {
    if (/^#[0-9a-f]{3}$/i.test(cor)) cor = cor.replace(/[0-9a-f]/gi, "$&$&");
    if (!/^#[0-9a-f]{6}$/i.test(cor)) return cor;
    const m = c.getTransform(); x = m.a * x + m.e; y = m.d * y + m.f; w *= m.a; h *= m.d;
    x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y));
    const d = c.getImageData(x, y, Math.max(1, Math.round(w)), Math.max(1, Math.round(h))).data; let a = 0, s = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { a++; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; }
    if (!a) return cor;
    s = s.map((v) => v / a);
    const F = luz(...s), L = (k) => Math.abs(luz(...hex(k)) - F), fundo = "#" + s.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    if (L(cor) >= 62) return cor;
    const o = (k) => { const m = /^#[0-9a-f]{6}$/i.test(k) ? k : "#" + k.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, "0")).join(""); return m; };
    const K = [shade(cor, -0.72), shade(cor, 0.6), shade(fundo, -0.75), "#f6efdc", "#1a1418"].map(o);
    return K.find((k) => L(k) >= 95) || K.sort((p, q) => L(q) - L(p))[0];
  }
  return { CORES, troca, legivel, familias };
})();
