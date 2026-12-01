// CONFIG (v0.13) — все константы баланса в одном месте
const CONFIG = {
    // Еда
    FOOD_SURPLUS_CAP: 0.20,      // surplus = max 20% people (топ cap)
    CONSUMPTION_PER: 1,          // еда на человека/тик
    TOOL_CONSUMPTION_PER: 0.25,  // инструменты на человека/тик

    // Рост (v0.13: base — базовый прирост без грамотности; free — free-labor bonus)
    GROWTH_BASE: 0.02,           // 2%/тик (v0.13: был 0.01 — старт 1 чел/тик, не 0)
    GROWTH_LIT_MULT: 0.005,      // +0.5%/тик за уровень грамотности
    GROWTH_FREE_MULT: 0.05,      // +5% к growth за каждый свободный (cap GROWTH_FREE_CAP)
    GROWTH_FREE_CAP: 1.5,        // потолок: ×1.5 от free labor

    // Наука
    SCIENCE_RATE: 0.01,          // 1% people/тик
    SCIENCE_PRIEST_MULT: 2,      // жрец = +2 наука/тик (v0.11)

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
    YIELD_COST_MULT: 4,          // 100/400/1600/6400/25600/...

    // Палки (v0.11: +0.5)
    STICK_CAP_MULT: 0.5,
    STICK_BURN_PER: 0.25,
    STICK_EFF: 0.5,

    // UI: панель логов
    LOG_LIMIT: 10,               // последние N событий в логе
};
