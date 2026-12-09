// v12.421 (refactor-buttons-dom-cache): DOM-кэш для renderUpgradeBtn
// renderUpgradeButtons вызывается каждый тик, но 6 id (btn+cost) статичны в index.html.
// Кэш уменьшает DOM-операции (паттерн v12.400 formatters.js / v12.404 main.js).
const buttonsDomCache = {};

function getCachedButtonsEl(id) {
    if (!(id in buttonsDomCache)) {
        buttonsDomCache[id] = document.getElementById(id);
    }
    return buttonsDomCache[id];
}

function invalidateButtonsDomCache() {
    for (const k of Object.keys(buttonsDomCache)) delete buttonsDomCache[k];
}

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
// v12.511 (task 062): renderUpgradeBtn разбит на buildUpgradeBtnHtml + applyUpgradeBtnState (CODING_RULES 2)
function buildUpgradeBtnHtml(btnId, maxed, cost) {
    const btn = getCachedButtonsEl(btnId);
    if (!btn) throw new Error('renderUpgradeBtn: нет #' + btnId);
    return btn;
}

function applyUpgradeBtnState(btn, costId, maxed, maxedText, cost, txt) {
    const costEl = getCachedButtonsEl(costId);
    if (!costEl) throw new Error('renderUpgradeBtn: нет #' + costId);
    if (maxed) {
        markMaxed(btn, costEl, maxedText);
    } else {
        btn.disabled = state.science < cost;
        costEl.textContent = txt;
    }
}

function renderUpgradeBtn(btnId, costId, maxed, maxedText, cost, txt) {
    // v12.421: DOM-кэш (getElementById → getCachedButtonsEl, id статичны)
    const btn = buildUpgradeBtnHtml(btnId, maxed, cost);
    applyUpgradeBtnState(btn, costId, maxed, maxedText, cost, txt);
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
      maxedText: () => 'максимальный уровень (+' + Math.round(CONFIG.YLD.MAX_LEVEL * CONFIG.YLD.STEP * CONFIG.UI.PERCENT) + '% ёмкости)',
      costVal: () => yieldCost(state.yieldLevel),
      costText: (foodCap) => fmtFloor(yieldCost(state.yieldLevel)) + ' наука → +' + Math.round(CONFIG.YLD.STEP * CONFIG.UI.PERCENT) + '% ёмкости (' + fmtFloor(foodCap) + ' → ' + fmtFloor(foodCap * (1 + CONFIG.YLD.STEP)) + ')' },
];

// v11.96: общий рендер upgrade-кнопок из таблицы UPGRADES (prestige отдельно — иная логика)
function renderUpgradeButtons(foodCap) {
    for (const u of UPGRADES) {
        renderUpgradeBtn(u.btn, u.costId, u.maxed(), u.maxedText(),
            u.costVal(), u.costText(foodCap));
    }
}
