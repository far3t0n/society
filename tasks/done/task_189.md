# Task 189: fix-python-tests-unittest-discover

## Цель
Python tests (test_task_manager_phase.py, test_task_manager_complete.py) вызывают sys.exit() на уровне модуля — unittest discover падает с ImportError. При прямом запуске работают, но CI/workflow может пропускать. Fix: обернуть sys.exit в if __name__=='__main__' или перевести на unittest.TestCase (пример: tests/test_task_manager.py).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать tests/test_task_manager_phase.py и test_task_manager_complete.py
2. [ ] Обернуть исполняемую часть (check-вызовы + sys.exit) в if __name__=='__main__': ИЛИ перевести на TestCase
3. [ ] Проверить: python3 -m unittest discover tests → 0 errors
4. [ ] Проверить прямой запуск: python3 tests/test_task_manager_phase.py → PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 05:53
