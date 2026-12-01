// GAME LOOP
function gameTick() {
    state.tick += 1;

    // v0.10: палки — сток (производство + сжигание) ДО еды,
    // эффект +0.5 работает весь тик, пока в стоке есть
    const hasSticks = stickTick();
    const laborEff = getLaborEff(hasSticks);
    const foodCap = foodCapSlots(); // v0.12: ёмкость = territory × yield

    // Еда (v0.14): базовый сбор = min(cap, p). Surplus от эффективности
    // (p×eff − p, cap 30% p) + headroom (cap − p, пока деревня не на cap).
    // Headroom = пустые места в cap кормят рост с тика 0 (studies balance-10min #2).
    const rawLabor = state.people * laborEff;
    const effSurplus = Math.min(Math.max(0, rawLabor - state.people), state.people * CONFIG.FOOD_SURPLUS_CAP);
    const headroom = Math.max(0, foodCap - state.people);
    const foodProduced = Math.min(foodCap, state.people) + effSurplus + headroom;
    const consumption = state.people * CONFIG.CONSUMPTION_PER;

    // Смерть: еда < потребление → не-еда-работники умирают первыми
    if (foodProduced < consumption) {
        const deficit = consumption - Math.floor(foodProduced);
        const killWood = Math.min(state.woodWorkers, deficit);
        state.woodWorkers -= killWood;
        const remaining = deficit - killWood;
        const killPriests = Math.min(state.priests, remaining);
        state.priests -= killPriests;
        const killFood = Math.max(0, state.people - remaining - killPriests);
        state.people = Math.max(0, state.people - (remaining - killPriests));
        logEvent(`💀 Голод: -${deficit} (дровосеки ${killWood}, жрецы ${killPriests}, еда ${killFood})`);
    }

    // Рост: surplus > 0. v0.14: bonus от surplus еды (не от "свободных" —
    // в v0.13 free = p - cap, в v0.14 free = unassigned, бонус инвертировался).
    const foodSurplus = foodProduced - consumption;
    if (foodSurplus > 0) {
        const litRate = CONFIG.GROWTH_BASE + CONFIG.GROWTH_LIT_MULT * state.literacyLevel;
        const surplusMult = 1 + Math.min((foodSurplus / state.people) * 10, CONFIG.GROWTH_FREE_CAP);
        const growth = Math.max(1, Math.floor(state.people * litRate * surplusMult));
        state.people += growth;
        logEvent(`👶 +${growth} (surplus ${Math.floor(foodSurplus)})`);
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
    updateUI();
}
