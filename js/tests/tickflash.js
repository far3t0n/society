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

check('v10.0: CONFIG VERSION единая точка (title без версии)', /VERSION: 'v\d+/ .test(cfg));
check('v10.0: title БЕЗ версии (renderCoreMeta из CONFIG.VERSION)', !html.match(/<title>Society v/))
check('v9.1: main.js tickFlash — pulse() хелпер (единая точка remove→reflow→add)', main.includes('function pulse(el, cls)') && main.includes('void el.offsetWidth'));
check('v11.9: main.js parses without SyntaxError', (function() { try { new Function(main); return true; } catch(e) { console.log('  parse error:', e.message); return false; } })());
check('v11.9: main.js — function tickFlash declared (not orphaned body)', /function tickFlash\s*\(/.test(main));
check('v9.1: main.js tickFlash — все 5 Δ-целей в цикле (net/people/prod/cons/sci)', main.includes("for (const id of ['td-d-net', 'td-d-people', 'td-d-produced', 'td-d-consumption', 'td-d-sci']"));
// net-color in tick panel
check('v5.7: CSS .td-net.pos + .td-row.pos (green)', html.includes('.tick-delta .td-row.td-net.pos, .tick-delta .td-row.pos { color: #4aff8a; }'));
check('v2.8: CSS .td-net.neg (red)', html.includes('.tick-delta .td-row.td-net.neg { color: #ff4a4a; }'));
check('v2.8: CSS td-net .td-row-v inherit (color goes to value)', html.includes('.tick-delta .td-row.td-net.pos .td-row-v,'));
// tick-bar flash
check('v2.8: CSS .tick-bar.tick-pulse (flash)', html.includes('#tick-progress .tick-bar.tick-pulse { animation: tickbar 1s linear infinite, tickbarflash 0.5s ease-out; }'));
check('v2.8: keyframes tickbarflash', html.includes('@keyframes tickbarflash'));
// main.js: flash the bar on tick
check('v2.8: main.js tickFlash → tick-bar pulse', main.includes("const b = document.querySelector('#tick-progress .tick-bar');"));
check('v9.1: main.js tickFlash → bar pulse + tick-sync', main.includes('pulse(b, \'tick-pulse\')') && main.includes('pulse(b, \'tick-sync\')'));
// tdDeltaRows: net row carries pos/neg class (existing behavior, regression)
const ui = fs.readFileSync(path.join(root, 'js/tickdelta.js'), 'utf8'); // v11.59: tickdelta.js (было ui.js)
check('v7.2: tdRowCls net-row class pos/neg/zero (regression)', ui.includes('tdRowCls'));
// v3.11: B25 — flash на обёртке #tick-panel (страница не дёргается) + net 24px/glow
check('v3.11: CSS #tick-panel.tick-flash', html.includes('#tick-panel.tick-flash { animation: tickflash 0.5s ease-out; }'));
check('v9.1: main.js tickFlash → #tick-panel flash', main.includes("pulse(panel, 'tick-flash')"));
check('v3.11: element #tick-panel', html.includes('id="tick-panel"'));
check('v3.24 (B22): CSS .td-net 22px + glow', html.includes('.tick-delta .td-row.td-net { font-size: 22px; }') && html.includes('text-shadow: 0 0 10px currentColor;'));
// v3.12 (B25): rowpulse — БЕЗ translateX (страница не дёргается при тике; только glow)
check('v3.12: CSS rowpulse без translateX (B25)', html.includes('@keyframes rowpulse') && !html.split('@keyframes rowpulse')[1].split('}')[0].includes('translateX'));
check('v3.12: CSS rowpulse glow (text-shadow)', html.includes('text-shadow: 0 0 12px #ffcc55'));
check('v6.8: CSS td-sci 14px (kompaktnee, B22)', html.includes('.tick-delta .td-row.td-sci { font-size: 14px; }'));
check('v4.8: CSS sci-Δ pulse отдельно (stock не мигает)', html.includes('.tick-delta .td-sci .td-delta.tick-pulse { animation: rowpulse 0.8s ease-out; }'));
check('v11.4: HTML sci-stroka = nauka (td-v-sci stok dim + td-d-sci delta; td-sci-per-tick mёртв — ubran)', html.includes('id="td-v-sci"') && html.includes('id="td-d-sci"') && !html.includes('td-sci-per-tick'));
check(String.raw`v12.106: sci-row = stok (td-v-dim) + sci-rate (td-v-sci-rate) + td-d-sci (bez mёртвого td-sci-per-tick)`, html.includes(String.raw`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M9 3h6v4l4 7a5 5 0 0 1-5 7h-4a5 5 0 0 1-5-7l4-7V3z"/></svg> наука</div><div class="td-row-v td-v-dim" id="td-v-sci">0</div><span class="td-sci-rate" id="td-v-sci-rate"></span><span class="td-delta td-d-sci" id="td-d-sci"></span>`));
check('v6.8: CSS .td-stock ubran (uzel td-v-sci-stock mertv, stok = td-v-dim)', !html.includes('.td-stock {'));
check('v11.4: CSS td-lab-*/td-state/td-d-tools/.td-row.sci убраны (мёртвы: узлов нет в скелете)', !html.includes('td-lab-w') && !html.includes('td-row.td-state') && !html.includes('td-d-tools') && !html.includes('td-row.sci'));


// v11.11: tickFlash → 3 подфункции (flashTickPanel/flashExternals/flashTickBar)
check('v11.11: main.js — flashTickPanel declared', /function flashTickPanel\s*\(/.test(main));
check('v11.11: main.js — flashExternals declared', /function flashExternals\s*\(/.test(main));
check('v11.11: main.js — flashTickBar declared', /function flashTickBar\s*\(/.test(main));
check('v11.11: tickFlash — оркестратор вызывает 3 подфункции', main.includes('flashTickPanel();') && main.includes('flashExternals();') && main.includes('flashTickBar();'));
check('v11.11: flashTickPanel — #tick-delta guard → throw', main.includes("throw new Error('flashTickPanel: нет #tick-delta')"));
check('v11.11: flashTickBar — bar pulse + tick-sync', main.includes("pulse(b, 'tick-pulse'); pulse(b, 'tick-sync');"));

// v3.15: тик-панель на старте — updateUI() ПЕРЕД первым тиком (stale placeholder «🔬 +0 sci» жил 1s: renderTickDelta только в первом gameTick — первая секунда = мусор, не состояние)
check('v3.15: main.js updateUI() before setInterval (чистая панель на старте, не placeholder)',
    main.includes('updateUI();') && main.indexOf('updateUI();') < main.indexOf('setInterval(gameTick, CONFIG.TICK_MS);'));

// v3.17 (global-UI): placeholder убран из index.html — панель чистая до первого renderTickDelta
const html17 = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
check('v3.17: index.html без placeholder (td-row1/+0 sci)', !html17.includes('td-row1') && !html17.includes('+0 sci'));

// v9.1 (refactor-tickflash): все 9+ целей tickFlash на месте (regression)
check('v9.1: tickFlash — hex-home pulse', main.includes("['hex-home', 'tick-pulse']"));
check('v9.1: tickFlash — people-d pulse', main.includes("['people-d', 'tick-pulse']"));
check('v9.1: tickFlash — balance bl-flash', main.includes("['balance', 'bl-flash']"));
check('v9.1: tickFlash — .td-row forEach pulse', main.includes("el.querySelectorAll('.td-row').forEach(r => pulse(r, 'tick-pulse'))"));
check('v9.1: main.js без дублей remove→add (всё через pulse)', (main.replace(/function pulse[\s\S]*?\n}/, '').split('classList.remove').length - 1) <= 1);

// v11.43 (refactor-main-throw): flashExternals/flashTickBar/tickFlash - getElementById -> throw (CODING_RULES 12)
check('v11.43: flashExternals - #tick guard -> throw', main.includes("throw new Error('flashExternals: нет #' + id)") && main.includes("['tick', 'tick-pulse']"));
check('v11.43: flashExternals - #hex-home guard -> throw', main.includes("throw new Error('flashExternals: нет #' + id)") && main.includes("['hex-home', 'tick-pulse']"));
check('v11.43: flashExternals - #people-d guard -> throw', main.includes("throw new Error('flashExternals: нет #' + id)") && main.includes("['people-d', 'tick-pulse']"));
check('v11.43: flashExternals - #balance guard -> throw', main.includes("throw new Error('flashExternals: нет #' + id)") && main.includes("['balance', 'bl-flash']"));
check('v11.43: flashTickBar - guard-silence -> throw', main.includes("throw new Error('flashTickBar: нет #tick-progress .tick-bar')"));
check('v11.43: tickFlash - #tick-panel guard -> throw', main.includes("throw new Error('tickFlash: нет #tick-panel')"));
process.exit(failures ? 1 : 0);

// v3.19 (B25): tick-bar flash НЕ ломает заполнение (было: tickbarflash replace tickbar — bar stop 0.5s)
check('v3.19: CSS .tick-bar.tick-pulse = tickbar + tickbarflash (dual, fill continues)', html.includes('#tick-progress .tick-bar.tick-pulse { animation: tickbar 1s linear infinite, tickbarflash 0.5s ease-out; }'));
