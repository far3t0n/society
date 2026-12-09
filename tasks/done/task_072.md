# Task 072: cleanup-root-scripts

## Цель
Корневые скрипты (create_investigate_task.py, create_ui_task.py, create_ui_tasks_batch.py, test_browser_local.py, compact_context.py) — проверить: используются ли они ещё? Если нет — переместить в scripts/ или удалить. CODING_RULES 11: мёртвый код удалять.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] grep -r по всем .py файлам и docs — кто вызывает эти скрипты
2. [ ] Если не используются — удалить или переместить в scripts/
3. [ ] Если используются — добавить в architecture.md (раздел Tools)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-08 22:36
