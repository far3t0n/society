# Task 094: docs: architecture.md sync — test counts stale

## Цель
architecture.md claim: 315 test files / 5922 PASS. Reality (run-all.js): 4835 PASS, 0 FAIL; js/tests/*.js on disk: 317 files. Sync lines 7-8 (header), 67 (tests section), 96 (version history). Verify counts by running suite first.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Run node js/tests/run-all.js, capture exact PASS count
2. [ ] Count js/tests/*.js on disk vs manifest files[]
3. [ ] Update architecture.md lines 7-8 (header), 67 (tests section), 96 (version history)
4. [ ] Bump VERSION, commit + push

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 23:57
