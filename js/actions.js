// ACTIONS
function buyLiteracy() {
    if (state.literacyLevel >= CONFIG.LITERACY_MAX_LEVEL) return; // v0.17: потолок
    if (state.science >= state.literacyCost) {
        state.science -= state.literacyCost;
        state.literacyLevel += 1;
        state.literacyCost *= CONFIG.LITERACY_COST_MULT;
        saveState();
        updateUI();
    }
}

function assignPriest() {
    if (getFree() > 0) {
        state.priests += 1;
        saveState();
        updateUI();
    }
}

function assignWood() {
    if (getFree() > 0) {
        state.woodWorkers += 1;
        saveState();
        updateUI();
    }
}
