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

check('v6.6->v6.7 (history): CONFIG VERSION v5.6->...->v6.4->v6.5->v6.6->v6.7 (sci-row: stok dim + D + rate)', cfg.includes("VERSION: 'v6.7'") && fs.readFileSync('/home/u/society/index.html','utf8').includes('Society v6.7'));
check('v6.6->v6.7 (history): title v6.6->v6.7', html.includes('<title>Society v6.7</title>'));
check('v6.3: main.js tickFlash — pulse td-d-people (D naseleniya v moment tika)', main.includes("const pd2 = el.querySelector('#td-d-people');"));
check('v6.6: main.js tickFlash — pulse td-d-prod/td-d-cons/td-d-sci (D za tik v moment tika)', main.includes("const pdd = el.querySelector('#td-d-prod');") && main.includes("const cd = el.querySelector('#td-d-cons');") && main.includes("const sd = el.querySelector('#td-d-sci');"));
// net-color in tick panel
check('v5.7: CSS .td-net.pos + .td-row.pos (green)', html.includes('.tick-delta .td-row.td-net.pos, .tick-delta .td-row.pos { color: #4aff8a; }'));
check('v2.8: CSS .td-net.neg (red)', html.includes('.tick-delta .td-row.td-net.neg { color: #ff4a4a; }'));
check('v2.8: CSS td-net .td-row-v inherit (color goes to value)', html.includes('.tick-delta .td-row.td-net.pos .td-row-v,'));
// tick-bar flash
check('v2.8: CSS .tick-bar.tick-pulse (flash)', html.includes('#tick-progress .tick-bar.tick-pulse { animation: tickbar 1s linear infinite, tickbarflash 0.5s ease-out; }'));
check('v2.8: keyframes tickbarflash', html.includes('@keyframes tickbarflash'));
// main.js: flash the bar on tick
check('v2.8: main.js tickFlash → tick-bar pulse', main.includes("const b = document.querySelector('#tick-progress .tick-bar');"));
check('v2.8: main.js adds tick-pulse to bar', main.includes('b.classList.add(\'tick-pulse\');'));
// tdDeltaRows: net row carries pos/neg class (existing behavior, regression)
const ui = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v3.18: tdDeltaRows net-row class pos/neg/zero (regression)', ui.includes('<div class="td-row td-net \' + netCls + \'">'));
// v3.11: B25 — flash на обёртке #tick-panel (страница не дёргается) + net 24px/glow
check('v3.11: CSS #tick-panel.tick-flash', html.includes('#tick-panel.tick-flash { animation: tickflash 0.5s ease-out; }'));
check('v3.11: main.js tickFlash → #tick-panel flash', main.includes("const panel = document.getElementById('tick-panel');") && main.includes('panel.classList.add(\'tick-flash\');'));
check('v3.11: element #tick-panel', html.includes('id="tick-panel"'));
check('v3.24 (B22): CSS .td-net 22px + glow', html.includes('.tick-delta .td-row.td-net { font-size: 22px; }') && html.includes('text-shadow: 0 0 10px currentColor;'));
// v3.12 (B25): rowpulse — БЕЗ translateX (страница не дёргается при тике; только glow)
check('v3.12: CSS rowpulse без translateX (B25)', html.includes('@keyframes rowpulse') && !html.split('@keyframes rowpulse')[1].split('}')[0].includes('translateX'));
check('v3.12: CSS rowpulse glow (text-shadow)', html.includes('text-shadow: 0 0 12px #ffcc55'));
check('v3.14: CSS td-sci 15px (наука за тик — вперёд, не dim)', html.includes('.tick-delta .td-row.td-sci { font-size: 15px; }'));
check('v4.8: CSS sci-Δ pulse отдельно (stock не мигает)', html.includes('.tick-delta .td-sci .td-delta.tick-pulse { animation: rowpulse 0.8s ease-out; }'));
check('v6.7: HTML sci-stroka = nauka (td-v-sci stok dim + td-d-sci delta vpered + td-sci-per-tick stavka)', html.includes('id="td-v-sci"') && html.includes('id="td-d-sci"') && html.includes('id="td-sci-per-tick"'));
check('v6.7: sci-row = stok (td-v-dim) + td-d-sci + td-sci-per-tick (tickFlash находит)', html.includes('🔬 наука</div><div class="td-row-v td-v-dim" id="td-v-sci">0</div><span class="td-delta td-d-sci" id="td-d-sci"></span><span class="td-v-dim sci-per-tick" id="td-sci-per-tick">+1</span>'));
check('v5.6: CSS .td-row.td-sci .td-stock (сток читаемее: opacity 0.75, #8888aa)', html.includes('.tick-delta .td-row.td-sci .td-stock { font-size: 12px; font-weight: 600; opacity: 0.75; color: #8888aa; margin-left: 8px; }'));
check('v3.14: CSS td-state (сток/инструменты — фон)', html.includes('.tick-delta .td-row.td-state { font-size: 12px; opacity: 0.55; }'));

// v3.15: тик-панель на старте — updateUI() ПЕРЕД первым тиком (stale placeholder «🔬 +0 sci» жил 1s: renderTickDelta только в первом gameTick — первая секунда = мусор, не состояние)
check('v3.15: main.js updateUI() before setInterval (чистая панель на старте, не placeholder)',
    main.includes('updateUI();') && main.indexOf('updateUI();') < main.indexOf('setInterval(gameTick, 1000);'));

// v3.17 (global-UI): placeholder убран из index.html — панель чистая до первого renderTickDelta
const html17 = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
check('v3.17: index.html без placeholder (td-row1/+0 sci)', !html17.includes('td-row1') && !html17.includes('+0 sci'));

process.exit(failures ? 1 : 0);

// v3.19 (B25): tick-bar flash НЕ ломает заполнение (было: tickbarflash replace tickbar — bar stop 0.5s)
check('v3.19: CSS .tick-bar.tick-pulse = tickbar + tickbarflash (dual, fill continues)', html.includes('#tick-progress .tick-bar.tick-pulse { animation: tickbar 1s linear infinite, tickbarflash 0.5s ease-out; }'));
