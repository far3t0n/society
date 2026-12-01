// GAME LOOP
function gameTick() {
    state.tick += 1;
    
    // v0.10: палки — сток (производство + сжигание) ДО еды,
    // эффект +0.33 работает весь тик, пока в стоке есть
    const hasSticks = stickTick();
    const laborEff = getLaborEff(hasSticks);
    const foodWorkers = getFoodWorkers();
    const effectiveLabor = state.people * laborEff;
    
    // Food: territory (foodSlots) caps BASE foraging.
    // The surplus from upgrades (effective labor beyond
    // people, capped at +20%/tick) is added ON TOP of the
    // cap - it is what feeds growth. At eff 1.0 the cap
    // binds: an overpopulated village starves, a capped
    // village sits still. (fixes B1/B2/B3)
    const rawLabor = state.people * laborEff;
    const surplus = Math.min(Math.max(0, rawLabor - state.people), state.people * CONFIG.FOOD_SURPLUS_CAP);
    const foodProduced = Math.min(state.foodSlots, state.people) + surplus;
    const consumption = state.people * CONFIG.CONSUMPTION_PER;
    const toolConsumption = state.people * CONFIG.TOOL_CONSUMPTION_PER;
    
    // Death: if food < consumption, non-food workers die first
    let deathMsg = '';
    if (foodProduced < consumption) {
        const deficit = consumption - Math.floor(foodProduced);
        
        // Kill wood workers first
        const killWood = Math.min(state.woodWorkers, deficit);
        state.woodWorkers -= killWood;
        const remaining = deficit - killWood;
        
        // Kill priests next
        const killPriests = Math.min(state.priests, remaining);
        state.priests -= killPriests;
        const remaining2 = remaining - killPriests;
        
        // Kill food workers last
        state.people = Math.max(0, state.people - remaining2);
        
        deathMsg = `💀 Умерло: ${deficit} (дровосеки → жрецы → еда)`;
    }
    
    const foodSurplus = foodProduced - consumption;
    // Growth: surplus food feeds the next generation (+1%/tick,
    // floored so 1% of 100 = 1, not 0). Surplus = produced - eaten.
    if (foodSurplus > 0) {
        // growth scales with free labor: +1% x (free/10, min 1)
        const free = getFree();
        const growth = Math.max(1, Math.floor(state.people * CONFIG.GROWTH_BASE * (free / 10) + state.people * CONFIG.GROWTH_LIT_BONUS * state.literacyLevel));
        state.people += growth;
    }
    
    // Science: 1% of people + priests
    state.science += state.people * CONFIG.SCIENCE_RATE + state.priests * CONFIG.SCIENCE_PRIEST_MULT;
    
    // v0.8 wood block (stickTicks) — заменён stickTick() выше, см. stick.js
    // if (state.woodWorkers > 0) {
    //     const maxSticks = Math.floor(state.people * 0.5);
    //     state.stickTicks = Math.min(4, maxSticks);
    // }
    // if (state.stickTicks > 0) { state.stickTicks -= 1; }
    
    // Re-derive free
    const free = getFree();
    
    // Clamp assignments to available free
    if (state.priests + state.woodWorkers > state.people) {
        const overflow = state.priests + state.woodWorkers - state.people;
        state.woodWorkers = Math.max(0, state.woodWorkers - overflow);
        state.priests = Math.max(0, state.priests - (overflow - state.woodWorkers));
    }
    
    saveState();
    updateUI(deathMsg);
}
