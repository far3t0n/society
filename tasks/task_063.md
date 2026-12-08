# Task 063: test-integration-game-cycle

## Цель
Создать integration-тесты полного игрового цикла: gameTick → render → save → load. Сейчас есть только unit/boundary тесты.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать js/tests/integration_game_cycle.js
2. [ ] Тест 1: 10 тиков подряд, проверить инварианты (people >= 0, food >= 0)
3. [ ] Тест 2: save после 5 тиков, load, продолжить — состояние совпадает
4. [ ] Тест 3: повреждённый save → fallback на DEFAULT_STATE
5. [ ] Добавить в run-all.js, запустить тесты

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-08 22:01
