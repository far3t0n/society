# REFACTOR: магическое 2 в fmtTick (ui.js) (приоритет 2)

## Зачем
`fmtTick(n)` (ui.js:36): `n.toFixed(2)` — магическая 2. CODING_RULES 10: константы в config.js.
Соседние форматтеры уже на константах: `fmtMult` → CONFIG.UI.DECIMALS_MULT,
`game.js` log → CONFIG.UI.DECIMALS_NET. fmtTick — единственный магический toFixed.
В тестах тоже дубль: refactored.js:39 `(1 + 2 * 0.01).toFixed(2)` — хардкод.

## Что сделать
1. `config.js` UI: `DECIMALS_TICK: 2` (рядом с DECIMALS_MULT).
2. `fmtTick`: `n.toFixed(CONFIG.UI.DECIMALS_TICK)`.
3. layout.js: добавить assert `ui.js — 0 .toFixed(2)` (fmtTick на константе) —
   как v11.64-assert для core/buttons/prestige.
4. refactored.js:39 → `API.fmtMult(1 + 2 * 0.01)` (единая точка, не дубль формулы).

## Тесты
- fmt_ui.js: `fmtTick: 17.5 → "17.50"` (уже есть, поведение 1:1)
- layout.js: новый assert (см. выше)
