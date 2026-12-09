# Task 304: archive-stale-audit-file

## Цель
state/audit_blocked_tasks_148.json — устаревший аудит (task 099-138, все закрыты). Переместить в tasks/archive/ или state/archive/. Не удалять — историческая запись.

## Контекст
- Файлы: state/audit_blocked_tasks_148.json → state/archive/audit_blocked_tasks_148.json
- Тип: архивация устаревших данных

## Шаги
1. [x] Файл state/audit_blocked_tasks_148.json перемещён в state/archive/
2. [x] Git commit + push

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: completed
## Приоритет: P3
## Статус: done (2026-12-09)
## Создано: 2026-12-09 13:28