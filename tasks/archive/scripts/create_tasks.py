#!/usr/bin/env python3
"""Create tasks for society project"""
import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# task_031: docs-fix-orphans-investigation
id1 = tm.add_task(
    "docs-fix-orphans-investigation",
    "Исследовать осиротевшие task-файлы (13 .md в tasks/ не в очереди и не в done)",
    priority="P3",
    steps=[
        "Найти все task-файлы в tasks/ не в task_queue.json",
        "Проверить их статус (done/active/dead)",
        "Создать отчёт для юзера о состоянии очередей"
    ]
)
print(f"Created task {id1}")

# task_032: test-gameflow-duplicate-coverage
id2 = tm.add_task(
    "test-gameflow-duplicate-coverage",
    "Проверить дублирование покрытия в 7 gameflow*_boundary тестах",
    priority="P2",
    steps=[
        "Изучить 7 gameflow*_boundary.js файлов",
        "Найти дублирующиеся assertions",
        "Предложить consolidation plan"
    ]
)
print(f"Created task {id2}")

# task_033: refactor-tickcycle-dasharray-config
id3 = tm.add_task(
    "refactor-tickcycle-dasharray-config",
    "Вынести магическое число 565 в CONFIG.TICK_CYCLE.DASH_LEN",
    priority="P1",
    steps=[
        "Добавить CONFIG.TICK_CYCLE.DASH_LEN = 565",
        "Заменить 565 в tick-cycle.js (initTickCycle, resetTickCycle)",
        "Заменить 565 в index.html (если есть)",
        "Запустить тесты"
    ]
)
print(f"Created task {id3}")