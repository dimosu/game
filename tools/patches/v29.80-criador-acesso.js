// v29.80: o CRIADOR DE MAPAS tem permissão própria no banco (map_can_create), separada da de admin.
// Uso: node tools/patches/v29.80-criador-acesso.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.80';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + ' ocorrências de: ' + a); s = s.replace(a, () => b); };
rep('NET.rpc("studio_is_admin", {}).then((v) => { AC.admin = v === true; botaoMenu(); if (AC.admin) peloEndereco(); }',
  'NET.rpc("map_can_create", {}).then((v) => { AC.liberado = v === true; botaoMenu(); if (AC.liberado) peloEndereco(); }');
rep('if (!NET.logged) { AC.admin = false; return botaoMenu(); }', 'if (!NET.logged) { AC.liberado = false; return botaoMenu(); }');
rep('// o servidor diz quem é admin (mesma regra do Estúdio). Se', '// o servidor diz quem pode criar mapas (admin ou quem está em map_creators). Se');
rep('regra: "admin", admin: false,', 'regra: "lista", liberado: false,');
rep('this.regra === "todos" || this.admin ||', 'this.regra === "todos" || this.liberado ||');
rep('Hoje "admin" (o servidor diz quem é, igual ao Estúdio).', 'Hoje "lista": o servidor diz quem pode (map_can_create: admin ou quem está em map_creators, que não dá mais nenhum acesso).');
rep('só para quem MAPA.ACESSO.pode() (hoje: admin).', 'só para quem MAPA.ACESSO.pode() (hoje: admin e lista map_creators).');
const m = s.match(/QZ_VERSION='([\d.]+)'/);
rep("QZ_VERSION='" + m[1] + "'", "QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Ajustes no criador de mapas'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
