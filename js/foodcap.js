// FOOD CAP (v0.12) — ёмкость еды = territory × yield
// Yield = science sink mid-game: каждый уровень +1% foodSlots (B14) (до 10 уровней)
// Не новая сущность: механика на существующей науке (как territory).
// getFoodSlots() — итоговая ёмкость (territory + yield bonus).

// v12.74 (refactor-sci-cost-unify): yieldCost — обёртка sciCost (единая формула, actions.js).
function yieldCost(level) {
    return sciCost(CONFIG.YLD.BASE_COST, CONFIG.YLD.COST_MULT, level);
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
    if (maxedLevel(state.yieldLevel, CONFIG.YLD.MAX_LEVEL)) { logMsg('🌾 урожайность: макс'); return; } // v12.82: явный (CODING_RULES 12)
    payScience(yieldCost(state.yieldLevel), () => { state.yieldLevel += 1; });
}
