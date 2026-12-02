// CONFIG (v0.20) — все константы баланса в одном месте
const CONFIG = {
    // Еда
    FOOD_SURPLUS_CAP: 0.50,      // v0.21: 50% (было 30% — потолок p = cap/0.7 = 1.43×cap, village oscillates at ceiling, kills woodworkers)
    CONSUMPTION_PER: 1,          // еда на человека/тик
    TOOL_CONSUMPTION_PER: 0.25,  // инструменты на человека/тик

    // Рост (v0.16: рост ТОЛЬКО от surplus еды; без surplus — 0)
    // v0.17: growth = surplus × rate (было p × rate × (surplus/p) — двойное
    // умножение: 30 surplus при p=100 давал floor(1)=0 — люди не росли при cap)
    GROWTH_RATE: 0.05,           // +5% от surplus (было 2% с двойным множителем)
    GROWTH_SURPLUS_MULT: 0.05,   // +5% к growth за каждый 10% surplus (cap GROWTH_SURPLUS_CAP)
    GROWTH_SURPLUS_CAP: 1.5,     // потолок: ×1.5

    // Наука
    // v0.23: база растёт с деревней — research v0.21: LAG (игрок ждёт кнопки).
    // SCIENCE_BASE + PEOPLE × SCIENCE_PER_CAP: p=70 → 6.5/тик, p=300 → 19.5/тик.
    // Клики держат ритм 30-120 тиков весь 10-минутный цикл. Математика, не сущность.
    SCIENCE_BASE: 3,             // v0.20: база (было 2 — терпеливо: 500 sci = 8+ мин)
    SCIENCE_PER_CAP: 0.05,       // v0.23: +0.05 науки/тик на человека (масштаб sci-потока)
    SCIENCE_PRIEST_MULT: 1,      // v0.16: жрец = +1 наука/тик (был ×2 — snowball: 120 жрецов = 240/тик без sink)

    // Литерность
    LITERACY_BASE_COST: 1,
    LITERACY_COST_MULT: 25,      // ×25 за уровень
    LITERACY_MAX_LEVEL: 100,     // v0.27: 50→100 (eff 1.50→2.00). Late sink: click-gaps после yld max — цепочка обрывалась (PLAN next steps)

    // Территория (v0.11: ×2)
    TERRITORY_MAX_LEVEL: 7,      // v0.27: 5→7 (cap 200→300): endgame sink после lit 100
    TERRITORY_STEP: 40,
    TERRITORY_BASE_COST: 500,
    TERRITORY_COST_MULT: 2.5,       // v0.29: x3.5 (было x5 — late LAG). v0.35: x3.5→x2.5 (проблемы: LAG v0.34: t1200 terr=0, sci копится 43k без sink, p=232 потолок; x2.5: t1200 terr4, p=464, цепочка тянется до t2400 terr6)

    // Урожайность (v0.12, mid-game science sink: science → +2% foodSlots/уровень)
    YIELD_MAX_LEVEL: 20,          // v0.39: 15→20 (cap 471→522 @yld20). Sim: greedy t2400 p=816 cap=471 — wall; click t6000 p=903 cap=471 net=0 — wall. Следующий кандидат из PLAN Late-steps (growth-wall-v0.37.md).
    YIELD_STEP: 0.02,            // +2% ёмкости еды за уровень
    YIELD_BASE_COST: 100,
    YIELD_COST_MULT: 1.5,       // v0.39: ×2→×1.5 (late wall: yld12 cap 471, p=943 net=0 — chain обрывался; ×1.5: chain тянется до yld17+) + YIELD_MAX_LEVEL 15→20

    // Палки (v0.10: сток)
    STICK_CAP_MULT: 0.5,         // кап стока = people × 0.5
    STICK_BURN_PER: 0.1,         // v0.16: burn = people × 0.1 (был 0.25 — 10 дровосеков не могли удержать сток: 10/тик vs 17.5/тик)
    STICK_EFF: 0.5,

    // UI: панель логов
    LOG_LIMIT: 10,               // последние N событий в логе
};
