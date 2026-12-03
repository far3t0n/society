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

function payScience(cost, maxed, apply) {
    if (maxed || state.science < cost) return;
    state.science -= cost;
    apply();
    saveState();
    updateUI();
}

// v12.50 (refactor-literacy-cost-derived): literacyCost — derived из уровня (как yieldCost/territoryCost).
// Было: state.literacyCost (мутируемый) — CODING_RULES 3 нарушение.
function literacyCost(level) {
    return CONFIG.LIT.BASE_COST * Math.pow(CONFIG.LIT.COST_MULT, level);
}

function buyLiteracy() {
    if (maxedLevel(state.literacyLevel, CONFIG.LIT.MAX_LEVEL)) return; // v12.22: maxedLevel (единая точка)
    payScience(literacyCost(state.literacyLevel), false, () => {
        state.literacyLevel += 1;
    });
}

