# Quebrada Z para computador

App Electron com **launcher** (estilo Minecraft) e o jogo oficial numa janela própria, com Chromium embutido:
não precisa do Chrome. Conta, Z-Coin, co-op online e loja são os mesmos do site.

- **Launcher** (`launcher/` na raiz do repo, servido pelo Pages em `/game/launcher/`, mesmo endereço do jogo, então
  divide a conta e o cache): fundo animado do menu, novidades (`launcher/news.json`), conta Google, versão do jogo
  e do launcher, botão JOGAR. Se o jogo mudou, mostra as novidades da versão e **baixa antes de liberar o JOGAR**.
  JOGAR abre o jogo numa janela própria e esconde o launcher; fechar o jogo traz o launcher de volta.
- **AJUSTES** (launcher): conta, pastas (jogo, dados, imagens), atalhos na Área de Trabalho/Menu Iniciar, abrir com o
  computador, reparar, desinstalar. Lógica em `settings.js`, ajustes salvos em `<dados do app>/launcher.json`.
- **PAINEL ADMIN** (só `crm_admins`; `map_creators` vê só o criador de mapas): resumo do CRM e atalhos para criador
  de mapas, estúdio, CRM, painel de updates e novidades. O servidor confere a permissão de novo.
- **Novidades**: edite `launcher/news.json` e faça merge na `main`. Não precisa de versão nova do app.

- **Jogo atualiza sozinho**: cada merge na `main` chega no app igual chega no site (o service worker guarda a
  última versão para abrir sem internet).
- **App atualiza sozinho**: `electron-updater` olha o GitHub Releases do `quebradaz/game` ao abrir e a cada 4 h,
  baixa em segundo plano e pergunta se quer reiniciar (ou instala ao fechar).
- **Login do Google**: o Google não deixa entrar dentro de janelas de app, então o botão abre o navegador do
  computador e a conta volta para o app por `http://127.0.0.1:<porta>` (ver `login.js` e
  `tools/patches/v29.30-desktop.js`).
- **Pagamento**: o checkout da InfinitePay abre dentro da janela, igual ao site.
- **Desempenho**: GPU sempre ligada, placa dedicada em notebook, sem freio quando a janela fica atrás de outra.
- Teclas: F11 tela cheia, F5 recarregar.

## Desenvolver

```
cd desktop
npm ci
npm test                                   # login pelo navegador
QZ_GAME_URL=http://localhost:8377/ npm start   # com node tools/serve.js . 8377 na raiz
npx electron-builder --publish never       # instalador em dist/ (Windows: .exe; Linux: .AppImage)
```

## Lançar versão nova do app

1. Suba `version` em `desktop/package.json` (ex.: 1.0.1) e faça o merge na `main`.
2. O workflow `desktop` monta Windows e Linux e cria um **rascunho** de release `v1.0.1` com os arquivos.
3. Publique o rascunho no GitHub. Só então os apps instalados recebem a atualização.

Link fixo para baixar: `https://github.com/quebradaz/game/releases/latest/download/Quebrada-Z-Setup.exe`.
Sem certificado de assinatura, o Windows mostra "O Windows protegeu o computador" na primeira instalação
(Mais informações → Executar assim mesmo). Mac não está incluído (precisa de conta Apple paga para assinar).
