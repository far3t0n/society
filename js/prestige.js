// PRESTIGE (v0.72) — "Дерево переродилось" (research: idle-design-v0.27.md, late-wall-v0.64.md кандидат #1).
// Late wall осознанный (v0.61: все sinks maxed, sci копится, LAG). Бампы не лечат (v0.44→v0.64).
// Prestige = meta-loop: reset run-прогресса, permanent multiplier — бесконечный потолок.
//
// Математика (симуляция, scratch p5.js):
//   N = floor(runSci / PRESTIGE_SCIENCE_DIV)   — очки за run (science since last reset, gross)
//   M = 1 + N × PRESTIGE_MULT_STEP             — permanent multiplier
//   M действует ТОЛЬКО на priests (v0.76 B10: НЕ на literacy-eff, НЕ на 1%×p — см. scienceRate).
//   Stick-eff НЕ в множителе (sticks — run-механика, не meta).
//   run1: M=1, p=669, runSci≈49.5k → N=9; run2: M=3.25, p=2095; run3+: p→2160 (cap wall).
//   Первый N=1 ~t555 (real-player) — совпадает с 10-минутным циклом.
//
// НЕ ломает существующее: без реродения M=1 — поведение 1:1 (assert-ы sim.js не тронуты).
// runSci — gross science за run (после покупок не обнуляется — "вклад в перерождение").
// v0.75: PRESTIGE_CAP — потолок очков (research late-prestige-loop-v0.75.md).
// M = 1 + 0.25N при N=3231 = ×809 — избыточно: cap wall 2160 и LAG (sci копится
// после maxed sinks) не зависят от M. Потолок: N_max=40 → M_max=11 (run2 p300
// 578→2160, дальше cap wall). N>40 не даёт ничего нового (cap wall + LAG те же).
// v0.75: clamp — очки не копятся бесконечно (M bounded).
function clampPrestige(n) {
    return Math.min(n, CONFIG.PRESTIGE.CAP);
}

// Очки за run
function prestigeN(runSci) {
    return Math.floor((runSci || 0) / CONFIG.PRESTIGE.SCIENCE_DIV);
}

// Permanent multiplier (1 при N=0 — идентично текущему поведению)
function prestigeMult() {
    return 1 + (state.prestige || 0) * CONFIG.PRESTIGE.MULT_STEP;
}

// Реродиться: runSci → N очков (additive, cumulative), run обнуляется.
// Вызывается из UI-кнопки (confirm). M растёт навсегда — meta-loop.
function doPrestige() {
    const n = prestigeN(state.runSci);
    if (n < 1) return;
    state.prestige = clampPrestige((state.prestige || 0) + n);
    // run обнуляется, prestige — permanent (meta-loop)
    resetState(true); // v12.65: единая точка сброса
    logMsg(`🌳 Дерево переродилось: +${n} (×${fmtMult(prestigeMult())} навсегда)`);
    saveState();
    updateUI();
}

// UI: confirm (как resetGame — деструктивное действие).
// v12.68 (refactor-confirm-logic): confirmAction(prestigeConfirmText(info)) —
// единая точка confirm + текст (было: inline confirm 181 символ).
function askPrestige() {
    const info = prestigeInfo();
    if (!info.canPrestige) return;
    if (confirmAction(prestigeConfirmText(info))) {
        doPrestige();
    }
}

// UI: прогноз очков (N if ascend now) + multiplier после (CC-style: игрок решает сам).
function prestigeInfo() {
    const n = prestigeN(state.runSci);
    const total = (state.prestige || 0) + n;
    return {
        n,
        canPrestige: n >= 1,
        currentMult: prestigeMult(),
        nextMult: 1 + clampPrestige(total) * CONFIG.PRESTIGE.MULT_STEP,
        capped: total > CONFIG.PRESTIGE.CAP
    };
}
