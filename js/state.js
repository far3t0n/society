// STATE
const DEFAULT_STATE = {
    people: 100,         // v0.91 (B11): старт 100 (headroom до cap 120, growth только при surplus)
        territoryLevel: 0,
    yieldLevel: 0,     // v0.12: урожайность (science → foodCap +2%/уровень)
    science: 0,
    literacyLevel: 0,
    literacyCost: 1,
    priests: 0,
    woodWorkers: 0,
    sticks: 0,         // v0.10: сток палок
    tick: 0,
    runSci: 0,         // v0.72: science since last reset (prestige-валюта, gross)
    prestige: 0        // v0.72: очки переродения (permanent, M = 1 + 0.25N)
};

let state = loadState();
// v0.13: лог событий (не сейвится — только текущая сессия)
let log = [];

// v0.25: переименован logEvent → logMsg (refactor: state.js владеет log, game.js не трогает)
function logMsg(msg) {
    log.unshift(`[${state.tick}] ${msg}`);
    if (log.length > CONFIG.LOG_LIMIT) log.pop();
}

function loadState() {
    try {
        const saved = localStorage.getItem('society_save_v11');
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
    localStorage.setItem('society_save_v11', JSON.stringify(state));
}

// v0.56: фикс — было state = loadState(): loadState читает localStorage, где уже
// сохранён прогресс → «Ресет» НЕ удалял прогресс (confirm → тот же save → UI тот же).
// Сброс = DEFAULT_STATE + saveState (чистый default запишется в localStorage).
function resetGame() {
    // v0.72: полный сброс (включая prestige) — «удалить всё»
    if (confirm('Ресет? Весь прогресс будет удалён.')) {
        state = { ...DEFAULT_STATE };
        log = [];
        saveState();
        updateUI();
    }
}


// v0.31: единая точка sci-потока (было дублирование в game.js + ui.js —
// refactor-глобал: дублирование). game и UI синхронны по построению.
// v0.62: + старейшины (passive sci-sink late-game, research: new-roles follow-up).
// Total elder sci = min(elderCount, ELDER_SCI) — 1 sci/elder, потолок ELDER_SCI/тик.
function scienceRate() {
    // v0.72: ×prestigeMult() — meta-loop (без очков M=1, поведение 1:1)
    // v0.76 (B10): M НЕ на 1%×p (rules.md: "Доход: 1%/тик" — фикс, B6 v0.74).
    // M только на priests+elders (specialists — meta-scaling), не на base population.
    const base = CONFIG.SCIENCE_BASE + state.people * CONFIG.SCIENCE_PER_CAP;
    const specialists = (state.priests * CONFIG.SCIENCE_PRIEST_MULT
        + Math.min(elderCount(), CONFIG.ELDER_SCI)) * prestigeMult();
    return base + specialists;
}

// DERIVED (v0.49: getFoodWorkers убран — дубль getFree(), 0 вызовов. refactor-глобал: дублирование)

// v0.62: старейшины — derived от людей (каждые 100 человек). НЕ новая сущность:
// нет state-поля, нет назначения, работает с первого тика (research: new-roles follow-up).
function elderCount() {
    return Math.floor(state.people / CONFIG.ELDER_PER);
}

function getLaborEff(hasSticks = false) {
    // v0.72: literacy-eff ×prestigeMult() (stick-eff — run-механика, вне мультипликатора)
    // v0.76 (B10): M НЕ на literacy-eff — food-математика не меняется от prestige.
    // Prestige-scaling только через sci (priests+elders), не через food production.
    let eff = 1.0 + state.literacyLevel * 0.01;
    if (hasSticks) eff += CONFIG.STICK_EFF;
    return eff;
}

// v0.14: free = свободные руки = people - занятые (жрецы + дровосеки).
// Было (v0.13): effectiveLabor - foodCap — обратная логика: кнопки мертвы на
// старте (free=0 при p<cap) и живы при голоде (free>0 при p>cap).
// v1.3 (B16): getFree() убран — «Свободные» удалены из UI, кнопки жрец/дровосек
// заменят ползунки (B18). priests+ww — state-поля, рост через ползунки.
// function getFree() {
//     return Math.max(0, state.people - state.priests - state.woodWorkers);
// }

// v0.22: единая точка расчёта еды (было дублирование в game.js + ui.js —
// refactor-глобал: дублирование). hasSticks = есть ли палки в стоке.
// Возвращает { produced, consumption, netSurplus, cap, eff }.
// v0.21: growth = NET surplus (prod - cons). V0.22-баг: growth = gross surplus.
// V0.98 (B15): produced = min(cap, rawLabor) — cap ограничивает ВЕСЬ harvest,
// не только base (было base + surplus: eff 1.5 при p=100 → produced 150 > cap 120).
// Surplus-механика убрана — cap делает свою работу (tasks/bug-cap-broken.md).
// Wall: p >= cap → produced = cap, net = cap - p <= 0. При p < cap → eff-буст.
function computeFood(hasSticks) {
    const eff = getLaborEff(hasSticks);
    const cap = foodCapSlots();
    const rawLabor = state.people * eff;
    // v0.98 (B15): cap — потолок ВЕСЬ harvest (было base + surplus, surplus ушёл)
    const produced = Math.min(cap, rawLabor);
    const consumption = state.people * CONFIG.CONSUMPTION_PER;
    // v0.21: growth = NET surplus (prod - cons). V0.22-баг: growth = gross surplus.
    const netSurplus = produced - consumption;
    return {
        produced,
        consumption,
        netSurplus,
        cap,
        eff
    };
}
