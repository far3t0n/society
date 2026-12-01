// TERRITORY (v0.9)
// Territory expands in 5 steps: 100 -> 125 -> 150 -> 175 -> 200
// Cost in science: 500, 2500, 12500, 50000, 125000 (x5 each)
// Not a new entity: a mechanic on existing science (sink for it).
const TERRITORY_MAX_LEVEL = 5;
const TERRITORY_STEP = 25;
const TERRITORY_BASE_COST = 500;
const TERRITORY_COST_MULT = 4;

function territoryCost(level) {
    return TERRITORY_BASE_COST * Math.pow(TERRITORY_COST_MULT, level);
}

function expandTerritory() {
    if (state.territoryLevel >= TERRITORY_MAX_LEVEL) return;
    const cost = territoryCost(state.territoryLevel);
    if (state.science < cost) return;
    state.science -= cost;
    state.territoryLevel += 1;
    state.foodSlots = 100 + state.territoryLevel * TERRITORY_STEP;
    saveState();
    updateUI();
}
