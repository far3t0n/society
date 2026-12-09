# Task 151: fix-block-task-test
**Priority:** P1
**Status:** pending

## Description

test_block_task_marks_blocked FAIL: task_manager.block_task() сбрасывает current_task=None после блокировки (deadlock fix v12.539), но тест ожидает что current_task.status=='blocked' в state. Тест устарел — нужно обновить его под новое поведение: проверить что файл перемещён в tasks/done/blocked/ и current_task=None.

## Steps

1. Прочитать tests/test_task_manager.py:82-91 и task_manager.py block_task()
2. Обновить test_block_task_marks_blocked: проверять перемещение файла в done/blocked/ и current_task=None
3. Запустить python3 -m unittest tests.test_task_manager — все 4 теста PASS
4. Запустить полный node suite — 6306+ PASS

## Acceptance Criteria

- Все тесты PASS (node js/tests/run-all.js)
- VERSION sync: config.js == architecture.md
- Git commit + push

Created: 2026-12-09 03:14 UTC
