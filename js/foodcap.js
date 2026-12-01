// FOOD CAP (v0.12) — ёмкость еды = territory × yield
// Yield = science sink mid-game: каждый уровень +2% foodSlots (до 10 уровней)
// Не новая сущность: механика на существующей науке (как territory).
// getFoodSlots() — итоговая ёмкость (territory + yield bonus).

function yieldCost(level) {
    return CONFIG.YIELD_BASE_COST * Math.pow(CONFIG.YIELD_COST_MULT, level);
}

function foodCapSlots() {
    const territorySlots = 100 + state.territoryLevel * CONFIG.TERRITORY_STEP;
    return territorySlots * (1 + state.yieldLevel * CONFIG.YIELD_STEP);
}

function buyYield() {
    if (state.yieldLevel >= CONFIG.YIELD_MAX_LEVEL) return;
    const cost = yieldCost(state.yieldLevel);
    if (state.science < cost) return;
    state.science -= cost;
    state.yieldLevel += 1;
    saveState();
    updateUI();
}
