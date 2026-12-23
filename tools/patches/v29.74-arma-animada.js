// v29.74: ESTÚDIO DE ARMAS com animação (só admin): quadros, linha do tempo, ghost, animações prontas, elipse, pontilhado, camada trancada, com força e igual em todos os quadros.
// Skin e arma nova animadas aparecem se mexendo na mão, no chão, na loja, no ARMÁRIO e no parceiro online.
// Troca o núcleo, a tela e o css da v29.68. Uso: node tools/patches/v29.74-arma-animada.js index.html [versão-nova]   (roda depois do v29.73-armas-novas.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.74', DIR = path.join(__dirname, 'v29.74-arma-animada'), ANT = path.join(__dirname, 'v29.68-estudio-armas');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('AEST v29.74')) throw new Error('v29.74 já aplicado');
const le = (d, f) => fs.readFileSync(path.join(d, f), 'utf8').trim();
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };

const extras = JSON.stringify(JSON.parse(le(ANT, 'extras.json'))).replace(/</g, '\\u003c');
const tela = (d) => le(d, 'tela.js').replace('/*EXTRAS*/[]', () => extras);
// a v29.73-armas-novas pôs a linha do `semi` dentro do núcleo; o núcleo novo já vem com ela
const SPL = '    if (B.splash) W.splash = B.splash;';
rep(le(ANT, 'nucleo.js').replace(SPL, () => SPL + '\n    if (B.semi) W.semi = B.semi;'), le(DIR, 'nucleo.js'));
rep(tela(ANT), tela(DIR));
rep(le(ANT, 'estudio.css'), le(DIR, 'estudio.css'));

// acessório em arma animada: a peça entra em cada quadro
rep(`    const c = document.createElement("canvas");
    c.width = x1 - x0; c.height = y1 - y0;
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    x.drawImage(im, -x0, -y0);
    for (const p of pecas) x.drawImage(p.c, p.m.o[0] * esc - x0, p.m.o[1] * esc - y0, p.c.width * esc, p.c.height * esc);
    return CMP[key] =`, `    const monta = (im) => {
      const c = document.createElement("canvas");
      c.width = x1 - x0; c.height = y1 - y0;
      const x = c.getContext("2d");
      x.imageSmoothingEnabled = false;
      x.drawImage(im, -x0, -y0);
      for (const p of pecas) x.drawImage(p.c, p.m.o[0] * esc - x0, p.m.o[1] * esc - y0, p.c.width * esc, p.c.height * esc);
      return c;
    };
    const c = im.__an ? ARM.vivo(im.__an.q.map(monta), im.__an) : monta(im);
    return CMP[key] =`);
// telas em DOM copiam a imagem uma vez: a cópia passa a seguir a animação
rep(`    x.drawImage(im, 0, 0);
    c.style.width = im.width * s + "px";`, `    x.drawImage(im, 0, 0);
    if (ARM.espelha) ARM.espelha(c, im);
    c.style.width = im.width * s + "px";`);
rep(`  x.drawImage(im, 0, 0);
  c.style.width = w2 * s + "px";`, `  x.drawImage(im, 0, 0);
  if (window.ARM && ARM.espelha) ARM.espelha(c, im);
  c.style.width = w2 * s + "px";`);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='O jogo agora recebe armas e skins animadas'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
