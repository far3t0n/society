// TERRITORY (v0.9) — cap = TERRITORY_BASE + level×TERRITORY_STEP (config.js — единая точка).
// Not a new entity: a mechanic on existing science (sink for it).

function territoryCost(level) {
    return CONFIG.TERR.BASE_COST * Math.pow(CONFIG.TERR.COST_MULT, level);
}

function expandTerritory() { // v0.49: payScience (общая точка science-покупок)
    if (maxedLevel(state.territoryLevel, CONFIG.TERR.MAX_LEVEL)) return; // v12.22: maxedLevel
    payScience(territoryCost(state.territoryLevel), false, () => { state.territoryLevel += 1; });
}
