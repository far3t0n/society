// STATE
const DEFAULT_STATE = {
    people: CONFIG.START_PEOPLE,         // v0.91 (B11): старт 100 (headroom до cap 120, growth только при surplus)
    territoryLevel: 0,
    yieldLevel: 0,     // v0.12: урожайность (science → foodCap +2%/уровень)
    science: 0,
    literacyLevel: 0,
    priests: 0,
    woodWorkers: 0,
    // v4.0 (B33): sticks (сток) УБРАН — ненакапливающийся ресурс (derived: production/consumption каждый тик)
    tick: 0,
    runSci: 0,         // v0.72: science since last reset (prestige-валюта, gross)
    prestige: 0        // v0.72: очки переродения (permanent, M = 1 + N×CONFIG.PRESTIGE.MULT_STEP)
};

let state = loadState();
// v0.13: лог событий (не сейвится — только текущая сессия)
let log = [];

// v0.25: переименован logEvent → logMsg (refactor: state.js владеет log, game.js не трогает)
function logMsg(msg) {
    log.unshift(`[${state.tick}] ${msg}`);
    if (log.length > CONFIG.UI.LOG_LIMIT) log.pop();
}

// v11.89 (bug-loadstate-unknown-keys): whitelist — только ключи DEFAULT_STATE (extra keys из
// чужого/старого save не уезжают в state). Sanitize: не-число/non-finite → 0 (JSON не хранит Infinity/NaN).
// v12.636 (task 344): negative preserved (finite), non-finite → 0. setState() вызывает sanitizeState.
function sanitizeState(parsed) {
    const s = {};
    for (const k of Object.keys(DEFAULT_STATE)) {
        const v = parsed[k] !== undefined ? parsed[k] : DEFAULT_STATE[k];
        s[k] = (typeof v === 'number' && isFinite(v)) ? v : 0;
    }
    return s;
}

// v12.636 (task 344): setState — единая точка присвоения state с sanitize.
// Защита от corrupted localStorage: negative/fractional/Infinity → sanitize.
function setState(newState) {
    state = sanitizeState(newState);
}

function loadState() {
    try {
        const saved = localStorage.getItem(CONFIG.SAVE_KEY());
        if (saved) {
            return sanitizeState(JSON.parse(saved));
        }
    } catch (e) {
        logMsg('Save corrupted, using defaults');
    }
    return { ...DEFAULT_STATE };
}

function saveState() {
    localStorage.setItem(CONFIG.SAVE_KEY(), JSON.stringify(state));
}

// v0.56: фикс — было state = loadState(): loadState читает localStorage, где уже
// сохранён прогресс → «Ресет» НЕ удалял прогресс (confirm → тот же save → UI тот же).
// v12.11 (refactor-resetgame-split): resetGame 12 строк → 3 функции (CODING_RULES 1:
// confirm / сброс / оркестрация). Поведение 1:1 (confirm-false → ничего; true → тот же порядок).

// v12.68 (refactor-confirm-logic): confirmReset → confirmAction(resetConfirmText()) —
// единая точка confirm + текст (было: inline confirm с текстом).
function confirmReset() {
    return confirmAction(resetConfirmText());
}

// v12.65 (refactor-reset-state-dup): resetState — единая точка сброса (prestige + resetGame)
// preservePrestige: true → prestige сохраняется (doPrestige), false → полный сброс (resetGame)
// v12.72 (bug-lasttick-reset): lastTick сброс ТОЖЕ здесь (prestige+reset) — иначе Δ-мусор:
// tick-delta рендер = state.NEW - lastTick.OLD (stale дельты после сброса).
function resetState(preservePrestige) {
    if (preservePrestige) {
        state = { ...DEFAULT_STATE, prestige: state.prestige };
    } else {
        state = { ...DEFAULT_STATE };
    }
    log = [];
    resetLastTick();
    // v12.480 (task-012): сброс кэша foodCapSlots (territory/yield → 0, кэш stale)
    _foodCapCache = null;
    saveState();
}

// v12.11: сброс state + запись (v0.72: полный сброс, включая prestige — «удалить всё»)
function applyReset() {
    resetState(false);
}

function resetGame() {
    if (!confirmReset()) return;
    applyReset();
    // v3.8 (B9): sliders — destroy + re-init (stale listeners после reset)
    if (typeof destroySliders === 'function') destroySliders();
    updateUI();
}


// v12.493 (task 004, шаг 1/4): scienceRate() — наука от жрецов × PRIEST_MULT (единая точка).
// v0.31: единая точка sci-потока (дубль game.js/ui.js убран). v1.4 (B17): старейшины удалены.
// v12.493: base (PER_CAP×people) → priests×PRIEST_MULT — наука = труд жрецов (task 004).
// PRESTIGE.MULT (B10 v0.76): ×prestigeMult() — meta-scaling, не на base.
function scienceRate() {
    return state.priests * CONFIG.SCI.PRIEST_MULT * prestigeMult();
}

// DERIVED (v0.49: getFoodWorkers убран — дубль free-расчёта, 0 вызовов)

function getLaborEff() {
    // v0.76 (B10): M НЕ на literacy-eff — food-математика не меняется от prestige.
    // v4.0 (B33): hasSticks/+0.5 eff УБРАН (сток мёртв) — бонус палок = bonus_labor,
    // не множитель eff (sticks-v4.md: bonus_labor = consumed × 1/3 × eff).
    // v12.547 (task 121): 1.0 → CONFIG.EFF.BASE (единая точка, магическое число убрано).
    return CONFIG.EFF.BASE + state.literacyLevel * CONFIG.LIT.STEP;
}

// v0.22: единая точка расчёта еды (было дублирование в game.js + ui.js —
// refactor-глобал: дублирование). Возвращает { produced, consumption, netSurplus, cap, eff }.
// v0.21: growth = NET surplus (prod - cons). V0.22-баг: growth = gross surplus.
// V0.98 (B15): produced = min(cap, rawLabor) — cap ограничивает ВЕСЬ harvest,
// не только base (было base + surplus: eff 1.5 при p=100 → produced 150 > cap 120).
// Surplus-механика убрана — cap делает свою работу (tasks/bug-cap-broken.md).
// Wall: p >= cap → produced = cap, net = cap - p <= 0. При p < cap → eff-буст.
// v12.503 (task 032): разделена на sub-функции (CODING_RULES 1-2: 10-20 строк).
function computeFood() {
    const eff = getLaborEff();
    const cap = foodCapSlots();
    const produced = computeFoodProduction(eff, cap);
    const consumption = computeFoodConsumption();
    return {
        produced,
        consumption,
        netSurplus: produced - consumption,
        cap,
        eff,
        stickConsumption: stickConsumption()
    };
}

// v12.503 (task 032): produced = min(cap, rawLabor). v4.0 (B33): stick bonus.
// v12.680 (task 179 fix): use foodLabor() instead of state.people — only food workers produce food.
function computeFoodProduction(eff, cap) {
    const stickCons = stickConsumption();
    const rawLabor = foodLabor() * eff + stickCons * CONFIG.STICK.BONUS_FRACTION * eff;
    return Math.min(cap, rawLabor);
}

// v12.680 (task 179 fix): foodLabor moved from slider-input.js — needed by computeFoodProduction.
function foodLabor() {
    return Math.max(0, laborTotal() - state.woodWorkers - state.priests);
}

// v12.503 (task 032): consumption = people × CONSUMPTION_PER.
function computeFoodConsumption() {
    return state.people * CONFIG.FOOD.CONSUMPTION_PER;
}

// Было: implicit global (написание без let в ui.js, нигде не объявлен; браузер non-strict —
// implicit global, strict mode → ReferenceError). Объявление здесь: ui.js = рендер, state.js = state.

// v10.3 (refactor-snapshot-lastsync): lastTick + snapshot — СОСТОЯНИЕ рендера
// (snapshot предыдущего тика), перенесены из ui.js: ui.js = рендер, state.js = state.
// v0.85: init people из state (было 70 — фейковая дельта при p!=70).
// v2.1: snapshot() — единая точка (было дублирование в noTick/tick-ветках).
// v3.0: snapshot(food) — полные значения (дельты = изменение за тик).
// v12.72 (bug-lasttick-reset): init + reset — одна формула (CODING_RULES 3, было: литерал x2).
const freshLastTick = () => ({ science: 0, people: state.people, tick: state.tick, net: 0, produced: 0, consumption: 0 }); // v12.148: tick ДО net/produced/consumption (Δ-контракт d.tick, паттерн people/science)
let lastTick = freshLastTick();
// v12.72: сброс после resetState (prestige/resetGame) — lastTick = состояние нового state.
function resetLastTick() {
    lastTick = freshLastTick();
}
const snapshot = (food) => ({ science: state.science, people: state.people, tick: state.tick, net: food.netSurplus, produced: food.produced, consumption: food.consumption }); // v12.148: tick ДО net/produced/consumption (Δ-контракт d.tick, паттерн people/science)
