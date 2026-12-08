# Task 024: test-task-manager-phase-logic

## Цель
Баг: get_next_phase() трактует любой status != pending/testing/blocked/in_progress как COMMIT.
Нужно добавить тесты для всех статусов и убедиться что логика корректна.

## Контекст
- Файлы: task_manager.py, tests/test_task_manager_phase.py (новый)
- Баг: get_next_phase() использует else→COMMIT для неизвестных статусов — риск: future статусы молча трактуются как COMMIT

## Шаги
1. [x] Прочитать task_manager.py, найти get_next_phase()
2. [x] Проверить логику: pending→IMPLEMENT, testing→TEST, in_progress→IMPLEMENT, blocked→ROLLBACK, else→COMMIT
3. [ ] Создать tests/test_task_manager_phase.py — unit-тесты для всех статусов
4. [ ] Запустить тесты, убедиться что PASS
5. [ ] Если else→COMMIT считается багом — заменить на явный mapping + raise на unknown

## Критерии
- Тесты PASS
- Все статусы покрыты boundary-кейсами

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 19:55