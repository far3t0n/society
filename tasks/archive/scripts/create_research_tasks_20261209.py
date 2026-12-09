#!/usr/bin/env python3
"""Create tasks from research findings 2026-12-09"""
import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()

# task_137: refactor-main-init — decompose long init function
id1 = tm.add_task(
    "refactor-main-init",
    "Decompose main.js:29-61 (33 lines, exceeds CODING_RULES 20-line limit). Split into smaller functions.",
    priority="P2",
    steps=[
        "Identify logical blocks in init function",
        "Extract each block into named function",
        "Verify tests still pass",
        "Update architecture.md if needed"
    ]
)
print(f"Created task {id1}: refactor-main-init")

# task_138: refactor-ui-updateui — decompose updateUI function  
id2 = tm.add_task(
    "refactor-ui-updateui",
    "Decompose ui.js:45-66 updateUI (22 lines) and duplicate detection at 46-66 (21 lines).",
    priority="P2",
    steps=[
        "Analyze updateUI structure",
        "Check if 45-66 and 46-66 are actually the same function or different",
        "Extract sub-functions if needed",
        "Run tests"
    ]
)
print(f"Created task {id2}: refactor-ui-updateui")

# task_139: refactor-tickdelta-render — decompose render function
id3 = tm.add_task(
    "refactor-tickdelta-render",
    "Decompose tickdelta-render.js:17-38 renderTickDelta (22 lines, slightly over limit).",
    priority="P3",
    steps=[
        "Analyze renderTickDelta flow",
        "Check if decomposition improves readability",
        "Extract helper if beneficial",
        "Run tests"
    ]
)
print(f"Created task {id3}: refactor-tickdelta-render")

print(f"\nTotal: 3 tasks created (137-139)")
