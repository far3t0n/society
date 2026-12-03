# REFACTOR: fmtFloor — единая точка Math.floor-форматирования (приоритет 2)

## Зачем
6 мест `Math.floor` в UI-форматировании (не математика, только display):
- buttons.js:41 `Math.floor(state.literacyCost)`
- buttons.js:46 `Math.floor(territoryCost(...))`, `Math.floor(foodCap)` ×2
- buttons.js:51 `Math.floor(yieldCost(...))`, `Math.floor(foodCap)` ×2
- buttons.js:71-72 `Math.floor(state.runSci)` ×2
- hint.js:9 `Math.floor(state.people)`, `Math.floor(foodCap)`
- ui.js:112 `Math.floor(state.people)`, `Math.floor(foodCap)`
- core.js:37 `Math.floor(state.science)`
- tickdelta.js:97 `Math.floor(state.science)`

Паттерн v12.40 (fmtNet): .toFixed → formatters.js. Math.floor — то же:
один форматтер = одна точка (CODING_RULES 3/8).

## Что сделать
- `formatters.js`: `fmtFloor(n)` = `String(Math.floor(n))` (одна строка)
- 6 файлов: `Math.floor(x)` в display-контексте → `fmtFloor(x)`
- НЕ трогать Math.floor в математике (game.js kill/clamp, prestige.js N,
  sliders.js split, progress.js pct) — только display

## Acceptance
- node js/tests/run-all.js → ALL PASS
- +2-3 layout-теста (fmtFloor существует, buttons.js использует)
