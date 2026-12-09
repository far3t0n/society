# Task 259: test-tickdelta-people-row

## Цель
people row (TD_ROWS[5]) lacks dedicated v-cell tests in tickrowval/tddeltarow boundary. Add: tdDeltaRow people v-cell (fmtTick, signed=false), Δ-cell (pos/neg/zero), noTick behavior. Complement existing sci/tick/produced/consumption/net coverage.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] ['Read js/tickdelta-render.js TD_ROWS people row definition', 'Read js/tests/tickrowval_boundary.js and tddeltarow_boundary.js for patterns', 'Add tests for tdDeltaRow people row: v-cell fmtTick, Δ-cell pos/neg/zero, noTick', 'Verify tests in run-all.js', 'Run: node js/tests/run-all.js']

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 11:12
