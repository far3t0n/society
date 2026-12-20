# API Reference

Экспортируемые функции из production JS файлов.
Обновлено: 2026-12-20
Всего модулей с экспортами: 23
Всего экспортируемых функций: 169

---


## js/actions.js

### `confirmAction`
- **Расположение:** js/actions.js:8
- **Сигнатура:** `function confirmAction(message)`

### `resetConfirmText`
- **Расположение:** js/actions.js:18
- **Сигнатура:** `function resetConfirmText()`

### `payScience`
- **Расположение:** js/actions.js:22
- **Сигнатура:** `function payScience(cost, apply)`

### `sciCost`
- **Расположение:** js/actions.js:33
- **Сигнатура:** `function sciCost(base, mult, level)`

### `literacyCost`
- **Расположение:** js/actions.js:39
- **Сигнатура:** `function literacyCost(level)`

### `buyLiteracy`
- **Расположение:** js/actions.js:43
- **Сигнатура:** `function buyLiteracy()`


## js/buttons.js

### `getCachedButtonsEl`
- **Расположение:** js/buttons.js:6
- **Сигнатура:** `function getCachedButtonsEl(id)`

### `invalidateButtonsDomCache`
- **Расположение:** js/buttons.js:13
- **Сигнатура:** `function invalidateButtonsDomCache()`

### `renderButtons`
- **Расположение:** js/buttons.js:21
- **Сигнатура:** `function renderButtons(foodCap)`

### `markMaxed`
- **Расположение:** js/buttons.js:28
- **Сигнатура:** `function markMaxed(btn, costEl, text)`

### `buildUpgradeBtnHtml`
- **Расположение:** js/buttons.js:38
- **Сигнатура:** `function buildUpgradeBtnHtml(btnId, maxed, cost)`

### `applyUpgradeBtnState`
- **Расположение:** js/buttons.js:44
- **Сигнатура:** `function applyUpgradeBtnState(btn, costId, maxed, maxedText, cost, txt)`

### `renderUpgradeBtn`
- **Расположение:** js/buttons.js:55
- **Сигнатура:** `function renderUpgradeBtn(btnId, costId, maxed, maxedText, cost, txt)`

### `renderUpgradeButtons`
- **Расположение:** js/buttons.js:83
- **Сигнатура:** `function renderUpgradeButtons(foodCap)`


## js/config.js

**Примечание:** Модуль экспортирует объект-конфигурацию CONFIG (все константы баланса игры).

### `CONFIG`
- **Расположение:** js/config.js:3
- **Сигнатура:** `const CONFIG = {...}`
- **Примечание:** Объект-конфигурация. Все константы баланса. Экспортируется как глобальная переменная.


## js/core.js

### `renderCore`
- **Расположение:** js/core.js:5
- **Сигнатура:** `function renderCore(food, noTick, d, stickCons)`

### `coreEls`
- **Расположение:** js/core.js:26
- **Сигнатура:** `function coreEls()`

### `coreEl`
- **Расположение:** js/core.js:37
- **Сигнатура:** `function coreEl(key, fnName)`

### `renderCorePeople`
- **Расположение:** js/core.js:45
- **Сигнатура:** `function renderCorePeople(noTick, d)`

### `invalidateCoreEls`
- **Расположение:** js/core.js:53
- **Сигнатура:** `function invalidateCoreEls()`

### `renderCoreResources`
- **Расположение:** js/core.js:59
- **Сигнатура:** `function renderCoreResources(food, noTick, stickCons)`

### `renderCoreScience`
- **Расположение:** js/core.js:66
- **Сигнатура:** `function renderCoreScience()`

### `renderCoreEquipment`
- **Расположение:** js/core.js:74
- **Сигнатура:** `function renderCoreEquipment(stickCons)`

### `renderCoreMeta`
- **Расположение:** js/core.js:86
- **Сигнатура:** `function renderCoreMeta(noTick)`

### `renderCoreTick`
- **Расположение:** js/core.js:95
- **Сигнатура:** `function renderCoreTick(noTick)`

### `setTitle`
- **Расположение:** js/core.js:103
- **Сигнатура:** `function setTitle(txt)`

### `renderCoreVersion`
- **Расположение:** js/core.js:109
- **Сигнатура:** `function renderCoreVersion()`


## js/foodcap.js

### `yieldCost`
- **Расположение:** js/foodcap.js:7
- **Сигнатура:** `function yieldCost(level)`

### `territoryCapSlots`
- **Расположение:** js/foodcap.js:13
- **Сигнатура:** `function territoryCapSlots(level)`

### `foodCapSlots`
- **Расположение:** js/foodcap.js:25
- **Сигнатура:** `function foodCapSlots()`

### `buyYield`
- **Расположение:** js/foodcap.js:35
- **Сигнатура:** `function buyYield()`


## js/formatters.js

### `fmtTickFractional`
- **Расположение:** js/formatters.js:5
- **Сигнатура:** `function fmtTickFractional(n)`

### `fmtTickInteger`
- **Расположение:** js/formatters.js:6
- **Сигнатура:** `function fmtTickInteger(n)`

### `fmtTickIsFractional`
- **Расположение:** js/formatters.js:7
- **Сигнатура:** `function fmtTickIsFractional(n)`

### `fmtTick`
- **Расположение:** js/formatters.js:8
- **Сигнатура:** `function fmtTick(n)`

### `fmtSigned`
- **Расположение:** js/formatters.js:10
- **Сигнатура:** `function fmtSigned(n)`

### `fmtMult`
- **Расположение:** js/formatters.js:12
- **Сигнатура:** `function fmtMult(n)`

### `fmtNet`
- **Расположение:** js/formatters.js:14
- **Сигнатура:** `function fmtNet(n)`

### `fmtFloor`
- **Расположение:** js/formatters.js:16
- **Сигнатура:** `function fmtFloor(n)`

### `getCachedEl`
- **Расположение:** js/formatters.js:27
- **Сигнатура:** `function getCachedEl(id)`

### `invalidateDomCache`
- **Расположение:** js/formatters.js:35
- **Сигнатура:** `function invalidateDomCache()`


## js/game.js

### `gameTick`
- **Расположение:** js/game.js:10
- **Сигнатура:** `function gameTick()`

### `tickFood`
- **Расположение:** js/game.js:24
- **Сигнатура:** `function tickFood()`

### `tickScience`
- **Расположение:** js/game.js:30
- **Сигнатура:** `function tickScience()`

### `clampRoles`
- **Расположение:** js/game.js:44
- **Сигнатура:** `function clampRoles()`

### `scaleRolesDown`
- **Расположение:** js/game.js:52
- **Сигнатура:** `function scaleRolesDown()`

### `killDeficit`
- **Расположение:** js/game.js:67
- **Сигнатура:** `function killDeficit(food)`

### `distributeKill`
- **Расположение:** js/game.js:87
- **Сигнатура:** `function distributeKill(kill)`

### `growthPerTick`
- **Расположение:** js/game.js:102
- **Сигнатура:** `function growthPerTick(net)`

### `applyGrowth`
- **Расположение:** js/game.js:108
- **Сигнатура:** `function applyGrowth(food)`


## js/hint.js

### `hintEl`
- **Расположение:** js/hint.js:6
- **Сигнатура:** `function hintEl(id)`

### `invalidateHintEls`
- **Расположение:** js/hint.js:13
- **Сигнатура:** `function invalidateHintEls()`

### `hintMaxedAll`
- **Расположение:** js/hint.js:17
- **Сигнатура:** `function hintMaxedAll()`

### `hintCapReached`
- **Расположение:** js/hint.js:21
- **Сигнатура:** `function hintCapReached(foodCap)`

### `hintReady`
- **Расположение:** js/hint.js:26
- **Сигнатура:** `function hintReady(next)`

### `renderHint`
- **Расположение:** js/hint.js:32
- **Сигнатура:** `function renderHint(foodCap)`


## js/main.js

### `getCachedMainEl`
- **Расположение:** js/main.js:12
- **Сигнатура:** `function getCachedMainEl(id)`

### `invalidateMainDomCache`
- **Расположение:** js/main.js:19
- **Сигнатура:** `function invalidateMainDomCache()`

### `tdRowListCache`
- **Расположение:** js/main.js:27
- **Сигнатура:** `function tdRowListCache()`

### `pulse`
- **Расположение:** js/main.js:35
- **Сигнатура:** `function pulse(el, cls)`

### `pulseId`
- **Расположение:** js/main.js:43
- **Сигнатура:** `function pulseId(id, cls)`

### `flashTickPanel`
- **Расположение:** js/main.js:49
- **Сигнатура:** `function flashTickPanel()`

### `flashTickPanelRows`
- **Расположение:** js/main.js:60
- **Сигнатура:** `function flashTickPanelRows()`

### `flashTickPanelDeltas`
- **Расположение:** js/main.js:67
- **Сигнатура:** `function flashTickPanelDeltas()`

### `flashExternals`
- **Расположение:** js/main.js:86
- **Сигнатура:** `function flashExternals()`

### `flashTickBar`
- **Расположение:** js/main.js:96
- **Сигнатура:** `function flashTickBar()`

### `tickFlash`
- **Расположение:** js/main.js:111
- **Сигнатура:** `function tickFlash()`


## js/prestige.js

### `clampPrestige`
- **Расположение:** js/prestige.js:20
- **Сигнатура:** `function clampPrestige(n)`

### `prestigeN`
- **Расположение:** js/prestige.js:25
- **Сигнатура:** `function prestigeN(runSci)`

### `prestigeMult`
- **Расположение:** js/prestige.js:30
- **Сигнатура:** `function prestigeMult()`

### `doPrestige`
- **Расположение:** js/prestige.js:36
- **Сигнатура:** `function doPrestige()`


## js/progress.js

### `nextTarget`
- **Расположение:** js/progress.js:12
- **Сигнатура:** `function nextTarget()`

### `progressEl`
- **Расположение:** js/progress.js:33
- **Сигнатура:** `function progressEl(key)`

### `invalidateProgressEls`
- **Расположение:** js/progress.js:40
- **Сигнатура:** `function invalidateProgressEls()`

### `renderProgress`
- **Расположение:** js/progress.js:44
- **Сигнатура:** `function renderProgress()`


## js/slider-cache.js

### `sliderEls`
- **Расположение:** js/slider-cache.js:16
- **Сигнатура:** `function sliderEls()`

### `getCachedSliderRoot`
- **Расположение:** js/slider-cache.js:33
- **Сигнатура:** `function getCachedSliderRoot()`

### `invalidateSliderRootCache`
- **Расположение:** js/slider-cache.js:43
- **Сигнатура:** `function invalidateSliderRootCache()`

### `sliderLabelEl`
- **Расположение:** js/slider-cache.js:48
- **Сигнатура:** `function sliderLabelEl(w)`

### `sliderBtnEl`
- **Расположение:** js/slider-cache.js:54
- **Сигнатура:** `function sliderBtnEl(id)`

### `invalidateSliderEls`
- **Расположение:** js/slider-cache.js:60
- **Сигнатура:** `function invalidateSliderEls()`


## js/slider-input.js

### `computeFoodDeficit`
- **Расположение:** js/slider-input.js:9
- **Сигнатура:** `function computeFoodDeficit(food)`

### `laborTotal`
- **Расположение:** js/slider-input.js:13
- **Сигнатура:** `function laborTotal()`

### `sliderFields`
- **Расположение:** js/slider-input.js:17
- **Сигнатура:** `function sliderFields(which)`

### `clampSliderValue`
- **Расположение:** js/slider-input.js:22
- **Сигнатура:** `function clampSliderValue(value, labor)`

### `clampRoleValue`
- **Расположение:** js/slider-input.js:28
- **Сигнатура:** `function clampRoleValue(value, labor, otherValue, role)`

### `unpinAndSetFood`
- **Расположение:** js/slider-input.js:36
- **Сигнатура:** `function unpinAndSetFood(value, labor)`

### `isPinned`
- **Расположение:** js/slider-input.js:42
- **Сигнатура:** `function isPinned()`

### `setFoodSlider`
- **Расположение:** js/slider-input.js:46
- **Сигнатура:** `function setFoodSlider(value, labor, pinned)`

### `setRoleSlider`
- **Расположение:** js/slider-input.js:51
- **Сигнатура:** `function setRoleSlider(which, value, labor, pinned)`

### `setSlider`
- **Расположение:** js/slider-input.js:61
- **Сигнатура:** `function setSlider(which, value)`

### `pinFood`
- **Расположение:** js/slider-input.js:72
- **Сигнатура:** `function pinFood()`

### `splitRestLabor`
- **Расположение:** js/slider-input.js:79
- **Сигнатура:** `function splitRestLabor(labor)`

### `foodVal`
- **Расположение:** js/slider-input.js:86
- **Сигнатура:** `function foodVal()`

### `unpinFood`
- **Расположение:** js/slider-input.js:92
- **Сигнатура:** `function unpinFood()`

### `destroySliders`
- **Расположение:** js/slider-input.js:102
- **Сигнатура:** `function destroySliders()`

### `bindSliderListeners`
- **Расположение:** js/slider-input.js:111
- **Сигнатура:** `function bindSliderListeners()`

### `bindWorkerSlider`
- **Расположение:** js/slider-input.js:121
- **Сигнатура:** `function bindWorkerSlider({ inp, up, dn }, w)`

### `initSliders`
- **Расположение:** js/slider-input.js:132
- **Сигнатура:** `function initSliders(el)`


## js/slider-render.js

### `sliderRowHtml`
- **Расположение:** js/slider-render.js:17
- **Сигнатура:** `function sliderRowHtml(w)`

### `sliderMaxOther`
- **Расположение:** js/slider-render.js:29
- **Сигнатура:** `function sliderMaxOther(maxOther, other)`

### `woodWorkersMax`
- **Расположение:** js/slider-render.js:35
- **Сигнатура:** `function woodWorkersMax()`

### `syncSlider`
- **Расположение:** js/slider-render.js:42
- **Сигнатура:** `function syncSlider(w, val, max, pinnedMark)`

### `sliderFoodMax`
- **Расположение:** js/slider-render.js:54
- **Сигнатура:** `function sliderFoodMax(labor)`

### `sliderFoodVal`
- **Расположение:** js/slider-render.js:64
- **Сигнатура:** `function sliderFoodVal(pinned, labor, foodMax)`

### `sliderSpecs`
- **Расположение:** js/slider-render.js:75
- **Сигнатура:** `function sliderSpecs()`

### `otherSliderSpec`
- **Расположение:** js/slider-render.js:93
- **Сигнатура:** `function otherSliderSpec(maxOther, ww, pr)`

### `syncSliderMaxVals`
- **Расположение:** js/slider-render.js:100
- **Сигнатура:** `function syncSliderMaxVals()`

### `syncSliderBtns`
- **Расположение:** js/slider-render.js:107
- **Сигнатура:** `function syncSliderBtns()`

### `ensureSliderRoot`
- **Расположение:** js/slider-render.js:118
- **Сигнатура:** `function ensureSliderRoot()`

### `renderSliders`
- **Расположение:** js/slider-render.js:126
- **Сигнатура:** `function renderSliders()`


## js/state.js

### `logMsg`
- **Расположение:** js/state.js:21
- **Сигнатура:** `function logMsg(msg)`

### `sanitizeState`
- **Расположение:** js/state.js:29
- **Сигнатура:** `function sanitizeState(parsed)`

### `setState`
- **Расположение:** js/state.js:40
- **Сигнатура:** `function setState(newState)`

### `loadState`
- **Расположение:** js/state.js:44
- **Сигнатура:** `function loadState()`

### `saveState`
- **Расположение:** js/state.js:56
- **Сигнатура:** `function saveState()`

### `confirmReset`
- **Расположение:** js/state.js:67
- **Сигнатура:** `function confirmReset()`

### `resetState`
- **Расположение:** js/state.js:75
- **Сигнатура:** `function resetState(preservePrestige)`

### `applyReset`
- **Расположение:** js/state.js:89
- **Сигнатура:** `function applyReset()`

### `resetGame`
- **Расположение:** js/state.js:93
- **Сигнатура:** `function resetGame()`

### `scienceRate`
- **Расположение:** js/state.js:106
- **Сигнатура:** `function scienceRate()`

### `getLaborEff`
- **Расположение:** js/state.js:112
- **Сигнатура:** `function getLaborEff()`

### `computeFood`
- **Расположение:** js/state.js:128
- **Сигнатура:** `function computeFood()`

### `computeFoodProduction`
- **Расположение:** js/state.js:145
- **Сигнатура:** `function computeFoodProduction(eff, cap)`

### `foodLabor`
- **Расположение:** js/state.js:152
- **Сигнатура:** `function foodLabor()`

### `computeFoodConsumption`
- **Расположение:** js/state.js:157
- **Сигнатура:** `function computeFoodConsumption()`

### `resetLastTick`
- **Расположение:** js/state.js:173
- **Сигнатура:** `function resetLastTick()`


## js/stick.js

### `stickProduction`
- **Расположение:** js/stick.js:11
- **Сигнатура:** `function stickProduction()`

### `stickConsumption`
- **Расположение:** js/stick.js:15
- **Сигнатура:** `function stickConsumption()`

### `stickBonusLabor`
- **Расположение:** js/stick.js:19
- **Сигнатура:** `function stickBonusLabor()`


## js/territory.js

### `territoryCost`
- **Расположение:** js/territory.js:5
- **Сигнатура:** `function territoryCost(level)`

### `expandTerritory`
- **Расположение:** js/territory.js:9
- **Сигнатура:** `function expandTerritory()`


## js/tick-cycle.js

### `getCycleEl`
- **Расположение:** js/tick-cycle.js:21
- **Сигнатура:** `function getCycleEl(id)`

### `invalidateTickCycleCache`
- **Расположение:** js/tick-cycle.js:29
- **Сигнатура:** `function invalidateTickCycleCache()`

### `initTickCycle`
- **Расположение:** js/tick-cycle.js:36
- **Сигнатура:** `function initTickCycle()`

### `resetCycleAnim`
- **Расположение:** js/tick-cycle.js:52
- **Сигнатура:** `function resetCycleAnim(paint, hand, state)`

### `resetCycleStyle`
- **Расположение:** js/tick-cycle.js:57
- **Сигнатура:** `function resetCycleStyle(paint, hand)`

### `resetTickCycle`
- **Расположение:** js/tick-cycle.js:62
- **Сигнатура:** `function resetTickCycle()`


## js/tickdelta-cache.js

### `invalidateTickDeltaCellCache`
- **Расположение:** js/tickdelta-cache.js:6
- **Сигнатура:** `function invalidateTickDeltaCellCache()`

### `tdDeltaEl`
- **Расположение:** js/tickdelta-cache.js:9
- **Сигнатура:** `function tdDeltaEl(id)`

### `tickPanelEl`
- **Расположение:** js/tickdelta-cache.js:16
- **Сигнатура:** `function tickPanelEl()`

### `invalidateTickPanelCache`
- **Расположение:** js/tickdelta-cache.js:22
- **Сигнатура:** `function invalidateTickPanelCache()`

### `getCachedBarEl`
- **Расположение:** js/tickdelta-cache.js:28
- **Сигнатура:** `function getCachedBarEl(rowId)`

### `invalidateTickDeltaBarsCache`
- **Расположение:** js/tickdelta-cache.js:35
- **Сигнатура:** `function invalidateTickDeltaBarsCache()`

### `tdRowEl`
- **Расположение:** js/tickdelta-cache.js:41
- **Сигнатура:** `function tdRowEl(cls)`

### `invalidateTickDeltaPanelCache`
- **Расположение:** js/tickdelta-cache.js:48
- **Сигнатура:** `function invalidateTickDeltaPanelCache()`


## js/tickdelta-core.js

### `classifyValue`
- **Расположение:** js/tickdelta-core.js:5
- **Сигнатура:** `function classifyValue(v, emptyForZero)`

### `deltaCls`
- **Расположение:** js/tickdelta-core.js:12
- **Сигнатура:** `function deltaCls(v)`

### `tickMovement`
- **Расположение:** js/tickdelta-core.js:17
- **Сигнатура:** `function tickMovement(net, d)`

### `tdRowCls`
- **Расположение:** js/tickdelta-core.js:22
- **Сигнатура:** `function tdRowCls(cls, v)`

### `rowVal`
- **Расположение:** js/tickdelta-core.js:36
- **Сигнатура:** `function rowVal(row, food, d, noTick)`


## js/tickdelta-render.js

### `tdDeltaCell`
- **Расположение:** js/tickdelta-render.js:5
- **Сигнатура:** `function tdDeltaCell(id, v, eps, posOnly, baseCls, noTick)`

### `renderTickDelta`
- **Расположение:** js/tickdelta-render.js:16
- **Сигнатура:** `function renderTickDelta(food, d, noTick)`

### `tdDeltaRow`
- **Расположение:** js/tickdelta-render.js:39
- **Сигнатура:** `function tdDeltaRow(row, ctx, v, dv, noTick)`

### `tdDeltaRows`
- **Расположение:** js/tickdelta-render.js:46
- **Сигнатура:** `function tdDeltaRows(food, d, noTick)`

### `renderTickDeltaBars`
- **Расположение:** js/tickdelta-render.js:53
- **Сигнатура:** `function renderTickDeltaBars(rowId, ctx)`

### `renderTickDeltaPanel`
- **Расположение:** js/tickdelta-render.js:68
- **Сигнатура:** `function renderTickDeltaPanel(food, d, noTick)`


## js/tickdelta.js

Фасад для совместимости (task-101). Не содержит экспортируемых функций — все функции определены в подмодулях tickdelta-core.js, tickdelta-cache.js и tickdelta-render.js, которые загружаются до этого файла. Файл оставлен как точка входа для тестов и index.html.


## js/ui.js

### `deltaObject`
- **Расположение:** js/ui.js:40
- **Сигнатура:** `function deltaObject(s, lt)`

### `updateUI`
- **Расположение:** js/ui.js:44
- **Сигнатура:** `function updateUI()`

### `uiEl`
- **Расположение:** js/ui.js:67
- **Сигнатура:** `function uiEl(id)`

### `invalidateUiCache`
- **Расположение:** js/ui.js:71
- **Сигнатура:** `function invalidateUiCache()`

### `renderBalance`
- **Расположение:** js/ui.js:75
- **Сигнатура:** `function renderBalance(food)`

### `blScale`
- **Расположение:** js/ui.js:83
- **Сигнатура:** `function blScale(food, max)`

### `blNums`
- **Расположение:** js/ui.js:94
- **Сигнатура:** `function blNums(food, max)`

### `renderLog`
- **Расположение:** js/ui.js:104
- **Сигнатура:** `function renderLog()`

### `donutEls`
- **Расположение:** js/ui.js:117
- **Сигнатура:** `function donutEls()`

### `donutFoodPct`
- **Расположение:** js/ui.js:128
- **Сигнатура:** `function donutFoodPct(foodCap)`

### `donutWoodPct`
- **Расположение:** js/ui.js:137
- **Сигнатура:** `function donutWoodPct(foodPercent, stickCons)`

### `donutGradient`
- **Расположение:** js/ui.js:143
- **Сигнатура:** `function donutGradient(foodPercent, woodPercent)`

### `renderDonut`
- **Расположение:** js/ui.js:148
- **Сигнатура:** `function renderDonut(foodCap, stickCons)`
