// TERRITORY (v0.9) — cap = TERRITORY_BASE + level×TERRITORY_STEP (config.js — единая точка).
// Not a new entity: a mechanic on existing science (sink for it).

function territoryCost(level) {
    return CONFIG.TERRITORY_BASE_COST * Math.pow(CONFIG.TERRITORY_COST_MULT, level);
}

function expandTerritory() { // v0.49: payScience (общая точка science-покупок)
    if (state.territoryLevel >= CONFIG.TERRITORY_MAX_LEVEL) return;
    payScience(territoryCost(state.territoryLevel), false, () => { state.territoryLevel += 1; });
}
