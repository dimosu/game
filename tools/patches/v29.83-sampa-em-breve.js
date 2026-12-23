// v29.83: o cartão "EM BREVE / nova campanha" da tela de campanhas vira a campanha 2, SAMPA APAGÃO.
// Só anuncia: não abre nada e nenhum mapa novo entra. O cartaz sai de v29.83-sampa-em-breve/arte.py -> media/campanha/sampa.png.
// Roda depois do v29.81-som-armas.js. Uso: node tools/patches/v29.83-sampa-em-breve.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.83';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`esperava 1 ocorrência, achei ${n}: ${a.slice(0, 80)}`);
  s = s.replace(a, () => b);
};
// a próxima campanha fica ao lado de CAMPAIGNS; quando ela abrir, vira uma entrada de lá
rep('let curCamp = 0;', `const NEXT_CAMPAIGN = { name: "SAMPA APAGÃO", art: "media/campanha/sampa.png", sub: "São Paulo, 16 episódios", line: "O Rio nos ensinou a sobreviver." };
let curCamp = 0;`);
rep('s.innerHTML = "<div><b>EM BREVE</b>nova campanha</div>";', `s.setAttribute("aria-label", \`Campanha \${CAMPAIGNS.length + 1}: \${NEXT_CAMPAIGN.name}, em breve\`);
  s.setAttribute("role", "img");
  s.style.backgroundImage = \`url(\${NEXT_CAMPAIGN.art})\`;
  s.innerHTML = \`<div class="cpShade"></div><span class="cpSoon">EM BREVE</span><div class="cpTx"><div><div class="cpK">CAMPANHA \${CAMPAIGNS.length + 1}</div><div class="cpN">\${NEXT_CAMPAIGN.name.replace(/Ã/g, '<span class="cpTil">A</span>')}</div><div class="cpP">\${NEXT_CAMPAIGN.sub}</div><div class="cpQ">\${NEXT_CAMPAIGN.line}</div></div></div>\`;`);
rep('background:repeating-linear-gradient(135deg,#17141e 0 10px,#1c1824 10px 20px);display:grid;place-items:center;text-align:center;color:#6f6880;cursor:default}',
  'background:#0c1216 center 30%/cover no-repeat;image-rendering:pixelated;text-align:left;cursor:default}' +
  '.cpCard.soon .cpShade{height:50%}.cpCard.soon .cpK{color:#e0b04a}.cpCard .cpQ{color:#b9b2c8;font-size:12px;line-height:1.3;margin-top:4px}' +
  '.cpCard .cpSoon{position:absolute;top:6px;right:6px;background:#b3261c;color:#fff;font-family:var(--fy);font-size:12px;padding:4px 8px;border:2px solid #000}' +
  // a Yoster não tem Ã: o til é desenhado em pixels por cima do A
  '.cpCard.soon .cpN{margin-top:7px}.cpTil{position:relative}.cpTil::before{content:"";position:absolute;left:2px;top:-3px;width:2px;height:2px;color:#fff;box-shadow:2px 0,4px 0,10px 0,0 2px,6px 2px,8px 2px,2px 2px 0 #000,4px 2px 0 #000,10px 2px 0 #000,0 4px 0 #000,6px 4px 0 #000,8px 4px 0 #000}');
rep('.cpCard.soon b{font-family:var(--fy);font-size:18px;color:#8d859d;display:block}', '');
const de = s.match(/const QZ_VERSION\s*=\s*['"]([\d.]+)['"]/)[1];
s = s.replace(/(const QZ_VERSION\s*=\s*)['"][\d.]+['"]/, `$1'${V}'`).replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Vem aí a campanha 2: SAMPA APAGÃO'");
fs.writeFileSync(F, s);
const W = path.join(path.dirname(path.resolve(F)), 'sw.js');
fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/qz-v[\d.]+/, 'qz-v' + V));
console.log('ok', de, '->', V);
