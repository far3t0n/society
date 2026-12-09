# Task 039: fix-complete-task-silent-fail

## Цель
CLI complete_task() печатает 'Task N completed' всегда, даже когда complete_task() ничего не сделал (current_task=None или id не совпал). Нужно: complete_task() возвращать bool, CLI печатать ошибку при False. Regression-тест: complete 999 (несуществующий id) → ошибка, не success.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Изменить complete_task() в task_manager.py: возвращать True/False
2. [ ] Изменить CLI main(): печатать 'Task N completed' только при True, иначе 'Task N not completed (no current task or id mismatch)'
3. [ ] Добавить unit-тест: complete с несуществующим id → False
4. [ ] Добавить unit-тест: complete с current_task id → True + файл в done/

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 20:46
