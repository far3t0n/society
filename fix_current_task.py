#!/usr/bin/env python3
"""Fix stale current_task.json — task 011 already completed"""
import json
from pathlib import Path

state_file = Path("/home/u/society/state/current_task.json")

with open(state_file) as f:
    state = json.load(f)

print("BEFORE:", json.dumps(state, indent=2))

if state.get("current_task") and state["current_task"]["id"] == 11:
    state["current_task"] = None
    state["phase"] = "NO_TASKS"
    from datetime import datetime
    state["last_updated"] = datetime.now().isoformat()
    with open(state_file, 'w') as f:
        json.dump(state, f, indent=2)
    print("FIXED: task 011 removed from current_task")
else:
    print("No fix needed")