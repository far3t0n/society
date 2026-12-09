# Task 063: test-integration-game-cycle

## Цель
Создать integration-тесты полного игрового цикла: gameTick → render → save → load. Сейчас есть только unit/boundary тесты.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Создать js/tests/integration_game_cycle.js (v12.512, task 063)
2. [x] Тест 1: 10 тиков подряд, проверить инварианты (people >= 0, food >= 0) (IC1)
3. [x] Тест 2: save после 5 тиков, load, продолжить — состояние совпадает (IC2)
4. [x] Тест 3: повреждённый save → fallback на DEFAULT_STATE (IC3)
5. [x] Добавить в run-all.js, запустить тесты (5862 PASS)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-08 22:01
