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
    if (!maxedLevel(state.literacyLevel, CONFIG.LIT.MAX_LEVEL)) {
        options.push({ name: '📚 грамотность', cost: literacyCost(state.literacyLevel), maxed: false, buy: buyLiteracy });
    }
    if (!maxedLevel(state.yieldLevel, CONFIG.YLD.MAX_LEVEL)) {
        options.push({ name: '🌾 урожайность', cost: yieldCost(state.yieldLevel), maxed: false, buy: buyYield });
    }
    if (!maxedLevel(state.territoryLevel, CONFIG.TERR.MAX_LEVEL)) {
        options.push({ name: '🌍 территория', cost: territoryCost(state.territoryLevel), maxed: false, buy: expandTerritory });
    }
    if (options.length === 0) return null;
    options.sort((a, b) => a.cost - b.cost);
    return options[0];
}

// Progress-бар: label (nextTarget, единая точка) + width % + % текст. "почти готово" при >=90%.
// v0.69: label — из nextTarget() (было hardcoded "До следующего апгрейда" — не называл цель).
// v11.28 (refactor-progress-inline): guard-silence → throw (CODING_RULES 12, паттерн v11.8).
function progressEl(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error('renderProgress: нет #' + id);
    return el;
}

function renderProgress() {
    const next = nextTarget();
    progressEl('progress-label').textContent = next ? 'До ' + next.name : 'Апгрейды';
    if (!next) {
        // Все maxed — бар пуст (деревня живёт сама).
        progressEl('progress-bar').style.width = '0%';
        progressEl('progress-pct').textContent = 'макс';
        return;
    }
    const fill = pct(state.science, next.cost); // v11.48: pct — единая точка (ui.js, refactor-pct-dup)
    progressEl('progress-bar').style.width = fill + '%';
    const almost = fill >= CONFIG.UI.ALMOST_PCT;
    progressEl('progress-pct').textContent = (almost ? '⚡ ' : '') + Math.floor(fill) + '%';
    progressEl('progress-pct').style.color = almost ? CONFIG.UI.COLOR_ACCENT : CONFIG.UI.COLOR_DIM;
}
