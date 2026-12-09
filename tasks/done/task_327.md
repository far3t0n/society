# Task 327: docs-arch-test-count-sync

## Цель
architecture.md header: '340 (tests)' и 'js/tests/*.js — 340 тестовых файлов', реально на диске 342 (.js) / 341 (без run-all.js). Также header '6590 PASS' — проверить актуальность (последний run: 6590 PASS). Синхронизировать test count в architecture.md с реальным диском.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. Проверить: ls js/tests/*.js | wc -l (342)
2. [ ] 2. Обновить architecture.md: 340→342 (или 341 без run-all)
3. [ ] 3. Проверить test count 6590 актуален
4. [ ] 4. Header + раздел 'Структура тестов' синхронизировать

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 14:58
