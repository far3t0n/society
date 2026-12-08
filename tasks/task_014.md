# Task 014: docs-architecture-sync-v12.494

## Цель
Sync architecture.md с текущим состоянием репо. architecture.md заявляет v12.485 / 303 tests / 5768 PASS / дата 2026-12-08; реально: config.js v12.494, 304 test-файла (303 в run-all + smoke), 5831 PASS. Обновить: VERSION (v12.494), число test-файлов, PASS-счётчик (node js/tests/run-all.js), 'Последнее обновление', секция 'История версионирования' (добавить строки v12.486-v12.494: DASH_LEN config, tdrows-table, deltaObject, blNums classifyValue, foodWorkers/foodLabor, computeFoodDeficit, scienceRate priests, applyGrowth cap-check, cleanup orphans). Только docs — код не трогать.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Запустить node js/tests/run-all.js, зафиксировать PASS-счётчик
2. [ ] Обновить architecture.md: VERSION, tests, PASS, дата
3. [ ] Добавить в 'История версионирования' строки v12.486-v12.494
4. [ ] git commit + deploy (docs-only, без browser check)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-08 19:27
