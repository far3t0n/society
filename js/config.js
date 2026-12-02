// CONFIG (v0.55) — все константы баланса в одном месте
// v0.55: STICK_EFF/STICK_CAP_MULT — в CONFIG (были вынесены в index.html — тесты падали: не определены; v0.54- и ранее: здесь).
const CONFIG = {
    // v0.66: VERSION — единая точка (было: <title> + .version в index.html — hardcoded, stale v0.62 при актуальных v0.65+)
    VERSION: 'v0.96',

    // Еда
    FOOD_SURPLUS_CAP: 0.50,      // v0.21: 50% (было 30% — потолок p = cap/0.7 = 1.43×cap, village oscillates at ceiling, kills woodworkers)
    CONSUMPTION_PER: 1,          // еда на человека/тик
    TOOL_CONSUMPTION_PER: 0.25,  // инструменты на человека/тик

    // Рост (v0.16: рост ТОЛЬКО от surplus еды; без surplus — 0)
    // v0.17: growth = surplus × rate (было p × rate × (surplus/p) — двойное
    // умножение: 30 surplus при p=100 давал floor(1)=0 — люди не росли при cap)
    GROWTH_RATE: 0.01,           // v0.79: изначальная схема — 1%/тик от net surplus (было 0.08 + bonus — геймдизайн-бамп v0.72)
    GROWTH_SURPLUS_MULT: 0.0,    // v0.79: 0.05→0 — бонус от surplus убран. v0.92 (B12): мёртвый (surplusRate из applyGrowth убран, min(1%×p, net)) — оставлен для истории
    GROWTH_SURPLUS_CAP: 1.0,     // v0.79: 1.5→1.0. v0.92 (B12): мёртвый (см. GROWTH_SURPLUS_MULT) — оставлен для истории

    // Наука
    // v0.23: база растёт с деревней — research v0.21: LAG (игрок ждёт кнопки).
    // SCIENCE_BASE + PEOPLE × SCIENCE_PER_CAP: p=70 → 6.5/тик, p=300 → 19.5/тик.
    // Клики держат ритм 30-120 тиков весь 10-минутный цикл. Математика, не сущность.
    // v0.52: SCIENCE_BASE 3→5 (mid-game LAG: click-игрок 31 клик/600t с паузами 40-50 тиков;
    // eff1-игрок p>=cap: sci 14.8/тик → yld15 ~60 тиков; click-игрок: ~35 тиков. research: click-lag-v0.52.md)
    SCIENCE_BASE: 0,             // v0.74 (B6): 7→0 — наука = 1%×люди + жрецы (rules.md: доход 1/тик); база убрана
    SCIENCE_PER_CAP: 0.01,       // v0.74 (B6): 0.10→0.01 — 1% от населения (rules.md; было 10%)
    SCIENCE_PRIEST_MULT: 10,     // v0.74 (B6): 1→10 — жрец = 10%×p: при sci = 1%×p (rules.md) жрецы не должны доминировать (было +1 — snowball-риск при ×10)

    // Литерность
    LITERACY_BASE_COST: 1,
    LITERACY_COST_MULT: 10,      // ×10 за уровень (B13: 1, 10, 100, 1000...)
    LITERACY_MAX_LEVEL: 400,     // v0.59: 250→400 (eff 3.50→4.50). v0.58: p=1680=2×cap тупик @t900+, sci 1M+ без сиска. research late-wall-v0.59.md

    // Территория (v0.11: ×2)
    TERRITORY_MAX_LEVEL: 10,      // v0.44: 7→10 (cap 380→500): late wall фикс (research late-wall-v0.44.md)
    TERRITORY_STEP: 50,          // v0.58: 40→50 (cap 500→600 @terr10). Late wall: p=1400 тупик @t1200+, sci 1.7M без сиска (research late-wall-v0.58.md)
    TERRITORY_BASE_COST: 500,
    TERRITORY_COST_MULT: 1.5,       // v0.29: x3.5. v0.35: →x2.5. v0.44: →x2.0. v0.57: →x1.5 (late click-LAG: maxGap 440→147, sci 45k→16.7k)

    // Урожайность (v0.12, mid-game science sink: science → +2% foodSlots/уровень)
    YIELD_MAX_LEVEL: 40,          // v0.61: 30→40 (cap 960→1080 @terr10/yld40). v0.60: p=1920=2×cap @t1200+, sci копится (832k @t4000) — последний бамп yield-цепочки. research late-wall-v0.61.md
    YIELD_STEP: 0.01,            // +1% ёмкости еды за уровень (B14)
    YIELD_BASE_COST: 100,
    YIELD_COST_MULT: 1.2,       // v0.39: ×2→×1.5 (late wall). v0.44: →×1.4 (yld17 cap 456, p=912 net=0 — chain обрывался; ×1.4: chain тянется до yld20 maxed)

    // Палки (v0.10: сток)
    STICK_EFF: 0.5,               // v0.55: вернулся в CONFIG (был вынесен в index.html — тесты падали: STICK_EFF не определён; v0.54 и ранее: здесь)
    STICK_CAP_MULT: 0.5,         // v0.55: вернулся в CONFIG (вместе с STICK_EFF — оба были вынесены в index.html)
    STICK_BURN_PER: 0.1,         // v0.16: burn = people × 0.1 (был 0.25 — 10 дровосеков не могли удержать сток: 10/тик vs 17.5/тик)

    // Старейшины (v0.62) — пассивный sci-sink late-game (research: new-roles follow-up).
    // НЕ новая сущность: механика на существующей науке, как territory/yield.
    // ELDER_SCI = max total sci/тик от всех старейшин (потолок, не per-elder).
    // p=100 -> 1 elder (cap 5), p=500 -> 5 elders (cap 5 — потолок).
    ELDER_PER: 100,              // 1 старейшина на 100 людей
    ELDER_SCI: 50,               // v0.74 (B6): 5→50 — 1%×p late-game: p=500 → 5 sci/тик, elders cap 50 (5%×p) — потолок, не доминанта

    // UI: панель логов
    LOG_LIMIT: 10,               // последние N событий в логе
};
