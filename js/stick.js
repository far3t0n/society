// STICKS (v0.21) — палки: накопление и авто-потребление (сток, burn = min(0.1p, ww), +0.5 eff)
// 1 дровосек → +1 палка/тик (сток, кап = people × 0.5)
// Каждый тик деревня "жжёт" до people/4 палок (замена инструментов)
// Эффект: +0.5 к эффективности, пока есть палки в стокe (не таймер) — v0.16: было +0.33
// Старая механика (stickTicks 4-тика таймер, v0.8) закомментирована:
// if (state.woodWorkers > 0) {
//     const maxSticks = Math.floor(state.people * 0.5);
//     state.stickTicks = Math.min(4, maxSticks);
// }
// if (state.stickTicks > 0) { state.stickTicks -= 1; }
// const hadSticks = state.stickTicks > 0;


function stickCap() {
    return Math.floor(state.people * CONFIG.STICK_CAP_MULT);
}

function stickTick() {
    // Производство
    state.sticks += state.woodWorkers;
    const cap = stickCap();
    if (state.sticks > cap) state.sticks = cap;
    // Потребление (замена инструментов). v0.21: burn не больше производства —
    // дровосеки сжигают только то, что добывают. Без cap: при p>100 burn(0.1p) > production(ww)
    // → сток всегда сгорал, эффект палок не работал (B3-adjacent).
    const burn = Math.min(state.people * CONFIG.STICK_BURN_PER, state.woodWorkers);
    state.sticks = Math.max(0, state.sticks - burn);
    return state.sticks > 0; // есть ли палки после сжигания
}
