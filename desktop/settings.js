// Ajustes da instalação que o launcher administra: pastas, atalhos, iniciar com o sistema.
// Guardados em <dados do app>/launcher.json. Só lógica de arquivos; o Electron entra pelos parâmetros.
const fs = require('fs');
const path = require('path');

const NAME = 'Quebrada Z';

function load(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch (e) { return {}; }
}
function save(file, v) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(v, null, 2));
}

/** Onde ficam os atalhos neste sistema. */
function shortcutPaths(platform, dirs) {
  if (platform === 'win32') {
    return {
      desktop: path.join(dirs.desktop, NAME + '.lnk'),
      startMenu: path.join(dirs.appData, 'Microsoft', 'Windows', 'Start Menu', 'Programs', NAME + '.lnk'),
    };
  }
  if (platform === 'linux') {
    return {
      desktop: path.join(dirs.desktop, 'quebrada-z.desktop'),
      startMenu: path.join(dirs.home, '.local', 'share', 'applications', 'quebrada-z.desktop'),
    };
  }
  return null; // Mac: não tem instalador ainda
}

/** Conteúdo do atalho .desktop do Linux. */
function desktopEntry(exec, icon) {
  const q = (s) => '"' + String(s).replace(/(["`$\\])/g, '\\$1') + '"';
  return ['[Desktop Entry]', 'Type=Application', 'Name=' + NAME, 'Comment=Sobrevivência por ondas contra zumbis nas quebradas do Rio',
    'Exec=' + q(exec), 'Icon=' + icon, 'Terminal=false', 'Categories=Game;', 'StartupWMClass=' + NAME, ''].join('\n');
}

/**
 * Cria ou apaga um atalho. win: shell.writeShortcutLink do Electron (Windows).
 * Devolve true se o atalho existe no fim.
 */
function setShortcut(platform, file, on, o) {
  if (!on) {
    try { fs.unlinkSync(file); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    return false;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (platform === 'win32') {
    const ok = o.writeShortcutLink(file, 'create', { target: o.exec, icon: o.exec, iconIndex: 0, description: NAME, appUserModelId: o.appId });
    if (!ok) throw new Error('não deu para criar o atalho');
  } else {
    fs.writeFileSync(file, desktopEntry(o.exec, o.icon), { mode: 0o755 });
  }
  return fs.existsSync(file);
}

module.exports = { load, save, shortcutPaths, desktopEntry, setShortcut, NAME };
