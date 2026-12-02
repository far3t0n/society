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

check('v3.13: CONFIG.VERSION (regression v3.12)', cfg.includes("VERSION: 'v3.13'"));
check('v3.13: title (regression v3.12)', html.includes('<title>Society v3.13</title>'));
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
// v3.11: B25 — flash на обёртке #tick-panel (страница не дёргается) + net 24px/glow
check('v3.11: CSS #tick-panel.tick-flash', html.includes('#tick-panel.tick-flash { animation: tickflash 0.5s ease-out; }'));
check('v3.11: main.js tickFlash → #tick-panel flash', main.includes("const panel = document.getElementById('tick-panel');") && main.includes('panel.classList.add(\'tick-flash\');'));
check('v3.11: element #tick-panel', html.includes('id="tick-panel"'));
check('v3.11: CSS .td-net 24px + glow', html.includes('.tick-delta .td-row.td-net { font-size: 24px; }') && html.includes('text-shadow: 0 0 10px currentColor;'));
// v3.12 (B25): rowpulse — БЕЗ translateX (страница не дёргается при тике; только glow)
check('v3.12: CSS rowpulse без translateX (B25)', html.includes('@keyframes rowpulse') && !html.split('@keyframes rowpulse')[1].split('}')[0].includes('translateX'));
check('v3.12: CSS rowpulse glow (text-shadow)', html.includes('text-shadow: 0 0 12px #ffcc55'));
check('v3.13: CONFIG.VERSION', cfg.includes("VERSION: 'v3.13'"));
check('v3.13: title', html.includes('<title>Society v3.13</title>'));

process.exit(failures ? 1 : 0);

// v3.13: «⊕ за тик» — отдельная строка (сколько науки капнуло за тик; сток 🔬 не маскирует дельту)
{
  fresh();
  API.ui();
  const sciRow = (h) => { const m = h.match(/td-sci[^>]*>\s*<div class="td-row-l">[^<]*<\/div>\s*<div class="td-row-v">([^<]*)</); return m ? m[1] : null; };
  const html0 = __els['tick-delta'].innerHTML;
  check('v3.13: td-sci — строка «⊕ за тик» есть (noTick — ставка scienceRate)',
        html0.includes('td-sci') && html0.includes('⊕ за тик'));
  check('v3.13: td-sci noTick = +1 (scienceRate 1%×100, got ' + sciRow(html0) + ')',
        sciRow(html0) === '+1');
  API.tick();
  const html1 = __els['tick-delta'].innerHTML;
  check('v3.13: td-sci после тика = дельта +1, строка одна (got ' + sciRow(html1) + ')',
        (html1.match(/td-sci/g) || []).length === 1 && sciRow(html1) === '+1');
}
