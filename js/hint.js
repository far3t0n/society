// v11.59 (refactor-ui-split): hint из ui.js (CODING_RULES 8: один файл = один модуль).
// renderHint + 3 подфункции — перенос дословный, 1:1.
function hintMaxedAll() {
    return '✅ Все апгрейды максимальны — деревня живёт сама';
}

function hintCapReached(foodCap) {
    // u упора по еде и есть куда расти по территории — cue расширяется
    return '🧱 Деревня у упора: ' + Math.floor(state.people) + '/' + Math.floor(foodCap) + ' — расширь территорию ↑';
}

function hintReady(next) {
    return '💡 ' + next.name + ' готова к покупке';
}

// v11.20: renderHint 3 ветки = 3 функции (hintCapReached/hintReady/hintMaxedAll). hintEta удалена: мёртвая ветка (science>=cost всегда после тика).
function renderHint(foodCap) {
    const hintEl = document.getElementById('hint');
    if (!hintEl) throw new Error('renderHint: нет #hint'); // v9.3: явный (CODING_RULES 12)
    let hint = '';
    const next = nextTarget();
    if (next === null) {
        hint = state.people > foodCap && state.territoryLevel < CONFIG.TERRITORY_MAX_LEVEL
            ? hintCapReached(foodCap) : hintMaxedAll();
    } else {
        hint = hintReady(next); // v11.20: hintEta мёртвая (science>=cost всегда)
    }
    hintEl.textContent = hint;
    hintEl.style.display = hint ? 'block' : 'none';
}
