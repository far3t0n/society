# Task 100: test-bug-detector-integration

## Цель
bug-detector.js исправлен (task 096), но не интегрирован в CI/suite. Добавить smoke-проверку: запуск bug-detector при каждом commit (опционально, может быть медленным).

## Контекст
- Файлы: js/tests/bug-detector.js, .git/hooks/post-commit (опционально)
- Баг/фича: integration

## Шаги
1. [ ] Измерить время: time node js/tests/bug-detector.js
2. [ ] Если < 10s: добавить в run-all.js как опциональный smoke
3. [ ] Если > 10s: оставить отдельно, добавить в CI workflow (если есть)
4. [ ] Обновить architecture.md: документировать bug-detector

## Критерии
- bug-detector запускается без ReferenceError
- Время выполнения задокументировано

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 00:15
