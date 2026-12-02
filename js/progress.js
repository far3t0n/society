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
    if (state.literacyLevel < CONFIG.LITERACY_MAX_LEVEL) {
        options.push({ name: '📚 грамотность', cost: state.literacyCost, maxed: false, buy: buyLiteracy });
    }
    if (state.yieldLevel < CONFIG.YIELD_MAX_LEVEL) {
        options.push({ name: '🌾 урожайность', cost: yieldCost(state.yieldLevel), maxed: false, buy: buyYield });
    }
    if (state.territoryLevel < CONFIG.TERRITORY_MAX_LEVEL) {
        options.push({ name: '🌍 территория', cost: territoryCost(state.territoryLevel), maxed: false, buy: expandTerritory });
    }
    if (options.length === 0) return null;
    options.sort((a, b) => a.cost - b.cost);
    return options[0];
}

// Progress-бар: label (nextTarget, единая точка) + width % + % текст. "почти готово" при >=90%.
// v0.69: label — из nextTarget() (было hardcoded "До следующего апгрейда" — не называл цель).
function renderProgress() {
    const next = nextTarget();
    const labelEl = document.getElementById('progress-label');
    if (labelEl) labelEl.textContent = next ? 'До ' + next.name : 'Апгрейды';
    if (!next) {
        // Все maxed — бар пуст (деревня живёт сама).
        document.getElementById('progress-bar').style.width = '0%';
        document.getElementById('progress-pct').textContent = 'макс';
        return;
    }
    const pct = Math.min(100, (state.science / next.cost) * 100);
    document.getElementById('progress-bar').style.width = pct + '%';
    const almost = pct >= 90;
    document.getElementById('progress-pct').textContent =
        (almost ? '⚡ ' : '') + Math.floor(pct) + '%';
    document.getElementById('progress-pct').style.color = almost ? '#ffaa4a' : '#888';
}
