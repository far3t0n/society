# test-cores-throw

**Приоритет:** 3 (тесты — CODING_RULES 4)

## Проблема
Core-функции (renderCorePeople, renderCoreScience, renderCoreEquipment) — 0 unit-тестов
на базовые значения (people, labor, labor-days, science, stickTicks).
Только Δ-тесты (v11.14) и throw-тесты.

## Что делать
1. +4 unit-теста в js/tests/refactored.js:
   - renderCorePeople: people → state.people
   - renderCorePeople: labor → getLaborEff().toFixed(2)
   - renderCoreScience: science → Math.floor(state.science)
   - renderCoreEquipment: stickTicks → eqPct + '%'
2. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+4).
