// PROGRESS (v0.69) — progress-видимость (research idle-design-v0.27.md, кандидат #2).
// CC-style: Legacy-бар "до следующего апгрейда". Дешёвая доработка (ui.js),
// не ломает баланс. Кнопки уже показывают цену; сейчас добавляем PROGRESS:
//   - progress-бар (width % science/cost) + % под каждым science-кнопкой
//   - "почти готово" (>=90%) — визуальный cue, что клик вот-вот станет возможным
// Поведение 1:1: только UI (progress-бары + %), баланс не трогать.
// v0.68: nextTarget() — единая точка "ближайший science-sink" (было в renderHint —
// дублирование логики выбора). renderHint + renderProgress используют одну точку.

// Ближайший science-sink (lit/yld/terr), отсортированный по цене.
// Возвращает { name, cost, maxed, buy } или null (все maxed).
function nextTarget() {
    const options = [];
    if (!(state.literacyLevel >= CONFIG.LIT.MAX_LEVEL)) {
        options.push({ name: '📚 грамотность', cost: literacyCost(state.literacyLevel), maxed: false, buy: buyLiteracy });
    }
    if (!(state.yieldLevel >= CONFIG.YLD.MAX_LEVEL)) {
        options.push({ name: '🌾 урожайность', cost: yieldCost(state.yieldLevel), maxed: false, buy: buyYield });
    }
    if (!(state.territoryLevel >= CONFIG.TERR.MAX_LEVEL)) {
        options.push({ name: '🌍 территория', cost: territoryCost(state.territoryLevel), maxed: false, buy: expandTerritory });
    }
    if (options.length === 0) return null;
    options.sort((a, b) => a.cost - b.cost);
    return options[0];
}

// Progress-бар: label (nextTarget, единая точка) + width % + % текст. "почти готово" при >=90%.
// v0.69: label — из nextTarget() (было hardcoded "До следующего апгрейда" — не называл цель).
// v12.495 (task 015): progressEls — DOM-кэш 3 id (паттерн coreEls/CORE_ELS, hint HINT_ELS).
const PROGRESS_ELS = {};
const PROGRESS_EL_IDS = { label: 'progress-label', bar: 'progress-bar', pct: 'progress-pct' };
function progressEl(key) {
    if (key in PROGRESS_ELS) return PROGRESS_ELS[key];
    const el = document.getElementById(PROGRESS_EL_IDS[key]);
    if (!el) throw new Error('renderProgress: нет #' + PROGRESS_EL_IDS[key]);
    PROGRESS_ELS[key] = el;
    return el;
}
function invalidateProgressEls() {
    for (const k of Object.keys(PROGRESS_ELS)) delete PROGRESS_ELS[k];
}

function renderProgress() {
    const next = nextTarget();
    progressEl('label').textContent = next ? 'До ' + next.name : 'Апгрейды';
    const fill = next ? pct(state.science, next.cost) : 0; // v11.48: pct — единая точка (formatters.js)
    progressEl('bar').style.width = fill + '%';
    if (!next) { progressEl('pct').textContent = 'макс'; return; } // все maxed — бар пуст
    const almost = fill >= CONFIG.UI.ALMOST_PCT;
    progressEl('pct').textContent = (almost ? '⚡ ' : '') + fmtFloor(fill) + '%';
    progressEl('pct').style.color = almost ? CONFIG.UI.COLOR_ACCENT : CONFIG.UI.COLOR_DIM;
}

if (typeof module !== 'undefined') module.exports = { PROGRESS_ELS, PROGRESS_EL_IDS, progressEl, invalidateProgressEls };
