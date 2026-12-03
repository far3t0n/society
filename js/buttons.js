// v11.59 (refactor-ui-split): кнопки из ui.js (CODING_RULES 8: один файл = один модуль).
// renderButtons + 4 подфункции + markMaxed — перенос дословный, 1:1.
// Кнопки: disabled-состояния + текст цен (v0.32: целые цены, "макс" при max level)
// v7.1: renderButtons (53 строки) → 4 функции (таска refactor-buttons: 1 функция = 1 группа кнопок)
function renderButtons(foodCap) {
    renderButtonsLiteracy();
    renderButtonsTerritory(foodCap);
    renderButtonsPrestige();
    renderButtonsYield(foodCap);
}

// v11.7 (refactor-buttons-maxed): maxed-ветка 3 кнопки → одна точка (было 3 дубля disabled+textContent)
function markMaxed(btn, costEl, text) {
    if (!btn) throw new Error('markMaxed: нет btn');
    if (!costEl) throw new Error('markMaxed: нет costEl');
    btn.disabled = true;
    costEl.textContent = text;
}


// v11.88 (refactor-buttons-yield-dup): общая структура upgrade-кнопки (3 дубля → 1 helper).
// maxed → markMaxed; non-maxed → disabled + costText.
function renderUpgradeBtn(btnId, costId, maxed, maxedText, costText) {
    const btn = document.getElementById(btnId);
    if (!btn) throw new Error('renderUpgradeBtn: нет #' + btnId);
    const costEl = document.getElementById(costId);
    if (!costEl) throw new Error('renderUpgradeBtn: нет #' + costId);
    if (maxed) {
        markMaxed(btn, costEl, maxedText);
    } else {
        btn.disabled = state.science < costText.cost;
        costEl.textContent = costText.txt;
    }
}

function renderButtonsLiteracy() {
    renderUpgradeBtn('btn-literacy', 'literacy-cost',
        state.literacyLevel >= CONFIG.LIT.MAX_LEVEL,
        'максимальный уровень (+' + CONFIG.LIT.MAX_LEVEL + '% эффективности)',
        { cost: state.literacyCost, txt: Math.floor(state.literacyCost) + ' наука → +1% эффективности' });
}

function renderButtonsTerritory(foodCap) {
    renderUpgradeBtn('btn-territory', 'territory-cost',
        state.territoryLevel >= CONFIG.TERR.MAX_LEVEL,
        'максимальный уровень (' + territoryCapSlots(CONFIG.TERR.MAX_LEVEL) + ' мест)',
        { cost: territoryCost(state.territoryLevel),
          txt: Math.floor(territoryCost(state.territoryLevel)) + ' наука → ' + Math.floor(foodCap) + ' → ' + (Math.floor(foodCap) + CONFIG.TERR.STEP) + ' мест' });
}

// v0.72: prestige — кнопка активна при N>=1 (CC-style: прогноз, игрок решает сам)
function renderButtonsPrestige() {
    const pBtn = document.getElementById('btn-prestige');
    if (!pBtn) throw new Error('renderButtonsPrestige: нет #btn-prestige'); // v11.24: guard (CODING_RULES 12)
    const pCost = document.getElementById('prestige-cost');
    if (!pCost) throw new Error('renderButtonsPrestige: нет #prestige-cost');
    const info = prestigeInfo();
    pBtn.disabled = !info.canPrestige;
    pCost.textContent = info.canPrestige
        ? Math.floor(state.runSci) + ' за run → +' + info.n + ' (×' + fmtMult(info.currentMult) + ' → ×' + fmtMult(info.nextMult) + (info.capped ? ' (макс)' : '') + ' навсегда)'
        : Math.floor(state.runSci) + '/' + CONFIG.PRESTIGE.SCIENCE_DIV + ' науки за run (потом)';
}

// Урожайность (v0.12)
function renderButtonsYield(foodCap) {
    renderUpgradeBtn('btn-yield', 'yield-cost',
        state.yieldLevel >= CONFIG.YLD.MAX_LEVEL,
        'максимальный уровень (+' + Math.round(CONFIG.YLD.MAX_LEVEL * CONFIG.YLD.STEP * 100) + '% ёмкости)',
        { cost: yieldCost(state.yieldLevel),
          txt: Math.floor(yieldCost(state.yieldLevel)) + ' наука → +' + Math.round(CONFIG.YLD.STEP * 100) + '% ёмкости (' + Math.floor(foodCap) + ' → ' + Math.floor(foodCap * (1 + CONFIG.YLD.STEP)) + ')' });
}
