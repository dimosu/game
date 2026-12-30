// v30.50: sair de uma fase de São Paulo pela pausa desliga a física de lá. A correção mora em noir/etapas.js (sai); aqui só sobe a versão.
// Uso: node tools/patches/v30.50-sai-sampa.js index.html && node tools/noir/monta.js
const fs = require('fs'), F = process.argv[2] || 'index.html'; let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw Error(n + ' ocorrências: ' + a); s = s.replace(a, () => b); };
rep("const QZ_VERSION='30.49';", "const QZ_VERSION='30.50';");
rep('const QZ_NOTE="História da campanha revisada: falas mais diretas, chefes calados na luta e uma visita na Lapa.";', 'const QZ_NOTE="Corrigido: depois de sair de São Paulo pela pausa, o personagem caía sem parar nos outros mapas.";');
fs.writeFileSync(F, s); console.log('v30.50 ok');
