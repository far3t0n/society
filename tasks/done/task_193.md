# Task 193: docs-footer-architecture-sync-v12585

## Цель
architecture.md footer устарел: 'Документация обновлена: 2026-12-09 (v12.582)', но VERSION=v12.585 (config.js). Header line 5 показывает v12.585, footer bottom показывает v12.582 — inconsistency. Changelog содержит записи до v12.582 (task 188). Отсутствуют записи v12.583 (task 189 unittest-discover), v12.584 (task 190 research-log-rotation), v12.585 (task 191 oneoff-scripts cleanup). Fix: обновить footer bottom → v12.585, добавить 3 записи в changelog, bump VERSION → v12.586, sync cache-bust.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] TBD

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 06:03
