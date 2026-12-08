// v12.521 (task-079): DOM-кэш для tdDeltaCell (td-d-* id — статичны).
// renderTickDelta → tdDeltaRows → tdDeltaCell ×6 строк/тик — getElementById ×6.
// Кэш TD_DELTA_ELS: getElementById ×1 на id. invalidate для тестов.
const TD_DELTA_ELS = {};
function invalidateTickDeltaCellCache() {
    for (const k of Object.keys(TD_DELTA_ELS)) delete TD_DELTA_ELS[k];
}
function tdDeltaEl(id) {
    if (!(id in TD_DELTA_ELS)) TD_DELTA_ELS[id] = document.getElementById(id);
    return TD_DELTA_ELS[id];
}

// v11.59 (refactor-ui-split): tick-delta панель из ui.js (CODING_RULES 8: один файл = один модуль).
// renderTickDelta + 6 подфункций + tdDeltaCell/tdDeltaTxt/deltaCls/tdRowCls — перенос дословный, 1:1.
// v11.5 (refactor-tickdelta-people): Δ-клетка — одна формула (CODING_RULES 3):
// textContent '+N'/N + class pos/neg/zero. Было: 4 дубля (core-people, td-people, td-tick, panel-net).
// v11.44 (refactor-deltacell-people): baseCls — 5-й аргумент (def 'td-delta'):
// renderCorePeople — 'st-delta' (core), td-строки — 'td-delta'. Одна точка Δ-клетки (CODING_RULES 3).
function tdDeltaCell(id, v, eps, posOnly, baseCls, noTick) { // v11.47: noTick — явный (было: глобал noTickRender)
    const cls = baseCls || 'td-delta';
    const el = tdDeltaEl(id); // v12.521 (task-079): кэш TD_DELTA_ELS вместо getElementById ×6/тик
    if (!el) throw new Error('tdDeltaCell: нет #' + id); // v9.3: явный (CODING_RULES 12)
    const on = !noTick && Math.abs(v) > eps && (!posOnly || v > 0);
    // v12.92 (bug-donut-static): Δ=0 — '—' (тире), не пустота: UI живёт
    el.textContent = on ? fmtSigned(v) : (noTick ? '' : '—');
    // v12.93 (feature-ui-visual): Δ=0 — бейдж zero (серый bg), не пустой span (UI живёт)
    const state = on ? deltaCls(v) : (noTick ? '' : 'zero');
    // v12.150 (test-core-tick-delta): noTick → base-класс без бейджа (stale 'pos' от прошлого тика не живёт)
    el.className = noTick ? cls : cls + (state ? ' ' + state : '');
    return on;
}

// v12.521 (task-079): boundary-тест TD_DELTA_ELS кэш-контракт (паттерн v12.444 UI_CACHE).
// Контракт: tdDeltaCell(id) вызывает getElementById(id) ×1 на id (кэш), ×0 при повторных вызовах.
function tddeltaCellCacheTest() {
    const results = [];
    function test(name, fn) {
        try { fn(); results.push({ name, pass: true }); }
        catch (e) { results.push({ name, pass: false, error: e.message }); }
    }
    // C1: invalidate → пустой кэш
    test('C1 invalidateTickDeltaCellCache → TD_DELTA_ELS пуст', () => {
        invalidateTickDeltaCellCache();
        if (Object.keys(TD_DELTA_ELS).length !== 0) throw new Error('кэш не пуст после invalidate');
    });
    // C2: tdDeltaEl(id) ×2 → getElementById ×1 на id
    test('C2 tdDeltaEl ×2 → getElementById ×1', () => {
        invalidateTickDeltaCellCache();
        let calls = 0;
        const savedGet = document.getElementById;
        document.getElementById = (id) => { calls++; return savedGet(id); };
        try {
            tdDeltaEl('td-d-people');
            tdDeltaEl('td-d-people');
            if (calls !== 1) throw new Error('getElementById вызван ×' + calls + ' (ожидание ×1)');
        } finally { document.getElementById = savedGet; }
    });
    // C3: tdDeltaCell → tdDeltaEl (кэш, не getElementById напрямую)
    test('C3 tdDeltaCell → tdDeltaEl ×1 (кэш)', () => {
        invalidateTickDeltaCellCache();
        let calls = 0;
        const savedGet = document.getElementById;
        document.getElementById = (id) => { calls++; return savedGet(id); };
        try {
            tdDeltaCell('td-d-people', 1, CONFIG.UI.EPSILON, false, null, false);
            tdDeltaCell('td-d-people', 2, CONFIG.UI.EPSILON, false, null, false);
            if (calls !== 1) throw new Error('getElementById вызван ×' + calls + ' (ожидание ×1 на id)');
        } finally { document.getElementById = savedGet; }
    });
    // C4: 6 разных id → getElementById ×6 (кэш не схлопывает разные id)
    test('C4 6 id → getElementById ×6 (разные id не схлопываются)', () => {
        invalidateTickDeltaCellCache();
        let calls = 0;
        const ids = ['td-d-tick', 'td-d-produced', 'td-d-consumption', 'td-d-net', 'td-d-sci', 'td-d-people'];
        const savedGet = document.getElementById;
        document.getElementById = (id) => { calls++; return savedGet(id); };
        try {
            for (const id of ids) tdDeltaCell(id, 1, CONFIG.UI.EPSILON, false, null, false);
            if (calls !== 6) throw new Error('getElementById вызван ×' + calls + ' (ожидание ×6)');
        } finally { document.getElementById = savedGet; }
    });
    return results;
}



// v12.530 (task-089): DOM-кэш для #tick-panel в renderTickDelta (класс td-stall).
// renderTickDelta вызывается каждый тик, но #tick-panel статичен (id из index.html).
// Паттерн TD_DELTA_ELS (v12.521): getElementById ×1 на id вместо ×1/тик.
const TD_PANEL_ELS = {};

function tickPanelEl() {
    if (!('tick-panel' in TD_PANEL_ELS)) {
        TD_PANEL_ELS['tick-panel'] = document.getElementById('tick-panel');
    }
    return TD_PANEL_ELS['tick-panel'];
}

function invalidateTickPanelCache() {
    for (const k of Object.keys(TD_PANEL_ELS)) delete TD_PANEL_ELS[k];
}

function renderTickDelta(food, d, noTick) {
    // v3.22 (B25): innerHTML перестройка УБРАНА — статичный скелет строк в index.html
    // (id td-v-*/td-d-*). Каждый тик меняется ТОЛЬКО textContent + классы строк.
    // v12.87: d + noTick — из updateUI (единая точка), snapshot в конце.
    const net = food.netSurplus;
    tdDeltaRows(food, d, noTick); // v12.129 (refactor-tdrows): 4 подфункции строк → tdDeltaRow × таблица TD_ROWS
    const stalled = !noTick && !tickMovement(net, d);
    const panelEl = tickPanelEl(); // v12.530 (task-089): кэш TD_PANEL_ELS вместо getElementById каждый тик
    if (!panelEl) throw new Error('renderTickDelta: нет #tick-panel');
    panelEl.classList.toggle('td-stall', stalled);
    renderTickDeltaPanel(food, d, noTick);
    lastTick = snapshot(food); // v12.87: snapshot в КОНЦЕ (lastTick = state для следующего тика)
}

// v11.14 (refactor-tickdeltafood): Δ-текст строки — одна формула (было: 3 дубля в renderTickDeltaFood).

// v12.317 (refactor-tickdelta-deltacls-dedup): единая классификация pos/neg/zero.
// emptyForZero=true → deltaCls-контракт ('' для нуля), emptyForZero=false → tdRowCls-контракт ('zero').
function classifyValue(v, emptyForZero) {
    if (v > 0) return 'pos';
    if (v < 0) return 'neg';
    return emptyForZero ? '' : 'zero';
}

// v11.16 (refactor-deltapd): Δ-класс — одна формула (CODING_RULES 3).
// v12.317 (refactor-tickdelta-deltacls-dedup): дедуп pos/neg/zero — classifyValue единая точка (CODING_RULES 3).
// tdDeltaCell и renderCorePeople (people-d) — дублировали pos/neg/zero.
function deltaCls(v) {
    return classifyValue(v, true); // v12.317: '' для нуля (deltaCls-контракт v11.14)
}

// v11.71 (refactor-stall-dup): dvizhenie za tik — odna tochka (CODING_RULES 3).
// 3 komponenta: net > 0, lyudi vyrosli, sci kapnulo (sci mozhet lagat' pri edge-state).
function tickMovement(net, d) {
    return net > 0 || d.people > 0 || d.sci > 0;
}

// v11.20 (refactor-tickdelta-panel-dup): row cls — одна формула (CODING_RULES 3): 4 дубля → 1.
// v12.317 (refactor-tickdelta-deltacls-dedup): pos/neg/zero — classifyValue (CODING_RULES 3).
function tdRowCls(cls, v) {
    return 'td-row ' + cls + ' ' + classifyValue(v, false); // v12.317: 'zero' для нуля (tdRowCls-контракт)
}

// v12.129 (refactor-tdrows): строки тик-панели — единая точка (было: 4 подфункции с дублями set+Δ, CODING_RULES 3).
// Каждая строка = свой вызов tdDeltaRow; bars/специфика — opts в строке (posOnly/signed/bar/rate).
// v12.200 (refactor-tickflash-delta-ids): TD_ROWS — единая точка и для flashTickPanel (main.js):
// Δ-id выводятся из таблицы (tdDeltaIds), не hardcoded список.
const TD_ROWS = [
    { id: 'tick',        cls: 'td-head', v: c => '#' + c.state.tick,             d: c => c.state.tick - c.lastTick.tick, posOnly: true }, // v12.148: Δ = разность (паттерн td-d-people; было () => 1)
    { id: 'produced', cls: 'td-prod', barId: 'prod',  v: c => c.food.produced,   d: c => c.food.produced - c.lastTick.produced, bar: true },
    { id: 'consumption', cls: 'td-cons', barId: 'cons', v: c => c.food.consumption, d: c => c.food.consumption - c.lastTick.consumption, bar: true },
    { id: 'net',         cls: 'td-net', v: c => c.food.netSurplus, signed: true, d: c => c.food.netSurplus - c.lastTick.net, bar: true },
    { id: 'sci',         cls: 'td-sci', v: c => c.state.science,                d: c => c.d.sci, bar: true, rate: true },
    { id: 'people',      cls: 'td-people', v: c => c.state.people,              d: c => c.d.people },
];
// v12.200 (refactor-tickflash-delta-ids): Δ-id тик-панели — единая точка из TD_ROWS
// (CODING_RULES 3: flashTickPanel больше не держит hardcoded список — добавление строки
// в TD_ROWS автоматически попадает в pulse-таргеты).
const tdDeltaIds = () => TD_ROWS.map(row => 'td-d-' + row.id);

function tdDeltaRow(row, ctx, v, dv, noTick) {
    // v12.129: строковое v (tick '#N') — без fmtTick (fmtTick('#1') = NaN)
    set('td-v-' + row.id, typeof v === 'string' ? v : (row.signed ? fmtSigned(v) : fmtTick(v)));
    // v12.129: Δ-клетка — tdDeltaCell (pos/neg/zero бейджи v12.93); tick — posOnly (v11.19)
    tdDeltaCell('td-d-' + row.id, dv, CONFIG.UI.EPSILON, !!row.posOnly, null, noTick);
    // v12.106 (ui-tick-viz): sci-rate — поток науки (fmtTick, noTick — пусто)
    if (row.rate) set('td-v-sci-rate', (!noTick && scienceRate() > 0) ? '/' + fmtTick(scienceRate()) : '');
    if (row.bar) renderTickDeltaBars(row.barId || row.id, ctx);
}
function tdDeltaRows(food, d, noTick) {
    const ctx = { state: state, lastTick: lastTick, d: d, noTick: noTick, food: food };
    for (const row of TD_ROWS) {
        tdDeltaRow(row, ctx, row.v(ctx), row.d(ctx), noTick); // v12.129: v/d локальные (ctx.d — общий Δ, не переписывать)
    }
}

// v12.416 (optimize-tickdelta-dom-cache): DOM-кэш для renderTickDeltaBars (td-*-fill).
// renderTickDeltaBars вызывается каждый тик (tdDeltaRow ×4 bar-строки), но элементы
// td-<rowId>-fill статичны (id из TD_ROWS, не пересоздаются).
// Паттерн v12.404 (main.js) / v12.400 (formatters.js): кэш уменьшает DOM-операции.
const barDomCache = {};

function getCachedBarEl(rowId) {
    const key = 'td-' + rowId + '-fill';
    if (!(key in barDomCache)) {
        barDomCache[key] = document.getElementById(key);
    }
    return barDomCache[key];
}

function invalidateTickDeltaBarsCache() {
    for (const k of Object.keys(barDomCache)) delete barDomCache[k];
}

// v12.528 (task-085): DOM-кэш для renderTickDeltaPanel (tick-delta row classes).
// renderTickDeltaPanel вызывается каждый тик, querySelector('#tick-delta .' + cls) ×6.
// ID классы статичны (td-head, td-prod, td-cons, td-net, td-sci, td-people).
// Паттерн v12.521 (TD_DELTA_ELS): кэш уменьшает DOM-операции.
const TD_ROW_ELS = {};

function tdRowEl(cls) {
    const sel = '#tick-delta .' + cls;
    if (!(sel in TD_ROW_ELS)) {
        TD_ROW_ELS[sel] = document.querySelector(sel);
    }
    return TD_ROW_ELS[sel];
}

function invalidateTickDeltaPanelCache() {
    for (const k of Object.keys(TD_ROW_ELS)) delete TD_ROW_ELS[k];
}

// v12.129 (refactor-tdrows): flow-полоса строки (prod/cons/net) — из renderTickDeltaFood (строки → tdDeltaRow).
function renderTickDeltaBars(rowId, ctx) {
    const food = ctx.food;
    // v6.1: flow-polozy — value / max(prod,cons) (dvizhenie tika vidno glazom)
    const flowShare = Math.max(food.produced, food.consumption, 1);
    const bar = getCachedBarEl(rowId); // v12.416: кэш (getElementById каждый тик, но id статичны)
    if (!bar) throw new Error('renderTickDeltaBars: нет #td-' + rowId + '-fill'); // v9.3: явный (CODING_RULES 12)
    if (rowId === 'net') {
        // v9.7 (refactor-growth-single): net-flow = GROWTH bar — growthPerTick (единая точка game.js)
        // v12.463 (refactor-growthpertick-double-call): один вызов на тик вместо двух (было: share + width)
        const g = growthPerTick(food.netSurplus); // v11.5: Infinity -> net (min(1%p,net)<=net, net<=0 -> 0)
        const share = Math.max(g, CONFIG.UI.EPSILON);
        bar.style.width = pct(g, share) + '%';
    } else {
        // v12.170 (bug-tdrows-barid): barId='prod'/'cons' — проверка по barId, не id ('produced'/'consumption')
        const val = rowId === 'prod' ? food.produced : food.consumption;
        bar.style.width = pct(val, flowShare) + '%';
    }
}






// v12.129 (refactor-tdrows): кассы строк — таблица TD_ROWS (id↔cls), не 4 отдельных вызова (CODING_RULES 3).
function renderTickDeltaPanel(food, d, noTick) {
    // v12.528 (task-085): TD_ROW_ELS кэш — querySelector ×6 → ×1 на cls (паттерн TD_DELTA_ELS)
    const rowCls = (cls, val) => { const r = tdRowEl(cls); if (!r) throw new Error('renderTickDeltaPanel: нет #tick-delta .' + cls); r.className = tdRowCls(cls, val); };
    for (const row of TD_ROWS) rowCls(row.cls, rowVal(row, food, d, noTick));
}
// v12.389 (refactor-rowval-map): map-driven вместо if-chain (CODING_RULES 1-2).
const ROW_VAL_DEFAULTS = {
    produced: { noTick: 0, tick: 1 },
    consumption: { noTick: 0, tick: -1 },
    tick: { noTick: 0, fromDelta: 'tick' },
    net: { fromFood: 'netSurplus' },
    sci: { fromDelta: 'sci' },
    people: { fromDelta: 'people' }
};

function rowVal(row, food, d, noTick) {
    const spec = ROW_VAL_DEFAULTS[row.id] || { fromDelta: 'people' };
    if (spec.noTick !== undefined && noTick) return spec.noTick;
    if (spec.fromDelta) return d[spec.fromDelta];
    if (spec.fromFood) return food[spec.fromFood];
    return spec.tick || 0;
}

