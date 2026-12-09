#!/usr/bin/env python3
"""Create tasks for research phase 2026-12-09 01:15 UTC"""
import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# task_122: refactor-fmttick-split
id1 = tm.add_task(
    "refactor-fmttick-split",
    "Разбить fmtTick (24 строки, formatters.js:4) на ≤20-строчные подфункции",
    priority="P2",
    steps=[
        "Прочитать fmtTick — понять contract (дробные vs целые, EPSILON)",
        "Выделить логику в подфункции (isFractional, formatInteger, formatFractional)",
        "Собрать fmtTick из подфункций (≤20 строк)",
        "Запустить тесты: fmtTick вызывается из fmtSigned, UI-рендеринг",
        "Все тесты должны остаться PASS"
    ]
)
print(f"Created task {id1}")

# task_123: test-fmttick-boundary
id2 = tm.add_task(
    "test-fmttick-boundary",
    "Добавить boundary-тесты для fmtTick (0, -0, Infinity, NaN, float64 edge)",
    priority="P3",
    steps=[
        "Изучить существующие тесты fmtTick (js/tests/test_fmtTick*.js)",
        "Добавить edge-случаи: 0, -0, Infinity, -Infinity, NaN",
        "Float64 precision: 0.1+0.2, Number.MAX_SAFE_INTEGER",
        "Проверить EPSILON contract: |n % 1| > EPSILON",
        "Все новые тесты PASS"
    ]
)
print(f"Created task {id2}")

# task_124: audit-taskmanager-completerace
id3 = tm.add_task(
    "audit-taskmanager-complete-race",
    "Проверить task_manager.complete() — не удаляет ли весь queue при complete task",
    priority="P2",
    steps=[
        "Прочитать task_manager.py complete() метод",
        "Найти все места где queue.json изменяется",
        "Проверить bug из research_log: complete(114) удалил ВСЕ задачи из queue",
        "Воспроизвести: создать 2 задачи, complete(1) → проверить queue",
        "Если баг воспроизводится — исправить (complete удаляет только current task)"
    ]
)
print(f"Created task {id3}")

tm.save()
print(f"\nCreated 3 tasks: {id1}, {id2}, {id3}")
