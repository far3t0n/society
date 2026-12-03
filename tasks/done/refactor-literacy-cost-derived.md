# Refactor: literacyCost → derived (actions.js)

## Проблема
`state.literacyCost` — единственный cost, хранящийся в state (state.js:8).
Yield/territory costs вычисляются из уровня: `yieldCost(level)`, `territoryCost(level)`.
Literacy cost мутируется: `state.literacyCost *= CONFIG.LIT.COST_MULT` (actions.js:23).
Нарушение CODING_RULES 3: одна формула = одно место.

## Решение
1. Добавить `BASE_COST: 1` в `CONFIG.LIT` (config.js) — как у TERR/YLD
2. Создать `literacyCost(level)` в actions.js: `CONFIG.LIT.BASE_COST * Math.pow(CONFIG.LIT.COST_MULT, level)`
3. Убрать `literacyCost` из DEFAULT_STATE (state.js:8)
4. Заменить все `state.literacyCost` → `literacyCost(state.literacyLevel)`:
   - actions.js:21,23 (buyLiteracy)
   - buttons.js:40,41 (costVal, costText)
   - progress.js:15 (nextTarget)
5. Убрать `literacyCost` из sanitizeState whitelist (state.js)
6. Обновить тесты:
   - actions.js:47 — cost 1 → 10 (×10) через literacyCost(0)/literacyCost(1)
   - layout.js:135 — обновить (BASE_COST теперь в CONFIG.LIT)
   - layout.js:382 — fmtFloor(literacyCost(...))
   - state_save.js:102,106 — убрать literacyCost из Infinity-теста
   - sim.js:98,114,165 — убрать literacyCost из state
   - math.js:121-139 — убрать literacyCost из setState
   - refactored.js:210-262 — literacyCost(level) вместо state.literacyCost
   - costcurve_boundary.js — добавить literacyCost T1-T5 (как yield/territory)

## Критерии
- [ ] CONFIG.LIT.BASE_COST = 1
- [ ] literacyCost(level) в actions.js
- [ ] state.literacyCost удалён
- [ ] Все state.literacyCost → literacyCost(state.literacyLevel)
- [ ] sanitizeState без literacyCost
- [ ] node js/tests/run-all.js → ALL PASS
- [ ] costcurve_boundary: +literacyCost T1-T5
