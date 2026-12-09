# Task 124: audit-taskmanager-complete-race

## Цель
Проверить task_manager.complete() — не удаляет ли весь queue при complete task

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать task_manager.py complete() метод
2. [ ] Найти все места где queue.json изменяется
3. [ ] Проверить bug из research_log: complete(114) удалил ВСЕ задачи из queue
4. [ ] Воспроизвести: создать 2 задачи, complete(1) → проверить queue
5. [ ] Если баг воспроизводится — исправить (complete удаляет только current task)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 01:15
