# Task 121: config-magic-1.0

## Цель
Вынести магическое число `1.0` из state.js:110 в CONFIG (единая точка для констант).

## Контекст
- state.js:110: `return 1.0 + state.literacyLevel * CONFIG.LIT.STEP;`
- 1.0 — базовый множитель эффективности (до грамотности)
- AUDIT: единственное реальное магическое число вне config.js

## Шаги
1. [ ] Прочитать state.js:110 — понять контекст (efficiency calculation)
2. [ ] Добавить в CONFIG: `EFFICIENCY.BASE: 1.0` (или аналогично)
3. [ ] Заменить `1.0` на `CONFIG.EFFICIENCY.BASE` в state.js
4. [ ] Запустить тесты: `node js/tests/run-all.js` — все PASS

## Критерии
- Магическое число вынесено в CONFIG
- Тесты PASS

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 01:15
