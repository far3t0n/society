// v11.59 (refactor-ui-split): hint из ui.js (CODING_RULES 8: один файл = один модуль).
// renderHint + 3 подфункции — перенос дословный, 1:1.
// v12.495 (task 015): hintEl DOM-кэш — getElementById ×1 на тик (паттерн coreEls/CORE_ELS).
// Инвалидация (invalidateHintEls) экспортирована для тестов (DOM-кэш сбрасывается при reset).
const HINT_ELS = {};
function hintEl(id) {
    if (id in HINT_ELS) return HINT_ELS[id];
    const el = document.getElementById(id);
    if (!el) throw new Error('renderHint: нет #' + id); // v9.3: явный (CODING_RULES 12); v12.495: кэш HINT_ELS
    HINT_ELS[id] = el;
    return el;
}
function invalidateHintEls() {
    for (const k of Object.keys(HINT_ELS)) delete HINT_ELS[k];
}

function hintMaxedAll() {
    return '✅ Все апгрейды максимальны — деревня живёт сама';
}

function hintCapReached(foodCap) {
    // u упора по еде и есть куда расти по территории — cue расширяется
    return '🧱 Деревня у упора: ' + fmtFloor(state.people) + '/' + fmtFloor(foodCap) + ' — расширь территорию ↑';
}

function hintReady(next) {
    return '💡 ' + next.name + ' готова к покупке';
}

// v11.20: renderHint 3 ветки = 3 функции (hintCapReached/hintReady/hintMaxedAll). hintEta удалена: мёртвая ветка (science>=cost всегда после тика).
// v12.495: hintEl() — кэш DOM-узла (паттерн coreEl/CORE_ELS)
function renderHint(foodCap) {
    const el = hintEl('hint');
    let hint = '';
    const next = nextTarget();
    if (next === null) {
        hint = state.people > foodCap && state.territoryLevel < CONFIG.TERR.MAX_LEVEL
            ? hintCapReached(foodCap) : hintMaxedAll();
    } else {
        hint = hintReady(next); // v11.20: hintEta мёртвая (science>=cost всегда)
    }
    el.textContent = hint;
    el.style.display = hint ? 'block' : 'none';
}

// v12.221 (test-hint-functions-boundary): hintMaxedAll/hintReady/hintCapReached — единая точка подсказок.
// Функции чистые (не зависят от DOM), тестируются напрямую.

if (typeof module !== 'undefined') module.exports = { HINT_ELS, hintEl, invalidateHintEls };
