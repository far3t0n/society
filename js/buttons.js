// v11.59 (refactor-ui-split): кнопки из ui.js (CODING_RULES 8: один файл = один модуль).
// renderButtons + 4 подфункции + markMaxed — перенос дословный, 1:1.
// Кнопки: disabled-состояния + текст цен (v0.32: целые цены, "макс" при max level)
// v7.1: renderButtons (53 строки) → 4 функции (таска refactor-buttons: 1 функция = 1 группа кнопок)
function renderButtons(foodCap) {
    renderUpgradeButtons(foodCap);
    // v12.175 (ui-remove-prestige): renderButtonsPrestige убран (кнопка удалена из index.html).
    // Бэкенд (prestige.js) — НЕ тронут (не ломает тесты 2549 PASS).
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
function renderUpgradeBtn(btnId, costId, maxed, maxedText, cost, txt) {
    const btn = document.getElementById(btnId);
    if (!btn) throw new Error('renderUpgradeBtn: нет #' + btnId);
    const costEl = document.getElementById(costId);
    if (!costEl) throw new Error('renderUpgradeBtn: нет #' + costId);
    if (maxed) {
        markMaxed(btn, costEl, maxedText);
    } else {
        btn.disabled = state.science < cost;
        costEl.textContent = txt;
    }
}

// v11.96 (refactor-buttons-upgrade-dup): 3 дубля upgrade-кнопки → таблица UPGRADES + loop.
// Каждая запись — ленивые вызываемые (state на момент render, не на момент создания массива).
// foodCap — аргумент текстов (территория/урожайность показывают старое → новое).
const UPGRADES = [
    { btn: 'btn-literacy', costId: 'literacy-cost',
      maxed: () => state.literacyLevel >= CONFIG.LIT.MAX_LEVEL,
      maxedText: () => 'максимальный уровень (+' + CONFIG.LIT.MAX_LEVEL + '% эффективности)',
      costVal: () => literacyCost(state.literacyLevel),
      costText: () => fmtFloor(literacyCost(state.literacyLevel)) + ' наука → +1% эффективности' },
    { btn: 'btn-territory', costId: 'territory-cost',
      maxed: () => state.territoryLevel >= CONFIG.TERR.MAX_LEVEL,
      maxedText: () => 'максимальный уровень (' + territoryCapSlots(CONFIG.TERR.MAX_LEVEL) + ' мест)',
      costVal: () => territoryCost(state.territoryLevel),
      costText: (foodCap) => fmtFloor(territoryCost(state.territoryLevel)) + ' наука → ' + fmtFloor(foodCap) + ' → ' + (Number(fmtFloor(foodCap)) + CONFIG.TERR.STEP) + ' мест' },
    { btn: 'btn-yield', costId: 'yield-cost',
      maxed: () => state.yieldLevel >= CONFIG.YLD.MAX_LEVEL,
      maxedText: () => 'максимальный уровень (+' + Math.round(CONFIG.YLD.MAX_LEVEL * CONFIG.YLD.STEP * 100) + '% ёмкости)',
      costVal: () => yieldCost(state.yieldLevel),
      costText: (foodCap) => fmtFloor(yieldCost(state.yieldLevel)) + ' наука → +' + Math.round(CONFIG.YLD.STEP * 100) + '% ёмкости (' + fmtFloor(foodCap) + ' → ' + fmtFloor(foodCap * (1 + CONFIG.YLD.STEP)) + ')' },
];

// v11.96: общий рендер upgrade-кнопок из таблицы UPGRADES (prestige отдельно — иная логика)
function renderUpgradeButtons(foodCap) {
    for (const u of UPGRADES) {
        renderUpgradeBtn(u.btn, u.costId, u.maxed(), u.maxedText(),
            u.costVal(), u.costText(foodCap));
    }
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
        ? fmtFloor(state.runSci) + ' за run → +' + info.n + ' (×' + fmtMult(info.currentMult) + ' → ×' + fmtMult(info.nextMult) + (info.capped ? ' (макс)' : '') + ' навсегда)'
        : fmtFloor(state.runSci) + '/' + CONFIG.PRESTIGE.SCIENCE_DIV + ' науки за run (потом)';
}
