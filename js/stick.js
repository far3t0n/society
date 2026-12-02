// STICKS v4.0 (B33, architecture/sticks-v4.md) — НЕНАКАПЛИВАЮЩИЙСЯ ресурс.
// Каждый тик: production → consumption → остаток сгорает (стока нет).
//   Production:  min(woodWorkers × 4, people)      (1 чел/день → 4 палки)
//   Consumption: min(production, people, foodCap)  (макс = кап еды; автос = max)
//   Effect:      bonus_labor = consumed × (1/3) × eff
//   Food:        produced = min(cap, p × eff + bonus_labor)
// Старая механика (v0.21: сток, cap p×0.5, burn min(0.1p, ww), +0.5 eff) убрана:
// сток мёртв (burn = production при ww = 0.1×p) — эффект +0.5 не работал (B33).
// const stickCap = () => Math.floor(state.people * CONFIG.STICK_CAP_MULT);
// function stickTick() {
//     state.sticks += state.woodWorkers;
//     const cap = stickCap();
//     if (state.sticks > cap) state.sticks = cap;
//     const burn = Math.min(state.people * CONFIG.STICK_BURN_PER, state.woodWorkers);
//     state.sticks = Math.max(0, state.sticks - burn);
//     return state.sticks > 0;
// }

// T1 (B33): production = min(ww × 4, people)
function stickProduction() {
    return Math.min(state.woodWorkers * CONFIG.STICKS_PER_WORKER, state.people);
}
// T2 (B33): consumption = min(production, people, foodCap) — автос (max)
function stickConsumption() {
    return Math.min(stickProduction(), state.people, foodCapSlots());
}
// Bonus в человеко-днях: consumed × 1/3 × eff (TЗ: умножаем на эффективность)
function stickBonusLabor() {
    return stickConsumption() * CONFIG.STICK_BONUS_FRACTION * getLaborEff();
}
// v4.0: stickTick() убран — derived, тик в game.js (production → consumption → bonus → food)
