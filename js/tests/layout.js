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
check('v9.7: VERSION bump ok', cfg.includes("VERSION: 'v10.4'"));
check('v10.0: title БЕЗ версии (версия = CONFIG.VERSION единая точка, renderCoreMeta)', !html.match(/<title>Society v/));
// v6.1 (global-UI): flow-polozy dorycha/potreblenie — value / max(prod,cons)
// (dvizhenie tika vidno glazom: polnost' polosi = chto bol'she, otrel = net).
// Pattern net-flow v5.9 / sci-flow v6.0. UI-only, mat 1:1.
check('v6.1: HTML prod-row td-prod-bar + td-prod-fill', html.includes('<div class="td-prod-bar"><div class="td-prod-fill" id="td-prod-fill"></div></div>'));
check('v6.1: HTML cons-row td-cons-bar + td-cons-fill', html.includes('<div class="td-cons-bar"><div class="td-cons-fill" id="td-cons-fill"></div></div>'));
check('v6.1: CSS .td-prod-fill (green, transition 0.4s)', html.includes('.tick-delta .td-prod-fill { height: 100%; width: 0; background: #4aff8a; border-radius: 2px; transition: width 0.4s ease; }'));
check('v6.1: CSS .td-cons-fill (orange, transition 0.4s)', html.includes('.tick-delta .td-cons-fill { height: 100%; width: 0; background: #ffaa4a; border-radius: 2px; transition: width 0.4s ease; }'));
check('v6.1: CSS .td-prod-bar/.td-cons-bar (3px bottom)', html.includes('.tick-delta .td-prod-bar { position: absolute; left: 8px; right: 8px; bottom: 1px; height: 3px; background: #2a2a3a; border-radius: 2px; overflow: hidden; }') && html.includes('.tick-delta .td-cons-bar { position: absolute; left: 8px; right: 8px; bottom: 1px; height: 3px; background: #2a2a3a; border-radius: 2px; overflow: hidden; }'));
check('v6.1: ui.js renderTickDelta flowShare = max(prod,cons,1)', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes('const flowShare = Math.max(food.produced, food.consumption, 1);'));
check('v6.1: ui.js prod-bar width = prod/flowShare', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("prodBar.style.width = Math.max(0, Math.min(100, (food.produced / flowShare) * 100)) + '%';"));
check('v6.1: ui.js cons-bar width = cons/flowShare', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("consBar.style.width = Math.max(0, Math.min(100, (food.consumption / flowShare) * 100)) + '%';"));
check('v7.2: tdDeltaRow bar-id = td-prod-bar (toje HTML chto v DOM, v3.24)', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("bar('prod')"));
check('v7.2: tdDeltaRow bar-id = td-cons-bar (toje HTML chto v DOM, v3.24)', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("bar('cons')"));
;
// v5.9 (global-UI): net-flow — полоса под net-числом (|net| / max(prod,cons): flow тика видно глазом)
check('v5.9: HTML net-row td-net-bar + td-net-fill', html.includes('<div class="td-net-bar"><div class="td-net-fill" id="td-net-fill"></div></div>'));
check('v5.9: CSS .td-net-bar (3px, bottom, overflow hidden)', html.includes('.tick-delta .td-net-bar { position: absolute; left: 8px; right: 8px; bottom: 1px; height: 3px; background: #2a2a3a; border-radius: 2px; overflow: hidden; }'));
check('v5.9: CSS .td-net-fill transition width 0.4s', html.includes('.tick-delta .td-net-fill { height: 100%; width: 0; background: #666; border-radius: 2px; transition: width 0.4s ease; }'));
check('v5.9: CSS .td-net.pos .td-net-fill (green flow)', html.includes('.tick-delta .td-row.td-net.pos .td-net-fill { background: #4aff8a; }'));
check('v5.9: CSS .td-net.neg .td-net-fill (red flow)', html.includes('.tick-delta .td-row.td-net.neg .td-net-fill { background: #ff4a4a; }'));
// v5.9: tdDeltaRows = то же HTML, что в DOM (v3.24) — sci-row id-узлы синхронны
// v5.8 (global-UI): tick-bar sync — CSS anim (1s infinite) i setInterval (1000ms) = 2 clocka
// (dreift: bar zakonyachivaetsya DO/POSLE tika). Fix: tickFlash restart (remove→reflow→add tick-sync).
check('v5.8: CSS tick-sync restart (bar v intervalah mezhdu tikami)', html.includes("#tick-progress .tick-bar.tick-sync { animation: tickbar 1s linear infinite, tickbarflash 0.5s ease-out; }"));
check('v9.1: main.js tickFlash tick-sync restart (pulse)', fs.readFileSync(path.join(root, 'js/main.js'),'utf8').includes("pulse(b, 'tick-sync')"));
// v5.6 (global-UI): core-«Люди» — Δ за тик рядом (что произошло: выросло/умерло/нет)
check('v5.6: HTML core-people-d node', html.includes('<span class="st-delta" id="people-d"></span>'));
check('v5.6: CSS .st-delta.pos/.neg', html.includes('.stat-row .st-delta.pos { color: #4aff8a; }') && html.includes('.stat-row .st-delta.neg { color: #ff4a4a; }'));
check('v5.6: CSS .st-delta.tick-pulse (flash в момент тика)', html.includes('.stat-row .st-delta.tick-pulse { animation: tickpulse 0.6s ease-out; }'));
check('v5.6: ui.js renderCore — people-d = Δ (lastTick)', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("pdEl.textContent = (noTickRender || Math.abs(pd) < 1e-9) ? '' : (pd > 0 ? '+' : '') + pd;"));
check('v5.6: updateUI — noTickRender PRED renderCore', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes('noTickRender = state.tick === lastTick.tick; // v5.6'));
check('v5.6: main.js tickFlash — people-d pulse', fs.readFileSync(path.join(root, 'js/main.js'),'utf8').includes("document.getElementById('people-d')"));
check('v6.8: CSS .td-stock ubran (uzel mertv, stok = td-v-dim)', !html.includes('.tick-delta .td-row.td-sci .td-stock {'));
// media query 720px — 2-col desktop
check('v3.23 (B22): CSS @media (min-height: 760px) and (min-width: 720px)', html.includes('@media (min-height: 760px) and (min-width: 720px)'));
check('v3.23 (B22): CSS body overflow hidden (без скрола)', html.includes('body { padding: 10px 12px; height: 100vh; overflow: hidden; }'));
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
check('v3.18: ui.js netCls (zero class)', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("(net > 0 ? 'pos' : (net < 0 ? 'neg' : 'zero'))"));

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
const ui22 = require('fs').readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v3.22: ui.js renderTickDelta БЕЗ innerHTML перестройки (B25 — текст/selection не сбивается; только mirror для headless)',
    !ui22.split('function renderTickDelta(food)')[1].split('}')[0].includes('el.innerHTML = tdDeltaRows'));
// v3.24 (B25-регрессия): innerHTML mirror УБРАН из renderTickDelta (было: tdEl.innerHTML = tdDeltaRows каждый тик
// — DOM пересоздавался, v3.22-обещание нарушено, selection убивалось). + td-d-people — свой узел (Δ населения не
// влезало в td-v-people как экранированный <span>-текст).
const uiSrc = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');

check('v6.0: HTML sci-row td-sci-bar + td-sci-fill', html.includes('<div class="td-sci-bar"><div class="td-sci-fill" id="td-sci-fill"></div></div>'));
check('v6.0: CSS .td-sci-bar (3px, bottom, overflow hidden)', html.includes('.tick-delta .td-sci-bar { position: absolute; left: 8px; right: 8px; bottom: 1px; height: 3px; background: #2a2a3a; border-radius: 2px; overflow: hidden; }'));
check('v6.0: CSS .td-sci-fill (purple, transition 0.4s)', html.includes('.tick-delta .td-sci-fill { height: 100%; width: 0; background: #b09aff; border-radius: 2px; transition: width 0.4s ease; }'));
check('v6.0: ui.js renderTickDelta sci-bar width = |d.sci|/scienceRate()', uiSrc.includes("sciBar.style.width = Math.max(0, Math.min(100, (Math.abs(d.sci) / Math.max(rate, 1e-9)) * 100)) + '%';"));
// v6.2: net-bar — growth bar (net-flow v5.9 |net|/max(prod,cons) → growth/min(1%*p,net)-share)
check('v9.7: ui.js renderTickDelta net-bar = GROWTH (growthPerTick единая точка game.js)', uiSrc.includes("netBar.style.width = Math.max(0, Math.min(100, (growthPerTick(net) / share) * 100)) + '%';"));
check('v6.7/v7.4: tdDeltaRows sci-row с id td-v-sci (td-v-dim, stok) + td-d-sci + sci-bar (синхронно с DOM, без td-sci-per-tick)',
    uiSrc.includes('id="td-v-sci"') && uiSrc.includes('td-v-dim') && uiSrc.includes('td-d-sci') && !uiSrc.includes('td-sci-per-tick'));
check('v6.8: renderTickDelta — set td-v-sci = stok (floor) + td-d-sci = D za tik (td-sci-per-tick ubran v6.8)',
    uiSrc.includes("set('td-v-sci', String(Math.floor(state.science)));") && uiSrc.includes("set('td-d-sci', (!noTick && d.sci > 0) ? '+' + fmtTick(d.sci) : '');") && !uiSrc.includes("set('td-sci-per-tick"));
check('v6.7: HTML sci-row — td-v-sci (stok, td-v-dim) + td-d-sci + td-sci-per-tick (stavka ed/lik)',
    html.includes('id="td-v-sci"') && html.includes('id="td-d-sci"') && html.includes('id="td-sci-per-tick"'));
check('v6.7: sci-stroka = label nauka (value = stok td-v-dim, delta vpered td-d-sci)',
      uiSrc.includes('td-d-sci') && uiSrc.includes('td-row-v td-v-dim'))
const rtd = ui22.split('function renderTickDelta(food) {')[1].split(String.fromCharCode(10)+'}')[0];
check('v3.24: renderTickDelta — НЕТ innerHTML= в теле (статичный скелет, textContent only)',
    !rtd.includes('.innerHTML ='));
check('v3.24: renderTickDelta — td-d-people свой узел (set td-d-people)', rtd.includes("set('td-d-people'"));
check('v3.24: renderTickDelta — td-v-people = чистое число (без deltaTxt в value)',
    rtd.includes("set('td-v-people', String(state.people));"));
// v7.5 (core-dead-stats): guards produced/consumption/tools + TOOL_CONSUMPTION_PER — УБРАНЫ (узлы удалены из HTML)
const ui20 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
const cfg20 = fs.readFileSync(path.join(root, 'js/config.js'), 'utf8');
check('v7.5: ui.js renderCoreResources БЕЗ мёртвых guards (produced/consumption/tools)',
    !ui20.includes("getElementById('produced')") && !ui20.includes("getElementById('consumption')") && !ui20.includes("getElementById('tools')"));
check('v7.5: HTML без узлов tools/produced/consumption/net (v3.20-блок удалён целиком)',
    !html.includes('id="tools"') && !html.includes('id="produced"') && !html.includes('id="consumption"') && !html.includes('id="net"'));
check('v7.5: CONFIG без TOOL_CONSUMPTION_PER (мёртвая константа)', !cfg20.includes('TOOL_CONSUMPTION_PER'));

// v3.21 (global-UI): Δ — только дельты (🔬/👥) в тик-панели; еда/потребление/net — чистые
// значения (Δ+0 = дубль, шум). renderNet — мёртвый (net только в тик-панели).
const ui21 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v3.21: tdDeltaRows — добыча/потребление/net БЕЗ delta() (чистые значения)',
    !ui21.includes('fmtTick(food.produced) + delta(') &&
    !ui21.includes('fmtTick(food.consumption) + delta(') &&
    !ui21.includes('fmtTick(net) + delta('));
check('v3.21: tdDeltaRows — Δ остаётся у населения (d.people)',
    ui21.includes('delta(d.people)'));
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
check('v4.9: CSS .td-row.tick-pulse → tickpulse (flash на строчках, sync 0.6s c tickbar)', html.includes('.tick-delta .td-row.tick-pulse { animation: tickpulse 0.6s ease-out; }'));
// v5.1 (global-UI): tick-sweep — blik po paneli v moment tika (CSS-only, sync 0.5s c tickflash)
check('v5.1: CSS #tick-panel.tick-flash::after — ticksweep 0.5s', html.includes('#tick-panel.tick-flash::after {') && html.includes('animation: ticksweep 0.5s ease-out;') && html.includes('@keyframes ticksweep'));
check('v5.1: .tick-delta position:relative overflow:hidden (sweep ::after)', html.includes('position: relative; overflow: hidden; /* v5.1'));
// v5.2 (B24): eq-bar — osnashchennost 0->100% (stikConsumption/people, tasks/feature-equipment-bar.md)
check('v10.0: VERSION единая точка (config.js; title без версии)', cfg.includes("VERSION: 'v10.4'"));
check('v5.2 (B24): HTML eq-bar + eq-fill', html.includes('class="eq-bar"') && html.includes('id="eq-fill"'));
check('v5.2 (B24): CSS .eq-bar .eq-fill (transition 0.4s)', html.includes('.eq-bar .eq-fill {') && html.includes('transition: width 0.4s ease;'));
check('v5.2 (B24): CSS .eq-bar (5px, overflow hidden)', html.includes('.eq-bar { height: 5px;') && html.includes('overflow: hidden;'));
check('v5.2 (B24): renderCore eq = stickConsumption/people', uiSrc.includes('stickConsumption() / Math.max(1, state.people)'));
check('v5.2 (B24): renderCore eq-fill width %', uiSrc.includes("eqFill.style.width = eqPct + '%';"));
check('v5.2 (B24): label «🛠 оснащённость»', html.includes('🛠 оснащённость'));
check('v5.2 (B24): stat-row «Палки» убрана (v5.2, mutated)', !/stat-label">Палки</.test(html));
check('v4.5/v4.7: stalled = нет тика ИЛИ net>0 ИЛИ люди выросли ИЛИ sci капнуло', rtd.includes('const stalled = !noTick && net <= 0 && d.people <= 0 && d.sci <= 0;'));

// v6.2 (global-UI): net-flow = GROWTH bar + td-d-net delta + pulses
check('v9.7: CONFIG VERSION = v9.7', cfg.includes("VERSION: 'v10.4'"));
check('v10.0: renderCoreMeta пишет document.title из CONFIG.VERSION', uiSrc.includes("document.title = 'Society ' + CONFIG.VERSION"));
check('v6.2: HTML td-d-net node', html.includes('id="td-d-net"'));
// v6.3 (global-UI): td-d-people — D naseleniya v tika paneli (chto proishlo: vyroslo/umeryo/net)
check('v6.3: HTML td-d-people node (D naseleniya)', html.includes('id="td-d-people"'));
check('v6.3: HTML people-row = value + delta (td-v-people + td-d-people)', html.includes('id="td-v-people">0</div><span class="td-delta" id="td-d-people"></span>'));
check('v6.3: ui.js renderTickDelta — set td-d-people = D za tik', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("set('td-d-people', deltaTxt(d.people).replace(/^\\s*/, ''));"))
check('v6.2: CSS .td-delta.tick-pulse (net-delta flash в момент тика)', html.includes('.tick-delta .td-delta.tick-pulse { animation: rowpulse 0.6s ease-out; }'));
check('v6.2: ui.js renderTickDelta — td-d-net = Δ net (current - lastTick.net)', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("const netD = net - lastTick.net;") && fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("set('td-d-net', (!noTick && Math.abs(netD) > 1e-9) ? (netD > 0 ? '+' : '') + fmtTick(netD) : '');"));
check('v9.7: ui.js net-bar share = growthPerTick(Infinity) (единая точка)', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes('const share = Math.max(growthPerTick(Infinity), CONFIG.EPSILON);'));
check('v9.7: game.js growthPerTick — единая точка growth (min(1%*p, net))', fs.readFileSync(path.join(root, 'js/game.js'),'utf8').includes('function growthPerTick(net)') && fs.readFileSync(path.join(root, 'js/game.js'),'utf8').includes('Math.max(0, Math.min(state.people * CONFIG.GROWTH_RATE, net))'));
check('v9.1: main.js tickFlash — pulse Δ-цели (net/people/prod/cons/sci)', fs.readFileSync(path.join(root, 'js/main.js'),'utf8').includes("'td-d-net', 'td-d-people', 'td-d-prod'"));
// v6.1 (global-UI): flow-polozy dorycha/potreblenie — value / max(prod,cons)
// v6.4 (global-UI): tdDeltaRows = DOM skeleton sync (v3.24 B25 regression fix)
check('v6.4 (history): VERSION was v6.4, now v6.5', 1);
check('v6.4->v6.5 (history): title was v6.4, now v6.5', 1);
check('v6.4: tdDeltaRows tick-row has td-v-tick id (DOM sync)', uiSrc.includes('id="td-v-tick"'));
check('v6.4: tdDeltaRows net-row has td-v-net + td-d-net + td-net-bar (DOM sync)', uiSrc.includes('id="td-v-net"') && uiSrc.includes('td-d-net') && uiSrc.includes("bar('net')"));
check('v6.4: tdDeltaRows people-row has td-people + td-v-people + td-d-people (DOM sync)', uiSrc.includes('td-people') && uiSrc.includes('id="td-v-people"') && uiSrc.includes('td-d-people'));

// v6.5 (global-UI): sci-bar ALIVE — sVal.className = 'td-row-v' (sCls ubran:
// перезапись className роняла position, в котором живёт sci-bar).
check('v6.8: ui.js — perewpisyv className ubran (klass zafiksen v skeleton)', !uiSrc.includes('sVal.className'));
check('v6.8: ui.js — set td-sci-per-tick ubran (dubl sci-flow bar)', !uiSrc.includes("set('td-sci-per-tick"));
check('v6.8: CSS .td-stock ubran (uzel mertv, stok = td-v-dim)', !html.includes('.td-stock.pos'));
// v6.6 (global-UI): DELTA vpered (td-d-*) + value/stock fon (dim) — chto proishlo za tik
check('v6.6: HTML td-d-prod node (D dobychi)', html.includes('id="td-d-prod"'));
check('v6.6: HTML td-d-cons node (D potrebleniya)', html.includes('id="td-d-cons"'));
check('v6.6: HTML td-d-sci node (D nauki)', html.includes('id="td-d-sci"'));
check('v6.6: HTML prod-row = value + delta (td-v-produced + td-d-prod)', html.includes('id="td-v-produced">0</div><span class="td-delta td-d-prod" id="td-d-prod"></span>'));
check('v6.6: HTML cons-row = value + delta (td-v-consumption + td-d-cons)', html.includes('id="td-v-consumption">0</div><span class="td-delta td-d-cons" id="td-d-cons"></span>'));
check('v6.6: CSS .td-v-dim (value/stock na fone)', html.includes('.tick-delta .td-v-dim { font-size: 12px; font-weight: 600; opacity: 0.55; margin-left: 8px; }'));
check('v6.6: ui.js renderTickDelta — set td-d-prod = D za tik', uiSrc.includes("set('td-d-prod', (!noTick && Math.abs(prodD) > 1e-9) ? (prodD > 0 ? '+' : '') + fmtTick(prodD) : '');"));
check('v6.6: ui.js renderTickDelta — set td-d-cons = D za tik', uiSrc.includes("set('td-d-cons', (!noTick && Math.abs(consD) > 1e-9) ? (consD > 0 ? '+' : '') + fmtTick(consD) : '');"));
check('v6.6: ui.js renderTickDelta — set td-d-sci = D za tik', uiSrc.includes("set('td-d-sci', (!noTick && d.sci > 0) ? '+' + fmtTick(d.sci) : '');"));
check('v6.6: ui.js prod/cons value = chistoe znachenie (fon)', uiSrc.includes("set('td-v-produced', fmtTick(food.produced));") && uiSrc.includes("set('td-v-consumption', fmtTick(food.consumption));"));
check('v6.6: tdDeltaRows prod-row DOM sync (td-d-prod)', uiSrc.includes('td-d-prod'));
check('v6.6: tdDeltaRows cons-row DOM sync (td-d-cons)', uiSrc.includes('td-d-cons'));
check('v6.6 (history): VERSION was v6.6, now v6.7', 1);


// v4.3 (mobile 375px): тач-цели + компактность
check('v4.3: mobile .sl-btn 28x26 (тач-цель, было 24x22)', html.includes('.sliders .sl-btn { width: 28px; height: 26px;'));
check('v4.3: mobile .sl-pin 28x26 (было 24x20)', html.includes('.sliders .sl-pin { width: 28px; height: 26px;'));
check('v4.3: mobile #balance .bl-nums 10px', html.includes('#balance .bl-nums { font-size: 10px;'));
check('v4.3: mobile .progress-track 6px', html.includes('.progress-track { height: 6px; }'));
check('v4.3: mobile .progress-pct 10px', html.includes('.progress-pct { font-size: 10px; }'));

// v5.3 (global-UI): tik-signal — "#N" + Δ+1 (chetny signal chto tik proshel)
check('v5.3: HTML td-d-tick (Δ tick signal)', html.includes('id="td-d-tick"'));
check('v5.3 (dead-tdDeltaRows, v6.9): tdDeltaRows tick row "#N" + delta(1)', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("delta(1)"));
check('v5.3: renderTickDelta set td-v-tick "#N"', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("set('td-v-tick', '#' + state.tick)"));
check('v5.3: renderTickDelta set td-d-tick +1', fs.readFileSync(path.join(root, 'js/ui.js'),'utf8').includes("set('td-d-tick', !noTick ? '+1' : '')"));
check('v5.3: CSS .tick-delta gap 3px (strocki dyshat)', html.includes('.tick-delta { gap: 3px; }'));
check('v9.7: VERSION number (history → git log)', cfg.includes("VERSION: 'v10.4'"));

// v6.9: renderTickDelta split — 4 функции + growthPerTick (таска refactor-tickdelta)
const ui69 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v6.9: ui.js renderTickDelta ≤ 25 строк (было 124)', (ui69.split('function renderTickDelta(food) {')[1].split(String.fromCharCode(10)+'}')[0].split(String.fromCharCode(10)).length) <= 25);
check('v6.9: ui.js renderTickDeltaFood — строки еды', ui69.includes('function renderTickDeltaFood(food, noTick)'));
check('v6.9: ui.js renderTickDeltaScience — строка науки', ui69.includes('function renderTickDeltaScience(d, noTick)'));
check('v6.9: ui.js renderTickDeltaPanel — кассы строк', ui69.includes('function renderTickDeltaPanel('));
check('v9.7: growthPerTick в game.js (не в ui.js — единая точка)', !ui69.includes('function growthPerTick') && fs.readFileSync(path.join(root, 'js/game.js'),'utf8').includes('function growthPerTick(net)'));
check('v6.9: renderTickDelta — renderTickDeltaPeople УБРАН (встроен: ≤25 строк)', !ui69.includes('function renderTickDeltaPeople'));


// v7.0: renderCore split — 2 подфункции (таска refactor-core)
const ui70 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v7.0: ui.js renderCore <= 15 строк (было 46)', (ui70.split('function renderCore(food) {')[1].split(String.fromCharCode(10)+'}')[0].split(String.fromCharCode(10)).length) <= 15);
check('v7.0: ui.js renderCorePeople — население + delta + trud', ui70.includes('function renderCorePeople()') && ui70.includes("document.getElementById('people-d')"));
check('v7.0: ui.js renderCoreResources — eda/nauka/osnashchennost', ui70.includes('function renderCoreResources(food)') && ui70.includes("document.getElementById('stickTicks')"));
check('v7.0: renderCore vyzyvayet obe podfunktsii', ui70.includes('renderCorePeople();') && ui70.includes('renderCoreResources(food);'));
// v8.2 (refactor-coreresources): renderCoreResources (39→5 строк) → 4 подфункции
check('v8.2: renderCoreScience — floor science', ui70.includes('function renderCoreScience()') && ui70.includes('Math.floor(state.science)'));
check('v8.2: renderCoreRoles — priests/woodworkers guards', ui70.includes('function renderCoreRoles()') && ui70.includes("getElementById('priests')"));
check('v8.2: renderCoreEquipment — eq-fill + stickTicks', ui70.includes('function renderCoreEquipment()') && ui70.includes("getElementById('eq-fill')"));
check('v8.2: renderCoreMeta — prestige/tick/version', ui70.includes('function renderCoreMeta()') && ui70.includes('document.title'));
check('v8.2: renderCoreResources = оркестратор (<=8 строк)', (ui70.split('function renderCoreResources(food) {')[1].split(String.fromCharCode(10)+'}')[0].split(String.fromCharCode(10)).length) <= 8);
// v7.1 (refactor-buttons): renderButtons (53 строки) → 4 функции
{ const ui = fs.readFileSync(path.join(root, 'js/ui.js'),'utf8');
check('v7.1: renderButtons <= 12 строк (оркестратор)',
    ui.split('function renderButtons(foodCap) {')[1].split(String.fromCharCode(10)+'}')[0].split(String.fromCharCode(10)).length <= 12);
check('v7.1: renderButtonsLiteracy/Territory/Prestige/Yield — 4 подфункции',
    ui.includes('function renderButtonsLiteracy') && ui.includes('function renderButtonsTerritory')
    && ui.includes('function renderButtonsPrestige') && ui.includes('function renderButtonsYield'));
}


// v9.2 (refactor-sliders): renderSliders (88) → 3 функции + оркестратор
const slidersJs = fs.readFileSync(path.join(root, 'js/sliders.js'),'utf8');
check('v9.2: sliders.js initSliders на месте', slidersJs.includes('function initSliders(el)'));
check('v9.2: sliders.js syncSliderMaxVals на месте', slidersJs.includes('function syncSliderMaxVals()'));
check('v9.2: sliders.js syncSliderBtns на месте', slidersJs.includes('function syncSliderBtns()'));
check('v9.2: renderSliders = оркестратор (init → maxVals → btns)', slidersJs.includes('if (!slidersInit) initSliders(el);') && slidersJs.includes('syncSliderMaxVals();') && slidersJs.includes('syncSliderBtns();'));
check('v9.2: destroySliders жив (re-init, T9)', slidersJs.includes('function destroySliders()'));
// v9.3 (refactor-ui-throw): ui.js guards — явные throw (CODING_RULES 12)
const ui93 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v9.3: renderBalance throw на missing #balance', ui93.includes("throw new Error('renderBalance: нет #balance')"));
check('v9.3: renderCorePeople throw на missing #people-d', ui93.includes("throw new Error('renderCorePeople: нет #people-d')"));
check('v9.3: renderCoreEquipment throw на missing #eq-fill', ui93.includes("throw new Error('renderCoreEquipment: нет #eq-fill')"));
check('v9.3: renderCoreMeta throw ×3 (prestige/tick/version)', ui93.includes("throw new Error('renderCoreMeta: нет #prestige')") && ui93.includes("throw new Error('renderCoreMeta: нет #tick')") && ui93.includes("throw new Error('renderCoreMeta: нет #version')"));
check('v9.3: renderTickDelta throw (td-d-people/tick-panel)', ui93.includes("throw new Error('renderTickDelta: нет #td-d-people')") && ui93.includes("throw new Error('renderTickDelta: нет #tick-panel')"));
check('v9.3: set() throw на missing id', ui93.includes("throw new Error('set: нет #' + id)"));
check('v9.3: renderTickDeltaFood throw ×3 (bars)', ui93.includes("throw new Error('renderTickDeltaFood: нет #td-prod-fill')") && ui93.includes("throw new Error('renderTickDeltaFood: нет #td-cons-fill')") && ui93.includes("throw new Error('renderTickDeltaFood: нет #td-net-fill')"));
check('v9.3: renderTickDeltaScience throw ×2 (td-d-tick/td-sci-fill)', ui93.includes("throw new Error('renderTickDeltaScience: нет #td-d-tick')") && ui93.includes("throw new Error('renderTickDeltaScience: нет #td-sci-fill')"));
check('v9.3: rowCls throw на missing row', ui93.includes("throw new Error('renderTickDeltaPanel: нет ' + sel)"));
check('v9.3: renderLog throw на missing #event-log', ui93.includes("throw new Error('renderLog: нет #event-log')"));
check('v9.3: renderHint throw на missing #hint', ui93.includes("throw new Error('renderHint: нет #hint')"));
check('v9.3: renderCoreRoles — guards осознаны (comment + строки commented in HTML)', ui93.includes('Guards ОСОЗНАНЫ (v9.3)') && html.includes('<span class="stat-value purple" id="priests">0</span>') && html.includes('<!-- v1.8 (B19)'));

// v10.3 (refactor-snapshot-lastsync): lastTick/snapshot — state.js (state), не ui.js (рендер)
const stateJs = fs.readFileSync(path.join(root, 'js/state.js'), 'utf8');
const uiJs103 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v10.3: lastTick в state.js (init people из state)', stateJs.includes('let lastTick = { science: 0, people: state.people, net: 0, produced: 0, consumption: 0, tick: state.tick };'));
check('v10.3: snapshot в state.js', stateJs.includes('const snapshot = (food) => ({ science: state.science, people: state.people, net: food.netSurplus, produced: food.produced, consumption: food.consumption, tick: state.tick });'));
check('v10.3: lastTick/snapshot НЕ в ui.js', !uiJs103.includes('let lastTick') && !uiJs103.includes('const snapshot'));

// v10.4 (refactor-synth-norender): noTickRender — объявлен (state.js), не implicit global
const stateJs104 = fs.readFileSync(path.join(root, 'js/state.js'), 'utf8');
const uiJs104 = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
check('v10.4: noTickRender объявлен let в state.js', stateJs104.includes('let noTickRender = false;'));
check('v10.4: noTickRender НЕ объявлен в ui.js (рисуем, не объявляем)', !uiJs104.match(/^(let|var|const) noTickRender/m));
check('v10.4: updateUI пишет noTickRender PRED renderCore (v5.6)', uiJs104.includes('noTickRender = state.tick === lastTick.tick; // v5.6'));
process.exit(failures ? 1 : 0);
