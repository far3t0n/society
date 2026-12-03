// FOOD CAP (v0.12) — ёмкость еды = territory × yield
// Yield = science sink mid-game: каждый уровень +1% foodSlots (B14) (до 10 уровней)
// Не новая сущность: механика на существующей науке (как territory).
// getFoodSlots() — итоговая ёмкость (territory + yield bonus).

function yieldCost(level) {
    return CONFIG.YLD.BASE_COST * Math.pow(CONFIG.YLD.COST_MULT, level);
}

// v11.63 (bug-territory-max-cap-dup): territoryCapSlots — ЕДИНАЯ точка territory-cap
// (было: дубль в foodCapSlots + 100+... в buttons.js renderButtonsTerritory — 100 ≠ TERRITORY_BASE 120)
function territoryCapSlots(level) {
    return CONFIG.TERR.BASE + level * CONFIG.TERR.STEP;
}

function foodCapSlots() {
    return territoryCapSlots(state.territoryLevel) * (1 + state.yieldLevel * CONFIG.YLD.STEP);
}

function buyYield() { // v0.49: payScience (общая точка science-покупок)
    if (maxedLevel(state.yieldLevel, CONFIG.YLD.MAX_LEVEL)) return; // v12.22: maxedLevel
    payScience(yieldCost(state.yieldLevel), false, () => { state.yieldLevel += 1; });
}
