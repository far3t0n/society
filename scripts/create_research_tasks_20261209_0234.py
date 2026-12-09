#!/usr/bin/env python3
"""Create research tasks for 2026-12-09 02:34 run"""
import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# Task 147: fix python tests
task_id = tm.add_task(
    "fix-python-tests-task-manager",
    "Python tests T11/T12 падают: monkeypatch STATE_DIR сломан после task 073 refactor. tests/test_task_manager_phase.py использует tm_module.STATE_DIR, но module-level переменной больше нет. Текущий API: TaskManager(state_dir=..., tasks_dir=...) или env SOCIETY_STATE_DIR.",
    "P1",
    [
        "Прочитать tests/test_task_manager_phase.py T11/T12",
        "Понять причину: тесты monkeypatch tm_module.STATE_DIR (строки 24, 68), но task 073 (commit 615694d) убрал module-level STATE_DIR",
        "Починить T11/T12: использовать SOCIETY_STATE_DIR env или TaskManager(state_dir=tmp, tasks_dir=tmp)",
        "Запустить: python3 -m unittest tests.test_task_manager_phase -v",
        "Все 12 тестов должны PASS",
    ]
)
print(f"Created task {task_id}")

# Task 148: audit blocked tasks
task_id2 = tm.add_task(
    "audit-blocked-tasks",
    "7 задач в tasks/done/blocked/: 099, 120, 123, 125, 137, 138, 139. 137-139 созданы сегодня (refactor long functions), но заблокированы без понятной причины. Проверить: актуальны ли, можно ли разблокировать или архивировать.",
    "P2",
    [
        "Прочитать все 7 blocked задач (tasks/done/blocked/task_*.md)",
        "Проверить block_reason в task_queue.json или current_task.json",
        "Для каждой: актуальна ли? дублирует ли другие задачи?",
        "Разблокировать актуальные → вернуть в queue (или пересоздать)",
        "Устаревшие → пометить archived или удалить",
    ]
)
print(f"Created task {task_id2}")