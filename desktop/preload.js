// Ponte mínima para o jogo saber que está no app de computador (sem acesso a Node nem a arquivos).
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('qzDesktop', Object.freeze({ app: 1, platform: process.platform }));
