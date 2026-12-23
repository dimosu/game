// v29.95: fontes novas do jogo (letreiro, números do placar e números dos textos) e troca de rodada pintada de spray.
// Roda depois da v29.92 (horda no online). Uso: node tools/patches/v29.95-fontes.js index.html [versão-nova]
// As fontes saem de tools/fontes/gerar.py.
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.95', D = path.join(__dirname, 'v29.95-fontes');
let s = fs.readFileSync(F, 'utf8');
const le = (f) => fs.readFileSync(path.join(D, f), 'utf8');
const rep = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`esperava 1 ocorrência, achei ${n}: ${a.slice(0, 80)}`);
  s = s.replace(a, () => b);
};
if (s.includes('window.LETRA =')) throw new Error('as fontes novas já estão neste index.html');
const ALG = 'unicode-range:U+30-39';
// a gótica (GothicByte) e a Oxygene saem do jogo
rep("@font-face{font-family:'GothicByte';src:url(media/a/888e3024e8c3.ttf) format('truetype');font-display:swap}\n@font-face{font-family:'Oxygene';src:url(media/a/7f019269c826.ttf) format('truetype');font-display:swap}\n",
  `@font-face{font-family:'Quebrada Letreiro';src:url(media/fontes/letreiro.ttf) format('truetype');font-display:swap}
@font-face{font-family:'Quebrada Placar';src:url(media/fontes/placar.ttf) format('truetype');font-display:swap}
/* só os algarismos: trocam os da Yoster e os da Pixelzone no jogo inteiro */
@font-face{font-family:'Yoster';src:url(media/fontes/yoster-num.ttf) format('truetype');font-display:swap;${ALG}}
@font-face{font-family:'Pixelzone';size-adjust:150%;src:url(media/fontes/pixelzone-num.ttf) format('truetype');font-display:swap;${ALG}}
`);
rep('native pixel sizes: Pixelzone 16, Yoster Island 12, GothicByte 16; Oxygene 1 is an outline font (HUD digits only).',
  'native pixel sizes: Pixelzone 16, Yoster Island 12, Quebrada Letreiro 16 (titles, caps only), Quebrada Placar 16 (HUD digits). Source: tools/fontes.');
rep("--fg:'GothicByte','Pixelzone',monospace;--fo:'Oxygene','Yoster','Pixelzone',monospace", "--fg:'Quebrada Letreiro','Pixelzone',monospace;--fo:'Quebrada Placar','Yoster','Pixelzone',monospace");
rep('  hudDigitsFont: "Oxygene"\n  // switch to \'Yoster\' if the game is ever monetised (Oxygene 1 is non-commercial)\n', '  hudDigitsFont: "Quebrada Placar"\n');
rep('#over .overT{font-size:28px;', '#over .overT{font-size:32px;');
// a letra nova tem todos os acentos: título não precisa mais virar minúscula
rep('  return /[ÁÀÂÃÉÊÍÓÔÕÚÇ]/.test(t) ? t.toLowerCase() : t;', '  return String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);');
rep('      $("banner").innerHTML = `<div class="big rIn">${gtx("ONDA " + n2)}</div>${sub ? `<div class="sub">${sub}</div>` : ""}`;', '      LETRA.onda(n2, sub);');
rep('<div class="big toast" style=', '<div class="big toast${String(t).length > 18 ? " lt2" : ""}" style=');
rep('$("shutter").querySelector(".sTxt").innerHTML = S.round ? `FIM DA ONDA ${S.round}<small>LOJA DA QUEBRADA \\xB7 ABERTA</small>` : `LOJA DA QUEBRADA<small>ABRE ANTES DA 1\\xAA ONDA</small>`;',
  'S.round ? LETRA.porta([["FIM DA ONDA ", "osso"], [String(S.round), "verde"]], "LOJA DA QUEBRADA \\xB7 ABERTA") : LETRA.porta([["LOJA DA QUEBRADA", "ouro"]], "ABRE ANTES DA PRIMEIRA ONDA");');
rep('$("shutter").querySelector(".sTxt").innerHTML = `ONDA ${S.round + 1}<small>SEGURA A QUEBRADA</small>`;', 'LETRA.porta([["ONDA ", "osso"], [String(S.round + 1), "sangue"]], "SEGURA A QUEBRADA");');
rep('$("shutter").querySelector(".sTxt").innerHTML = `LOJA FECHADA<small>PAUSA \\xB7 ${left}s PRA PR\\xD3XIMA ONDA</small>`;', 'LETRA.porta([["LOJA FECHADA", "ouro"]], `${left}S PRA PR\\xD3XIMA ONDA`);');
const fim = '</script>\n</body>\n</html>';
rep(fim, '\n' + le('letra.js').replace('/*GLIFOS*/null', () => le('glifos.json').trim()) + `document.head.insertAdjacentHTML("beforeend", "<style id=\\"ltCss\\">" + ${JSON.stringify(le('letra.css'))} + "</style>");\n` + fim);
const de = s.match(/const QZ_VERSION\s*=\s*['"]([\d.]+)['"]/)[1];
s = s.replace(/(const QZ_VERSION\s*=\s*)['"][\d.]+['"]/, `$1'${V}'`).replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Letras e números novos, fáceis de ler, e a troca de rodada pintada de spray'");
fs.writeFileSync(F, s);
const W = path.join(path.dirname(path.resolve(F)), 'sw.js');
fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/qz-v[\d.]+/, 'qz-v' + V));
console.log('ok', de, '->', V);
