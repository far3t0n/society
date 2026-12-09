# Task 156: docs-sync-test-counts

## Цель
Architecture.md и CODING_RULES.md имеют устаревшие счётчики тестовых файлов. Архитектура声称324/326, реально 327 на диске. CODING_RULES声称317. Синхронизировать с фактом.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить актуальное количество test files: ls js/tests/*.js | wc -l (ожидание: 327)
2. [ ] Обновить architecture.md line 7: 326 → 327
3. [ ] Обновить architecture.md line 68: 324 → 327
4. [ ] Обновить CODING_RULES.md line 71: 317 → 327
5. [ ] Прогнать тесты: node js/tests/run-all.js (убедиться что PASS)
6. [ ] VERSION bump (minor), commit, deploy

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 03:23
