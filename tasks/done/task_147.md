# Task 002: fix-python-tests-task-manager

## Цель
Python tests T11/T12 падают: monkeypatch STATE_DIR сломан после task 073 refactor. tests/test_task_manager_phase.py использует tm_module.STATE_DIR, но module-level переменной больше нет. Текущий API: TaskManager(state_dir=..., tasks_dir=...) или env SOCIETY_STATE_DIR.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать tests/test_task_manager_phase.py T11/T12
2. [ ] Понять причину: тесты monkeypatch tm_module.STATE_DIR (строки 24, 68), но task 073 (commit 615694d) убрал module-level STATE_DIR
3. [ ] Починить T11/T12: использовать SOCIETY_STATE_DIR env или TaskManager(state_dir=tmp, tasks_dir=tmp)
4. [ ] Запустить: python3 -m unittest tests.test_task_manager_phase -v
5. [ ] Все 12 тестов должны PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P1
## Создано: 2026-12-09 02:36
