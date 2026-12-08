# Task 025: optimize-tickcycle-dasharray-config

## Цель
Магическое число 565 (длина окружности дуги часов) захардкожено в 3 местах js/tick-cycle.js (initTickCycle:42, resetTickCycle:57) + index.html (stroke-dasharray="565"). CODING_RULES 10: нет магических чисел — константа в CONFIG (единая точка).

## Контекст
- Файлы: js/config.js, js/tick-cycle.js, index.html (stroke-dasharray — НЕ менять, только JS)
- Поведение 1:1: значение 565 остаётся тем же, меняется только источник (CONFIG.TICK_CYCLE.DASH_LEN)
- Тесты: js/tests/tick_cycle_boundary.js, tickcycle_functions_boundary.js (проверить, не захардкожен ли 565 в ожидании)

## Шаги
1. [ ] Добавить CONFIG.TICK_CYCLE.DASH_LEN = 565 в js/config.js (рядом с TICK_MS)
2. [ ] js/tick-cycle.js: заменить literals '565' на String(CONFIG.TICK_CYCLE.DASH_LEN)
3. [ ] Boundary-тест: DASH_LEN === 565 (регрессия значения) + initTickCycle/resetTickCycle используют CONFIG
4. [ ] node js/tests/run-all.js → ALL PASS

## Критерии
- Тесты PASS
- Нет literals 565 в js/tick-cycle.js

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 16:40