// ACTIONS
// v0.49: payScience — общая точка science-покупок (refactor-глобал: дублирование).
// Было: max-check + cost + deduct + save/UI повторялись в buyLiteracy/buyYield/expandTerritory.
// apply — мутация state после оплаты (bump уровня, cost и т.п.).
function payScience(cost, maxed, apply) {
    if (maxed || state.science < cost) return;
    state.science -= cost;
    apply();
    saveState();
    updateUI();
}

function buyLiteracy() {
    if (state.literacyLevel >= CONFIG.LITERACY_MAX_LEVEL) return; // v0.17: потолок
    payScience(state.literacyCost, false, () => {
        state.literacyLevel += 1;
        state.literacyCost *= CONFIG.LITERACY_COST_MULT;
    });
}

// v1.3 (B16): assignPriest/assignWood — кнопки убраны (заменят ползунки B18).
// function assignPriest() {
//     if (getFree() > 0) { state.priests += 1; saveState(); updateUI(); }
// }
// function assignWood() {
//     if (getFree() > 0) { state.woodWorkers += 1; saveState(); updateUI(); }
// }
