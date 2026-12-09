# Task 073: test-task-manager-unit

## Цель
task_manager.py не имеет unit-тестов (кроме get_next_phase в task 024). Нужны тесты: add_task (создание файла + queue), pick_task (перемещение из queue в current), complete_task (перемещение в done), block_task. Сейчас это критично — вся машина состояний зависит от task_manager.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать tests/test_task_manager.py (pytest или unittest)
2. [ ] Unit-тест add_task: создаётся файл tasks/task_NNN.md, queue обновляется
3. [ ] Unit-тест pick_task: задача перемещается из queue в current_task.json
4. [ ] Unit-тест complete_task: задача перемещается в tasks/done/
5. [ ] Unit-тест block_task: задача помечается blocked
6. [ ] Использовать tmp dir для изоляции (не трогать реальные tasks/)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 22:36
