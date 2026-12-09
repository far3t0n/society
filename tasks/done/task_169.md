# Task 169: task-manager-state-commit-gap

## Цель
COMMIT-фаза не коммитит state/ изменения (current_task.json, research_log.md) и перемещение task-файлов в done/. Результат: после каждого прогона main repo dirty (4 файла). task 167 complete_task сдвинул task_167.md в done/, но git видит D tasks/task_167.md + ?? tasks/done/task_167.md. Предложение: в COMMIT-фазе добавить git add state/ tasks/ перед commit.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Обновить cron-промпт: в COMMIT-фазе перед git commit вызывать git add state/ tasks/ architecture.md
2. [ ] Или: complete_task() в task_manager.py автоматически git add state/ tasks/
3. [ ] Проверить: git status чистый после COMMIT-фазы

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 04:21
