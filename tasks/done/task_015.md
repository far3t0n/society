# Task 015: test-scicelpercap-boundary

## Цель
Создать js/tests/scicelpercap_boundary.js — boundary-тесты CONFIG.SCI.PER_CAP (B1-B12):
- B1-B4: проверка типа и значения PER_CAP (number, >0, <1, ==0.01)
- B5-B8: scienceRate() с разными PER_CAP (0, 1, 0.5, 0.001)
- B9-B12: monotonicity — rate_02 > rate_01, rate_10 > rate_05 и т.д.

Файл: js/tests/scicelpercap_boundary.js
Задача из: tasks/test-scicelpercap-boundary.md

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Написать B1-B4 (PER_CAP type/value)
2. [ ] Написать B5-B8 (scienceRate с разными PER_CAP)
3. [ ] Написать B9-B12 (monotonicity)
4. [ ] Добавить в run-all.js
5. [ ] Запустить tests

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-08 16:12
