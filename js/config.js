// CONFIG (v0.55) — все константы баланса в одном месте
// v0.55: STICK_EFF/STICK_CAP_MULT — в CONFIG (были вынесены в index.html — тесты падали: не определены; v0.54- и ранее: здесь).
const CONFIG = {
    // v0.66: VERSION — единая точка (было: <title> + .version в index.html — hardcoded, stale v0.62 при актуальных v0.65+)
    EPSILON: 1e-9,             // v7.2: порог «0» (Δ-дельты, дробные) — магическое число из ui.js
    VERSION: 'v7.5',  // v7.5 (core-dead-stats: renderCore mertvye uzly tools/produced/consumption + TOOL_CONSUMPTION_PER ubrany). // v7.4 (tdrows-dead: sci-row tdDeltaRows sinkhronno so skeletom, td-sci-per-tick ubran). // v7.3 (refactor-constants): STICKS_PER_WORKER (4) + STICK_BONUS_FRACTION (1/3) — магические числа stick.js → CONFIG. // v7.2 (refactor-deltarows): tdDeltaRows (36 строк) → tdDeltaRow (общая строка) + tdDeltaRows (оркестратор, 17 строк); EPSILON 1e-9 → CONFIG. // v7.1: renderButtons (53 строки) → 4 функции (Literacy/Territory/Prestige/Yield, таска refactor-buttons). // v7.0: renderCore (46 строк) → renderCorePeople + renderCoreResources (таска refactor-core). // v6.9: renderTickDelta (124 строки) → 4 функции (Food/Science/Panel + оркестратор) + growthPerTick единая точка. bug-clamplabor-dup: clampLabor = дубль clampRoles УБРАН (setSlider: min(value, labor-other), clampRoles — единственная people-clamp).  // v6.8 (B22): UI kompaktnee (donut 84, hex 44x50, stats/tick-delta shhe, mertvye uzly ubrany). 59 tests ALL PASS | v6.7 (global-UI): sci-row = patern v6.6 prod/cons (value = stok dim, td-d-sci = D za tik vpered; td-v-sci-stock dubl ubran). v6.6: td-d-* DELTA vpered (prod/cons/sci) + value/stock dim (chto proishlo za tik; pattern td-d-net v6.2/td-d-people v6.3). v6.5: sci-bar alive. v6.4: DOM skeleton sync. v6.2: net-flow growth + td-d-net. v6.1: flow-polozy. v6.0: sci-flow. v5.9: net-flow. v5.8: tick-bar sync. v5.7: tik-panel = chto proishlo

    // Еда
    CONSUMPTION_PER: 1,          // еда на человека/тик
    // v0.21 FOOD_SURPLUS_CAP (50% surplus-потолок) — мёртвый (v0.98 B15: cap ограничивает ВЕСЬ harvest) — убран (refactor-глобал: дублирование/мёртвое)

    // Рост (v0.16: рост ТОЛЬКО от surplus еды; без surplus — 0)
    // v0.17: growth = surplus × rate (было p × rate × (surplus/p) — двойное
    // умножение: 30 surplus при p=100 давал floor(1)=0 — люди не росли при cap)
    GROWTH_RATE: 0.01,           // v0.79: изначальная схема — 1%/тик от net surplus (было 0.08 + bonus — геймдизайн-бамп v0.72)
    // v0.92 (B12): GROWTH_SURPLUS_MULT/CAP — мёртвые (applyGrowth = min(1%×p, net)) — убраны (refactor-глобал)

    // Наука
    // v0.23: база растёт с деревней — research v0.21: LAG (игрок ждёт кнопки).
    // SCIENCE_BASE + PEOPLE × SCIENCE_PER_CAP: p=70 → 6.5/тик, p=300 → 19.5/тик.
    // Клики держат ритм 30-120 тиков весь 10-минутный цикл. Математика, не сущность.
    // v0.52: SCIENCE_BASE 3→5 (mid-game LAG: click-игрок 31 клик/600t с паузами 40-50 тиков;
    // eff1-игрок p>=cap: sci 14.8/тик → yld15 ~60 тиков; click-игрок: ~35 тиков. research: click-lag-v0.52.md)
    SCIENCE_BASE: 0,             // v0.74 (B6): 7→0 — наука = 1%×люди + жрецы (rules.md: доход 1/тик); база убрана
    SCIENCE_PER_CAP: 0.01,       // v0.74 (B6): 0.10→0.01 — 1% от населения (rules.md; было 10%)
    SCIENCE_PRIEST_MULT: 1,      // v3.16: 10→1 — ИСХОДНАЯ СХЕМА (rules.md: жрецы: +1 наука/тик каждый; v0.74 B6 ×10 = геймдизайн-бамп)

    // Литерность
    LITERACY_BASE_COST: 1,
    LITERACY_COST_MULT: 10,      // ×10 за уровень (B13: 1, 10, 100, 1000...)
    LITERACY_STEP: 0.01,         // +1% эффективности за уровень (refactor-глобал: было 0.01 в getLaborEff)
    LITERACY_MAX_LEVEL: 400,     // v0.59: 250→400 (eff 3.50→4.50). v0.58: p=1680=2×cap тупик @t900+, sci 1M+ без сиска. research late-wall-v0.59.md

    // Территория (v0.11: ×2)
    TERRITORY_MAX_LEVEL: 10,      // v0.44: 7→10 (cap 380→500): late wall фикс (research late-wall-v0.44.md)
    TERRITORY_BASE: 120,          // v0.91 (B11): base cap 120 (refactor-глобал: было 120 в foodcap.js)
    TERRITORY_STEP: 50,          // v0.58: 40→50 (cap 500→600 @terr10). Late wall: p=1400 тупик @t1200+, sci 1.7M без сиска (research late-wall-v0.58.md)
    TERRITORY_BASE_COST: 500,
    TERRITORY_COST_MULT: 1.5,       // v0.29: x3.5. v0.35: →x2.5. v0.44: →x2.0. v0.57: →x1.5 (late click-LAG: maxGap 440→147, sci 45k→16.7k)

    // Урожайность (v0.12, mid-game science sink: science → +2% foodSlots/уровень)
    YIELD_MAX_LEVEL: 40,          // v0.61: 30→40 (cap 960→1080 @terr10/yld40). v0.60: p=1920=2×cap @t1200+, sci копится (832k @t4000) — последний бамп yield-цепочки. research late-wall-v0.61.md
    YIELD_STEP: 0.01,            // +1% ёмкости еды за уровень (B14)
    YIELD_BASE_COST: 100,
    YIELD_COST_MULT: 1.2,       // v0.39: ×2→×1.5 (late wall). v0.44: →×1.4 (yld17 cap 456, p=912 net=0 — chain обрывался; ×1.4: chain тянется до yld20 maxed)

    // Палки (v0.10: сток)
    // v4.0 (B33): STICK_EFF/STICK_CAP_MULT/STICK_BURN_PER — мёртвые (stock-механика v0.21 убрана, ненакапливающийся ресурс)
    STICKS_PER_WORKER: 4,        // v7.4 (tdrows-dead: sci-row tdDeltaRows sinkhronno so skeletom, td-sci-per-tick ubran). // v7.3 (refactor-constants): палки на дровосека/тик (было 4 в stick.js)
    STICK_BONUS_FRACTION: 1 / 3, // v7.4 (tdrows-dead: sci-row tdDeltaRows sinkhronno so skeletom, td-sci-per-tick ubran). // v7.3 (refactor-constants): доля consumed палок -> bonus_labor (было 1/3 в stick.js)

    // UI: панель логов
    LOG_LIMIT: 10,               // последние N событий в логе

    // Сейв: ключ localStorage (единая точка — был дубль в loadState/saveState)
    SAVE_KEY: 'society_save_v12',
};
