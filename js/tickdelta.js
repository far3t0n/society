// v11.59 (refactor-ui-split): tick-delta панель из ui.js (CODING_RULES 8: один файл = один модуль).
// renderTickDelta + 6 подфункций + tdDeltaCell/tdDeltaTxt/deltaCls/tdRowCls — перенос дословный, 1:1.
// v11.5 (refactor-tickdelta-people): Δ-клетка — одна формула (CODING_RULES 3):
// textContent '+N'/N + class pos/neg/zero. Было: 4 дубля (core-people, td-people, td-tick, panel-net).
// v11.44 (refactor-deltacell-people): baseCls — 5-й аргумент (def 'td-delta'):
// renderCorePeople — 'st-delta' (core), td-строки — 'td-delta'. Одна точка Δ-клетки (CODING_RULES 3).
function tdDeltaCell(id, v, eps, posOnly, baseCls, noTick) { // v11.47: noTick — явный (было: глобал noTickRender)
    const cls = baseCls || 'td-delta';
    const el = document.getElementById(id);
    if (!el) throw new Error('tdDeltaCell: нет #' + id); // v9.3: явный (CODING_RULES 12)
    const on = !noTick && Math.abs(v) > eps && (!posOnly || v > 0);
    // v12.92 (bug-donut-static): Δ=0 — '—' (тире), не пустота: UI живёт
    el.textContent = on ? fmtSigned(v) : (noTick ? '' : '—');
    // v12.93 (feature-ui-visual): Δ=0 — бейдж zero (серый bg), не пустой span (UI живёт)
    const state = on ? deltaCls(v) : (noTick ? '' : 'zero');
    el.className = cls + (state ? ' ' + state : '');
    return on;
}

// v11.5: td-v-people + td-d-people (было в renderTickDelta — 28 строк, >20 лимита).
function renderTickDeltaPeople(d, noTick) { // v11.47: noTick — явный (было: глобал noTickRender)
    set('td-v-people', fmtTick(state.people)); // v12.92: дробный people (fmtTick)
    tdDeltaCell('td-d-people', d.people, CONFIG.UI.EPSILON, false, null, noTick);
}

function renderTickDelta(food, d, noTick) {
    // v3.22 (B25): innerHTML перестройка УБРАНА — статичный скелет строк в index.html
    // (id td-v-*/td-d-*). Каждый тик меняется ТОЛЬКО textContent + классы строк.
    // v12.87: d + noTick — из updateUI (единая точка), snapshot в конце.
    const net = food.netSurplus;
    renderTickDeltaFood(food, d, noTick);
    renderTickDeltaScience(d, noTick);
    renderTickDeltaTick(noTick);
    renderTickDeltaPeople(d, noTick);
    const stalled = !noTick && !tickMovement(net, d);
    const panelEl = document.getElementById('tick-panel');
    if (!panelEl) throw new Error('renderTickDelta: нет #tick-panel');
    panelEl.classList.toggle('td-stall', stalled);
    renderTickDeltaPanel(food, d, noTick);
    lastTick = snapshot(food); // v12.87: snapshot в КОНЦЕ (lastTick = state для следующего тика)
}

// v11.14 (refactor-tickdeltafood): Δ-текст строки — одна формула (было: 3 дубля в renderTickDeltaFood).
function tdDeltaTxt(noTick, d) {
    // v12.93 (feature-ui-visual): Δ-бейдж — +N/-N/— (zero=серый бейдж), не пустота (UI живёт)
    if (noTick) return '';
    return Math.abs(d) > CONFIG.UI.EPSILON ? fmtSigned(d) : '—';
}

// v11.16 (refactor-deltapd): Δ-класс — одна формула (CODING_RULES 3).
// tdDeltaCell и renderCorePeople (people-d) — дублировали pos/neg/zero.
function deltaCls(v) {
    return v > 0 ? 'pos' : (v < 0 ? 'neg' : '');
}

// v11.71 (refactor-stall-dup): dvizhenie za tik — odna tochka (CODING_RULES 3).
// 3 komponenta: net > 0, lyudi vyrosli, sci kapnulo (sci mozhet lagat' pri edge-state).
function tickMovement(net, d) {
    return net > 0 || d.people > 0 || d.sci > 0;
}

// v11.20 (refactor-tickdelta-panel-dup): row cls — одна формула (CODING_RULES 3): 4 дубля → 1.
function tdRowCls(cls, v) {
    return 'td-row ' + cls + ' ' + (v > 0 ? 'pos' : (v < 0 ? 'neg' : 'zero'));
}

// v6.9: строки еды — добыча/потребление/net + flow-полосы (prod/cons + net=growth).
function renderTickDeltaFood(food, d, noTick) { // v11.37: (food, d, noTick) — v11.15 вызов с 3 аргументами, 2-й (noTick) был в d
    set('td-v-produced', fmtTick(food.produced));
    set('td-d-prod', tdDeltaTxt(noTick, food.produced - lastTick.produced));
    set('td-v-consumption', fmtTick(food.consumption));
    set('td-d-cons', tdDeltaTxt(noTick, food.consumption - lastTick.consumption));
    const net = food.netSurplus;
    set('td-v-net', fmtSigned(net));
    set('td-d-net', tdDeltaTxt(noTick, net - lastTick.net));
    // v6.1: flow-polozy — value / max(prod,cons) (dvizhenie tika vidno glazom)
    const flowShare = Math.max(food.produced, food.consumption, 1);
    const prodBar = document.getElementById('td-prod-fill');
    if (!prodBar) throw new Error('renderTickDeltaFood: нет #td-prod-fill'); // v9.3: явный (CODING_RULES 12)
    prodBar.style.width = pct(food.produced, flowShare) + '%';
    const consBar = document.getElementById('td-cons-fill');
    if (!consBar) throw new Error('renderTickDeltaFood: нет #td-cons-fill');
    consBar.style.width = pct(food.consumption, flowShare) + '%';
    // v9.7 (refactor-growth-single): net-flow = GROWTH bar — growthPerTick (единая точка game.js)
    const share = Math.max(growthPerTick(net), CONFIG.UI.EPSILON); // v11.5: Infinity -> net (min(1%p,net)<=net, net<=0 -> 0)
    const netBar = document.getElementById('td-net-fill');
    if (!netBar) throw new Error('renderTickDeltaFood: нет #td-net-fill'); // v9.3: явный (CODING_RULES 12)
    netBar.style.width = pct(growthPerTick(net), share) + '%';
}

// v11.19 (refactor-tickdelta-tickrow): тик-строка — td-v-tick + td-d-tick (не наука; CODING_RULES 8: функция = одна задача).
function renderTickDeltaTick(noTick) {
    set('td-v-tick', '#' + state.tick);
    tdDeltaCell('td-d-tick', 1, CONFIG.UI.EPSILON, true, null, noTick); // Δ = +1 за прошедший тик
}

// v6.9: строка науки — value = сток (dim), td-d-sci = Δ за тик, sci-bar = Δ/rate.
function renderTickDeltaScience(d, noTick) {
    const rate = scienceRate();
    set('td-v-sci', fmtTick(state.science)); // v12.106 (ui-tick-viz): дробный сток (tickScience += rate — дробный)
    // v12.106 (ui-tick-viz): rate — поток науки виден (fmtTick, единый форматтер), noTick — пусто
    set('td-v-sci-rate', (!noTick && rate > 0) ? '/' + fmtTick(rate) : '');
    tdDeltaCell('td-d-sci', d.sci, CONFIG.UI.EPSILON, false, null, noTick); // v12.115 (refactor-scidelta-single-point): Δ-ячейка — единая точка tdDeltaCell (pos/zero бейджи v12.93, CODING_RULES 3)
    const sciBar = document.getElementById('td-sci-fill');
    if (!sciBar) throw new Error('renderTickDeltaScience: нет #td-sci-fill'); // v9.3: явный (CODING_RULES 12)
    sciBar.style.width = pct(Math.abs(d.sci), Math.max(rate, CONFIG.UI.EPSILON)) + '%';
}

// v11.20 (refactor-tickdelta-panel-dup): кассы строк (pos/neg/zero) — tdRowCls (CODING_RULES 3).
function renderTickDeltaPanel(food, d, noTick) {
    const rowCls = (sel, cls) => { const r = document.querySelector(sel); if (!r) throw new Error('renderTickDeltaPanel: нет ' + sel); r.className = cls; }; // v9.3: явный (CODING_RULES 12)
    rowCls('#tick-delta .td-prod', tdRowCls('td-prod', !noTick ? 1 : 0));
    rowCls('#tick-delta .td-cons', tdRowCls('td-cons', !noTick ? -1 : 0));
    rowCls('#tick-delta .td-net', tdRowCls('td-net', food.netSurplus));
    rowCls('#tick-delta [data-tdrow="people"]', tdRowCls('', d.people)); // v12.90: data-attr (class td-people перетирается)
}
