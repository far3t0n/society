// GAME LOOP (v0.22)
// v0.22: surplus-математика вынесена в computeFood() (state.js) —
// было дублирование в game.js + ui.js (refactor-глобал: дублирование).
// v0.22: growth = NET surplus (prod - cons), не gross (surplus от eff).
// V0.21-баг: growth = surplus × rate → surplus > prod - cons → growth завышен
// → дровосеки дохнут на p>200 (B3-регрессия). V0.21: growth = (prod - cons) × rate.
// Порядок: death→growth (deficit на старом p).
// v8.4 (refactor-gametick): gameTick = оркестратор — порядок операций (architecture.md):
// tick → food (смерть→рост) → наука → clamp → save/UI/flash. Блоки вынесены в tickFood()/tickScience().
function gameTick() {
    state.tick += 1;
    tickFood();
    tickScience();
    clampRoles();
    saveState();
    updateUI();
    if (typeof tickFlash === 'function') tickFlash(); // v0.87: пульс + flash В МОМЕНТ тика (main.js; guard — sim не грузит main.js)
}

// v8.4 (refactor-gametick): еда — computeFood (единая точка, game + UI синхронны) → смерть → рост.
// Порядок: killDeficit ДО applyGrowth (deficit на старом p; architecture.md).
// v4.0 (B33): палки — ненакапливающийся ресурс, baked в computeFood (stick.js: derived, стока нет).
// v12.2: 1 computeFood за тик — killDeficit возвращает fresh (после mutation p; v11.99: applyGrowth на fresh)
function tickFood() {
    applyGrowth(killDeficit(computeFood()));
}

// v8.4 (refactor-gametick): наука — scienceRate() (единая точка, dub fix v0.31) → science + runSci.
// v0.72: runSci — gross science за run (prestige-валюта, не тратится покупками).
function tickScience() {
    const rate = scienceRate();
    state.science += rate;
    state.runSci = (state.runSci || 0) + rate;
}

// v2.2: clampRoles — ЕДИНАЯ точка clamp priests+ww (gameTick каждый тик +
// setSlider/unpinFood из sliders.js напрямую — v9.3: обёртка clampLabor убрана,
// было: 1:1 дубль в sliders.js, 2 места правки; v6.9: бой двух clamp при голоде).
// v3.9 (B30/B29): fix — было: priests -= (overflow - state.woodWorkers), где
// state.woodWorkers уже МУТИРОВАН в строке выше → (overflow - newWw) = overflow + oldWw - newWw
// → при overflow < oldWw: priests += (oldWw - overflow), при overflow > oldWw: priests=0, ww=0
// (double-subtract). Правильно: scale down proportionally к people — sum = people.
// v12.117 (bug-clamproles-fractional): round, не floor — p дробный (v12.92) → priests = p−floor(...) было дробным (50.5) → slider DOM ≠ state
function clampRoles() {
    if (state.priests + state.woodWorkers > state.people) {
        scaleRolesDown();
    }
}

// v12.608 (task 250): scaleRolesDown — proportional scaling priests+ww к people.
// Вынесено из clampRoles() для clarity (CODING_RULES: 10-20 строк на функцию).
function scaleRolesDown() {
    const total = state.priests + state.woodWorkers;
    const scale = state.people / total;
    state.woodWorkers = Math.round(state.woodWorkers * scale);
    state.priests = Math.max(0, state.people - state.woodWorkers);
}


// v0.25: смерть и рост вынесены из gameTick() (architecture.md: порядок операций,
// каждый блок — отдельная функция). Поведение 1:1 с v0.24.
// Смерть (v0.21): ТОЛЬКО голод — consumption > floor(еды). Порядок: дровосеки → жрецы → еда (B2, B3).
// Deficit считается на старом p (ДО growth).
// v12.2: killDeficit возвращает FRESH food (computeFood после mutation state.people) —
// tickFood: 1 computeFood за тик (было: 2 — stale + fresh; v11.99 fresh после kill).
// deficit = 0 → возвращает входной food без пересчёта (behavior 1:1).
function killDeficit(food) {
    // v12.492 (task 002, шаг 2/5): deficit — единая точка (computeFoodDeficit в sliders.js).
    const deficit = computeFoodDeficit(food);
    if (deficit <= 0) return food;
    // v12.6 (bug-killdeficit-log-mismatch): kill ограничен ДОСТУПНЫМИ людьми (people - ww - priests),
    // не state.people — иначе distributeKill: people = kill - wood - priests > доступных → state.people < 0.
    // Edge: state.people < ww + priests (state повреждён/edge после growth+clamp).
    const available = Math.max(0, state.people - state.woodWorkers - state.priests);
    const kill = Math.min(Math.floor(deficit), available);
    if (kill <= 0) return food; // некого убить (все рабочие) — без пересчёта
    const dist = distributeKill(kill);
    state.people -= dist.people;
    const killed = dist.wood + dist.priests + dist.people; // v12.6: реально убито (log = sum, не kill)
    // v12.2: «перенаселение» убрано (v0.79: perenasselenie-smert' ubrana — tolko golod)
    logMsg(`💀 Голод: -${killed} (дровосеки ${dist.wood}, жрецы ${dist.priests}, еда ${dist.people})`);
    return computeFood();
}

// v11.82 (refactor-killdeficit-split): распределение kill по ролям — 1:1 с inline-кодом v0.25.
// Порядок: дровосеки → жрецы → остальные (B2, B3). Мутит state, возвращает распределение для log.
function distributeKill(kill) {
    const wood = Math.min(state.woodWorkers, kill);
    state.woodWorkers -= wood;
    const remaining = kill - wood;
    const priests = Math.min(state.priests, remaining);
    state.priests -= priests;
    const people = remaining - priests;
    return { wood, priests, people };
}

// Рост: NET surplus > 0 (v0.21: growth = (prod - cons) × rate).
// V0.22-баг: growth = surplus × rate → surplus > prod - cons → growth завышен
// → дровосеки дохнут на p>200 (B3-регрессия). V0.21: growth = (prod - cons) × rate.
// v9.7 (refactor-growth-single): growthPerTick — ЕДИНАЯ точка growth (CODING_RULES 3).
// min(1%×p, net) — было: 3 места (applyGrowth, ui.js growthPerTick, ui.js net-bar inline).
function growthPerTick(net) {
    return Math.max(0, Math.min(state.people * CONFIG.FOOD.GROWTH_RATE, net));
}

// v12.494 (task 005, шаг 2/4): applyGrowth — cap-check (не больше foodCapSlots).
// growthPerTick не учитывает cap — нужен явный clamp перед ростом.
function applyGrowth(food) {
    if (food.netSurplus <= 0) return;
    // v0.76 (B10): Math.max(1,...) убран — был +1/тик вечно при net>0 (B5: "растут вечно").
    // v0.92 (B12): min(1%×p, net) — floor(net×0.01) убивал малые net (tasks/bug-growth-surge.md).
    const growth = growthPerTick(food.netSurplus);
    if (growth < 1) return;
    // v12.179 (fix-people-fractional): целые people — плавность дуги через CSS transition.
    // БЫЛО v12.92: дробные people (остаток <1 копился) — «костыль для дуги кольца».
    // Фикс: только целая часть (floor), UI показывает целые числа.
    const n = Math.floor(growth);
    // v12.494: cap-check — рост до cap (territory/yield → cap), не за foodCapSlots.
    const cap = foodCapSlots();
    const maxN = Math.max(0, cap - state.people);
    if (maxN < 1) return; // cap достигнут — нет роста
    const actual = Math.min(n, maxN);
    state.people += actual;
    logMsg(`👶 +${actual} (net ${fmtNet(food.netSurplus)})`); // v12.40: fmtNet (formatters.js, была .toFixed(DECIMALS_NET))
}
