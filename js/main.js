// v0.87: tick-flash/tick-pulse — из gameTick (UI-only, в конце, после updateUI).
// Было отдельный второй 1000ms-таймер — дрейфовал от таймера gameTick:
// flash/pulse сдвигались от реального тика (чувствование тика = мигание В МОМЕНТ тика).
// v9.1 (refactor-tickflash): pulse — единая точка remove→reflow→add (было 9 дублей в tickFlash).
// reflow (void offsetWidth) перезапускает CSS-анимацию: без него pulse не мигает повторно.

// v12.404 (optimize-main-dom-cache): DOM-кэш для flash-функций
// getElementById/querySelector вызываются каждый тик (tickFlash), но элементы статичны.
// Кэш уменьшает DOM-операции, повышает performance.
const mainDomCache = {};

function getCachedMainEl(id) {
    if (!(id in mainDomCache)) {
        mainDomCache[id] = document.getElementById(id);
    }
    return mainDomCache[id];
}

function invalidateMainDomCache() {
    for (const k of Object.keys(mainDomCache)) delete mainDomCache[k];
}
// v12.531 (task-090): кэш NodeList .td-row для flashTickPanel.
// querySelectorAll('.td-row') каждый тик, но td-row — статичный скелет (index.html, v3.22 B25).
// Кэш: ×1 querySelectorAll вместо ×1/тик. invalidate через mainDomCache.
const TD_ROW_LIST_CACHE = {};

function tdRowListCache() {
    if (!('td-row' in TD_ROW_LIST_CACHE)) {
        const el = getCachedMainEl('tick-delta');
        TD_ROW_LIST_CACHE['td-row'] = el ? el.querySelectorAll('.td-row') : [];
    }
    return TD_ROW_LIST_CACHE['td-row'];
}

function pulse(el, cls) {
    // v11.8: guard-silence → throw (CODING_RULES 12) — все вызовы с конкретными id, есть в index.html
    if (!el) throw new Error('pulse: нет el');
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
}
// v12.407: pulseId helper — единая точка getCachedMainEl+throw+pulse (CODING_RULES 3: нет дублирования)
function pulseId(id, cls) {
    const el = getCachedMainEl(id);
    if (!el) throw new Error(id + ': нет #' + id);
    pulse(el, cls);
}

function flashTickPanel() {
    // v3.11 (B25): flash на обёртке #tick-panel (строки мигают, страница не дёргается)
    const el = getCachedMainEl('tick-delta');
    // v11.9: if(!el) return → throw (CODING_RULES 12) — узел статичен в index.html
    if (!el) throw new Error('flashTickPanel: нет #tick-delta');
    pulse(el, 'tick-flash');
    flashTickPanelRows();
    flashTickPanelDeltas();
}

// v12.561 (task-137): extract row pulses (td-row elements)
function flashTickPanelRows() {
    // v0.97: pulse на каждую строку (td-row) — строки мигают в момент тика
    // v12.531 (task-090): NodeList кэшируется (tdRowListCache, статичный скелет)
    for (const r of tdRowListCache()) pulse(r, 'tick-pulse');
}

// v12.561 (task-137): extract delta value pulses (td-d-* elements)
function flashTickPanelDeltas() {
    // v6.2/v6.6 (global-UI): pulse на Δ-значения (что произошло за тик)
    // v12.200 (refactor-tickflash-delta-ids): Δ-id из TD_ROWS (tickdelta.js, единая точка) —
    // hardcoded список убран; теперь 6 узлов (включая td-d-tick, был пропущен).
    // v12.404: Δ-id кэшируются (getElementById вызывается каждый тик, но id статичны)
    for (const id of tdDeltaIds()) {
        pulseId(id, 'tick-pulse');
    }
}
// v12.405 (refactor-flashexternals-table-extract): TARGETS вынесены в константу (читабельность, длина функции)
const FE_TICK_TARGETS = [
    ['tick', 'tick-pulse'],
    ['hex-home', 'tick-pulse'],
    ['people-d', 'tick-pulse'],
    ['donut', 'tick-pulse'],        // v12.132: donut мигает в момент тика
    ['eq-fill', 'eq-pulse-tick'],
    ['balance', 'bl-flash'],
];

function flashExternals() {
    // v2.0: hex 🏠 — мигает в момент тика (дом = деревня живёт)
    // v11.43: getElementById -> throw (CODING_RULES 12)
    // v12.37: 4×(getId+throw+pulse) → таблица (CODING_RULES 3)
    // v12.404: элементы кэшируются (getElementById вызывается каждый тик, но id статичны)
    // v12.405: TARGETS → FE_TICK_TARGETS (константа на уровне модуля)
    for (const [id, cls] of FE_TICK_TARGETS) {
        pulseId(id, cls);
    }
}
function flashTickBar() {
    // v2.8: tick-bar — вспышка в момент тика (bar = чувство, как проходит тик)
    // v5.8 (global-UI): tick-sync — CSS-анимация (1s infinite) и setInterval (1000ms) дрейфуют:
    // полоса заканчивается ДО/ПОСЛЕ фактического тика. Fix: reflow-restart —
    // анимация ВСЕГДА начинается с тика, заканчивается на следующем. UI-only, математика 1:1.
    // v11.43: guard-silence -> throw (CODING_RULES 12) - uzel statichen v index.html
    // v12.404: .tick-bar кэшируется (querySelector вызывается каждый тик, но элемент статичен)
    if (!('tick-bar' in mainDomCache)) {
        mainDomCache['tick-bar'] = document.querySelector('#tick-progress .tick-bar');
    }
    const b = mainDomCache['tick-bar'];
    if (!b) throw new Error('flashTickBar: нет #tick-progress .tick-bar');
    pulse(b, 'tick-pulse'); pulse(b, 'tick-sync');
}
// v11.11: tickFlash 28→оркестратор 3 подфункции (flashTickPanel/flashExternals/flashTickBar)
function tickFlash() {
    // v11.43: getElementById -> throw (CODING_RULES 12)
    // v12.404: #tick-panel кэшируется (getElementById вызывается каждый тик, но элемент статичен)
    const panel = getCachedMainEl('tick-panel');
    if (!panel) throw new Error('tickFlash: нет #tick-panel');
    pulse(panel, 'tick-flash');
    flashTickPanel();
    flashExternals();
    flashTickBar();
    // v12.202 (ui-tick-cycle-implement): часы с покраской — сброс цикла в момент тика
    // (360° замыкание дуги = тик; reflow-restart паттерн, синхронно с gameTick)
    if (typeof resetTickCycle === 'function') resetTickCycle();
}

// INIT
// v3.15: updateUI() DO intervala — tika paneli na starte bylo pustoe (stale placeholder
// <div class="td-row1">🔬 +0 sci</div> v index.html: renderTickDelta zovyos' tolko v
// pervom gameTick cherez 1s — pervaia sekunda = proshlyi kontent, ne nulyovoe sostoyanie).
updateUI();
// v12.202 (ui-tick-cycle-implement): init часов с покраской (макет A3) — до первого тика
if (typeof initTickCycle === 'function') initTickCycle();
setInterval(gameTick, CONFIG.TICK_MS); // v11.64: 1000 → CONFIG.TICK_MS
