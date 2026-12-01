// STATE
const DEFAULT_STATE = {
    people: 70,          // v0.14: старт 70 (headroom до cap 100, growth работает с тика 0)
    woodSlots: 100,
    territoryLevel: 0,
    yieldLevel: 0,     // v0.12: урожайность (science → foodCap +2%/уровень)
    science: 0,
    literacyLevel: 0,
    literacyCost: 1,
    priests: 0,
    woodWorkers: 0,
    sticks: 0,         // v0.10: сток палок
    stickTicks: 0,     // v0.8: таймер палок — устарел, см. stick.js
    tick: 0
};

let state = loadState();
// v0.13: лог событий (не сейвится — только текущая сессия)
let log = [];

function logEvent(msg) {
    log.unshift(`[${state.tick}] ${msg}`);
    if (log.length > CONFIG.LOG_LIMIT) log.pop();
}

function loadState() {
    try {
        const saved = localStorage.getItem('society_save_v9');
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
    localStorage.setItem('society_save_v9', JSON.stringify(state));
}

function resetGame() {
    if (confirm('Ресет? Весь прогресс будет удалён.')) {
        state = { ...DEFAULT_STATE };
        log = [];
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
    if (hasSticks) eff += CONFIG.STICK_EFF;
    return eff;
}

// v0.14: free = свободные руки = people - занятые (жрецы + дровосеки).
// Было (v0.13): effectiveLabor - foodCap — обратная логика: кнопки мертвы на
// старте (free=0 при p<cap) и живы при голоде (free>0 при p>cap).
function getFree() {
    return Math.max(0, state.people - state.priests - state.woodWorkers);
}
