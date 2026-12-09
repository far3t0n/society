#!/usr/bin/env python3
"""Create tasks 189-190 (RESEARCH run 05:51 UTC)"""
import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# Task 189: fix-python-tests-unittest-discover
t1 = tm.add_task(
    "fix-python-tests-unittest-discover",
    "Python tests (test_task_manager_phase.py, test_task_manager_complete.py) вызывают sys.exit() на уровне модуля — unittest discover падает с ImportError. При прямом запуске работают, но CI/workflow может пропускать. Fix: обернуть sys.exit в if __name__=='__main__' или перевести на unittest.TestCase (пример: tests/test_task_manager.py).",
    "P2",
    [
        "Прочитать tests/test_task_manager_phase.py и test_task_manager_complete.py",
        "Обернуть исполняемую часть (check-вызовы + sys.exit) в if __name__=='__main__': ИЛИ перевести на TestCase",
        "Проверить: python3 -m unittest discover tests → 0 errors",
        "Проверить прямой запуск: python3 tests/test_task_manager_phase.py → PASS"
    ]
)
print(f"Created task {t1}")

# Task 190: cleanup-research-log-rotation
t2 = tm.add_task(
    "cleanup-research-log-rotation",
    "research_log.md вырос до 72KB (1426 строк). Archive (research_log_archive.md) — 16KB, последний rotation в task 111 (commit b916b90). Нужно: архивировать старые записи, оставить актуальные. Прецедент: task 111, task 074.",
    "P3",
    [
        "Определить cutoff: примерно записи до 2026-12-09 02:00 UTC",
        "Перенести старые записи в state/research_log_archive.md (дописать, не перезаписать)",
        "Обновить state/research_log.md (оставить последние ~15 записей)",
        "Проверить: wc -c state/research_log.md < 40000"
    ]
)
print(f"Created task {t2}")

# Task 191: remove-ignored-oneoff-scripts
t3 = tm.add_task(
    "remove-ignored-oneoff-scripts",
    "Два one-off скрипта лежат в working tree (ignored, но на диске): create_urgent_fix_task.py (корень) и scripts/create_task_dead_foodworkers.py. Task 185 'починил' это только .gitignore-записями — файлы не удалены. Мусор на диске, может сбить следующего агента. Fix: удалить файлы (работа сделана, задачи 179/180 закрыты).",
    "P3",
    [
        "Удалить /home/u/society/create_urgent_fix_task.py",
        "Удалить /home/u/society/scripts/create_task_dead_foodworkers.py",
        "Убрать устаревшие записи из .gitignore (/*.py except list можно упростить)",
        "git status → clean"
    ]
)
print(f"Created task {t3}")