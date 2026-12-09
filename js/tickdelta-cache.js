// tickdelta-cache.js: DOM-кэши для tickdelta (task-101)
// v12.536 (task-101): extract из tickdelta.js

// v12.521 (task-079): DOM-кэш для tdDeltaCell.
const TD_DELTA_ELS = {};
function invalidateTickDeltaCellCache() {
    for (const k of Object.keys(TD_DELTA_ELS)) delete TD_DELTA_ELS[k];
}
function tdDeltaEl(id) {
    if (!(id in TD_DELTA_ELS)) TD_DELTA_ELS[id] = document.getElementById(id);
    return TD_DELTA_ELS[id];
}

// v12.530 (task-089): DOM-кэш для #tick-panel.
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

// v12.416 (optimize-tickdelta-dom-cache): DOM-кэш для renderTickDeltaBars.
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

// v12.528 (task-085): DOM-кэш для renderTickDeltaPanel.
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