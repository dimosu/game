// v29.30: app de computador (pasta desktop/). O login do Google não abre dentro de apps (o Google bloqueia
// janelas embutidas), então o app abre o login no navegador do aparelho e recebe a conta de volta:
//
//  1. O app abre https://quebradaz.github.io/game/?qzapp=PORTA.CHAVE no navegador.
//  2. Este script (antes do jogo carregar) guarda a marca na aba e manda direto pro login do Google.
//  3. Na volta do login (#access_token=...), se a aba tem a marca, os tokens vão para o app em
//     http://127.0.0.1:PORTA/volta (só o próprio computador) e a aba mostra "pode voltar pro app".
//     O navegador não fica logado: o jogo nem chega a carregar nessa aba.
//
// A marca vale 10 minutos e só leva para 127.0.0.1 (nada de mandar para outro endereço).
// Uso: node tools/patches/v29.30-desktop.js index.html
const fs = require('fs');
const path = require('path');
const F = process.argv[2] || 'index.html';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 100));
  s = s.split(a).join(b);
};
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.30'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Quebrada Z agora tem app para computador: entra com o Google pelo navegador e volta direto pro jogo'");
{
  const sw = path.join(path.dirname(F), 'sw.js');
  if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.30"'));
}

const SB = (s.match(/https:\/\/[a-z0-9]+\.supabase\.co/) || [])[0];
if (!SB) throw new Error('sem endereço do Supabase');

rep(`<a style="color:#7dff6a;font-size:18px" href="https://quebradaz.github.io/game/">quebradaz.github.io/game</a></div><plaintext style="display:none">');})();
</script>`,
`<a style="color:#7dff6a;font-size:18px" href="https://quebradaz.github.io/game/">quebradaz.github.io/game</a></div><plaintext style="display:none">');})();
</script>
<script>
/* v29.30: login do app de computador pelo navegador (ver tools/patches/v29.30-desktop.js). */
(function(){if(window.__qzBlocked)return;var K="qz_app_login",q=location.search,h=location.hash||"",m=q.match(/[?&]qzapp=(\\d{4,5})\\.([a-f0-9]{32})(?:&|$)/),v;
function stop(t){document.write('<div style="position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#0d0b14;color:#fff;font:16px system-ui,sans-serif;text-align:center;padding:20px"><b style="font-size:26px;color:#ffd84a">QUEBRADA Z</b><p>'+t+'</p></div><plaintext style="display:none">');}
try{if(m){sessionStorage.setItem(K,JSON.stringify({p:+m[1],s:m[2],t:Date.now()}));location.replace("${SB}/auth/v1/authorize?provider=google&redirect_to="+encodeURIComponent(location.origin+location.pathname));stop("Abrindo o login do Google...");return;}
v=JSON.parse(sessionStorage.getItem(K)||"null");if(!v||!/access_token=|error/.test(h))return;sessionStorage.removeItem(K);
if(!(v.p>=1024&&v.p<65536)||!/^[a-f0-9]{32}$/.test(v.s)||Date.now()-v.t>6e5)return;
location.replace("http://127.0.0.1:"+v.p+"/volta?s="+v.s+"&"+h.slice(1));stop("Voltando para o app do Quebrada Z...");}catch(e){}})();
</script>`);

fs.writeFileSync(F, s);
console.log('ok v29.30-desktop');
