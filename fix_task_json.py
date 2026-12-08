#!/usr/bin/env python3
"""Fix current_task.json to add missing fields"""
import json

state_file = "/home/u/society/state/current_task.json"
with open(state_file, 'r') as f:
    state = json.load(f)

# Add missing fields
if 'title' not in state['current_task']:
    state['current_task']['title'] = state['current_task']['name']
if 'file' not in state['current_task']:
    state['current_task']['file'] = "/home/u/society/tasks/task_030.md"
if 'priority' not in state['current_task']:
    state['current_task']['priority'] = "P2"

with open(state_file, 'w') as f:
    json.dump(state, f, indent=2)

print("Fixed current_task.json")