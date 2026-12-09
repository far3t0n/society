# Task 315: research-taskmanager-dead-code

## Цель
Аудит task_manager.py: мёртвый код, неиспользуемые методы, дублирование логики block/complete. Файл ~470 строк, есть _archive_blocked_task_file и _mark_blocked_in_queue — дублируют логику block_task.

## Контекст
- Файлы: task_manager.py
- Баг/фича: research

## Шаги
1. [x] Определить какие методы TaskManager вызываются из cron
2. [x] Найти мёртвый код (неиспользуемые методы)
3. [x] Проверить дублирование логики block/complete
4. [x] Предложить рефакторинг если нужно

## Критерии
- Отчёт в state/research_log.md

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 13:53