// Ponte mínima entre a página (launcher ou jogo) e o app. Sem acesso a Node nem a arquivos.
// O app só aceita os pedidos do launcher (login, jogar, atualizar) se vierem do endereço oficial.
const { contextBridge, ipcRenderer } = require('electron');
const on = (ch) => (cb) => { if (typeof cb === 'function') ipcRenderer.on(ch, (e, v) => cb(v)); };
contextBridge.exposeInMainWorld('qzDesktop', Object.freeze({
  app: 1,
  platform: process.platform,
  info: () => ipcRenderer.invoke('qz:info'),
  login: () => ipcRenderer.invoke('qz:login'),
  play: (o) => ipcRenderer.invoke('qz:play', { fullscreen: !!(o && o.fullscreen), open: o && o.open }),
  settings: () => ipcRenderer.invoke('qz:settings'),
  set: (k, v) => ipcRenderer.invoke('qz:set', k, v),
  openDir: (k) => ipcRenderer.invoke('qz:open-dir', k),
  pickImages: () => ipcRenderer.invoke('qz:pick-images'),
  clearHttpCache: () => ipcRenderer.invoke('qz:clear-http-cache'),
  uninstall: () => ipcRenderer.invoke('qz:uninstall'),
  checkUpdate: () => ipcRenderer.invoke('qz:check-update'),
  installUpdate: () => ipcRenderer.invoke('qz:install-update'),
  onUpdate: on('qz:update'),
  onRefresh: on('qz:refresh'),
}));
