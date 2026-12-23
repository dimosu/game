// Quebrada Z para computador (Electron): launcher + janela do jogo.
//
// O app abre o LAUNCHER (https://quebradaz.github.io/game/launcher/, no mesmo endereço do jogo, então a conta e o
// cache são os mesmos): novidades, conta Google, aviso e download das atualizações e o botão JOGAR.
// JOGAR abre o jogo oficial numa janela própria e esconde o launcher; ao fechar o jogo, o launcher volta.
// Chromium embutido: não precisa do Chrome. Cada merge na main chega no app igual chega no site.
// O app em si se atualiza pelo GitHub Releases do quebradaz/game (electron-updater), com aviso no launcher.
const { app, BrowserWindow, shell, session, dialog, Menu, nativeTheme, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const login = require('./login');
const cfg = require('./settings');

const DEV = !app.isPackaged;
// QZ_GAME_URL (só fora do instalador) serve para testar com o jogo em http://localhost
const GAME = (DEV && process.env.QZ_GAME_URL) || 'https://quebradaz.github.io/game/';
const LAUNCHER = GAME + 'launcher/';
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

let launcher = null; // janela do launcher
let game = null; // janela do jogo
let pending = null; // login em andamento
let updater = null;
let lastUpd = null;
let quitting = false;

const alive = (w) => w && !w.isDestroyed();
function isGame(u) {
  try { return new URL(u).origin === GAME_ORIGIN; } catch (e) { return false; }
}
function isLauncher(u) {
  try { const x = new URL(u); return x.origin === GAME_ORIGIN && x.pathname === new URL(LAUNCHER).pathname; } catch (e) { return false; }
}
function host(u) {
  try { return new URL(u).hostname; } catch (e) { return ''; }
}
function openOutside(u) {
  if (/^https:\/\//i.test(u)) shell.openExternal(u);
}
function front(w) {
  if (!alive(w)) return;
  if (w.isMinimized()) w.restore();
  w.show();
  w.focus();
}
// carga completa (só trocar o #hash na mesma página não roda a leitura da volta do login)
async function loadHard(w, url) {
  await w.loadURL('about:blank').catch(() => {});
  w.loadURL(url).catch(() => {});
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
    const hash = '#' + (r.hash || 'error=login&error_description=' + encodeURIComponent(r.error));
    // quem pediu o login recebe a conta: o jogo, se estiver aberto; senão o launcher
    if (alive(game)) { front(game); loadHard(game, GAME + hash); }
    else if (alive(launcher)) { front(launcher); loadHard(launcher, LAUNCHER + hash); }
  } catch (e) {
    pending = null;
    dialog.showErrorBox('Quebrada Z', 'Não deu para abrir o login: ' + (e && e.message));
  }
}

// ---------------------------------------------------------------- regras comuns das duas janelas
function guard(win, home) {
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
    if (!main || code === -3 /* ABORTED */ || url.startsWith('file:') || url === 'about:blank') return;
    win.loadFile(path.join(__dirname, 'offline.html'), { query: { u: home } });
  });

  // Teclas: F11 tela cheia, F5 recarrega, Ctrl+Shift+I só no modo de desenvolvimento.
  wc.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (i.key === 'F5') { wc.reload(); e.preventDefault(); }
    else if (DEV && i.control && i.shift && i.key.toLowerCase() === 'i') { wc.toggleDevTools(); e.preventDefault(); }
  });
}

function newWindow(opts) {
  return new BrowserWindow(Object.assign({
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
  }, opts));
}

// ---------------------------------------------------------------- launcher
function createLauncher() {
  // o launcher é sempre janela (o jogo é que vai para tela cheia, se marcado)
  launcher = newWindow({ width: 1280, height: 720, minWidth: 960, minHeight: 540, fullscreen: false, center: true, title: 'Quebrada Z · Launcher' });
  launcher.once('ready-to-show', () => launcher.show());
  guard(launcher, LAUNCHER);
  launcher.on('close', () => { if (alive(game)) { quitting = true; game.close(); } });
  launcher.on('closed', () => { launcher = null; });
  launcher.loadURL(LAUNCHER);
}

// ---------------------------------------------------------------- jogo
// telas do jogo que o launcher abre direto (só admin/criador as usam; o servidor confere a permissão)
const OPENS = { mapas: '?mapas', estudio: '?estudio' };
function openGame(o) {
  const url = GAME + ((o && OPENS[o.open]) || '');
  if (alive(game)) { if (o && o.fullscreen) game.setFullScreen(true); front(game); if (o && OPENS[o.open]) game.loadURL(url); return; }
  game = newWindow({ width: 1280, height: 720, minWidth: 800, minHeight: 450 });
  game.once('ready-to-show', () => {
    game.maximize();
    if (o && o.fullscreen) game.setFullScreen(true);
    game.show();
    if (alive(launcher)) launcher.hide();
  });
  guard(game, GAME);
  game.on('closed', () => {
    game = null;
    if (quitting || !alive(launcher) || getConf().closeOnPlay) return app.quit();
    if (launcher.isFullScreen()) launcher.setFullScreen(false);
    front(launcher);
    launcher.webContents.send('qz:refresh');
    if (lastUpd) launcher.webContents.send('qz:update', lastUpd);
  });
  game.loadURL(url);
}

// ---------------------------------------------------------------- pedidos do launcher
function fromLauncher(e) {
  return alive(launcher) && e.sender === launcher.webContents && isLauncher(e.senderFrame.url);
}
ipcMain.handle('qz:info', () => ({ version: app.getVersion(), dev: DEV }));
ipcMain.handle('qz:login', (e) => { if (fromLauncher(e)) googleLogin(); });
ipcMain.handle('qz:play', (e, o) => { if (fromLauncher(e)) openGame(o); });
ipcMain.handle('qz:check-update', (e) => {
  if (!fromLauncher(e)) return;
  if (!updater) return sendUpd({ state: 'dev' });
  if (lastUpd) sendUpd(lastUpd);
  updater.checkForUpdates().catch(() => sendUpd({ state: 'error' }));
});
ipcMain.handle('qz:install-update', (e) => {
  if (!fromLauncher(e) || !updater || !lastUpd || lastUpd.state !== 'downloaded') return;
  quitting = true;
  updater.quitAndInstall();
});

// ---------------------------------------------------------------- ajustes da instalação (tela AJUSTES do launcher)
const CFG = () => path.join(app.getPath('userData'), 'launcher.json');
let conf = null;
function getConf() { if (!conf) conf = cfg.load(CFG()); return conf; }
function setConf(k, v) { getConf()[k] = v; cfg.save(CFG(), conf); }
function imagesDir() {
  const d = getConf().imagesDir;
  return d && fs.existsSync(d) ? d : app.getPath('downloads');
}
function exePath() { return process.env.APPIMAGE || process.execPath; }
function sc() {
  return cfg.shortcutPaths(process.platform, { desktop: app.getPath('desktop'), appData: app.getPath('appData'), home: app.getPath('home') });
}
function iconFile() {
  // Linux: o atalho precisa de um ícone fora do pacote
  const f = path.join(app.getPath('userData'), 'icon.png');
  if (!fs.existsSync(f)) fs.copyFileSync(path.join(__dirname, 'assets', 'icon.png'), f);
  return f;
}
function state() {
  const p = sc();
  const login = process.platform === 'linux' ? null : app.getLoginItemSettings().openAtLogin;
  return {
    platform: process.platform,
    version: app.getVersion(),
    packaged: !DEV,
    installDir: path.dirname(exePath()),
    dataDir: app.getPath('userData'),
    imagesDir: imagesDir(),
    shortcuts: p ? { desktop: fs.existsSync(p.desktop), startMenu: fs.existsSync(p.startMenu) } : null,
    autostart: login,
    closeOnPlay: !!getConf().closeOnPlay,
  };
}
const OPEN = { install: () => path.dirname(exePath()), data: () => app.getPath('userData'), images: imagesDir };
ipcMain.handle('qz:settings', (e) => (fromLauncher(e) ? state() : null));
ipcMain.handle('qz:open-dir', (e, k) => {
  if (!fromLauncher(e) || !OPEN[k]) return;
  return shell.openPath(OPEN[k]());
});
ipcMain.handle('qz:pick-images', async (e) => {
  if (!fromLauncher(e)) return null;
  const r = await dialog.showOpenDialog(launcher, { title: 'Pasta das imagens do Quebrada Z', defaultPath: imagesDir(), properties: ['openDirectory', 'createDirectory'] });
  if (!r.canceled && r.filePaths[0]) setConf('imagesDir', r.filePaths[0]);
  return state();
});
ipcMain.handle('qz:set', (e, k, v) => {
  if (!fromLauncher(e)) return null;
  v = !!v;
  const p = sc();
  try {
    if ((k === 'desktop' || k === 'startMenu') && p) {
      cfg.setShortcut(process.platform, p[k], v, { exec: exePath(), icon: process.platform === 'linux' ? iconFile() : '', appId: 'io.github.quebradaz.game', writeShortcutLink: shell.writeShortcutLink });
    } else if (k === 'autostart' && process.platform !== 'linux') {
      app.setLoginItemSettings({ openAtLogin: v });
    } else if (k === 'closeOnPlay') {
      setConf('closeOnPlay', v);
    } else if (k === 'imagesDefault') {
      setConf('imagesDir', null);
    }
  } catch (err) {
    return Object.assign(state(), { error: String(err && err.message || err) });
  }
  return state();
});
// "Reparar": limpa o cache de rede do Chromium; o launcher apaga o cache do jogo e baixa tudo de novo.
// Conta e progresso (localStorage) ficam.
ipcMain.handle('qz:clear-http-cache', async (e) => {
  if (!fromLauncher(e)) return;
  await session.defaultSession.clearCache();
});
// Desinstalar: abre a tela do sistema (o desinstalador oficial), nada é apagado daqui.
ipcMain.handle('qz:uninstall', (e) => {
  if (!fromLauncher(e)) return;
  if (process.platform === 'win32') shell.openExternal('ms-settings:appsfeatures');
  else shell.openPath(path.dirname(exePath()));
});

// ---------------------------------------------------------------- permissões e downloads
function setupSession() {
  const ses = session.defaultSession;
  const ok = new Set(['fullscreen', 'pointerLock', 'clipboard-sanitized-write', 'notifications']);
  ses.setPermissionRequestHandler((wc, perm, cb, d) => cb(ok.has(perm) && isGame(d.requestingUrl || wc.getURL())));
  ses.setPermissionCheckHandler((wc, perm, origin) => ok.has(perm) && isGame(origin));
  // "BAIXAR IMAGEM" do compartilhar vai direto para a pasta das imagens (Downloads, ou a escolhida no launcher)
  ses.on('will-download', (e, item) => {
    item.setSavePath(path.join(imagesDir(), item.getFilename()));
  });
}

// ---------------------------------------------------------------- atualização do launcher (app)
function sendUpd(u) {
  if (u.state === 'available' || u.state === 'progress' || u.state === 'downloaded') lastUpd = u;
  if (alive(launcher)) launcher.webContents.send('qz:update', u);
}
function setupUpdates() {
  if (DEV) return;
  try { ({ autoUpdater: updater } = require('electron-updater')); } catch (e) { updater = null; return; }
  updater.autoDownload = true;
  updater.autoInstallOnAppQuit = true;
  let ver = '';
  updater.on('checking-for-update', () => { if (!lastUpd) sendUpd({ state: 'checking' }); });
  updater.on('update-not-available', () => sendUpd({ state: 'none' }));
  updater.on('update-available', (i) => { ver = i.version; sendUpd({ state: 'available', version: ver, percent: 0 }); });
  updater.on('download-progress', (p) => sendUpd({ state: 'progress', version: ver, percent: p.percent }));
  updater.on('update-downloaded', (i) => sendUpd({ state: 'downloaded', version: i.version }));
  updater.on('error', () => { if (!lastUpd) sendUpd({ state: 'error' }); }); // sem internet ou sem release: segue jogando
  setInterval(() => updater.checkForUpdates().catch(() => {}), 4 * 3600e3);
}

app.on('second-instance', () => front(alive(game) ? game : launcher));

app.whenReady().then(() => {
  nativeTheme.themeSource = 'dark';
  Menu.setApplicationMenu(null);
  setupSession();
  setupUpdates();
  createLauncher();
});

app.on('window-all-closed', () => {
  if (pending) pending.cancel();
  app.quit();
});
