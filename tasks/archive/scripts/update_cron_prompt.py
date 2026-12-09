#!/usr/bin/env python3
"""Update society-dev cron prompts to add VERSION check in COMMIT phase"""
import json

with open('/home/u/.hermes/cron/jobs.json', 'r') as f:
    data = json.load(f)

old_commit = """**COMMIT** (всё работает)
- Bump version в js/config.js
- Git commit + push
- Deploy: cp в /tmp/far3t0n.github.io/society/
- Завершить задачу: `python3 task_manager.py complete <id>`
- Перейти в PICK_TASK (или RESEARCH если очередь пуста)"""

new_commit = """**COMMIT** (всё работает)
- Bump version в js/config.js
- **ОБЯЗАТЕЛЬНО: сверить VERSION в architecture.md == config.js VERSION**
- Git commit + push
- Deploy: cp в /tmp/far3t0n.github.io/society/
- Завершить задачу: `python3 task_manager.py complete <id>`
- Перейти в PICK_TASK (или RESEARCH если очередь пуста)"""

updated = 0
for job in data['jobs']:
    if 'society' in job.get('name', '').lower():
        if old_commit in job['prompt']:
            job['prompt'] = job['prompt'].replace(old_commit, new_commit)
            updated += 1
            print(f"Updated {job['name']}")
        else:
            print(f"COMMIT section not found in {job['name']}")

if updated > 0:
    with open('/home/u/.hermes/cron/jobs.json', 'w') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print(f"Saved {updated} updates")
else:
    print("No updates made")