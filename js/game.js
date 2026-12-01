// GAME LOOP
function gameTick() {
    state.tick += 1;

    // v0.10: палки — сток (производство + сжигание) ДО еды,
    // эффект +0.5 работает весь тик, пока в стоке есть
    const hasSticks = stickTick();
    const laborEff = getLaborEff(hasSticks);
    const foodCap = foodCapSlots(); // v0.12: ёмкость = territory × yield

    // Еда: foodCap (территория × урожайность) капит базовый сбор.
    // Surplus от эффективности (над людьми, cap +20%/тик) добавляется
    // СВОЕРУЧ — это то, что кормит рост. При eff 1.0 cap биндит. (B1/B2/B3)
    const rawLabor = state.people * laborEff;
    const surplus = Math.min(Math.max(0, rawLabor - state.people), state.people * CONFIG.FOOD_SURPLUS_CAP);
    const foodProduced = Math.min(foodCap, state.people) + surplus;
    const consumption = state.people * CONFIG.CONSUMPTION_PER;
    const toolConsumption = state.people * CONFIG.TOOL_CONSUMPTION_PER;

    // Смерть: еда < потребление → не-еда-работники умирают первыми
    let deathMsg = '';
    if (foodProduced < consumption) {
        const deficit = consumption - Math.floor(foodProduced);

        const killWood = Math.min(state.woodWorkers, deficit);
        state.woodWorkers -= killWood;
        const remaining = deficit - killWood;

        const killPriests = Math.min(state.priests, remaining);
        state.priests -= killPriests;
        const remaining2 = remaining - killPriests;

        state.people = Math.max(0, state.people - remaining2);

        deathMsg = `💀 Умерло: ${deficit} (дровосеки → жрецы → еда)`;
    }

    // Рост: surplus > 0. v0.12: масштабируется — literacy × free labor
    // (вместо плоского max(1, floor(...))). При p=128, lit=2, free=5:
    // growth = floor(128 × (0.01 + 0.005×2) × (1 + min(5×0.05, 0.5))) = floor(128×0.02×1.25) = 3
    const foodSurplus = foodProduced - consumption;
    if (foodSurplus > 0) {
        const free = getFree();
        const litRate = CONFIG.GROWTH_BASE + CONFIG.GROWTH_LIT_MULT * state.literacyLevel;
        const freeMult = 1 + Math.min(free * CONFIG.GROWTH_FREE_MULT, CONFIG.GROWTH_FREE_CAP);
        const growth = Math.max(1, Math.floor(state.people * litRate * freeMult));
        state.people += growth;
    }

    // Наука: 1% people + жрецы ×2
    state.science += state.people * CONFIG.SCIENCE_RATE + state.priests * CONFIG.SCIENCE_PRIEST_MULT;

    // Clamp назначений к доступным
    if (state.priests + state.woodWorkers > state.people) {
        const overflow = state.priests + state.woodWorkers - state.people;
        state.woodWorkers = Math.max(0, state.woodWorkers - overflow);
        state.priests = Math.max(0, state.priests - (overflow - state.woodWorkers));
    }

    saveState();
    updateUI(deathMsg);
}
