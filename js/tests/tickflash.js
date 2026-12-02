// v2.8: tickFlash — tick-bar flash + net-color (CSS-asserts; headless, UI-only)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const main = fs.readFileSync(path.join(root, 'js/main.js'), 'utf8');
const cfg = fs.readFileSync(path.join(root, 'js/config.js'), 'utf8');

check('v2.8: CONFIG.VERSION = v2.8', cfg.includes("VERSION: 'v2.8'"));
check('v2.8: title v2.8', html.includes('<title>Society v2.8</title>'));
// net-color in tick panel
check('v2.8: CSS .td-net.pos (green)', html.includes('.tick-delta .td-row.td-net.pos { color: #4aff8a; }'));
check('v2.8: CSS .td-net.neg (red)', html.includes('.tick-delta .td-row.td-net.neg { color: #ff4a4a; }'));
check('v2.8: CSS td-net .td-row-v inherit (color goes to value)', html.includes('.tick-delta .td-row.td-net.pos .td-row-v,'));
// tick-bar flash
check('v2.8: CSS .tick-bar.tick-pulse (flash)', html.includes('#tick-progress .tick-bar.tick-pulse { animation: tickbarflash 0.5s ease-out; }'));
check('v2.8: keyframes tickbarflash', html.includes('@keyframes tickbarflash'));
// main.js: flash the bar on tick
check('v2.8: main.js tickFlash → tick-bar pulse', main.includes("const b = document.querySelector('#tick-progress .tick-bar');"));
check('v2.8: main.js adds tick-pulse to bar', main.includes('b.classList.add(\'tick-pulse\');'));
// tdDeltaRows: net row carries pos/neg class (existing behavior, regression)
const ui = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v2.8: tdDeltaRows net-row class pos/neg (regression)', ui.includes('<div class="td-row td-net \' + cls(net) + \'">'));

process.exit(failures ? 1 : 0);
