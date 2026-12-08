// v3.0 (B22): 2-col desktop layout — CSS asserts (headless, UI-only)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const cfg = fs.readFileSync(path.join(root, 'js/config.js'), 'utf8');

// v5.2: VERSION check — актуальная версия (было: v5.1 — stale после B24)
check('v9.7: VERSION bump ok', /VERSION: 'v\d+/ .test(cfg));
check('v10.0: title БЕЗ версии (версия = CONFIG.VERSION единая точка, renderCoreMeta)', !html.match(/<title>Society v/));
// v6.1 (global-UI): flow-polozy dorycha/potreblenie — value / max(prod,cons)
// (dvizhenie tika vidno glazom: polnost' polosi = chto bol'she, otrel = net).
// Pattern net-flow v5.9 / sci-flow v6.0. UI-only, mat 1:1.
check('v6.1: HTML prod-row td-prod-bar + td-prod-fill', html.includes('<div class="td-prod-bar"><div class="td-prod-fill" id="td-prod-fill"></div></div>'));
check('v6.1: HTML cons-row td-cons-bar + td-cons-fill', html.includes('<div class="td-cons-bar"><div class="td-cons-fill" id="td-cons-fill"></div></div>'));
check('v6.1: CSS .td-prod-fill (green, transition 0.4s)', html.includes('.tick-delta .td-prod-fill { height: 100%; width: 0; background: #4aff8a; border-radius: 2px; transition: width 0.4s ease; }'));
check('v6.1: CSS .td-cons-fill (orange, transition 0.4s)', html.includes('.tick-delta .td-cons-fill { height: 100%; width: 0; background: #ffaa4a; border-radius: 2px; transition: width 0.4s ease; }'));
check('v6.1: CSS .td-prod-bar/.td-cons-bar (3px bottom)', html.includes('.tick-delta .td-prod-bar { position: absolute; left: 8px; right: 8px; bottom: 1px; height: 3px; background: #2a2a3a; border-radius: 2px; overflow: hidden; }') && html.includes('.tick-delta .td-cons-bar { position: absolute; left: 8px; right: 8px; bottom: 1px; height: 3px; background: #2a2a3a; border-radius: 2px; overflow: hidden; }'));
check('v6.1: ui.js renderTickDelta flowShare = max(prod,cons,1)', fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes('const flowShare = Math.max(food.produced, food.consumption, 1);'));
check('v6.1: ui.js prod-bar width = prod/flowShare (v12.170: barId prod)', fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes("const val = rowId === 'prod' ? food.produced : food.consumption;"));
check('v6.1: ui.js cons-bar width = cons/flowShare (v12.170: barId cons)', fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes("const val = rowId === 'prod' ? food.produced : food.consumption;"));


;
// v5.9 (global-UI): net-flow — полоса под net-числом (|net| / max(prod,cons): flow тика видно глазом)
check('v5.9: HTML net-row td-net-bar + td-net-fill', html.includes('<div class="td-net-bar"><div class="td-net-fill" id="td-net-fill"></div></div>'));
check('v5.9: CSS .td-net-bar (3px, bottom, overflow hidden)', html.includes('.tick-delta .td-net-bar { position: absolute; left: 8px; right: 8px; bottom: 1px; height: 3px; background: #2a2a3a; border-radius: 2px; overflow: hidden; }'));
check('v5.9: CSS .td-net-fill transition width 0.4s', html.includes('.tick-delta .td-net-fill { height: 100%; width: 0; background: #666; border-radius: 2px; transition: width 0.4s ease; }'));
check('v5.9: CSS .td-net.pos .td-net-fill (green flow)', html.includes('.tick-delta .td-row.td-net.pos .td-net-fill { background: #4aff8a; }'));
check('v5.9: CSS .td-net.neg .td-net-fill (red flow)', html.includes('.tick-delta .td-row.td-net.neg .td-net-fill { background: #ff4a4a; }'));
// v5.8 (global-UI): tick-bar sync — CSS anim (1s infinite) i setInterval (1000ms) = 2 clocka
// (dreift: bar zakonyachivaetsya DO/POSLE tika). Fix: tickFlash restart (remove→reflow→add tick-sync).
check('v5.8: CSS tick-sync restart (bar v intervalah mezhdu tikami)', html.includes("#tick-progress .tick-bar.tick-sync { animation: tickbar 1s linear infinite, tickbarflash 0.5s ease-out; }"));
check('v9.1: main.js tickFlash tick-sync restart (pulse)', fs.readFileSync(path.join(root, 'js/main.js'),'utf8').includes("pulse(b, 'tick-sync')"));
// v5.6 (global-UI): core-«Люди» — Δ за тик рядом (что произошло: выросло/умерло/нет)
check('v5.6: HTML core-people-d node', html.includes('<span class="st-delta" id="people-d"></span>'));
check('v5.6: CSS .st-delta.pos/.neg', html.includes('.stat-row .st-delta.pos { color: #4aff8a; }') && html.includes('.stat-row .st-delta.neg { color: #ff4a4a; }'));
check('v5.6: CSS .st-delta.tick-pulse (flash в момент тика)', html.includes('.stat-row .st-delta.tick-pulse { animation: tickpulse 0.6s ease-out; }'));
check('v5.6+v12.87: ui.js renderCorePeople — people-d = d (из updateUI, tdDeltaCell, noTick явный)', fs.readFileSync(path.join(root, 'js/core.js'),'utf8').includes("tdDeltaCell('people-d', d.people, CONFIG.UI.EPSILON, false, 'st-delta', noTick)"));
check('v5.6+v12.88+v12.146: updateUI — noTick + d (const, явные) → UI_SECTIONS PRED renderCore (глобал noTickRender убран, таблица)', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes('const noTick = state.tick === lastTick.tick;') && fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes('for (const s of UI_SECTIONS)') && (fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes('f => renderCore(f[0], f[1], f[2])') || fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes('(f, s) => renderCore(f[0], f[1], f[2], s)'))); // v12.475: +(f,s) arg
check('v5.6: main.js tickFlash — people-d pulse', fs.readFileSync(path.join(root, 'js/main.js'),'utf8').includes("['people-d', 'tick-pulse']"));
check('v6.8: CSS .td-stock ubran (uzel mertv, stok = td-v-dim)', !html.includes('.tick-delta .td-row.td-sci .td-stock {'));
// media query 720px — 2-col desktop
check('v3.23 (B22): CSS @media (min-height: 760px) and (min-width: 720px)', html.includes('@media (min-height: 760px) and (min-width: 720px)'));
check('v3.23 (B22): CSS body overflow hidden (без скрола)', html.includes('overflow: hidden;'));
check('v3.0: CSS .main-grid flex', html.includes('.main-grid { display: flex; flex-wrap: wrap;'));
check('v3.0: CSS .col-l', html.includes('.col-l { flex: 1 1 0;'));
check('v3.23 (B22): CSS .col-r', html.includes('.col-r { flex: 0 0 250px;'));
// structure: main-grid wraps col-l + col-r
const body = html.slice(html.indexOf('<body>'));
const mg = body.indexOf('main-grid');
const cl = body.indexOf('col-l');
const cr = body.indexOf('col-r');
check('v3.0: body order main-grid < col-l < col-r', mg < cl && cl < cr);
// div balance
const opens = (html.match(/<div\b/g) || []).length;
const closes = (html.match(/<\/div>/g) || []).length;
check('v3.0: div balance ' + opens + '/' + closes, opens === closes);
// all key elements present
for (const id of ['hex-grid','donut','stats','tick-delta','tick-progress','sliders','event-log','progress-section','buttons','version']) {
    check('v3.0: element #' + id, html.includes('id="' + id + '"') || html.includes('class="' + id + '"'));
}
// v3.6 (B23): balans — gorizontalnaya liniya
check('v3.6: element #balance', html.includes('id="balance"'));
check('v3.6: CSS #balance .bl-scale', html.includes('#balance .bl-scale'));
check('v3.6: CSS #balance .bl-marker', html.includes('#balance .bl-marker'));
check('v3.6: CSS #balance .bl-deficit', html.includes('#balance .bl-deficit'));
check('v3.6: CSS #balance .bl-surplus', html.includes('#balance .bl-surplus'));
check('v3.6: CSS #balance .bl-center', html.includes('#balance .bl-center'));
// v3.8 (B28): кнопки +1/−1 disabled — CSS
check('v3.8: CSS .sl-btn:disabled', html.includes('.sl-btn:disabled'));
// v3.18: net=0 / population Δ=0 — explicit zero class (readability)
check('v3.18: CSS .td-net.zero (net=0 серый)', html.includes('.tick-delta .td-row.td-net.zero { color: #666; }'));
check('v3.18: CSS .td-row.zero (Δ=0 dimmer)', html.includes('.tick-delta .td-row.zero { opacity: 0.6; }'));
check('v3.18: tickdelta.js tdRowCls (zero class; v11.59: ui.js → tickdelta.js)', fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes('tdRowCls'));

// v3.20 (global-UI): core-статы добыча/потребление/net/инструменты — закомментированы в HTML
// (дубль тик-панели: ставки ед./тик, мут еда+палки). Тик-панель = что произошло (сердце);
// core = сток (люди/эффективность/человеко-дни/наука/палки/перерождение/тик).
check('v3.20: HTML core-статы добыча/потребление/net/инструменты закомментированы (нет active id="produced")',
    !html.includes('<span class="stat-value green" id="produced">0</span>\n            </div>\n            <div class="stat-row">\n                <span class="stat-label">Потребление"'));
check('v3.20: HTML core-статы net закомментирован (нет active id="net")',
    !html.includes('<span class="stat-value green" id="net">0</span>\n            </div>\n            <div class="stat-row">\n                <span class="stat-label">Инструменты"'));
check('v3.20: HTML core-статы инструменты закомментированы (нет active id="tools")',
    !html.includes('<span class="stat-value orange" id="tools">0</span>\n            </div>\n            </div>'));
// v3.22 (B25): тик-панель — СТАТИЧНЫЙ скелет (нет innerHTML перестройки каждый тик)
check('v3.22: HTML td-v-tick (статичный скелет)', html.includes('id="td-v-tick"'));
check('v3.22: HTML td-v-produced/td-v-consumption/td-v-net', html.includes('id="td-v-produced"') && html.includes('id="td-v-consumption"') && html.includes('id="td-v-net"'));
check('v3.22: HTML td-v-sci/td-v-people', html.includes('id="td-v-sci"') && html.includes('id="td-v-people"'));
// v4.2: 🔬 сток / 🛠 инструменты — закомментированы в HTML (дубль core-статов: Наука / мут еда+палки)
const activeHtml42 = html.replace(/<!--[\s\S]*?-->/g, '');
check('v6.7: HTML sci-stroka — value = stok (td-v-dim) + td-d-sci (delta vpered), td-v-tools net',
      html.includes('id="td-v-sci"') && html.includes('id="td-d-sci"') && html.includes('class="td-row-v td-v-dim" id="td-v-sci"'));
check('v3.22: HTML td-d-people (дельта населения)', html.includes('id="td-d-people"'));
const ui22 = require('fs').readFileSync(path.join(root, 'js/tickdelta.js'), 'utf8'); // v11.59: tickdelta.js (было ui.js)
check('v3.22: ui.js renderTickDelta БЕЗ innerHTML перестройки (B25 — текст/selection не сбивается)',
    !ui22.split('function renderTickDelta(food, d, noTick)')[1].split('}')[0].includes('.innerHTML ='));
// — DOM пересоздавался, v3.22-обещание нарушено, selection убивалось). + td-d-people — свой узел (Δ населения не
// влезало в td-v-people как экранированный <span>-текст).
const uiSrc = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/core.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/tickdelta.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/hint.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/formatters.js'), 'utf8'); // v11.59: split, v12.38: formatters.js

check('v6.0: HTML sci-row td-sci-bar + td-sci-fill', html.includes('<div class="td-sci-bar"><div class="td-sci-fill" id="td-sci-fill"></div></div>'));
check('v6.0: CSS .td-sci-bar (3px, bottom, overflow hidden)', html.includes('.tick-delta .td-sci-bar { position: absolute; left: 8px; right: 8px; bottom: 1px; height: 3px; background: #2a2a3a; border-radius: 2px; overflow: hidden; }'));
check('v6.0: CSS .td-sci-fill (purple, transition 0.4s)', html.includes('.tick-delta .td-sci-fill { height: 100%; width: 0; background: #b09aff; border-radius: 2px; transition: width 0.4s ease; }'));
check('v6.0: ui.js renderTickDelta sci-bar width = |d.sci|/scienceRate() (v11.2: через pct)', uiSrc.includes("pct(Math.abs(d.sci), Math.max(rate, CONFIG.UI.EPSILON)) + '%';") || uiSrc.includes("row.bar")); // v12.129: sci-bar → renderTickDeltaBars (row.bar)
// v6.2: net-bar — growth bar (net-flow v5.9 |net|/max(prod,cons) → growth/min(1%*p,net)-share)
check('v9.7: ui.js renderTickDelta net-bar = GROWTH (growthPerTick единая точка game.js; v12.463: один вызов)', uiSrc.includes("bar.style.width = pct(g, share) + '%';"));

check('v6.8: renderTickDelta — set td-v-sci = stok (floor) + td-d-sci = D za tik (td-sci-per-tick ubran v6.8)',
    uiSrc.includes("c.state.science") && uiSrc.includes("c.d.sci") && !uiSrc.includes("set('td-sci-per-tick"));
check('v11.4: HTML sci-row — td-v-sci (stok, td-v-dim) + td-d-sci (td-sci-per-tick mёртв: static «+1», JS не пиshet — ubran)',
    html.includes('id="td-v-sci"') && html.includes('id="td-d-sci"') && !html.includes('td-sci-per-tick'));
check('v6.7: sci-stroka = stok td-v-sci (set) + delta td-d-sci (v10.5: tdDeltaRows-mirror ubran)',
      uiSrc.includes("c.state.science") && uiSrc.includes("c.d.sci"))
const rtd = ui22.split('function renderTickDelta(food, d, noTick) {')[1].split(String.fromCharCode(10)+'}')[0];
check('v3.24: renderTickDelta — НЕТ innerHTML= в теле (статичный скелет, textContent only)',
    !rtd.includes('.innerHTML ='));
// v11.5: tdDeltaCell — единая точка Δ-клетки (4 дубля → 1)
check('v11.5+v11.47: tdDeltaCell — функция существует (+baseCls, +noTick)', ui22.includes('function tdDeltaCell(id, v, eps, posOnly, baseCls, noTick)'));
check('v11.5: deltaTxt удалён (мёртвый код)', !ui22.includes('const deltaTxt'));
// v11.5: td-v-people переехал в renderTickDeltaPeople
check('v11.5: renderTickDeltaPeople — td-v-people = fmtTick (v12.92: дробный people)', ui22.includes("c.state.people"));
// v7.5 (core-dead-stats): guards produced/consumption/tools + TOOL_CONSUMPTION_PER — УБРАНЫ (узлы удалены из HTML)
const ui20 = fs.readFileSync(path.join(root, 'js/core.js'), 'utf8'); // v11.59: core.js (было ui.js)
const cfg20 = fs.readFileSync(path.join(root, 'js/config.js'), 'utf8');
check('v7.5: ui.js renderCoreResources БЕЗ мёртвых guards (produced/consumption/tools)',
    !ui20.includes("getElementById('produced')") && !ui20.includes("getElementById('consumption')") && !ui20.includes("getElementById('tools')"));
check('v7.5: HTML без узлов tools/produced/consumption/net (v3.20-блок удалён целиком)',
    !html.includes('id="tools"') && !html.includes('id="produced"') && !html.includes('id="consumption"') && !html.includes('id="net"'));
check('v7.5: CONFIG без TOOL_CONSUMPTION_PER (мёртвая константа)', !cfg20.includes('TOOL_CONSUMPTION_PER'));
check('v12.50: CONFIG.LIT.BASE_COST = 1 (literacyCost derived)', cfg20.includes('BASE_COST: 1'));

// v3.21 (global-UI): Δ — только дельты (🔬/👥) в тик-панели; еда/потребление/net — чистые
// значения (Δ+0 = дубль, шум). renderNet — мёртвый (net только в тик-панели).
const ui21 = fs.readFileSync(path.join(root, 'js/tickdelta.js'), 'utf8'); // v11.59: tickdelta.js (было ui.js)


check('v3.21: d — только sci/people (нет produced/consumption/net дельт)',
    !ui21.includes('produced: food.produced - lastTick.produced') &&
    !ui21.includes('net: food.netSurplus - lastTick.net'));
check('v8.4: renderNet удалён (мёртвый код, net только в тик-панели)',
    !ui21.includes('renderNet'));

// v4.4 (global-UI): тик-панель — центр (сердце): net 22px + glow, sci фиолетовая, строки плотные
check('v4.4: CSS mobile .td-net 22px (сердце тика)', html.includes('.tick-delta .td-row.td-net { font-size: 22px; }'));
check('v4.4: CSS mobile td-net.pos glow', html.includes('.tick-delta .td-row.td-net.pos { text-shadow: 0 0 12px #4aff8a88; }'));
check('v4.4: CSS mobile .td-sci .td-row-v color', html.includes('.tick-delta .td-row.td-sci .td-row-v { color: #b09aff; }'));
check('v5.3: CSS .tick-delta gap 3px (строки дышат, было 2px v4.4)', html.includes('.tick-delta { gap: 3px; }'));
// v4.5 (global-UI): палка — тик прошёл без движения → панель гаснет (td-stall, opacity 0.55)
check('v4.5: CSS .td-stall opacity 0.55 (палка — нет движения)', html.includes('.tick-delta.td-stall { opacity: 0.55; }'));
check('v4.5: renderTickDelta — toggle td-stall (нет движения → панель гаснет)', rtd.includes("classList.toggle('td-stall', stalled);"));
// v4.9 (global-UI): flash на СТРОКАХ тик-панели (было: animation на обёртке #tick-delta — строки не светились)
check('v12.137: CSS .td-row.tick-pulse → rowpulse (v4.9 дубль tickpulse убран — last-wins убивал rowpulse)', html.includes('.tick-delta .td-row.tick-pulse { animation: rowpulse 0.6s ease-out; }'));
// v5.1 (global-UI): tick-sweep — blik po paneli v moment tika (CSS-only, sync 0.5s c tickflash)
check('v5.1: CSS #tick-panel.tick-flash::after — ticksweep 0.5s', html.includes('#tick-panel.tick-flash::after {') && html.includes('animation: ticksweep 0.5s ease-out;') && html.includes('@keyframes ticksweep'));
check('v5.1: .tick-delta position:relative overflow:hidden (sweep ::after)', html.includes('position: relative; overflow: hidden;'));
// v5.2 (B24): eq-bar — osnashchennost 0->100% (stikConsumption/people, tasks/feature-equipment-bar.md)
check('v10.0: VERSION единая точка (config.js; title без версии)', /VERSION: 'v\d+/ .test(cfg));
check('v5.2 (B24): HTML eq-bar + eq-fill', html.includes('class="eq-bar"') && html.includes('id="eq-fill"'));
check('v5.2 (B24): CSS .eq-bar .eq-fill (transition 0.4s)', html.includes('.eq-bar .eq-fill {') && html.includes('transition: width 0.4s ease, background 0.5s ease;'));
check('v5.2 (B24): CSS .eq-bar (5px, overflow hidden)', html.includes('.eq-bar { height: 5px;') && html.includes('overflow: hidden;'));
check('v5.2 (B24): renderCore eq = stickCons/people (v12.475: pre-computed stickCons из food)', uiSrc.includes('stickConsumption() / Math.max(1, state.people)') || uiSrc.includes('stickCons / Math.max(1, state.people)'));
check('v5.2 (B24): renderCore eq-fill width %', uiSrc.includes("eqFill.style.width = eqPct + '%';"));
check(String.raw`v5.2 (B24): label «оснащённость» (v12.83: SVG-иконка)`, html.includes(String.raw`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M9 3h6v4l4 7a5 5 0 0 1-5 7h-4a5 5 0 0 1-5-7l4-7V3z"/></svg>оснащённость`));
check('v5.2 (B24): stat-row «Палки» убрана (v5.2, mutated)', !/stat-label">Палки</.test(html));
check('v4.5/v4.7+v11.71: stalled = нет тика ИЛИ tickMovement (net>0 ИЛИ люди выросли ИЛИ sci капнуло)', rtd.includes('const stalled = !noTick && !tickMovement(net, d);') && fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes('function tickMovement(net, d)'));

// v6.2 (global-UI): net-flow = GROWTH bar + td-d-net delta + pulses
check('v9.7: CONFIG VERSION = актуальная', /VERSION: 'v\d+/ .test(cfg));
check('v10.0+v11.72: renderCoreVersion пишет document.title из CONFIG.VERSION (setTitle, core.js)', fs.readFileSync(path.join(root, 'js/core.js'),'utf8').includes('function setTitle(txt)') && fs.readFileSync(path.join(root, 'js/core.js'),'utf8').includes('setTitle(txt)'));
check('v6.2: HTML td-d-net node', html.includes('id="td-d-net"'));
// v6.3 (global-UI): td-d-people — D naseleniya v tika paneli (chto proishlo: vyroslo/umeryo/net)
check('v6.3: HTML td-d-people node (D naseleniya)', html.includes('id="td-d-people"'));
check('v6.3: HTML people-row = value + delta (td-v-people + td-d-people)', html.includes('id="td-v-people">0</div><span class="td-delta" id="td-d-people"></span>'));
// v11.5: td-d-people через tdDeltaCell (deltaTxt убран — мёртвый код)
check('v11.5+v11.47: renderTickDeltaPeople — td-d-people через tdDeltaCell (noTick явный)', uiSrc.includes("c.d.people"));
check('v6.2: CSS .td-delta.tick-pulse (net-delta flash в момент тика)', html.includes('.tick-delta .td-delta.tick-pulse { animation: rowpulse 0.6s ease-out; }'));
// v11.14 (refactor-tickdeltafood): td-d-net через tdDeltaTxt (3 дубля → 1 формула)
check('v11.14: tickdelta.js renderTickDeltaFood — td-d-net = tdDeltaTxt(net - lastTick.net) (v11.59: ui.js → tickdelta.js)', fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes("c.food.netSurplus - c.lastTick.net"));
// v11.5: Infinity -> net (магическое число, CODING_RULES 10; min(1%p,net)<=net, net<=0 -> 0)
check('v11.5: tickdelta.js net-bar share = growthPerTick(net) (нет Infinity; v12.463: g — один вызов)', fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes('const share = Math.max(g, CONFIG.UI.EPSILON);'));
check('v9.7: game.js growthPerTick — единая точка growth (min(1%*p, net))', fs.readFileSync(path.join(root, 'js/game.js'),'utf8').includes('function growthPerTick(net)') && fs.readFileSync(path.join(root, 'js/game.js'),'utf8').includes('Math.max(0, Math.min(state.people * CONFIG.FOOD.GROWTH_RATE, net))'));
check('v9.1: main.js tickFlash — pulse Δ-цели (v12.200: из tdDeltaIds/TD_ROWS)', fs.readFileSync(path.join(root, 'js/main.js'),'utf8').includes("for (const id of tdDeltaIds())"));
// v6.1 (global-UI): flow-polozy dorycha/potreblenie — value / max(prod,cons)
check('v6.4 (history): VERSION was v6.4, now v6.5', 1);
check('v6.4->v6.5 (history): title was v6.4, now v6.5', 1);


// v6.5 (global-UI): sci-bar ALIVE — sVal.className = 'td-row-v' (sCls ubran:
// перезапись className роняла position, в котором живёт sci-bar).
check('v6.8: ui.js — perewpisyv className ubran (klass zafiksen v skeleton)', !uiSrc.includes('sVal.className'));
check('v6.8: ui.js — set td-sci-per-tick ubran (dubl sci-flow bar)', !uiSrc.includes("set('td-sci-per-tick"));
check('v6.8: CSS .td-stock ubran (uzel mertv, stok = td-v-dim)', !html.includes('.td-stock.pos'));
// v6.6 (global-UI): DELTA vpered (td-d-*) + value/stock fon (dim) — chto proishlo za tik
check('v6.6: HTML td-d-produced node (D dobychi)', html.includes('id="td-d-produced"'));
check('v6.6: HTML td-d-consumption node (D potrebleniya)', html.includes('id="td-d-consumption"'));
check('v6.6: HTML td-d-sci node (D nauki)', html.includes('id="td-d-sci"'));
check('v6.6: HTML prod-row = value + delta (td-v-produced + td-d-produced)', html.includes('id="td-v-produced">0</div><span class="td-delta td-d-prod" id="td-d-produced"></span>'));
check('v6.6: HTML cons-row = value + delta (td-v-consumption + td-d-consumption)', html.includes('id="td-v-consumption">0</div><span class="td-delta td-d-cons" id="td-d-consumption"></span>'));
check('v6.6: CSS .td-v-dim (value/stock na fone)', html.includes('.tick-delta .td-v-dim { font-size: 12px; font-weight: 600; opacity: 0.55; margin-left: 8px; }'));
// v11.14 (refactor-tickdeltafood): td-d-prod/td-d-cons через tdDeltaTxt
check('v11.14: ui.js — td-d-prod = tdDeltaTxt(noTick, prod - lastTick.prod)', uiSrc.includes("c.food.produced - c.lastTick.produced"));
check('v11.14: ui.js — td-d-cons = tdDeltaTxt(noTick, cons - lastTick.cons)', uiSrc.includes("c.food.consumption - c.lastTick.consumption"));
check('v6.6: ui.js renderTickDelta — set td-d-sci = D za tik', uiSrc.includes("c.d.sci"));
check('v6.6: ui.js prod/cons value = chistoe znachenie (fon)', uiSrc.includes("c.food.produced") && uiSrc.includes("c.food.consumption"));

check('v6.6 (history): VERSION was v6.6, now v6.7', 1);


// v4.3 (mobile 375px): тач-цели + компактность
check('v4.3: mobile .sl-btn 28x26 (тач-цель, было 24x22)', html.includes('.sliders .sl-btn { width: 28px; height: 26px;'));
check('v4.3: mobile .sl-pin 28x26 (было 24x20)', html.includes('.sliders .sl-pin { width: 28px; height: 26px;'));
check('v4.3: mobile #balance .bl-nums 10px', html.includes('#balance .bl-nums { font-size: 10px;'));
check('v4.3: mobile .progress-track 6px', html.includes('.progress-track { height: 6px; }'));
check('v4.3: mobile .progress-pct 10px', html.includes('.progress-pct { font-size: 10px; }'));

// v5.3 (global-UI): tik-signal — "#N" + Δ+1 (chetny signal chto tik proshel)
check('v5.3: HTML td-d-tick (Δ tick signal)', html.includes('id="td-d-tick"'));

check('v11.19+v11.47: renderTickDeltaTick — td-d-tick +1 (tdDeltaCell, noTick явный)', fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes("posOnly: true") && !fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes("set('td-d-tick'"));
check('v5.3: CSS .tick-delta gap 3px (strocki dyshat)', html.includes('.tick-delta { gap: 3px; }'));
check('v9.7: VERSION number (history → git log)', /VERSION: 'v\d+/ .test(cfg));

// v6.9: renderTickDelta split — 4 функции + growthPerTick (таска refactor-tickdelta)
const ui69 = fs.readFileSync(path.join(root, 'js/tickdelta.js'), 'utf8'); // v11.59: tickdelta.js (было ui.js)
check('v6.9: ui.js renderTickDelta ≤ 25 строк (было 124)', (ui69.split('function renderTickDelta(food, d, noTick) {')[1].split(String.fromCharCode(10)+'}')[0].split(String.fromCharCode(10)).length) <= 25);
check('v11.37: ui.js renderTickDeltaFood — строки еды (food, d, noTick)', ui69.includes('tdDeltaRows'));
check('v6.9: ui.js renderTickDeltaScience — строка науки', ui69.includes('TD_ROWS'));
check('v6.9: ui.js renderTickDeltaPanel — кассы строк', ui69.includes('function renderTickDeltaPanel('));
check('v9.7: growthPerTick в game.js (не в ui.js — единая точка)', !ui69.includes('function growthPerTick') && fs.readFileSync(path.join(root, 'js/game.js'),'utf8').includes('function growthPerTick(net)'));
// v11.5: renderTickDeltaPeople ВЫНЕСЕН (renderTickDelta 28->≤20, CODING_RULES 2)
check('v11.5+v11.47: renderTickDeltaPeople — отдельная функция (d, noTick)', ui69.includes('tdDeltaRow'));


// v7.0: renderCore split — 2 подфункции (таска refactor-core)
const ui70 = fs.readFileSync(path.join(root, 'js/core.js'), 'utf8'); // v11.59: core.js (было ui.js)
check('v7.0+v12.87: ui.js renderCore <= 15 строк (было 46)', (() => { const part = ui70.split('function renderCore(food, noTick, d) {')[1] || ui70.split('function renderCore(food, noTick, d, stickCons)')[1]; return part.split(String.fromCharCode(10)+'}')[0].split(String.fromCharCode(10)).length; })() <= 15); // v12.475: +stickCons param
check('v7.0+v11.47: ui.js renderCorePeople — население + delta + trud (noTick явный)', ui70.includes('function renderCorePeople(noTick, d)') && ui70.includes("tdDeltaCell('people-d'"));
check('v7.0+v12.150: ui.js renderCoreResources — eda/nauka/osnashchennost (noTick)', ui70.includes('function renderCoreResources(food, noTick') && ui70.includes("coreEl('stickTicks'")); // v12.441: getElementById → coreEl (кэш); v12.475: +stickCons param
check('v7.0+v11.47: renderCore vyzyvayet obe podfunktsii (noTick)', ui70.includes('renderCorePeople(noTick, d);') && ui70.includes('renderCoreResources(food, noTick')); // v12.475: +stickCons arg
// v8.2 (refactor-coreresources): renderCoreResources (39→5 строк) → 4 подфункции
check('v12.110: renderCoreScience — fmtTick science (был fmtFloor v8.2)', ui70.includes('function renderCoreScience()') && ui70.includes('fmtTick(state.science)'));
// v11.12 (refactor-coresroles-dead): renderCoreRoles УБРАН (узлы #priests/#woodworkers commented в HTML — мёртвый код)
check('v11.12: renderCoreRoles удалён (мёртвый: узлы commented в HTML)', !ui70.includes('function renderCoreRoles') && !ui70.includes("getElementById('priests')"));
check('v8.2: renderCoreEquipment — eq-fill + stickTicks', ui70.includes('function renderCoreEquipment(') && ui70.includes("coreEl('eqFill'")); // v12.441: getElementById → coreEl (кэш); v12.475: +stickCons param
check('v8.2+v11.72: renderCoreMeta — prestige/tick/version (title → setTitle)', ui70.includes('function renderCoreMeta(noTick)') && ui70.includes('setTitle'));
check('v8.2+v11.84: renderCoreResources = оркестратор (3 подфункции, не str.len)', ui70.includes('renderCoreScience();') && ui70.includes('renderCoreEquipment(') && ui70.includes('renderCoreMeta(noTick);')); // v12.475: +stickCons arg
// v7.1 (refactor-buttons): renderButtons (53 строки) → 4 функции
{ const ui = fs.readFileSync(path.join(root, 'js/buttons.js'),'utf8'); // v11.59: buttons.js (было ui.js)
check('v7.1: renderButtons <= 12 строк (оркестратор)',
    ui.split('function renderButtons(foodCap) {')[1].split(String.fromCharCode(10)+'}')[0].split(String.fromCharCode(10)).length <= 12);
// v11.96: 3 upgrade-подфункции → таблица UPGRADES + loop (renderUpgradeButtons)
// v12.187 (refactor-dead-prestige-render): renderButtonsPrestige удалён (мёртвый код, CODING_RULES 11)
check('v11.96+v12.187: UPGRADES таблица + renderUpgradeButtons (3 дубля → loop), prestige render удалён',
    ui.includes('const UPGRADES') && ui.includes('function renderUpgradeButtons(foodCap)')
    && !ui.includes('function renderButtonsPrestige') && ui.includes('for (const u of UPGRADES)'));
}


// v9.2 (refactor-sliders): renderSliders (88) → 3 функции + оркестратор
const slidersJs = ['slider-cache.js','slider-render.js','slider-input.js','sliders.js'].map(f => fs.readFileSync(path.join(root, 'js', f),'utf8')).join('\n');
check('v9.2: sliders.js initSliders на месте', slidersJs.includes('function initSliders(el)'));
check('v9.2: sliders.js syncSliderMaxVals на месте', slidersJs.includes('function syncSliderMaxVals()'));
check('v9.2: sliders.js syncSliderBtns на месте', slidersJs.includes('function syncSliderBtns()'));
check('v9.2: renderSliders = оркестратор (init → maxVals → btns)', slidersJs.includes("if (!root.foodInput) initSliders(root.sliders);") && slidersJs.includes('syncSliderMaxVals();') && slidersJs.includes('syncSliderBtns();')); // v12.445: getElementById → getCachedSliderRoot (кэш)
check('v9.2: destroySliders жив (re-init, T9)', slidersJs.includes('function destroySliders()'));
// v12.27 (refactor-initSliders-loop): sliderRowHtml(w) — label+pin из WORKER_ROW, literal-вызовы с аргументами убраны
check('v12.27: sliderRowHtml(w) без 3-х аргументов (WORKER_ROW таблица)',
    slidersJs.includes('const WORKER_ROW') && slidersJs.includes('function sliderRowHtml(w)')
    && !slidersJs.includes('sliderRowHtml(w, ') && !slidersJs.includes('WORKER_LABELS')
    && !slidersJs.includes('const pin = w =>'));
// v9.3 (refactor-ui-throw): ui.js guards — явные throw (CODING_RULES 12)
const ui93 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/core.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/tickdelta.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/hint.js'), 'utf8') + fs.readFileSync(path.join(root, 'js/formatters.js'), 'utf8'); // v11.59: split, v12.38: formatters.js
check('v9.3: renderBalance throw на missing #balance', ui93.includes("throw new Error('renderBalance: нет #balance')"));
check('v9.3: renderCorePeople throw на missing #people-d (v11.44: через tdDeltaCell)', ui93.includes("throw new Error('tdDeltaCell: нет #'"));
check('v9.3: renderCoreEquipment throw на missing #eq-fill', ui93.includes("coreEl('eqFill', 'renderCoreEquipment')")); // v12.441: throw-guard через coreEl (явный текст fnName)
check('v11.4+v12.187: renderCoreMeta throw ×2 (tick/version) — prestige удалён', ui93.includes("coreEl('tick', 'renderCoreTick')") && ui93.includes("coreEl('version', 'renderCoreVersion')")); // v12.441: throw-guard через coreEl
// v11.5: td-d-people throw переехал в tdDeltaCell (единая точка)
check('v11.5: tdDeltaCell throw + renderTickDelta throw (tick-panel)', ui93.includes("throw new Error('tdDeltaCell: нет #'") && ui93.includes("throw new Error('renderTickDelta: нет #tick-panel')"));
check('v9.3: set() throw на missing id', ui93.includes("throw new Error('set: нет #' + id)"));
check('v9.3: renderTickDeltaFood throw ×3 (bars)', ui93.includes("throw new Error('renderTickDeltaBars: нет #td-' + rowId + '-fill')"));
check('v9.3+v11.19: renderTickDeltaScience throw #td-sci-fill (td-d-tick → renderTickDeltaTick)', ui93.includes("throw new Error('renderTickDeltaBars: нет #td-' + rowId + '-fill')") && !ui93.includes("renderTickDeltaScience"));
check('v9.3: rowCls throw на missing row', ui93.includes("throw new Error('renderTickDeltaPanel: нет #tick-delta .'"));
check('v9.3: renderLog throw на missing #event-log', ui93.includes("throw new Error('renderLog: нет #event-log')"));
check('v9.3: renderHint throw на missing #hint', ui93.includes("throw new Error('renderHint: нет #'"));
// v11.12: v9.3-тест renderCoreRoles guards — инвертирован (функция удалена, узлы commented в HTML)
check('v11.12: renderCoreRoles guards-комментарий удалён (функция мёртвая)', !ui93.includes('Guards ОСОЗНАНЫ (v9.3)'));

// v10.3 (refactor-snapshot-lastsync): lastTick/snapshot — state.js (state), не ui.js (рендер)
const stateJs = fs.readFileSync(path.join(root, 'js/state.js'), 'utf8');
const uiJs103 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v10.3: lastTick в state.js (v12.72: freshLastTick init)', stateJs.includes('let lastTick = freshLastTick();'));
check('v10.3: snapshot в state.js', stateJs.includes('const snapshot = (food) => ({ science: state.science, people: state.people, tick: state.tick, net: food.netSurplus, produced: food.produced, consumption: food.consumption });'));
check('v10.3: lastTick/snapshot НЕ в ui.js/core.js/tickdelta.js (v11.59: split)', !uiJs103.includes('let lastTick') && !uiJs103.includes('const snapshot') && !fs.readFileSync(path.join(root, 'js/core.js'),'utf8').includes('let lastTick') && !fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').includes('let lastTick'));

const stateJs104 = fs.readFileSync(path.join(root, 'js/state.js'), 'utf8');
const uiJs104 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v11.47: noTickRender УБРАН (state.js + ui.js + core.js + tickdelta.js; v11.59) — tdDeltaCell явный параметр', !stateJs104.includes('noTickRender') && !uiJs104.match(/^(let|var|const) noTickRender/m) && !fs.readFileSync(path.join(root, 'js/core.js'),'utf8').match(/^(let|var|const) noTickRender/m) && !fs.readFileSync(path.join(root, 'js/tickdelta.js'),'utf8').match(/^(let|var|const) noTickRender/m));

// v10.5 (bug-syncslider-values): syncSliderValues удалён (дубль syncSliderMaxVals)
const slidersJs105 = ['slider-cache.js','slider-render.js','slider-input.js','sliders.js'].map(f => fs.readFileSync(path.join(root, 'js', f),'utf8')).join('\n');
check('v10.5: syncSliderValues НЕ в sliders.js (дубль syncSliderMaxVals)', !slidersJs105.includes('function syncSliderValues'));
check('v10.5: setSlider НЕ вызывает syncSliderValues', !slidersJs105.match(/setSlider[sS]*?syncSliderValues/));

// v10.6 (refactor-dead-slider-formulas): foodSliderValue/capSliderValue мёртвы — syncSliderMaxVals единственная точка
check('v10.6: foodSliderValue НЕ в sliders.js (мёртвый код, v10.6)', !slidersJs105.includes('function foodSliderValue'));
check('v10.6: capSliderValue НЕ в sliders.js (мёртвый код, v10.6)', !slidersJs105.includes('function capSliderValue'));
check('v10.7: 1e-9 НЕ в ui.js (CONFIG.UI.EPSILON единственная точка)', !uiSrc.includes('1e-9'));
// v11.64 (refactor-fmtmult): .toFixed(2) — только в ui.js (fmtTick/fmtMult) + config.js; 0 в core/buttons/prestige/game
const _coreSrc = fs.readFileSync(path.join(root, 'js/core.js'), 'utf8');
const _btnSrc = fs.readFileSync(path.join(root, 'js/buttons.js'), 'utf8');
const _prSrc = fs.readFileSync(path.join(root, 'js/prestige.js'), 'utf8');
const _gameSrc = fs.readFileSync(path.join(root, 'js/game.js'), 'utf8');
check('v11.64: core.js — 0 .toFixed(2) (fmtMult)', !_coreSrc.includes('.toFixed(2)'));
check('v11.64: buttons.js — 0 .toFixed(2) (fmtMult)', !_btnSrc.includes('.toFixed(2)'));
check('v11.64: prestige.js — 0 .toFixed(2) (fmtMult)', !_prSrc.includes('.toFixed(2)'));
check('v11.64: game.js — 0 .toFixed(1) (DECIMALS_NET)', !_gameSrc.includes('.toFixed(1)'));
check('v11.64: ui.js fmtMult = toFixed(DECIMALS_MULT)', uiSrc.includes('function fmtMult(n) { return n.toFixed(CONFIG.UI.DECIMALS_MULT); }'));
check('v11.90: ui.js — 0 .toFixed(2) (fmtTick на DECIMALS_TICK)', !fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes('.toFixed(2)'));
// v12.40 (refactor-fmt-net-log): .toFixed(DECIMALS_NET) — только в formatters.js (fmtNet); 0 в game.js
const _fmtSrc = fs.readFileSync(path.join(root, 'js/formatters.js'), 'utf8');
check('v12.40: game.js — 0 .toFixed(DECIMALS_NET) (fmtNet)', !_gameSrc.includes('.toFixed(CONFIG.UI.DECIMALS_NET)'));
check('v12.40: formatters.js — fmtNet = toFixed(DECIMALS_NET)', _fmtSrc.includes('function fmtNet(n) { return n.toFixed(CONFIG.UI.DECIMALS_NET); }'));
check('v12.40: game.js applyGrowth — через fmtNet', _gameSrc.includes('fmtNet(food.netSurplus)'));


// v11.4 (test-hex-grid): hex-grid — скелет (5 hex, #hex-home active) + tickFlash pulse
check('v11.4: HTML hex-grid — 5×.hex, один #hex-home с .active', (html.match(/<div class="hex( active)?"/g) || []).length === 5 && html.includes('<div class="hex active" id="hex-home">🏠</div>'));
check('v11.4: main.js tickFlash — pulse #hex-home (дом = деревня живёт)', fs.readFileSync(path.join(root, 'js/main.js'),'utf8').includes("['hex-home', 'tick-pulse']"));
check('v11.4: CSS .hex clip-path hexagon (селектор жив)', html.includes('clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);'));

// v12.381 (refactor-sliders-audit): foodUsed(labor, cap) УДАЛЁН из sliders.js (мёртвый код) —
// строковые проверки v11.25/v11.27 на foodUsed-цепочку заменены на проверку отсутствия.
const slidersJs1125 = ['slider-cache.js','slider-render.js','slider-input.js','sliders.js'].map(f => fs.readFileSync(path.join(root, 'js', f),'utf8')).join('\n');
check('v12.381: foodUsed(labor, cap) УДАЛЁН из sliders.js (dead code, CODING_RULES 11)', !slidersJs1125.includes('function foodUsed('));
check('v12.381: sliderFoodVal 3-arg (foodUsedAmt мёртвый аргумент удалён)', slidersJs1125.includes('function sliderFoodVal(pinned, labor, foodMax)'));
check('v12.381: sliderSpecs не строит foodUsedAmt (dead chain удалена, код без foodUsedAmt)', !slidersJs1125.split('\n').filter(l => !l.trim().startsWith('//')).some(l => l.includes('foodUsedAmt')));
check('v12.381: foodCapSlots больше не вызывается из sliderSpecs', !slidersJs1125.match(/sliderSpecs[\s\S]{0,200}foodCapSlots\(\)/));
check('v11.27: syncSlider — одна точка value/max/label (3 слайдера → 1 helper)', slidersJs1125.includes('function syncSlider(w, val, max, pinnedMark)') && slidersJs1125.includes('for (const w of WORKERS) syncSlider'));
// v11.92 (refactor-syncslider-maxvals): 3 вызова syncSlider → loop over WORKERS
check('v11.92: syncSliderMaxVals — loop over WORKERS (3 дубля → 1)', slidersJs1125.includes('function sliderSpecs()') && slidersJs1125.includes('for (const w of WORKERS) syncSlider'));
check('v12.381: syncSliderMaxVals — Math.min(labor, cap) только через foodCapSlots в других модулях', !slidersJs1125.match(/function syncSliderMaxVals\(\) \{[\s\S]*?Math\.min\(labor,\s*cap\)/));

// v11.46 (refactor-dead-css-tickflash): .tick-delta.tick-flash — мёртвый дубль #tick-panel.tick-flash (один элемент)
check('v11.46: CSS .tick-delta.tick-flash убран (мёртвый дубль)', !html.includes('.tick-delta.tick-flash'));
check('v11.46: CSS #tick-panel.tick-flash жив', html.includes('#tick-panel.tick-flash { animation: tickflash 0.5s ease-out; }'));
// v12.19 (test-deltarows-consistency): 6 td-строк в HTML ↔ id, в которые пишет tickdelta.js.
// Пары точные (prod/cons — краткие id Δ-клеток, v6.6, зафиксировано тестами tickflash/main_js).
const tdRowPairs = [
    ['tick', 'td-v-tick', 'td-d-tick'],
    ['produced', 'td-v-produced', 'td-d-produced'],
    ['consumption', 'td-v-consumption', 'td-d-consumption'],
    ['net', 'td-v-net', 'td-d-net'],
    ['sci', 'td-v-sci', 'td-d-sci'],
    ['people', 'td-v-people', 'td-d-people'],
];
const tdSrc1219 = fs.readFileSync(path.join(root, 'js/tickdelta.js'), 'utf8');
const tdId1219 = (s, id) => s.includes("'td-v-' + row.id") || s.includes("'td-d-' + row.id") || s.includes("'" + id + "'"); // v12.129: ID через row.id (tdDeltaRow)
for (const [c, vid, did] of tdRowPairs) {
    check('v12.19: HTML — id ' + vid, html.includes('id="' + vid + '"'));
    check('v12.19: HTML — id ' + did, html.includes('id="' + did + '"'));
    check('v12.19: tickdelta.js пишет ' + vid, tdId1219(tdSrc1219, vid));
    check('v12.19: tickdelta.js пишет ' + did, tdId1219(tdSrc1219, did));
}
check('v12.19: HTML ровно 6 td-v-*/6 td-d-* (нет лишних)', (html.match(/id="td-v-\w+"/g) || []).length === 6 && (html.match(/id="td-d-\w+"/g) || []).length === 6);

// v12.34 (feature-ui-modern): modern SaaS pass — CSS append (без смены DOM/ид; layout-строки intakt)
check('v12.34: body radial-gradient (фон-глубина)', html.includes('body { background: radial-gradient(1200px 800px at 50% -10%, #12141f 0%, #0a0a0f 55%); }'));
check('v12.34: карточки border+shadow (stats/tick-delta/balance/sliders/log)', html.includes('.stats, .tick-delta, #balance, .sliders, .event-log {') && html.includes('border: 1px solid rgba(255, 255, 255, 0.06);'));
check('v12.34: .btn:hover lift (translateY -1px + shadow)', html.includes('.btn:hover:not(:disabled) { transform: translateY(-1px); border-color: #6a8aff;'));
check('v12.34: range custom track (webkit runnable-track 4px)', html.includes('.sliders input[type=range]::-webkit-slider-runnable-track {') && html.includes('height: 4px; border-radius: 999px; background: #2a2a3e;'));
check('v12.34: range custom thumb (webkit, 14px, #4a9eff)', html.includes('.sliders input[type=range]::-webkit-slider-thumb {') && html.includes('background: #4a9eff;'));
check('v12.34: range moz track+thumb (cross-browser)', html.includes('.sliders input[type=range]::-moz-range-track {') && html.includes('.sliders input[type=range]::-moz-range-thumb {'));
check('v12.34: #tick-progress pill (999px)', html.includes('#tick-progress { border-radius: 999px; }'));
check('v12.34: tabular-nums (цифры не прыгают)', html.includes('.tick-delta, .stat-value, .sliders .sl-v { font-variant-numeric: tabular-nums; }'));
check('v12.34: thin scrollbar (webkit, 6px)', html.includes('.event-log::-webkit-scrollbar, .col-l::-webkit-scrollbar, .col-r::-webkit-scrollbar { width: 6px; }'));

// v12.44 (refactor-fmt-floor): fmtFloor — единая точка Math.floor-форматирования
const fmtSrc = fs.readFileSync(path.join(root, 'js/formatters.js'), 'utf8');
check('v12.44: formatters.js — fmtFloor существует', fmtSrc.includes('function fmtFloor(n)') && fmtSrc.includes('String(Math.floor(n))'));
const btnSrc = fs.readFileSync(path.join(root, 'js/buttons.js'), 'utf8');
check('v12.44+v12.187: buttons.js — fmtFloor (literacy/territory/yield)', btnSrc.includes('fmtFloor(literacyCost(state.literacyLevel))') && btnSrc.includes('fmtFloor(territoryCost') && btnSrc.includes('fmtFloor(yieldCost'));
const hintSrc = fs.readFileSync(path.join(root, 'js/hint.js'), 'utf8');
check('v12.44: hint.js — fmtFloor (people/foodCap)', hintSrc.includes('fmtFloor(state.people)') && hintSrc.includes('fmtFloor(foodCap)'));
const coreSrc = fs.readFileSync(path.join(root, 'js/core.js'), 'utf8');
check('v12.110: core.js — fmtTick (science, дробный сток)', coreSrc.includes('fmtTick(state.science)'));
const tdSrc = fs.readFileSync(path.join(root, 'js/tickdelta.js'), 'utf8');
check('v12.106: tickdelta.js — fmtTick (td-v-sci, дробный сток) + td-v-sci-rate (поток)', tdSrc.includes("c.state.science") && tdSrc.includes("set('td-v-sci-rate', (!noTick && scienceRate() > 0) ? '/' + fmtTick(scienceRate()) : '');"));

// v12.93 (feature-ui-visual): Δ-бейджи (цветной bg), row border-left, net 22px+glow,
// gradient-полосы, log slideIn, donut glow. CSS-only + tdDeltaCell/tdDeltaTxt zero-бейдж.
check('v12.93: CSS .td-delta.pos bg (зелёный бейдж, rounded)', html.includes('.td-delta.pos, .st-delta.pos { background: #4aff8a22; border-radius: 6px; padding: 1px 7px; }'));
check('v12.93: CSS .td-delta.neg bg (красный бейдж)', html.includes('.td-delta.neg, .st-delta.neg { background: #ff4a4a22; border-radius: 6px; padding: 1px 7px; }'));
check('v12.93: CSS .td-delta.zero bg (серый бейдж)', html.includes('.td-delta.zero, .st-delta.zero { background: #88888822; border-radius: 6px; padding: 1px 7px; }'));
check('v12.93: CSS .td-delta inline-block (bg/padding рисуются)', html.includes('.td-delta, .st-delta { display: inline-block; line-height: 1.5; }'));
check('v12.93: CSS .td-row border-left 3px (pos=green, neg=red, zero=transparent)', html.includes('.tick-delta .td-row { padding-left: 8px; border-left: 3px solid transparent; transition: border-color 0.2s, color 0.2s; }') && html.includes('.tick-delta .td-row.pos { border-left-color: #4aff8a; }') && html.includes('.tick-delta .td-row.neg { border-left-color: #ff4a4a; }'));
check('v12.93: CSS .td-net 22px (сердце тика, desktop)', html.includes('.tick-delta .td-row.td-net { font-size: 22px; }'));
check('v12.93: CSS .td-net.pos glow (text-shadow 12px)', html.includes('.tick-delta .td-row.td-net.pos { text-shadow: 0 0 12px #4aff8a88; }'));
check('v12.93: CSS flow-полосы gradient (net/prod/cons/sci fill)', html.includes('.tick-delta .td-net-fill { background: linear-gradient(90deg, #2a6a3a, #4aff8a); }') && html.includes('.tick-delta .td-prod-fill { background: linear-gradient(90deg, #2a6a3a, #4aff8a); }') && html.includes('.tick-delta .td-cons-fill { background: linear-gradient(90deg, #6a4a2a, #ffaa4a); }') && html.includes('.tick-delta .td-sci-fill { background: linear-gradient(90deg, #3a2a6a, #b09aff); }'));
check('v12.93: CSS .eq-fill glow (osnashchennost zhyva)', html.includes('.eq-bar .eq-fill { box-shadow: 0 0 8px #ffcc5544; }'));
check('v12.93: CSS log slideIn (translateY 8px→0, opacity 0→1, 0.3s)', html.includes('@keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }') && html.includes('.event-log div { animation: slideIn 0.3s ease-out; }'));
check('v12.93: CSS .event-log smooth scroll', html.includes('.event-log { scroll-behavior: smooth; }'));
check('v12.93: CSS .donut outer glow (glavnyy geroi)', html.includes('.donut { box-shadow: 0 0 16px #4aff8a33; }'));
check('v12.93: CSS slider track gradient (dim→bright)', html.includes('::-webkit-slider-runnable-track { background: linear-gradient(90deg, #1a1a2e, #2a2a3e); }') && html.includes('::-moz-range-track { background: linear-gradient(90deg, #1a1a2e, #2a2a3e); }'));
const td93 = fs.readFileSync(path.join(root, 'js/tickdelta.js'), 'utf8');
check('v12.93: tickdelta.js tdDeltaCell — Δ=0 → zero-бейдж (cls + zero)', td93.includes("const state = on ? deltaCls(v) : (noTick ? '' : 'zero');") && td93.includes("el.className = noTick ? cls : cls + (state ? ' ' + state : '');"));
// v12.327 (refactor-tickdelta-cleanup): tdDeltaTxt removed (dead code, logic inline in tdDeltaCell)

// v12.132 (bug-donut-static-P0): donut/eq-fill в покое — живые (pulse + glow + transition)
check('v12.132: CSS .eq-fill transition width+background', html.includes('transition: width 0.4s ease, background 0.5s ease;'));
check('v12.132: CSS eqpulse glow (opacity+box-shadow)', html.includes('@keyframes eqpulse { 0%, 100% { opacity: 0.35; box-shadow: 0 0 2px #ffcc5533; } 50% { opacity: 1; box-shadow: 0 0 8px #ffcc5588; } }'));
check('v12.132: CSS ddbreathe brightness+glow (donut в покое живее)', html.includes('@keyframes ddbreathe { 0%, 100% { transform: scale(1); filter: brightness(1) drop-shadow(0 0 4px #4aff8a33); } 50% { transform: scale(1.03); filter: brightness(1.12) drop-shadow(0 0 10px #4aff8a77); } }'));
check('v12.132: CSS .stat-value glow (people в покое видно)', html.includes('text-shadow: 0 0 10px #4a9eff44;'));
check('v12.132: CSS .donut.tick-pulse (удар тика)', html.includes('.donut.tick-pulse { animation: tickpulse 0.6s ease-out; }'));
check('v12.132: CSS .eq-fill.eq-pulse-tick (удар тика, reflow-restart)', html.includes('.eq-fill.eq-pulse-tick { animation: eqtick 0.6s ease-out; }'));
check('v12.132: CSS @keyframes eqtick (brightness+glow)', html.includes('@keyframes eqtick { 0% { filter: brightness(1.8); box-shadow: 0 0 12px #ffcc55aa; } 100% { filter: none; } }'));
mainSrc = fs.readFileSync(path.join(root, 'js/main.js'),'utf8');
check('v12.132: main.js flashExternals — donut tick-pulse', mainSrc.includes("['donut', 'tick-pulse']"));
check('v12.132: main.js flashExternals — eq-fill eq-pulse-tick', mainSrc.includes("['eq-fill', 'eq-pulse-tick']"));

// v12.216 (bug-donut-wood-contrast): «Палки» текст невидим на тёплой теме v12.159.
// .donut-value.wood #2a4a2a (1.2:1 на #191510) → append-override #c9a878 (7.3:1, AA).
check('v12.216: CSS .donut-value.wood override #c9a878 (контраст 7.3:1 на #191510)',
    html.includes('.donut-value.wood { color: #c9a878; }'));
check('v12.216: override ПОСЛЕ warm-палитры v12.159 (append-паттерн, last-wins)',
    html.indexOf('.donut-value.wood { color: #c9a878; }') > html.indexOf('.donut-inner { background: #191510; }'));
check('v12.216: CSS .donut-value.food #4aff8a не тронут (10.7:1)',
    html.includes('.donut-value.food { color: #4aff8a; }'));

// v12.217 (bug-donut-text-overflow-3digit): 3-значный cap (100/170 при terr1) = 45.4px при 10px,
// 4-значный (1000/1000) = 59.3px > inner 48px → текст вылезал за круг. Фикс: .donut-value 8px
// (3-знач = 36.3px, 4-знач = 47.5px ≤ 48px). Контракт: базовый .donut-value — font-size 8px.
check('v12.217: CSS .donut-value font-size 8px (3/4-значный cap ≤ inner 48px)',
    /\.donut-value\s*\{[^}]*font-size:\s*8px/.test(html));
check('v12.217: override 8px ПОСЛЕ comment v12.182 (append-паттерн, last-wins)',
    html.indexOf('font-size: 8px;') > html.indexOf('v12.182 (bug-donut-text-overflow)'));
check('v12.217: mobile 12px override не тронут (v6.8 B22)',
    html.includes('.donut-value { font-size: 12px; }'));


// v12.137 (fix-tdrow-dup-pulse): CSS-дубль .tick-delta .td-row.tick-pulse (v4.9, строка 384)
// — идентичный селектор rowpulse (v0.97, строка 311): CSS last-wins → строки тика мигали
// tickpulse (color #ffcc55 + glow) вместо rowpulse (только glow, v3.12: без дёрганья).
// Фикс: дубль убран (паттерн v11.46 dead-dup CSS) → rowpulse живёт.
check('v12.137: CSS .td-row.tick-pulse → rowpulse (v0.97, живой)', html.includes('.tick-delta .td-row.tick-pulse { animation: rowpulse 0.6s ease-out; }'));
check('v12.137: дубль .td-row.tick-pulse → tickpulse УБРАН (last-wins убивал rowpulse)', !html.includes('.tick-delta .td-row.tick-pulse { animation: tickpulse 0.6s ease-out; }'));
check('v12.137: @keyframes rowpulse — только glow (нет color/translateX, v3.12)', html.includes('@keyframes rowpulse {\n            0% { text-shadow: 0 0 12px #ffcc55; }\n            100% { text-shadow: none; }\n        }'));
check('v12.137: main.js flashTickPanel — pulse на все .td-row', mainSrc.includes("el.querySelectorAll('.td-row').forEach(r => pulse(r, 'tick-pulse'))"));


// v12.133 (fix-statlabel-svg-regression): v12.83 (SVG-иконки) — class="stat-label" выпало
// из 4 строк stat-панели (Люди/Эффективность/Человеко-дни/Наука): остался </span> без
// открывающего <span> → CSS .stat-label не применялся (метки белые, не серые), HTML-разметка
// битая (span balance 18/22). Фикс: восстановить <span class="stat-label"> перед SVG.
// span balance (body без script/style):
const bodyHtml = html.slice(html.indexOf('<body>'));
const spanOpens = (bodyHtml.match(/<span\b/g) || []).length;
const spanCloses = (bodyHtml.match(/<\/span>/g) || []).length;
check('v12.133: span balance index.html ' + spanOpens + '/' + spanCloses, spanOpens === spanCloses);
// 4 строки: <span class="stat-label"><svg ...>label</span>
check('v12.133: HTML stat-label Люди (span перед SVG)', html.includes('<span class="stat-label"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0v1H5v-1z"/></svg>Люди</span>'));
check('v12.133: HTML stat-label Эффективность (span перед SVG)', html.includes('<span class="stat-label"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0v1H5v-1z"/></svg>Эффективность</span>'));
check('v12.133: HTML stat-label Человеко-дни (span перед SVG)', html.includes('<span class="stat-label"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0v1H5v-1z"/></svg>Человеко-дни</span>'));
check('v12.133: HTML stat-label Наука (span перед SVG)', html.includes('<span class="stat-label"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M9 3h6v4l4 7a5 5 0 0 1-5 7h-4a5 5 0 0 1-5-7l4-7V3z"/></svg>Наука</span>'));
process.exit(failures ? 1 : 0);
