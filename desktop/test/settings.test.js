// Testes dos ajustes da instalação: node test/settings.test.js
const assert = require('assert');
const fs = require('fs'), os = require('os'), path = require('path');
const S = require('../settings');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qz-set-'));
const W = S.shortcutPaths('win32', { desktop: 'C:\\U\\Desktop', appData: 'C:\\U\\AppData\\Roaming', home: 'C:\\U' });
assert.ok(W.desktop.endsWith('Quebrada Z.lnk') && /Start Menu/.test(W.startMenu));
assert.strictEqual(S.shortcutPaths('darwin', {}), null);
const e = S.desktopEntry('/opt/Quebrada "Z".AppImage', '/x/icon.png');
assert.ok(e.includes('Exec="/opt/Quebrada \\"Z\\".AppImage"') && e.includes('Categories=Game;'));
const f = path.join(tmp, 'apps', 'quebrada-z.desktop');
assert.strictEqual(S.setShortcut('linux', f, true, { exec: '/a', icon: '/i' }), true);
assert.strictEqual(S.setShortcut('linux', f, false), false);
assert.strictEqual(S.setShortcut('linux', f, false), false); // apagar o que não existe não dá erro
let called = null;
S.setShortcut('win32', path.join(tmp, 'w.lnk'), true, { exec: 'C:\\q.exe', writeShortcutLink: (p, m, o) => { called = [m, o.target]; fs.writeFileSync(p, ''); return true; } });
assert.deepStrictEqual(called, ['create', 'C:\\q.exe']);
const c = path.join(tmp, 'cfg', 'launcher.json');
assert.deepStrictEqual(S.load(c), {});
S.save(c, { closeOnPlay: true });
assert.deepStrictEqual(S.load(c), { closeOnPlay: true });
console.log('6 testes de ajustes ok');
