// Quebrada Z para computador (Electron).
// O app abre o jogo oficial (https://quebradaz.github.io/game/) numa janela própria, com Chromium embutido:
// não precisa do Chrome nem de outro navegador, e cada merge na main chega no app igual chega no site.
// O service worker do jogo guarda a última versão para abrir sem internet.
// O app em si (esta casca) se atualiza pelo GitHub Releases do quebradaz/game (electron-updater).
const { app, BrowserWindow, shell, session, dialog, Menu, nativeTheme } = require('electron');
const path = require('path');
const login = require('./login');

const DEV = !app.isPackaged;
// QZ_GAME_URL (só fora do instalador) serve para testar com o jogo em http://localhost
const GAME = (DEV && process.env.QZ_GAME_URL) || 'https://quebradaz.github.io/game/';
const GAME_ORIGIN = new URL(GAME).origin;
const SB_AUTH = 'https://wjjuuqvdttjuzsgqueuj.supabase.co/auth/v1/authorize';

// ---------------------------------------------------------------- desempenho
// GPU sempre ligada (mesmo em placas que o Chromium põe na lista de bloqueio), placa dedicada em notebook,
// e nada de frear o jogo quando a janela fica atrás de outra (o anfitrião do online não pode travar).
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
let pending = null; // login em andamento

function isGame(u) {
  try { return new URL(u).origin === GAME_ORIGIN; } catch (e) { return false; }
}
function host(u) {
  try { return new URL(u).hostname; } catch (e) { return ''; }
}
function openOutside(u) {
  if (/^https:\/\//i.test(u)) shell.openExternal(u);
}

// ---------------------------------------------------------------- login do Google pelo navegador
async function googleLogin() {
  if (pending) pending.cancel();
  try {
    const l = pending = await login.start(GAME);
    shell.openExternal(l.url);
    const r = await l.done;
    if (pending === l) pending = null;
    if (r.error === 'cancelado') return;
    if (!win || win.isDestroyed()) return;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
    // carga completa (só trocar o #hash na mesma página não roda a leitura da volta do login no jogo)
    await win.loadURL('about:blank').catch(() => {});
    win.loadURL(GAME + '#' + (r.hash || 'error=login&error_description=' + encodeURIComponent(r.error)));
  } catch (e) {
    pending = null;
    dialog.showErrorBox('Quebrada Z', 'Não deu para abrir o login: ' + (e && e.message));
  }
}

// ---------------------------------------------------------------- janela
function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 800,
    minHeight: 450,
    show: false,
    backgroundColor: '#0d0b14',
    title: 'Quebrada Z',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      spellcheck: false,
      devTools: DEV,
    },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });

  const wc = win.webContents;
  wc.setUserAgent(wc.getUserAgent().replace(/Electron\/\S+\s?/, '') + ' QuebradaZDesktop/' + app.getVersion());

  // Navegação: jogo e pagamento ficam na janela; login do Google vai pro navegador; o resto abre fora.
  wc.on('will-navigate', (e, url) => {
    if (url.startsWith(SB_AUTH)) { e.preventDefault(); googleLogin(); return; }
    if (isGame(url)) return;
    const h = host(url);
    // checkout da InfinitePay (e o que ele abrir, como o 3-D Secure do banco) roda dentro da janela
    if (/(^|\.)infinitepay\.io$/.test(h) || !isGame(wc.getURL())) return;
    e.preventDefault();
    openOutside(url);
  });
  wc.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(SB_AUTH)) { googleLogin(); return { action: 'deny' }; }
    openOutside(url);
    return { action: 'deny' };
  });

  // Sem internet e sem cópia guardada: tela própria com "tentar de novo".
  wc.on('did-fail-load', (e, code, desc, url, main) => {
    if (!main || code === -3 /* ABORTED */) return;
    if (url.startsWith('file:')) return;
    win.loadFile(path.join(__dirname, 'offline.html'), { query: { u: url } });
  });

  // Teclas: F11 tela cheia, F5 recarrega, Ctrl+Shift+I só no modo de desenvolvimento.
  wc.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (i.key === 'F5') { wc.reload(); e.preventDefault(); }
    else if (DEV && i.control && i.shift && i.key.toLowerCase() === 'i') { wc.toggleDevTools(); e.preventDefault(); }
  });

  win.loadURL(GAME);
}

// ---------------------------------------------------------------- permissões e downloads
function setupSession() {
  const ses = session.defaultSession;
  const ok = new Set(['fullscreen', 'pointerLock', 'clipboard-sanitized-write', 'notifications']);
  ses.setPermissionRequestHandler((wc, perm, cb, d) => cb(ok.has(perm) && isGame(d.requestingUrl || wc.getURL())));
  ses.setPermissionCheckHandler((wc, perm, origin) => ok.has(perm) && isGame(origin));
  // "BAIXAR IMAGEM" do compartilhar vai direto para a pasta Downloads
  ses.on('will-download', (e, item) => {
    item.setSavePath(path.join(app.getPath('downloads'), item.getFilename()));
  });
}

// ---------------------------------------------------------------- atualização do app
function setupUpdates() {
  if (DEV) return;
  let autoUpdater;
  try { ({ autoUpdater } = require('electron-updater')); } catch (e) { return; }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-downloaded', async (info) => {
    const r = await dialog.showMessageBox(win, {
      type: 'info',
      buttons: ['Reiniciar agora', 'Depois'],
      defaultId: 0,
      cancelId: 1,
      title: 'Quebrada Z',
      message: 'Versão nova do app pronta (' + info.version + ').',
      detail: 'Reinicie para usar. Se escolher depois, ela entra quando você fechar o jogo.',
    });
    if (r.response === 0) autoUpdater.quitAndInstall();
  });
  autoUpdater.on('error', () => {}); // sem internet ou sem release: segue jogando
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, 4 * 3600e3);
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.whenReady().then(() => {
  nativeTheme.themeSource = 'dark';
  Menu.setApplicationMenu(null);
  setupSession();
  createWindow();
  setupUpdates();
});

app.on('window-all-closed', () => {
  if (pending) pending.cancel();
  app.quit();
});
