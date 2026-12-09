# Task 258: test-tickdelta-tdrows-coverage

## Цель
TD_ROWS has 6 rows but tests only cover 4 directly (tick, produced, consumption, net). Missing: sci (with rate), people. Add boundary tests for tdDeltaCell with sci and people rows.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] ['Read js/tickdelta-render.js TD_ROWS definition', 'Check existing tests in js/tests/ for tickdelta coverage', 'Add test_tickdelta_sci_row_boundary.js for sci row (bar, rate)', 'Add test_tickdelta_people_row_boundary.js for people row', 'Verify all new tests in run-all.js', 'Run tests: node js/tests/run-all.js']

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 11:12
