# Task 289: audit-task-manager-state-sync

## Цель
task_queue.json и current_task.json могут рассинхронизироваться с tasks/*.md на диске. Audit: register_existing_tasks() вызывается ли автоматически? Нужен periodic sync в cron?

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. Проверить task_manager.py register() logic; 2. Добавить auto-register в phase detection; 3. Test

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 12:46
