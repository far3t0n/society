// TERRITORY (v0.9)
// Territory expands in 5 steps: 100 -> 125 -> 150 -> 175 -> 200
// Cost in science: 500, 2500, 12500, 50000, 125000 (x5 each)
// Not a new entity: a mechanic on existing science (sink for it).

function territoryCost(level) {
    return CONFIG.TERRITORY_BASE_COST * Math.pow(CONFIG.TERRITORY_COST_MULT, level);
}

function expandTerritory() {
    if (state.territoryLevel >= CONFIG.TERRITORY_MAX_LEVEL) return;
    const cost = territoryCost(state.territoryLevel);
    if (state.science < cost) return;
    state.science -= cost;
    state.territoryLevel += 1;
    state.foodSlots = 100 + state.territoryLevel * CONFIG.TERRITORY_STEP;
    saveState();
    updateUI();
}
