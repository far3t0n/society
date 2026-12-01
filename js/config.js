// CONFIG (v0.16) — все константы баланса в одном месте
const CONFIG = {
    // Еда
    FOOD_SURPLUS_CAP: 0.30,      // surplus = max 30% people (v0.14: был 0.20)
    CONSUMPTION_PER: 1,          // еда на человека/тик
    TOOL_CONSUMPTION_PER: 0.25,  // инструменты на человека/тик

    // Рост (v0.16: рост ТОЛЬКО от surplus еды; без surplus — 0)
    GROWTH_RATE: 0.02,           // +2% от surplus (было GROWTH_BASE 2% flat — рост при голоде)
    GROWTH_SURPLUS_MULT: 0.05,   // +5% к growth за каждый 10% surplus (cap GROWTH_SURPLUS_CAP)
    GROWTH_SURPLUS_CAP: 1.5,     // потолок: ×1.5

    // Наука
    SCIENCE_BASE: 1,             // v0.16: 1/тик база (было 1% people — snowball жрецов)
    SCIENCE_PRIEST_MULT: 1,      // v0.16: жрец = +1 наука/тик (был ×2 — snowball: 120 жрецов = 240/тик без sink)

    // Литерность
    LITERACY_BASE_COST: 1,
    LITERACY_COST_MULT: 25,      // ×25 за уровень

    // Территория (v0.11: ×2)
    TERRITORY_MAX_LEVEL: 5,
    TERRITORY_STEP: 25,
    TERRITORY_BASE_COST: 500,
    TERRITORY_COST_MULT: 2,

    // Урожайность (v0.12, mid-game science sink: science → +2% foodSlots/уровень)
    YIELD_MAX_LEVEL: 10,
    YIELD_STEP: 0.02,            // +2% ёмкости еды за уровень
    YIELD_BASE_COST: 100,
    YIELD_COST_MULT: 2,          // v0.16: ×2 (было ×4 — chain обрывался после 2 уровней)

    // Палки (v0.10: сток)
    STICK_CAP_MULT: 0.5,         // кап стока = people × 0.5
    STICK_BURN_PER: 0.1,         // v0.16: burn = people × 0.1 (был 0.25 — 10 дровосеков не могли удержать сток: 10/тик vs 17.5/тик)
    STICK_EFF: 0.5,

    // UI: панель логов
    LOG_LIMIT: 10,               // последние N событий в логе
};
