// CONFIG (v0.11) — все константы баланса в одном месте
const CONFIG = {
    // Еда
    FOOD_SURPLUS_CAP: 0.20,      // surplus = max 20% people (топ cap)
    CONSUMPTION_PER: 1,          // еда на человека/тик
    TOOL_CONSUMPTION_PER: 0.25,  // инструменты на человека/тик

    // Рост
    GROWTH_BASE: 0.01,           // 1%/тик
    GROWTH_LIT_BONUS: 0.005,     // +0.5%/тик за уровень грамотности

    // Наука
    SCIENCE_RATE: 0.01,          // 1% people/тик
    SCIENCE_PRIEST_MULT: 2,      // жрец = +2 наука/тик (v0.11: был 1)

    // Литерность
    LITERACY_BASE_COST: 1,
    LITERACY_COST_MULT: 25,      // ×25 за уровень

    // Территория (v0.11: ×2 вместо ×4 — расширение в 10 мин)
    TERRITORY_MAX_LEVEL: 5,
    TERRITORY_STEP: 25,
    TERRITORY_BASE_COST: 500,
    TERRITORY_COST_MULT: 2,

    // Палки (v0.11: +0.5 вместо +0.33)
    STICK_CAP_MULT: 0.5,
    STICK_BURN_PER: 0.25,
    STICK_EFF: 0.5,
};
