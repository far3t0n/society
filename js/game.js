// GAME LOOP (v0.22)
// v0.22: surplus-математика вынесена в computeFood() (state.js) —
// было дублирование в game.js + ui.js (refactor-глобал: дублирование).
// v0.22: growth = NET surplus (prod - cons), не gross (surplus от eff).
// V0.21-баг: growth = surplus × rate → surplus > prod - cons → growth завышен
// → дровосеки дохнут на p>200 (B3-регрессия). V0.21: growth = (prod - cons) × rate.
// Порядок: death→growth (deficit на старом p).
function gameTick() {
    state.tick += 1;

    // v0.10: палки — сток (производство + сжигание) ДО еды,
    // эффект +0.5 работает весь тик, пока в стоке есть
    const hasSticks = stickTick();

    // Еда (v0.16→v0.22: computeFood — единая точка, game + UI синхронны)
    const food = computeFood(hasSticks);
    const foodCap = food.cap;

    // v0.25: смерть и рост — вынесены в killDeficit()/applyGrowth() (architecture.md: порядок операций)
    killDeficit(food);
    applyGrowth(food);

    // Наука: база + люди (v0.23) + жрецы. v0.31: scienceRate() — единая точка (dub fix)
    state.science += scienceRate();
    // v0.72: runSci — gross science за run (prestige-валюта, не тратится покупками)
    state.runSci = (state.runSci || 0) + scienceRate();

    // Clamp назначений к доступным
    if (state.priests + state.woodWorkers > state.people) {
        const overflow = state.priests + state.woodWorkers - state.people;
        state.woodWorkers = Math.max(0, state.woodWorkers - overflow);
        state.priests = Math.max(0, state.priests - (overflow - state.woodWorkers));
    }

    saveState();
    updateUI();
    if (typeof tickFlash === 'function') tickFlash(); // v0.87: пульс + flash В МОМЕНТ тика (main.js; guard — sim не грузит main.js)
}

// v0.25: смерть и рост вынесены из gameTick() (architecture.md: порядок операций,
// каждый блок — отдельная функция). Поведение 1:1 с v0.24.
// Смерть (v0.21): ТОЛЬКО голод — consumption > floor(еды). Порядок: дровосеки → жрецы → еда (B2, B3).
// Deficit считается на старом p (ДО growth).
function killDeficit(food) {
    const deficit = Math.max(0, food.consumption - Math.floor(food.produced));
    if (deficit <= 0) return;
    const kill = Math.min(Math.floor(deficit), state.people);
    const killWood = Math.min(state.woodWorkers, kill);
    state.woodWorkers -= killWood;
    const remaining = kill - killWood;
    const killPriests = Math.min(state.priests, remaining);
    state.priests -= killPriests;
    const killFood = remaining - killPriests;
    state.people -= killFood;
    logMsg(`💀 Голод/перенаселение: -${kill} (дровосеки ${killWood}, жрецы ${killPriests}, еда ${killFood})`);
}

// Рост: NET surplus > 0 (v0.21: growth = (prod - cons) × rate).
// V0.22-баг: growth = surplus × rate → surplus > prod - cons → growth завышен
// → дровосеки дохнут на p>200 (B3-регрессия). V0.21: growth = (prod - cons) × rate.
function applyGrowth(food) {
    if (food.netSurplus <= 0) return;
    const surplusRate = 1 + Math.min((food.netSurplus / state.people) * 10 * CONFIG.GROWTH_SURPLUS_MULT, (CONFIG.GROWTH_SURPLUS_CAP - 1));
    // v0.76 (B10): Math.max(1,...) убран — был +1/тик вечно при net>0 (B5: "растут вечно").
    // v0.79: изначальная схема — flat 1% от net (бонус выключен, GROWTH_SURPLUS_MULT=0).
    // floor(net×0.01): +1/тик при net=100 (p=100, lit1: net=1 → 0 — медленный рост, по задумке).
    const growth = Math.floor(food.netSurplus * CONFIG.GROWTH_RATE * surplusRate);
    if (growth < 1) return;
    state.people += growth;
    logMsg(`👶 +${growth} (net surplus ${Math.floor(food.netSurplus)})`);
}
