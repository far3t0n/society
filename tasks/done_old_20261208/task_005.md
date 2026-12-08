# Task 005: population-growth-rule

## Цель
Рост населения: только если еды больше чем нужно.

Текущее: GROWTH_RATE = 0.01 (1% от surplus)
Нужно:
- Если food_stock > food_capacity -> рост
- Рост = 1% от surplus
- До cap (120 initially)

Проверить логику в applyGrowth()

## Контекст
- Файлы: js/game.js (applyGrowth, v12.494)
- Баг/фича: cap не проверялся в applyGrowth — population мог расти за foodCapSlots

## Шаги
1. [x] Прочитать js/game.js applyGrowth()
2. [x] Проверить что рост только при surplus > 0
3. [x] Проверить cap (120) — добавлен cap-check в applyGrowth (v12.494)
4. [x] Написать тесты — applygrowth_cap_check_boundary.js (18 tests PASS), обновлены 5 существующих тест-файлов

## Критерии
- Тесты PASS ✓
- Browser check (если UI)

## Статус: pending
## Приоритет: P1
## Создано: 2026-12-08 17:01
## Завершено: 2026-12-08 17:44
