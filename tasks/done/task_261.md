# Task 261: docs-architecture-test-count-sync

## Цель
architecture.md header test count stale: 6412 PASS → real 6431 PASS (after tasks 258-260)

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Обновить architecture.md line 8: 6412 → 6431
2. [ ] Верифицировать: node js/tests/run-all.js | tail -1 == 6431 PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 11:22
