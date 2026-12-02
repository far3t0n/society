// GAME LOOP (v0.22)
// v0.22: surplus-математика вынесена в computeFood() (state.js) —
// было дублирование в game.js + ui.js (refactor-глобал: дублирование).
// v0.22: growth = NET surplus (prod - cons), не gross (surplus от eff).
// V0.21-баг: growth = surplus × rate → surplus > prod - cons → growth завышен
// → дровосеки дохнут на p>200 (B3-регрессия). V0.21: growth = (prod - cons) × rate.
// Порядок: death→growth (deficit на старом p).
function gameTick() {
    state.tick += 1;

    // v4.0 (B33): палки — ненакапливающийся ресурс: production → consumption → bonus → food
    // (derived: stickProduction/stickConsumption/stickBonusLabor в stick.js; стока нет).
    // Еда (v0.16→v0.22: computeFood — единая точка, game + UI синхронны)
    const food = computeFood();
    const foodCap = food.cap;

    // v0.25: смерть и рост — вынесены в killDeficit()/applyGrowth() (architecture.md: порядок операций)
    killDeficit(food);
    applyGrowth(food);

    // Наука: база + люди (v0.23) + жрецы. v0.31: scienceRate() — единая точка (dub fix)
    state.science += scienceRate();
    // v0.72: runSci — gross science за run (prestige-валюта, не тратится покупками)
    state.runSci = (state.runSci || 0) + scienceRate();

    // Clamp назначений к доступным (v2.2: clampRoles — единая точка, дубль был в sliders.js)
    clampRoles();

    saveState();
    updateUI();
    if (typeof tickFlash === 'function') tickFlash(); // v0.87: пульс + flash В МОМЕНТ тика (main.js; guard — sim не грузит main.js)
}

// v2.2: clampRoles — единая точка clamp priests+ww (было дублирование:
// game.js gameTick + sliders.js clampLabor — 1:1 код, 2 места правки).
// v3.9 (B30/B29): фикс — было: priests -= (overflow - state.woodWorkers), где
// state.woodWorkers уже МУТИРОВАН в строке выше -> (overflow - newWw) =
// overflow + oldWw - newWw... при overflow < oldWw: priests += (oldWw - overflow)
// (ww 60/pr 61.2/overflow 1.2 -> ww 58.8/pr 120, sum 178.8). При overflow > oldWw:
// priests = 0, ww = 0 (double-subtract). Правильно: scale down proportionally
// к people (при голоде) — sum = people, не 0, не people+overflow.
function clampRoles() {
    if (state.priests + state.woodWorkers > state.people) {
        const total = state.priests + state.woodWorkers;
        const scale = state.people / total;
        state.woodWorkers = Math.floor(state.woodWorkers * scale);
        state.priests = Math.max(0, state.people - state.woodWorkers);
    }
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
    // v0.76 (B10): Math.max(1,...) убран — был +1/тик вечно при net>0 (B5: "растут вечно").
    // v0.79: flat 1% от net. v0.92 (B12): min(1%×p, net) — floor(net×0.01) убивал малые net
    // (net=1-2 → floor(0.01-0.02)=0: рост не работал при surplus, tasks/bug-growth-surge.md).
    // Net >= 1 и 1%×p >= 1 (p>=100) → +1/тик. Net < 1 → +0. p<100 → +0 (1%×p < 1, потеряно).
    const growth = Math.min(state.people * CONFIG.GROWTH_RATE, food.netSurplus);
    if (growth < 1) return;
    const n = Math.floor(growth);
    state.people += n;
    logMsg(`👶 +${n} (net ${food.netSurplus.toFixed(1)})`);
}
