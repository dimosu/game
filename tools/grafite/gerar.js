// Gera os desenhos dos grafites do criador de mapas (v29.74): letras de cada estilo e figuras, já em pixel art.
//   node tools/grafite/gerar.js <pasta-das-fontes>
// Fontes (licença OFL): pacotes do npm @fontsource/modak, sigmar-one, sedgwick-ave-display, new-rocker e knewave, cada um
// aberto em <pasta>/<nome>/package. Nenhuma fonte vai no jogo: só o desenho das letras, reduzido a pixel.
// Saída: media/grafite/letras.png (alfa = tinta), media/grafite/figuras.png e tools/grafite/atlas.json (onde está cada um).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const F = process.argv[2], RAIZ = path.join(__dirname, '..', '..'), FIG = require('./figuras.js');
// estilo: fonte, altura da maiúscula em px, engorda (px da fonte grande), peso mínimo para acender o pixel
const EST = { bolha: ['modak', 34, 1.5, 0.5], bloco: ['sigmar-one', 30, 0, 0.5], pincel: ['sedgwick-ave-display', 34, 2, 0.4], gotico: ['new-rocker', 32, 3, 0.42], marcador: ['knewave', 30, 0, 0.45] };
const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?&+-ÁÂÃÀÉÊÍÓÔÕÚÇ';
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const css = Object.values(EST).map(([f]) => { const d = path.join(F, f, 'package', 'files'); return `@font-face{font-family:"${f}";src:url(data:font/woff2;base64,${fs.readFileSync(path.join(d, fs.readdirSync(d).find((q) => q === f + '-latin-400-normal.woff2'))).toString('base64')})}`; }).join('');
  await p.setContent(`<style>${css}</style><body></body>`);
  const r = await p.evaluate(async ({ EST, LET, FIG }) => {
    const K = 8, folha = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
    const letras = {}, pecas = [];
    for (const e in EST) {
      const [f, H, gordo, min] = EST[e];
      await document.fonts.load(`100px "${f}"`);
      const [c, x] = folha(900, 900);
      x.font = `100px "${f}"`;
      const cap = x.measureText('H').actualBoundingBoxAscent, px = H * K / cap * 100, G = letras[e] = {};
      for (const ch of LET) {
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 900, 900); x.font = `${px}px "${f}"`; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineWidth = gordo * 2;
        x.fillText(ch, 160, 560); if (gordo) x.strokeText(ch, 160, 560);
        const d = x.getImageData(0, 0, 896, 896).data, N = 112, a = new Uint8Array(N * N);
        let x0 = N, x1 = -1, y0 = N, y1 = -1;
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let v = 0; v < K; v++) for (let u = 0; u < K; u++) s += d[((j * K + v) * 896 + i * K + u) * 4 + 3]; if (s / 255 / K / K > min) { a[j * N + i] = 1; x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } }
        if (x1 < 0) continue;
        pecas.push({ e, ch, a, N, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, base: 70 });
      }
    }
    // letras em prateleiras
    const AW = 1024; let x = 0, y = 0, alt = 0;
    pecas.sort((p, q) => q.h - p.h);
    for (const q of pecas) { if (x + q.w > AW) { x = 0; y += alt + 1; alt = 0; } q.X = x; q.Y = y; x += q.w + 1; alt = Math.max(alt, q.h); }
    const [A, ax] = folha(AW, y + alt), id = ax.createImageData(AW, y + alt);
    for (const q of pecas) { for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) if (q.a[(q.y0 + j) * q.N + q.x0 + i]) id.data[((q.Y + j) * AW + q.X + i) * 4 + 3] = 255; letras[q.e][q.ch] = [q.X, q.Y, q.w, q.h, q.base - q.y0]; }
    ax.putImageData(id, 0, 0);
    // figuras: SVG grande, cada pixel fica com a cor da paleta que mais aparece nele
    const figs = [];
    for (const k in FIG) {
      const g = FIG[k], u = g.h / 112, W = Math.ceil((g.w + 28) * u), H = Math.ceil(124 * u), S = 8;
      const im = new Image();
      im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * S}" height="${H * S}" viewBox="-14 -10 ${W / u} ${H / u}">${g.svg}</svg>`);
      await im.decode();
      const [c, cx] = folha(W * S, H * S); cx.drawImage(im, 0, 0);
      const d = cx.getImageData(0, 0, W * S, H * S).data, pal = [...new Set(g.svg.match(/#[0-9a-f]{6}|#[0-9a-f]{3}\b/g))].map((h) => { if (h.length === 4) h = '#' + [...h.slice(1)].map((q) => q + q).join(''); return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); });
      const [o, ox] = folha(W, H), od = ox.createImageData(W, H); let x0 = W, x1 = 0, y0 = H, y1 = 0;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const v = new Float32Array(pal.length); let n = 0;
        for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) { const q = ((j * S + b) * W * S + i * S + a) * 4; if (d[q + 3] < 128) continue; n++; let m = 0, dm = 1e9; for (let t = 0; t < pal.length; t++) { const e = (pal[t][0] - d[q]) ** 2 + (pal[t][1] - d[q + 1]) ** 2 + (pal[t][2] - d[q + 2]) ** 2; if (e < dm) { dm = e; m = t; } } v[m] += m ? 1 : 1.15; }
        if (n < S * S * 0.45) continue;
        const m = v.indexOf(Math.max(...v)), t = (j * W + i) * 4;
        od.data[t] = pal[m][0]; od.data[t + 1] = pal[m][1]; od.data[t + 2] = pal[m][2]; od.data[t + 3] = 255; x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j);
      }
      ox.putImageData(od, 0, 0);
      figs.push({ k, o, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
    }
    let fx = 0, fy = 0, fa = 0; const fr = {};
    for (const g of figs) { if (fx + g.w > 640) { fx = 0; fy += fa + 1; fa = 0; } fr[g.k] = [fx, fy, g.w, g.h]; fx += g.w + 1; fa = Math.max(fa, g.h); }
    const [B, bx] = folha(640, fy + fa);
    for (const g of figs) bx.drawImage(g.o, g.x0, g.y0, g.w, g.h, ...fr[g.k]);
    return { a: A.toDataURL(), b: B.toDataURL(), letras, fr };
  }, { EST, LET, FIG });
  const D = path.join(RAIZ, 'media', 'grafite');
  fs.mkdirSync(D, { recursive: true });
  for (const [k, n] of [['a', 'letras'], ['b', 'figuras']]) fs.writeFileSync(path.join(D, n + '.png'), Buffer.from(r[k].split(',')[1], 'base64'));
  const nomes = {}; for (const k in FIG) nomes[k] = FIG[k].nome;
  fs.writeFileSync(path.join(__dirname, 'atlas.json'), JSON.stringify({ letras: r.letras, figuras: r.fr, nomes }));
  await b.close();
})();
