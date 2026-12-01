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
    sticks: 0,       // v0.10: сток палок (заменён таймер stickTicks)
    stickTicks: 0,   // v0.8: таймер палок — устарел, см. stick.js
    tick: 0
};

let state = loadState();

function loadState() {
    try {
        const saved = localStorage.getItem('society_save_v8');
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
    localStorage.setItem('society_save_v8', JSON.stringify(state));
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

function getLaborEff(hasSticks = false) {
    let eff = 1.0 + state.literacyLevel * 0.01;
    // v0.8: if (state.stickTicks > 0) eff += 0.33;
    if (hasSticks) eff += CONFIG.STICK_EFF; // v0.10: эффект, пока есть палки в стоке
    return eff;
}

function getFree() {
    const effectiveLabor = state.people * getLaborEff(state.sticks > 0);
    const foodCap = getFoodWorkers();
    return Math.max(0, Math.floor(effectiveLabor - state.foodSlots));
}
