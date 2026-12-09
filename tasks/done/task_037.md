# Task 037: chore-task-manager-orphan-cleanup

## Цель
В tasks/ остался orphan task_031.md (уже completed в git history, commit 7e63fcb). complete_task() не удалил файл из tasks/ — переместил в done/ но не почистил tasks/. Проверить complete_task() логику

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить complete_task() — почему task_031.md остался в tasks/
2. [ ] Если это баг — исправить complete_task() чтобы удалять исходный файл
3. [ ] Если это not-a-bug — переместить task_031.md в done/ вручную
4. [ ] Добавить regression-тест для complete_task()

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 20:32
