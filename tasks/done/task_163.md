# Task 163: docs-changelog-phantom-and-missing

## Цель
architecture.md changelog: remove phantom v12.551 (never existed in config.js — commit ac3be08 message was wrong, actual bump was 549→550), add 4 missing real versions: v12.529 (task 088), v12.542 (task 111), v12.560 (task 147), v12.565 (task 152). Verify each against git log -S before adding.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Verify v12.551 is phantom: git log -S "v12.551" -- js/config.js returns empty
2. [ ] Remove v12.551 entry from architecture.md changelog
3. [ ] Add v12.529 entry (task 088: getCachedSliderRoot boundary tests)
4. [ ] Add v12.542 entry (task 111: research-log-rotation)
5. [ ] Add v12.560 entry (task 147: fix-python-tests-task-manager)
6. [ ] Add v12.565 entry (task 152: check_long_functions single point)
7. [ ] Run tests: node js/tests/run-all.js
8. [ ] Git commit + push

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 04:00
