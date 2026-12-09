# Task 078: remove-task-manager-old

## Цель
task_manager_old.py в корне репо — дубликат старого TaskManager. Удалить (CODING_RULES 11: мёртвый код). Проверить: нет ли ссылок на него в коде/тестах.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] grep -rn task_manager_old — проверить ссылки
2. [ ] git rm task_manager_old.py
3. [ ] Обновить research_log.md

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-08 22:53
