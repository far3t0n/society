// TERRITORY (v0.9) — cap = TERRITORY_BASE + level×TERRITORY_STEP (config.js — единая точка).
// Not a new entity: a mechanic on existing science (sink for it).

// v12.74 (refactor-sci-cost-unify): territoryCost — обёртка sciCost (единая формула, actions.js).
function territoryCost(level) {
    return sciCost(CONFIG.TERR.BASE_COST, CONFIG.TERR.COST_MULT, level);
}

function expandTerritory() { // v0.49: payScience (общая точка science-покупок)
    if (maxedLevel(state.territoryLevel, CONFIG.TERR.MAX_LEVEL)) { logMsg('🌍 территория: макс'); return; } // v12.82: явный (CODING_RULES 12)
    payScience(territoryCost(state.territoryLevel), () => { state.territoryLevel += 1; });
}
