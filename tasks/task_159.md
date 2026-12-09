# Task 159: cleanup-tests-dir-stray-files

## Цель
js/tests/ содержит 3 не-тестовых файла: check_long_fns.py, find_long_fns.py (старые дубли scripts/check_long_functions.py, устарели после task 152), bug-report.json (артефакт). Никто их не использует. Перенести в tasks/archive/ или удалить.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Проверить что check_long_fns.py / find_long_fns.py не упоминаются в workflow (grep)
2. [x] Перенести в tasks/archive/scripts/ (или удалить если дубли 1:1)
3. [x] Удалить bug-report.json (регенерируется bug-detector.js)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: implemented
## Приоритет: P3
## Создано: 2026-12-09 03:29
