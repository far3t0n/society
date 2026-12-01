// GAME LOOP
function gameTick() {
    state.tick += 1;

    // v0.10: палки — сток (производство + сжигание) ДО еды,
    // эффект +0.5 работает весь тик, пока в стоке есть
    const hasSticks = stickTick();
    const laborEff = getLaborEff(hasSticks);
    const foodCap = foodCapSlots(); // v0.12: ёмкость = territory × yield

    // Еда (v0.16, v0.17-фикс): ВСЕ люди добывают: base = min(cap, p) × eff.
    // Surplus = то, что eff даёт сверх базового (cap 30% p).
    // BUG v0.16: surplus = min(cap, raw) - p — при p >= cap всегда 0, люди
    // не могли расти, дойдя до cap (нужно было expand ДО literacy — инверсия).
    // v0.17: surplus = min(raw, cap) - min(base, cap) — cap ограничивает оба.
    // Роли (жрецы/дровосеки) = специалисты, еда не теряется. Headroom убран.
    const rawLabor = state.people * laborEff;
    const base = Math.min(foodCap, state.people);
    const effSurplus = Math.min(Math.max(0, rawLabor - base), state.people * CONFIG.FOOD_SURPLUS_CAP); // v0.17-fix2: cap ест min(raw,cap) — при p>=cap surplus всегда 0
    const foodProduced = base + effSurplus;
    const consumption = state.people * CONFIG.CONSUMPTION_PER;

    // Смерть (v0.16, v0.17-fix2): голод ИЛИ перенаселение (p > еда — rawLabor ограничивает).
    // Порядок: дровосеки → жрецы → еда (B2, B3).
    const deficit = Math.max(0, consumption - Math.floor(foodProduced), state.people - Math.min(foodCap, rawLabor));
    if (deficit > 0) {
        const kill = Math.min(Math.floor(deficit), state.people);
        const killWood = Math.min(state.woodWorkers, kill);
        state.woodWorkers -= killWood;
        const remaining = kill - killWood;
        const killPriests = Math.min(state.priests, remaining);
        state.priests -= killPriests;
        const killFood = remaining - killPriests;
        state.people -= killFood;
        logEvent(`💀 Голод/перенаселение: -${kill} (дровосеки ${killWood}, жрецы ${killPriests}, еда ${killFood})`);
    }

    // Рост: surplus > 0. v0.16: growth = surplus × rate × bonus(surplus).
    // Больше eff (литерность, палки) → больше surplus → больше рост.
    const foodSurplus = foodProduced - consumption;
    // v0.17: рост при surplus > 0 (даже при p >= cap — expansion уже сделан,
    // eff даёт surplus). Без surplus — 0. growth = surplus × 5% × bonus.
    // (Было p × 2% × (surplus/p) — двойное умножение: surplus 30 при p=100
    // давал floor(0.03)=0 — люди не росли при cap.)
    if (foodSurplus > 0) {
        const surplusRate = 1 + Math.min((foodSurplus / state.people) * 10 * CONFIG.GROWTH_SURPLUS_MULT, (CONFIG.GROWTH_SURPLUS_CAP - 1));
        const growth = Math.max(1, Math.floor(foodSurplus * CONFIG.GROWTH_RATE * surplusRate));
        state.people += growth;
        logEvent(`👶 +${growth} (surplus ${Math.floor(foodSurplus)})`);
    }

    // Наука: база + жрецы (v0.16: база 1/тик, жрец +1 — не snowball)
    state.science += CONFIG.SCIENCE_BASE + state.priests * CONFIG.SCIENCE_PRIEST_MULT;

    // Clamp назначений к доступным
    if (state.priests + state.woodWorkers > state.people) {
        const overflow = state.priests + state.woodWorkers - state.people;
        state.woodWorkers = Math.max(0, state.woodWorkers - overflow);
        state.priests = Math.max(0, state.priests - (overflow - state.woodWorkers));
    }

    saveState();
    updateUI();
}
