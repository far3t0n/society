#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Восстановление очереди задач
"""

import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# Восстанавливаем полную очередь
queue = {
    "queue": [
        {"id": 1, "file": "/home/u/society/tasks/task_001.md", "title": "slider-food-control", "priority": "P0", "status": "pending"},
        {"id": 2, "file": "/home/u/society/tasks/task_002.md", "title": "starvation-mechanic", "priority": "P0", "status": "pending"},
        {"id": 3, "file": "/home/u/society/tasks/task_003.md", "title": "wood-efficiency-bonus", "priority": "P1", "status": "pending"},
        {"id": 4, "file": "/home/u/society/tasks/task_004.md", "title": "science-per-labor", "priority": "P1", "status": "pending"},
        {"id": 5, "file": "/home/u/society/tasks/task_005.md", "title": "population-growth-rule", "priority": "P1", "status": "pending"},
        {"id": 6, "file": "/home/u/society/tasks/task_006.md", "title": "tick-system-architecture", "priority": "P0", "status": "pending"}
    ],
    "next_id": 7
}

tm.save_queue(queue)
print("Queue restored:")
print(tm.load_queue())