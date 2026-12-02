// FOOD CAP (v0.12) — ёмкость еды = territory × yield
// Yield = science sink mid-game: каждый уровень +1% foodSlots (B14) (до 10 уровней)
// Не новая сущность: механика на существующей науке (как territory).
// getFoodSlots() — итоговая ёмкость (territory + yield bonus).

function yieldCost(level) {
    return CONFIG.YIELD_BASE_COST * Math.pow(CONFIG.YIELD_COST_MULT, level);
}

function foodCapSlots() {
    const territorySlots = CONFIG.TERRITORY_BASE + state.territoryLevel * CONFIG.TERRITORY_STEP; // v0.91 (B11): base 120 (refactor: CONFIG.TERRITORY_BASE)
    return territorySlots * (1 + state.yieldLevel * CONFIG.YIELD_STEP);
}

function buyYield() { // v0.49: payScience (общая точка science-покупок)
    if (state.yieldLevel >= CONFIG.YIELD_MAX_LEVEL) return;
    payScience(yieldCost(state.yieldLevel), false, () => { state.yieldLevel += 1; });
}
