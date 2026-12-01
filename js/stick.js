// STICKS (v0.10) — палки: накопление и авто-потребление
// 1 дровосек → +1 палка/тик (сток, кап = people × 0.5)
// Каждый тик деревня "жжёт" до people/4 палок (замена инструментов)
// Эффект: +0.33 к эффективности, пока есть палки в стокe (не таймер)
// Старая механика (stickTicks 4-тика таймер, v0.8) закомментирована:
// if (state.woodWorkers > 0) {
//     const maxSticks = Math.floor(state.people * 0.5);
//     state.stickTicks = Math.min(4, maxSticks);
// }
// if (state.stickTicks > 0) { state.stickTicks -= 1; }
// const hadSticks = state.stickTicks > 0;

const STICK_CAP_MULT = 0.5;   // maxSticks = people × 0.5
const STICK_BURN_PER = 0.25;  // сжигается people/4 палок за тик (замена инструментов)
const STICK_EFF = 0.33;       // +эффективность, пока есть палки

function stickCap() {
    return Math.floor(state.people * STICK_CAP_MULT);
}

function stickTick() {
    // Производство
    state.sticks += state.woodWorkers;
    const cap = stickCap();
    if (state.sticks > cap) state.sticks = cap;
    // Потребление (замена инструментов)
    const burn = state.people * STICK_BURN_PER;
    state.sticks = Math.max(0, state.sticks - burn);
    return state.sticks > 0; // есть ли палки после сжигания
}
