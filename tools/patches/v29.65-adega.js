// v29.65: a primeira fase da campanha (ADEGA DO MARCÃO) passa a ser o mapa que o dono fez no CRIADOR DE MAPAS.
// adega.json é o arquivo exportado por ele (só o nome e a frase da fase foram preenchidos). Para trocar o mapa de novo: substituir o adega.json.
// MAPA.campanha(id, json) põe um mapa do criador no lugar de uma fase: o id não muda, então recorde, moeda, XP, missão, desafio e sala online seguem valendo.
// Uso: node tools/patches/v29.65-adega.js index.html [versão-nova]   (roda depois do v29.64-buraco.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.65', DIR = path.join(__dirname, 'v29.65-adega');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('MAPA.campanha(')) throw new Error('v29.65 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };

rep(`  const ST = { on: 0, modo: "", bak: null, volta: null, onda: 0, prev: "" };
`, `  const CAMP = {};
  /** Fase da campanha feita no criador: entra no lugar da fase de mesmo id e vale como qualquer outra (moeda, XP, recorde, online).
      Só o cenário e o que o autor marcou vêm do JSON. Se o mapa não montar, fica a fase antiga. */
  function campanha(id, bruto) {
    const i = MAPS.findIndex((q) => q.id === id);
    if (i < 0) return -1;
    try {
      const j = limpa(bruto), m = compila(j);
      m.id = id;
      MAPS[i] = m; CAMP[id] = j;
      LAYERS[i] = null; NAVK = ""; NAVE = null; PLK = null;
    } catch (e) { console.warn("mapa da campanha", id, e); return -1; }
    return i;
  }
  const ST = { on: 0, modo: "", bak: null, volta: null, onda: 0, prev: "" };
`);
rep('completa, instala, quadro,', 'completa, instala, campanha, quadro,');
// "copiar mapa da campanha" no criador copia a fase que está no ar
rep('    const L = LEVELS.find((q) => q.id === id);\n    return limpa({', '    const L = LEVELS.find((q) => q.id === id);\n    if (CAMP[id]) return limpa(Object.assign(JSON.parse(JSON.stringify(CAMP[id])), { id: novoId(), nome: "MEU " + L.name }));\n    return limpa({');
// lista de recordes do perfil: só o mapa solto do criador fica de fora
rep('MAPS.map((m, i) => m.criador ? "" :', 'MAPS.map((m, i) => m.id === MAPA.ID ? "" :');
// tabelas de enfeite da Adega antiga (sangue e cartaz por nome de cômodo) não valem para mapa do criador: fica igual à tela do autor
rep('(m.id === "adega" ? [0, 0] :', '(m.id === "adega" && !m.criador ? [0, 0] :');
rep('m.id === "adega" ? POR[r.T && r.T.name] || 0 :', 'm.id === "adega" && !m.criador ? POR[r.T && r.T.name] || 0 :');
rep('Onze cômodos ligados por beco e laje, e a horda subindo o morro pela porta dos fundos.', 'Rua, bar, quintal do baile e mercadinho, e a horda subindo o morro pela porta dos fundos.');

// a fase é montada antes de a arte das armas carregar: a arma escolhida pelo autor não pode depender disso (virava uma sorteada),
// e a plaquinha dela é centrada de novo, com a arte certa, na hora de desenhar o mapa
rep('WEAP[k].price > 0) && GUNSPR[k] && GUNS[k] && !', 'WEAP[k].price > 0) && GUNSPR[k] && !');
rep(`G = larguraArma(id), bh = G.h * G.sc + 30, lo = tetoEm(s, o.x, y - 40) + 12;
          m.buys.push({ w: id, x: X + o.x, y, cx: X + o.x - Math.round(G.w * G.sc / 2), cy: o.cy || Math.max(s.fora ? 60 : lo, (y < G0 ? y - 8 : 266) - bh + 7), price: o.preco || precoArma(id), room: i, item });`,
`lo = tetoEm(s, o.x, y - 40) + 12, b = { w: id, x: X + o.x, y, cx: 0, cy: 0, price: o.preco || precoArma(id), room: i, item };
          b.mede = () => { const G = larguraArma(id), bh = G.h * G.sc + 30; b.cx = X + o.x - Math.round(G.w * G.sc / 2); b.cy = o.cy || Math.max(s.fora ? 60 : lo, (y < G0 ? y - 8 : 266) - bh + 7); };
          b.mede();
          m.buys.push(b);`);
rep('  for (const b of m.buys) chalkGun(mx, R,', '  for (const b of m.buys) if (b.mede) b.mede();\n  for (const b of m.buys) chalkGun(mx, R,');

// o sorteio dos enfeites (trepadeira, grafite, mancha) usava o número da fase na lista: o mapa do criador sai sempre igual à tela do autor (lá ele é o 8º)
{
  const i = s.indexOf('\nfunction buildMap(mi) {'), f = s.indexOf('\n}\n', i), b = s.slice(i, f);
  if (i < 0 || b.split('MAPS[mi];').length !== 2) throw new Error('buildMap mudou');
  let n = 0;
  const c = b.replace(/RNG\((\d+) \+ mi( \* 50 \+ i)?\)/g, (t, k, r) => { n++; return 'RNG(' + k + ' + sm' + (r || '') + ')'; }).replace('MAPS[mi];', 'MAPS[mi], sm = m.criador ? 7 : mi;').replace('bdArgs: [m, per, mi]', 'bdArgs: [m, per, sm]');
  if (n !== 8) throw new Error('esperava 8 sorteios em buildMap: ' + n);
  s = s.slice(0, i) + c + s.slice(f);
}

// online: galão empurrado pela explosão do convidado só andava no aparelho dele (a Adega nova tem um galão perto do começo): agora manda como no chute
rep('      acorda(o, dd * (60 + 170 * k) * m, -(120 + 200 * k) * m, dd * (5 + 9 * k) * m);\n', '      acorda(o, dd * (60 + 170 * k) * m, -(120 + 200 * k) * m, dd * (5 + 9 * k) * m);\n      try { if (conv() && !S.netApply) ONL.dynKick(o); } catch (e) {}\n');

// luz e laser na frente do personagem passavam por uma folha à parte a cada quadro (pesado no celular). Sem virar, esticar ou ficar translúcido, desenha direto: mesmo resultado
rep('    const D = O[o.t], f = figObj(o), b = f.de || f, B = 120, L = b.w + B * 2, A = b.h + B * 2;\n', '    const D = O[o.t], f = figObj(o), b = f.de || f, B = 120, L = b.w + B * 2, A = b.h + B * 2;\n    if (!o.vira && !o.ew && !o.eh && c.globalAlpha > 0.995) { c.save(); c.globalAlpha = 1; D.vivo(c, x - b.ox, y - b.oy, o, t, w); c.restore(); return; }\n');

const json = JSON.stringify(JSON.parse(fs.readFileSync(path.join(DIR, 'adega.json'), 'utf8'))).replace(/</g, '\\u003c');
const fim = s.lastIndexOf('</script>');
s = s.slice(0, fim) + '/* ==== v29.65: fases da campanha feitas no criador de mapas (depois de todos os módulos MAPA) ==== */\nMAPA.campanha("adega", ' + json + ');\n' + s.slice(fim);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Adega do Marcão nova: a primeira fase foi refeita do zero'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
