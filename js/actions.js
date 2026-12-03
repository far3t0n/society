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

function buyLiteracy() {
    if (maxedLevel(state.literacyLevel, CONFIG.LIT.MAX_LEVEL)) return; // v12.22: maxedLevel (единая точка)
    payScience(state.literacyCost, false, () => {
        state.literacyLevel += 1;
        state.literacyCost *= CONFIG.LIT.COST_MULT;
    });
}

