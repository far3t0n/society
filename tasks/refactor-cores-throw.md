# refactor-cores-throw

**Приоритет:** 1 (паттерн CODING_RULES 12 — guard-silence → throw)

## Проблема
ui.js — 5 `getElementById` без throw в core-функциях:
- `renderCorePeople`: `getElementById('people')` (line 85) — молча падает (TypeError)
- `renderCorePeople`: `getElementById('labor')` (line 94) — молча падает
- `renderCorePeople`: `getElementById('labor-days')` (line 95) — молча падает
- `renderCoreScience`: `getElementById('science')` (line 106) — молча падает
- `renderCoreEquipment`: `getElementById('stickTicks')` (line 114) — молча падает

Соседи (people-d, eq-fill, prestige, tick, version) — уже throw. Эти — аутсайдеры.

## Что делать
1. В renderCorePeople: 3× `if (!el) throw new Error('renderCorePeople: нет #' + id)`.
2. В renderCoreScience: 1× throw.
3. В renderCoreEquipment: 1× throw на stickTicks.
4. +5 тестов (throw на missing id) в js/tests/refactored.js.
5. git commit + push + deploy.

## Приёмка
- throw с именем функции (паттерн v9.3).
- node js/tests/run-all.js → ALL PASS (+5).
