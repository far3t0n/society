// ACTIONS
function buyLiteracy() {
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
    if (getFree() > 0 && state.woodWorkers < state.woodSlots) {
        state.woodWorkers += 1;
        saveState();
        updateUI();
    }
}
