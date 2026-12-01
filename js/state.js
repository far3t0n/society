// STATE
const DEFAULT_STATE = {
    people: 100,
    foodSlots: 100,
    woodSlots: 100,
    territoryLevel: 0,
    science: 0,
    literacyLevel: 0,
    literacyCost: 1,
    priests: 0,
    woodWorkers: 0,
    stickTicks: 0,
    tick: 0
};

let state = loadState();

function loadState() {
    try {
        const saved = localStorage.getItem('society_save_v7');
        if (saved) {
            const parsed = JSON.parse(saved);
            return { ...DEFAULT_STATE, ...parsed };
        }
    } catch (e) {
        console.warn('Save corrupted, using defaults');
    }
    return { ...DEFAULT_STATE };
}

function saveState() {
    localStorage.setItem('society_save_v7', JSON.stringify(state));
}

function resetGame() {
    if (confirm('Ресет? Весь прогресс будет удалён.')) {
        state = { ...DEFAULT_STATE };
        saveState();
        updateUI();
    }
}

// DERIVED
function getFoodWorkers() {
    return state.people - state.priests - state.woodWorkers;
}

function getLaborEff() {
    let eff = 1.0 + state.literacyLevel * 0.01;
    if (state.stickTicks > 0) {
        eff += 0.33;
    }
    return eff;
}

function getFree() {
    const effectiveLabor = state.people * getLaborEff();
    const foodCap = getFoodWorkers();
    return Math.max(0, Math.floor(effectiveLabor - state.foodSlots));
}
