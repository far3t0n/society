// tickdelta-render.js: рендер Δ для tickdelta (task-101)
// v12.536 (task-101): extract из tickdelta.js

// v11.5 (refactor-tickdelta-people): Δ-клетка — одна формула.
function tdDeltaCell(id, v, eps, posOnly, baseCls, noTick) {
    const cls = baseCls || 'td-delta';
    const el = tdDeltaEl(id);
    if (!el) throw new Error('tdDeltaCell: нет #' + id);
    const on = !noTick && Math.abs(v) > eps && (!posOnly || v > 0);
    el.textContent = on ? fmtSigned(v) : (noTick ? '' : '—');
    const state = on ? deltaCls(v) : (noTick ? '' : 'zero');
    el.className = noTick ? cls : cls + (state ? ' ' + state : '');
    return on;
}

function renderTickDelta(food, d, noTick) {
    const net = food.netSurplus;
    tdDeltaRows(food, d, noTick);
    const stalled = !noTick && !tickMovement(net, d);
    const panelEl = tickPanelEl();
    if (!panelEl) throw new Error('renderTickDelta: нет #tick-panel');
    panelEl.classList.toggle('td-stall', stalled);
    renderTickDeltaPanel(food, d, noTick);
    lastTick = snapshot(food);
}

// v12.129 (refactor-tdrows): строки тик-панели — единая точка.
const TD_ROWS = [
    { id: 'tick',        cls: 'td-head', v: c => '#' + c.state.tick,             d: c => c.state.tick - c.lastTick.tick, posOnly: true },
    { id: 'produced', cls: 'td-prod', barId: 'prod',  v: c => c.food.produced,   d: c => c.food.produced - c.lastTick.produced, bar: true },
    { id: 'consumption', cls: 'td-cons', barId: 'cons', v: c => c.food.consumption, d: c => c.food.consumption - c.lastTick.consumption, bar: true },
    { id: 'net',         cls: 'td-net', v: c => c.food.netSurplus, signed: true, d: c => c.food.netSurplus - c.lastTick.net, bar: true },
    { id: 'sci',         cls: 'td-sci', v: c => c.state.science,                d: c => c.d.sci, bar: true, rate: true },
    { id: 'people',      cls: 'td-people', v: c => c.state.people,              d: c => c.d.people },
];

const tdDeltaIds = () => TD_ROWS.map(row => 'td-d-' + row.id);

function tdDeltaRow(row, ctx, v, dv, noTick) {
    set('td-v-' + row.id, typeof v === 'string' ? v : (row.signed ? fmtSigned(v) : fmtTick(v)));
    tdDeltaCell('td-d-' + row.id, dv, CONFIG.UI.EPSILON, !!row.posOnly, null, noTick);
    if (row.rate) set('td-v-sci-rate', (!noTick && scienceRate() > 0) ? '/' + fmtTick(scienceRate()) : '');
    if (row.bar) renderTickDeltaBars(row.barId || row.id, ctx);
}

function tdDeltaRows(food, d, noTick) {
    const ctx = { state: state, lastTick: lastTick, d: d, noTick: noTick, food: food };
    for (const row of TD_ROWS) {
        tdDeltaRow(row, ctx, row.v(ctx), row.d(ctx), noTick);
    }
}

function renderTickDeltaBars(rowId, ctx) {
    const food = ctx.food;
    const flowShare = Math.max(food.produced, food.consumption, 1);
    const bar = getCachedBarEl(rowId);
    if (!bar) throw new Error('renderTickDeltaBars: нет #td-' + rowId + '-fill');
    if (rowId === 'net') {
        const g = growthPerTick(food.netSurplus);
        const share = Math.max(g, CONFIG.UI.EPSILON);
        bar.style.width = pct(g, share) + '%';
    } else {
        const val = rowId === 'prod' ? food.produced : food.consumption;
        bar.style.width = pct(val, flowShare) + '%';
    }
}

function renderTickDeltaPanel(food, d, noTick) {
    const rowCls = (cls, val) => { const r = tdRowEl(cls); if (!r) throw new Error('renderTickDeltaPanel: нет #tick-delta .' + cls); r.className = tdRowCls(cls, val); };
    for (const row of TD_ROWS) rowCls(row.cls, rowVal(row, food, d, noTick));
}