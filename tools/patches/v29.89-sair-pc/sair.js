// v29.89: no app de PC (Electron) o menu ganha SAIR DO JOGO e a tela de entrar ganham SAIR DO JOGO; a pausa ganha FECHAR JOGO.
// Fechar a janela do jogo faz o launcher voltar (ou fecha o app, se o jogador marcou isso nos AJUSTES).
// No navegador e no celular nada muda.
(function () {
  var pc = !!window.qzDesktop || /Electron\//.test(navigator.userAgent);
  if (!pc) return;
  function sair() { window.close(); }
  function bota(depois, id, txt) {
    var a = document.getElementById(depois);
    if (!a || document.getElementById(id)) return;
    var b = document.createElement('button');
    b.className = 'btn alt yo'; b.id = id; b.textContent = txt;
    b.addEventListener('click', sair);
    a.after(b);
  }
  function monta() {
    bota('bLogin', 'bSairPc0', 'SAIR DO JOGO'); // tela de entrar com Google
    bota('bSet', 'bSairPc', 'SAIR DO JOGO'); // menu
    bota('bQuit', 'bSairPc2', 'FECHAR JOGO'); // pausa (o SAIR de lá só sai da partida)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monta); else monta();
  window.QZ_SAIR = sair;
})();
