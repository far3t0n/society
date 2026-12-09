# Task 229: audit-test-file-count

## Цель
architecture.md заявляет 327 test files, check_orphans показывает 324 parsed + 326 disk. Проверить фактическое число и синхронизировать docs.

## Контекст
- Файлы: architecture.md, js/tests/run-all.js, scripts/check_orphans.py
- Баг/фича: Documentation inconsistency (test count)

## Шаги
1. [ ] Посчитать реальные test files: ls js/tests/*.js | wc -l
2. [ ] Проверить registered в run-all.js: grep -o "'[^']*\.js'" | wc -l
3. [ ] Обновить architecture.md (header stats) если нужно

## Критерии
- Docs синхронизированы с reality
- Тесты PASS

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 08:50