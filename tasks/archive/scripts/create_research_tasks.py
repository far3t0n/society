#!/usr/bin/env python3
import json
from datetime import datetime
from pathlib import Path

# Читаем текущую очередь
queue_file = Path('/home/u/society/state/task_queue.json')
with open(queue_file) as f:
    queue_data = json.load(f)

tasks = [
    ("docs-sync-architecture-v12.537", 
     "architecture.md содержит устаревшие данные о тестовом покрытии. Обновить строки 7-8 и 67 с актуальными значениями (317 файлов, 4835 PASS).",
     "P2"),
    ("cleanup-orphan-task-files",
     "В tasks/ лежит 9 orphan task-файлов. Удалить дубли (075, 078-080, 085, 086), решить судьбу 081-082 и 099.",
     "P3"),
    ("audit-magic-numbers",
     "Провести аудит магических чисел в production-коде. Создать список для рефакторинга в config.js (CODING_RULES 10).",
     "P3"),
    ("review-single-call-functions",
     "Dead-code audit нашёл single-call функции. Проверить актуальное состояние после task-101 refactor (tickdelta.js).",
     "P4")
]

tasks_dir = Path('/home/u/society/tasks')
tasks_dir.mkdir(exist_ok=True)

created_ids = []
for title, desc, priority in tasks:
    task_id = queue_data['next_id']
    created_ids.append(task_id)
    
    # Создаем файл задачи
    task_file = tasks_dir / f"task_{task_id:03d}.md"
    content = f"""# Task {task_id:03d}: {title}

## Цель
{desc}

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] TBD

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: {priority}
## Создано: {datetime.now().strftime('%Y-%m-%d %H:%M')}
"""
    
    with open(task_file, 'w') as f:
        f.write(content)
    
    # Добавляем в очередь
    queue_data['queue'].append({
        'id': task_id,
        'file': str(task_file),
        'title': title,
        'priority': priority,
        'status': 'pending'
    })
    queue_data['next_id'] += 1

# Сохраняем очередь
with open(queue_file, 'w') as f:
    json.dump(queue_data, f, indent=2)

print(f"Created {len(tasks)} tasks: {created_ids}")
print(f"Queue now has {len(queue_data['queue'])} tasks")