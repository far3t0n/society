// CONFIG (v0.55) — все константы баланса в одном месте
// v11.74: плоский blob → вложенные группы по домену (refactor-config-split)
const CONFIG = {
    VERSION: 'v12.642',       // v12.642 (task-353): tick-cycle-docs — architecture.md: полный API tick-cycle.js (CYCLE_MS, DASH_LEN, resetCycleAnim, resetCycleStyle)

    // Еда + рост
    FOOD: {
        CONSUMPTION_PER: 1,   // еда на человека/тик
        GROWTH_RATE: 0.01,    // v0.79: 1%/тик от net surplus
    },

    // Наука
    // v12.493 (task 004): scienceRate() = priests×PRIEST_MULT×prestigeMult() — наука = труд жрецов.
    // BASE/PER_CAP УДАЛЕНЫ (dead code, CODING_RULES 11): base-схема (p×1%) убрана task 004.
    SCI: {
        PRIEST_MULT: 1,      // v3.16: 1 — жрецы: +1 наука/тик каждый
    },

    // Efficiency (v12.547, task 121: магическое число 1.0 — базовый множитель эффективности)
    EFF: {
        BASE: 1.0,             // базовый множитель эффективности (до грамотности)
    },

    // Литерность
    LIT: {
        BASE_COST: 1,         // v12.50: literacyCost derived (как TERR/YLD)
        COST_MULT: 10,       // ×10 за уровень (B13: 1, 10, 100, 1000...)
        STEP: 0.01,          // +1% эффективности за уровень
        MAX_LEVEL: 400,      // v0.59: 250→400 (eff 3.50→4.50)
    },

    // Территория
    TERR: {
        MAX_LEVEL: 10,        // v0.44: 7→10 (cap 380→500)
        BASE: 120,            // v0.91 (B11): base cap 120
        STEP: 50,            // v0.58: 40→50 (cap 500→600 @terr10)
        BASE_COST: 500,
        COST_MULT: 1.5,       // v0.57: →x1.5 (late click-LAG)
    },

    // Урожайность
    YLD: {
        MAX_LEVEL: 40,        // v0.61: 30→40 (cap 960→1080 @terr10/yld40)
        STEP: 0.01,           // +1% ёмкости еды за уровень (B14)
        BASE_COST: 100,
        COST_MULT: 1.2,       // v0.44: chain до yld20 maxed
    },

    // Палки
    STICK: {
        PER_WORKER: 4,        // v7.3: палки на дровосека/тик (было 4 в stick.js)
        BONUS_FRACTION: 1 / 3, // v7.3: доля consumed палок -> bonus_labor
    },

    // Ползунки труда (v12.35: из sliders.js — магические числа, CODING_RULES 10)
    SLIDER: {
        MIN_MAX: 1,           // v12.35: min max-value ползунка (sliderMaxOther/sliderFoodMax)
        SPLIT_FRACTION: 0.5,  // v12.35: доля для wood в splitRestLabor (rest = priests)
        WOOD_DIV: 4,          // v12.507 (task 043): максимум wood = people / WOOD_DIV (каждый 4-й делает палки)
    },

    // Prestige (v11.10: из prestige.js — config.js = все константы)
    PRESTIGE: {
        CAP: 40,               // v0.75: потолок очков (M_max=11)
        SCIENCE_DIV: 5000,     // runSci / 5000 → 1 очко N
        MULT_STEP: 0.25        // +25% на очко (M = 1 + 0.25N)
    },

    // UI
    UI: {
        ALMOST_PCT: 90,            // «почти готово» ≥ 90%
        COLOR_ACCENT: '#ffaa4a',   // accent (почти готово)
        COLOR_DIM: '#888',         // dim (обычный)
        DECIMALS_MULT: 2,          // v11.64: множители (eff/×mult) — .toFixed(2)
        DECIMALS_TICK: 2,           // v11.90: fmtTick (p/4, net) — .toFixed(2)
        DECIMALS_NET: 1,           // v11.64: net в логе — .toFixed(1)
        BALANCE_MULT: 2,          // v11.65: масштаб баланса = 2×consumption
        EPSILON: 1e-9,             // v7.2: порог «0» (Δ-дельты, дробные)
        LOG_LIMIT: 10,             // последние N событий в логе
        PERCENT: 100,              // v12.554 (task 135): шкала процентов (было магическое 100 в formatters pct, core eqPct, ui donut)
    },

    // Тик / старт (v11.64-65: из main.js/state.js — магические числа)
    TICK_MS: 1000,
    START_PEOPLE: 100,       // v0.91 (B11): старт 100 (headroom до cap 120)

    // Часы (v12.486, task 025: магическое число 565 — длина окружности дуги r=90).
    // Единая точка (CODING_RULES 10); stroke-dasharray="565" в index.html — синхронно.
    TICK_CYCLE: { DASH_LEN: 565 },

    // Сейв: ключ localStorage (единая точка — был дубль в loadState/saveState)
    // v12.13: привязка к VERSION (мажор) — при v13 старый save игнорируется (fresh), не sanitize-0
    SAVE_KEY: () => 'society_save_v' + CONFIG.VERSION.match(/^v(\d+)/)[1],
};
