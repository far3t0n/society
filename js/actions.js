// ACTIONS
// v0.49: payScience — общая точка science-покупок (refactor-глобал: дублирование).
// Было: max-check + cost + deduct + save/UI повторялись в buyLiteracy/buyYield/expandTerritory.
// apply — мутация state после оплаты (bump уровня, cost и т.п.).
// v12.22 (refactor-payscience-dup): maxedLevel — ЕДИНАЯ точка maxed-check
// (было: level >= MAX трижды в buyLiteracy/buyYield/expandTerritory, CODING_RULES 3).
function maxedLevel(level, max) {
    return level >= max;
}

// v12.68 (refactor-confirm-logic): confirmAction — ЕДИНАЯ точка confirm
// (было: inline confirm в askPrestige + confirmReset — CODING_RULES 3).
function confirmAction(message) {
    return confirm(message);
}

// v12.68: prestigeConfirmText — текст confirm prestige (было inline 181 символ в askPrestige).
function prestigeConfirmText(info) {
    return '🌳 Дерево переродилось?\n+' + info.n + ' очков (×' + fmtMult(info.currentMult) + ' → ×' + fmtMult(info.nextMult) + ' навсегда).\nВесь прогресс run будет удалён.';
}

// v12.68: resetConfirmText — текст confirm reset (было inline в confirmReset).
function resetConfirmText() {
    return 'Ресет? Весь прогресс будет удалён.';
}

function payScience(cost, apply) {
    if (state.science < cost) return;
    state.science -= cost;
    apply();
    saveState();
    updateUI();
}

// v12.74 (refactor-sci-cost-unify): sciCost — ЕДИНАЯ точка cost-формулы (CODING_RULES 3:
// одна формула = одно место). Было: BASE*POWER дублировалось в literacyCost/yieldCost/territoryCost.
// base/mult — из CONFIG (LIT/YLD/TERR) — нет магических чисел (CODING_RULES 10).
function sciCost(base, mult, level) {
    return base * Math.pow(mult, level);
}

// v12.50 (refactor-literacy-cost-derived): literacyCost — derived из уровня (обёртка sciCost).
// Было: state.literacyCost (мутируемый) — CODING_RULES 3 нарушение.
function literacyCost(level) {
    return sciCost(CONFIG.LIT.BASE_COST, CONFIG.LIT.COST_MULT, level);
}

function buyLiteracy() {
    if (maxedLevel(state.literacyLevel, CONFIG.LIT.MAX_LEVEL)) { logMsg('📚 грамотность: макс'); return; } // v12.82: явный (CODING_RULES 12)
    payScience(literacyCost(state.literacyLevel), () => {
        state.literacyLevel += 1;
    });
}

