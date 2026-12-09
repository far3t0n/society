# Task 123: test-fmttick-boundary

## Цель
Добавить boundary-тесты для fmtTick (0, -0, Infinity, NaN, float64 edge)

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Изучить существующие тесты fmtTick (js/tests/test_fmtTick*.js)
2. [ ] Добавить edge-случаи: 0, -0, Infinity, -Infinity, NaN
3. [ ] Float64 precision: 0.1+0.2, Number.MAX_SAFE_INTEGER
4. [ ] Проверить EPSILON contract: |n % 1| > EPSILON
5. [ ] Все новые тесты PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 01:15
