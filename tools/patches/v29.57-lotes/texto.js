/* ==== CEN v29.57: texto que sempre cabe. A peça cresce com a escrita; onde o tamanho é fixo a letra encolhe e quebra em duas linhas. ==== */
(() => {
  // letra miúda 3x5: cada glifo são 5 linhas de 3 bits
  const G = {}, L = "A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 M57755 N65555 O25552 P65644 Q25573 R65655 S34216 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247 025552 126227 261247 361216 455711 574616 634652 771222 825252 925316 -00700 +02720 .00002 ,00024 !22202 ?61202 :02020 /11244 $36236 %51245 &25256 '22000 (24442 )21112 #57575";
  for (const q of L.split(" ")) G[q[0]] = [...q.slice(1)].map(Number);
  const limpo = (s) => s.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const miW = (s) => limpo(s).length * 4 - 1;
  const mi = (c, s, x, y, cor) => { for (const ch of limpo(s)) { const g = G[ch]; if (g) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j] & 4 >> i) P.r(c, x + i, y + j, 1, 1, cor); x += 4; } };
  /** Quebra em linhas de até w px sem partir palavra; larg mede o texto. */
  const linhas = (s, w, larg = textW) => { const o = []; for (const p of s.split(/\s+/).filter(Boolean)) { const u = o.length ? o[o.length - 1] + " " + p : ""; if (u && larg(u) <= w) o[o.length - 1] = u; else o.push(p); } return o.length ? o : [""]; };
  /** Corta o que passar de w. Só acontece com texto mais comprido que o limite da peça. */
  const corta = (s, w) => { while (s.length > 1 && miW(s) > w) s = s.slice(0, -1); return s; };
  /** Texto centrado em cx, com 7 px de altura a partir de y, que nunca passa de w: normal, miúdo ou miúdo em duas linhas. */
  function cabe(c, s, cx, y, w, cor, som) {
    const poe = (t, yy) => { const x = Math.round(cx - miW(t) / 2); if (som) mi(c, t, x + 1, yy + 1, som); mi(c, t, x, yy, cor); };
    if (miW(s) <= w) return poe(s, y + 1);
    let [a, ...b] = linhas(s, w, miW);
    b = b.join(" ");
    if (!b) { const n = Math.floor((w + 1) / 4); b = a.slice(n); a = a.slice(0, n); }
    poe(corta(a, w), y - 2); poe(corta(b, w), y + 4);
  }
  /** Largura que a peça precisa ter para o texto caber no tamanho normal. */
  const cresce = (it, D) => D.txt != null && D.w && it.txt ? Math.max(it.w, textW(it.txt) + (D.folga == null ? 22 : D.folga)) : it.w;
  window.TXT = { mi, miW, linhas, cabe, cresce };

  // ---------------------------------------------------------------- peças antigas de tamanho fixo que a escrita vazava
  const poe = (id, fn, o) => Object.assign(MAPA.O[id], { fn }, o);
  poe("lousa", (c, R, x, y, it) => { const L = linhas(it.txt, 150), w = Math.max(66, ...L.map((l) => textW(l) + 7)); chalkMenu(c, x, y, w, Math.max(32, 6 + L.length * 9), L); });
  poe("cartaz", (c, R, x, y, it) => { const L = linhas(it.txt, 84), w = Math.max(30, ...L.map((l) => textW(l) + 5)), k = [it.cor, shade(it.cor, -0.6), "#fff", shade(it.cor, 0.3)]; poster2(c, R, x, y, w, Math.max(42, Math.round(w * 0.8)) + (L.length - 1) * 9, L[0], k); L.slice(1).forEach((l, i) => T(c, l, x + 2, y + 11 + i * 9, k[2])); });
})();
