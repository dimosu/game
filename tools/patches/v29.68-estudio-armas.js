// v29.68: ESTÚDIO DE ARMAS novo (só admin). Editor de pixel com camadas; o mesmo desenho sai como SKIN de uma arma ou como ARMA NOVA (fogo ou branca).
// Troca o estúdio da v29.43 (módulo e css). Arma nova é ficha no banco (arm_weapons) e entra em WEAP/GUNS/MELEE sem recarregar.
// Uso: node tools/patches/v29.68-estudio-armas.js index.html [versão-nova]   (roda depois do v29.69-deus-loja.js; publicado como v29.70)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.68', DIR = path.join(__dirname, 'v29.68-estudio-armas');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('AEST v29.68')) throw new Error('v29.68 já aplicado');
const le = (f) => fs.readFileSync(path.join(DIR, f), 'utf8').trim();
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };

// ---------- núcleo e css no lugar dos antigos ----------
rep(fs.readFileSync(path.join(__dirname, 'v29.43-armas', 'estudio-armas.js'), 'utf8').trim(), le('nucleo.js'));
{
  const css = fs.readFileSync(path.join(__dirname, 'v29.43-armas', 'armas.css'), 'utf8').trim(), i = css.indexOf('/* ---- estúdio de armas (só admin) ---- */');
  if (i < 0) throw new Error('css antigo não achado');
  rep(css.slice(i), le('estudio.css'));
}

// ---------- ganchos no jogo ----------
rep('const BASE = {};\n  function efeitos()', 'const BASE = ARM.BASE = {};\n  function efeitos()');
rep('const GF = {};\n  ARM.gunFor', 'const GF = ARM.GF = {};\n  ARM.gunFor');
rep('map((t) => ({ t, m: A[t], c: ARM.corta(a + ".acc-" + t) }))', 'map((t) => ({ t, m: ARM.accPos(A[t], t, im), c: ARM.corta(a + ".acc-" + t) }))');
rep('return !!W && (W.kind === "pistol" || id === "smg" || id === "uzi");', 'const b = W && W.modelo || id;\n    return !!W && (W.kind === "pistol" || b === "smg" || b === "uzi");');
// arma branca do estúdio: a mão segura no ponto marcado e a lâmina segue a linha mão-ponta (serve para desenho deitado ou na diagonal)
rep('    c.rotate(pose.wa);\n    c.drawImage(im, -3, -(im.height >> 1));', '    c.rotate(pose.wa);\n    if (M_.mao) { c.rotate(-M_.mao.ang); c.drawImage(M_.mao.im, -M_.mao.pega[0], -M_.mao.pega[1]); }\n    else c.drawImage(im, -3, -(im.height >> 1));');
rep('const len = im.width - 2;', 'const len = M_.mao ? M_.mao.len : im.width - 2;');
rep('filter((k) => k !== "soco").map(', 'filter((k) => k !== "soco" && !MELEE[k].fora).map(');
rep('"bazuca", "rojao", "rojao"].filter(', '"bazuca", "rojao", "rojao"].concat(ARM.naGeladeira()).filter(');

// ---------- online: quem não conhece a arma ou a skin do outro busca o catálogo; skin do estúdio aparece no parceiro ----------
rep('if (w.id !== a[13] && WEAP[a[13]]) w.id = a[13];', 'if (w.id !== a[13]) { if (WEAP[a[13]]) w.id = a[13]; else if (window.ARM && ARM.falta) ARM.falta(a[13]); }');
rep('if (a[30] && MELEE[a[30]]) b.melee = a[30];', 'if (a[30]) { if (MELEE[a[30]]) b.melee = a[30]; else if (window.ARM && ARM.falta) ARM.falta(a[30]); }');

// arma largada no chão que este aparelho ainda não conhece: busca o catálogo e põe no chão em seguida
rep('      if (st.imap && st.imap[e[1]]) return true;\n      spawnItem(e[2],', '      if (st.imap && st.imap[e[1]]) return true;\n      if (!WEAP[e[2]] && window.ARM && ARM.falta && !e.espera) { e.espera = 1; ARM.falta(e[2]); setTimeout(() => { try { if (WEAP[e[2]] && S.mode !== "menu") lootEv(e, who); } catch (x) {} }, 2500); return true; }\n      spawnItem(e[2],');

// ---------- partida de teste avisa quando começou ----------
rep('      S.cam.x = clamp(p.x - VW / 2, 0, Math.max(0, m.w - VW));\n    }\n    painel(1);', '      S.cam.x = clamp(p.x - VW / 2, 0, Math.max(0, m.w - VW));\n    }\n    if (opt.depois) opt.depois();\n    painel(1);');

// ---------- entrada também pelo ESTÚDIO do menu ----------
rep('<button data-t="shop">LOJA DO DIA</button>', '<button data-t="shop">LOJA DO DIA</button><button data-t="armas">ARMAS</button>');
rep('R.querySelectorAll(".stuTabs button").forEach((b) => b.onclick = () => tab(b.dataset.t));', 'R.querySelectorAll(".stuTabs button").forEach((b) => b.onclick = () => b.dataset.t === "armas" ? window.ARM && ARM.estudio && ARM.estudio() : tab(b.dataset.t));');

// (o parceiro repete as skins dele a cada 8 s: a que faltava entra assim que o catálogo chega)
rep('{ if (n++ > 80) break; if (okId(id) && okId(d[id]) && GUNS[id] && ARM.q && ARM.q[id + "." + d[id]]) m[id] = d[id]; }', '{ if (n++ > 80) break; if (!okId(id) || !okId(d[id]) || !ARM.q) continue; if (GUNS[id] && (ARM.q[id + "." + d[id]] || ARM.cut[id + "." + d[id]])) m[id] = d[id]; else if (ARM.falta) ARM.falta(id + "." + d[id]); }');

// ---------- tela ----------
const extras = JSON.stringify(JSON.parse(le('extras.json'))).replace(/</g, '\\u003c');
const tela = le('tela.js').replace('/*EXTRAS*/[]', () => extras);
const fim = s.lastIndexOf('</script>');
s = s.slice(0, fim) + tela + '\n' + s.slice(fim);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Vem arma nova por aí: o jogo agora recebe armas e skins feitas no estúdio'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
