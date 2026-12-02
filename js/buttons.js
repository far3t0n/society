// v11.59 (refactor-ui-split): кнопки из ui.js (CODING_RULES 8: один файл = один модуль).
// renderButtons + 4 подфункции + markMaxed — перенос дословный, 1:1.
// Кнопки: disabled-состояния + текст цен (v0.32: целые цены, "макс" при max level)
// v7.1: renderButtons (53 строки) → 4 функции (таска refactor-buttons: 1 функция = 1 группа кнопок)
function renderButtons(foodCap) {
    renderButtonsLiteracy();
    renderButtonsTerritory(foodCap);
    renderButtonsPrestige();
    renderButtonsYield(foodCap);
}

// v11.7 (refactor-buttons-maxed): maxed-ветка 3 кнопки → одна точка (было 3 дубля disabled+textContent)
function markMaxed(btn, costEl, text) {
    if (!btn) throw new Error('markMaxed: нет btn');
    if (!costEl) throw new Error('markMaxed: нет costEl');
    btn.disabled = true;
    costEl.textContent = text;
}

function renderButtonsLiteracy() {
    const btn = document.getElementById('btn-literacy');
    if (!btn) throw new Error('renderButtonsLiteracy: нет #btn-literacy'); // v11.24: guard (CODING_RULES 12)
    const costEl = document.getElementById('literacy-cost');
    if (!costEl) throw new Error('renderButtonsLiteracy: нет #literacy-cost');
    if (state.literacyLevel >= CONFIG.LITERACY_MAX_LEVEL) {
        markMaxed(btn, costEl, 'максимальный уровень (+' + CONFIG.LITERACY_MAX_LEVEL + '% эффективности)');
    } else {
        btn.disabled = state.science < state.literacyCost;
        costEl.textContent = `${Math.floor(state.literacyCost)} наука → +1% эффективности`; // v0.32: целая цена
    }
}

function renderButtonsTerritory(foodCap) {
    const tBtn = document.getElementById('btn-territory');
    if (!tBtn) throw new Error('renderButtonsTerritory: нет #btn-territory'); // v11.24: guard (CODING_RULES 12)
    const tCost = document.getElementById('territory-cost');
    if (!tCost) throw new Error('renderButtonsTerritory: нет #territory-cost');
    if (state.territoryLevel >= CONFIG.TERRITORY_MAX_LEVEL) {
        markMaxed(tBtn, tCost, 'максимальный уровень (' + (100 + CONFIG.TERRITORY_MAX_LEVEL * CONFIG.TERRITORY_STEP) + ' мест)');
    } else {
        const cost = territoryCost(state.territoryLevel);
        tBtn.disabled = state.science < cost;
        tCost.textContent = Math.floor(cost) + ' наука → ' + Math.floor(foodCap) + ' → ' + (Math.floor(foodCap) + CONFIG.TERRITORY_STEP) + ' мест'; // v0.37: +25 → CONFIG.TERRITORY_STEP
    }
}

// v0.72: prestige — кнопка активна при N>=1 (CC-style: прогноз, игрок решает сам)
function renderButtonsPrestige() {
    const pBtn = document.getElementById('btn-prestige');
    if (!pBtn) throw new Error('renderButtonsPrestige: нет #btn-prestige'); // v11.24: guard (CODING_RULES 12)
    const pCost = document.getElementById('prestige-cost');
    if (!pCost) throw new Error('renderButtonsPrestige: нет #prestige-cost');
    const info = prestigeInfo();
    pBtn.disabled = !info.canPrestige;
    pCost.textContent = info.canPrestige
        ? Math.floor(state.runSci) + ' за run → +' + info.n + ' (×' + info.currentMult.toFixed(2) + ' → ×' + info.nextMult.toFixed(2) + (info.capped ? ' (макс)' : '') + ' навсегда)'
        : Math.floor(state.runSci) + '/' + CONFIG.PRESTIGE.SCIENCE_DIV + ' науки за run (потом)';
}

// Урожайность (v0.12)
function renderButtonsYield(foodCap) {
    const yBtn = document.getElementById('btn-yield');
    if (!yBtn) throw new Error('renderButtonsYield: нет #btn-yield'); // v11.24: guard (CODING_RULES 12)
    const yCost = document.getElementById('yield-cost');
    if (!yCost) throw new Error('renderButtonsYield: нет #yield-cost');
    if (state.yieldLevel >= CONFIG.YIELD_MAX_LEVEL) {
        markMaxed(yBtn, yCost, 'максимальный уровень (+' + Math.round(CONFIG.YIELD_MAX_LEVEL * CONFIG.YIELD_STEP * 100) + '% ёмкости)');
    } else {
        const cost = yieldCost(state.yieldLevel);
        yBtn.disabled = state.science < cost;
        yCost.textContent = Math.floor(cost) + ' наука → +' + Math.round(CONFIG.YIELD_STEP * 100) + '% ёмкости (' + Math.floor(foodCap) + ' → ' + Math.floor(foodCap * (1 + CONFIG.YIELD_STEP)) + ')'; // v0.32: целая цена; v2.2: +1% из CONFIG.YIELD_STEP
    }
}
