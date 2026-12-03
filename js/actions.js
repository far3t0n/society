// ACTIONS
// v0.49: payScience — общая точка science-покупок (refactor-глобал: дублирование).
// Было: max-check + cost + deduct + save/UI повторялись в buyLiteracy/buyYield/expandTerritory.
// apply — мутация state после оплаты (bump уровня, cost и т.п.).
// v12.22 (refactor-payscience-dup): maxedLevel — ЕДИНАЯ точка maxed-check
// (было: level >= MAX трижды в buyLiteracy/buyYield/expandTerritory, CODING_RULES 3).
function maxedLevel(level, max) {
    return level >= max;
}

function payScience(cost, maxed, apply) {
    if (maxed || state.science < cost) return;
    state.science -= cost;
    apply();
    saveState();
    updateUI();
}

// v12.50 (refactor-literacy-cost-derived): literacyCost — derived из уровня (как yieldCost/territoryCost).
// Было: state.literacyCost (мутируемый) — CODING_RULES 3 нарушение.
function literacyCost(level) {
    return CONFIG.LIT.BASE_COST * Math.pow(CONFIG.LIT.COST_MULT, level);
}

function buyLiteracy() {
    if (maxedLevel(state.literacyLevel, CONFIG.LIT.MAX_LEVEL)) return; // v12.22: maxedLevel (единая точка)
    payScience(literacyCost(state.literacyLevel), false, () => {
        state.literacyLevel += 1;
    });
}

