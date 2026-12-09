# Task 092: remove-dead-tddeltaCellCacheTest

## Цель
js/tickdelta.js:35-85 — функция tddeltaCellCacheTest() (50 строк) мертва: нигде не вызывается (prod code, tests, index.html). Дублирует js/tests/tddelta_cell_cache_boundary.js (C1-C4, живой тест). Удалить мёртвый код (CODING_RULES 11).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] grep: 0 вызовов tddeltaCellCacheTest
2. [ ] удалить функцию из js/tickdelta.js
3. [ ] run-all.js PASS
4. [ ] version bump + commit

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-08 23:40
