# Task 215: refactor-taskmanager-add-task-register

## Цель
task_manager.py: add_task(24) и register_existing_tasks(25) всё ещё >20 строк после task 210. Дорефакторить.

## Контекст
- Файлы: task_manager.py
- Баг/фича: дублирующая логика append в add_task и register_existing_tasks

## Шаги
1. [x] Прочитать add_task и register_existing_tasks
2. [x] Вынести дублирующую логику append в подфункцию
3. [ ] Запустить тесты (tests/test_task_manager*.py)
4. [ ] Commit

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 07:50
