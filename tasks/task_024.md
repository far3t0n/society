# Task 024: test-task-manager-phase-logic

## Цель
Баг: get_next_phase() трактует любой status != pending/testing/blocked/in_progress как COMMIT. Нужно добавить тесты для всех статусов и убедиться что логика корректна.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать task_manager.py, найти get_next_phase()
2. [ ] Проверить логику: pending→IMPLEMENT, testing→TEST, in_progress→IMPLEMENT, blocked→ROLLBACK, else→COMMIT
3. [ ] Создать test-task-manager-phase-logic.js с boundary-тестами для всех статусов
4. [ ] Запустить тесты, убедиться что PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 19:55
