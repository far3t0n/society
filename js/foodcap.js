// FOOD CAP (v0.12) — ёмкость еды = territory × yield
// Yield = science sink mid-game: каждый уровень +1% foodSlots (B14) (до 10 уровней)
// Не новая сущность: механика на существующей науке (как territory).
// getFoodSlots() — итоговая ёмкость (territory + yield bonus).

// v12.74 (refactor-sci-cost-unify): yieldCost — обёртка sciCost (единая формула, actions.js).
function yieldCost(level) {
    return sciCost(CONFIG.YLD.BASE_COST, CONFIG.YLD.COST_MULT, level);
}

// v11.63 (bug-territory-max-cap-dup): territoryCapSlots — ЕДИНАЯ точка territory-cap
// (было: дубль в foodCapSlots + 100+... в buttons.js renderButtonsTerritory — 100 ≠ TERRITORY_BASE 120)
function territoryCapSlots(level) {
    return CONFIG.TERR.BASE + level * CONFIG.TERR.STEP;
}

// v12.480 (task-012: optimize-foodcapslots-cache): foodCapSlots() кэшируется по
// (territoryLevel, yieldLevel). Формула чистая (state не мутирует), кэш даёт
// повторный вызов без пересчёта territoryCapSlots × (1 + yield × STEP).
// Инвалидация: resetState() (prestige/reset сбрасывают territory/yield → кэш stale).
// v12.480: var (не let) — test_env.js грузит foodcap.js дважды (base + extraFiles) → SyntaxError при let.
var _foodCapCache = null;
var _foodCapCacheTerr = -1;
var _foodCapCacheYield = -1;
function foodCapSlots() {
    if (_foodCapCache !== null && state.territoryLevel === _foodCapCacheTerr && state.yieldLevel === _foodCapCacheYield) {
        return _foodCapCache;
    }
    _foodCapCache = territoryCapSlots(state.territoryLevel) * (1 + state.yieldLevel * CONFIG.YLD.STEP);
    _foodCapCacheTerr = state.territoryLevel;
    _foodCapCacheYield = state.yieldLevel;
    return _foodCapCache;
}

function buyYield() { // v0.49: payScience (общая точка science-покупок)
    if (state.yieldLevel >= CONFIG.YLD.MAX_LEVEL) { logMsg('🌾 урожайность: макс'); return; } // v12.82: явный (CODING_RULES 12)
    payScience(yieldCost(state.yieldLevel), () => { state.yieldLevel += 1; });
}
