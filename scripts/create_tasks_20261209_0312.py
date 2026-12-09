#!/usr/bin/env python3
"""Create research tasks 151-154 for Society project."""
import json, os
from datetime import datetime

os.makedirs('tasks', exist_ok=True)

def write_task(num, title, prio, desc, steps):
    fname = f"tasks/task_{num:03d}.md"
    lines = [f"# Task {num:03d}: {title}\n"]
    lines.append(f"**Priority:** {prio}\n")
    lines.append(f"**Status:** pending\n\n")
    lines.append("## Description\n\n" + desc + "\n\n")
    lines.append("## Steps\n\n")
    for i, s in enumerate(steps, 1):
        lines.append(f"{i}. {s}\n")
    lines.append("\n## Acceptance Criteria\n\n")
    lines.append("- Все тесты PASS (node js/tests/run-all.js)\n")
    lines.append("- VERSION sync: config.js == architecture.md\n")
    lines.append("- Git commit + push\n\n")
    lines.append(f"Created: {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}\n")
    with open(fname, 'w') as f:
        f.writelines(lines)
    return num

ids = []
ids.append(write_task(151, "fix-block-task-test", "P1",
    "test_block_task_marks_blocked FAIL: task_manager.block_task() сбрасывает current_task=None после блокировки (deadlock fix v12.539), но тест ожидает что current_task.status=='blocked' в state. Тест устарел — нужно обновить его под новое поведение: проверить что файл перемещён в tasks/done/blocked/ и current_task=None.",
    ["Прочитать tests/test_task_manager.py:82-91 и task_manager.py block_task()",
     "Обновить test_block_task_marks_blocked: проверять перемещение файла в done/blocked/ и current_task=None",
     "Запустить python3 -m unittest tests.test_task_manager — все 4 теста PASS",
     "Запустить полный node suite — 6306+ PASS"]))

ids.append(write_task(152, "fix-long-funcs-script", "P2",
    "scripts/check_long_functions.py даёт 4 ложных срабатывания (ui.js:45-66, ui.js:46-66, main.js:29-71, tickdelta-render.js:17-38). Причина: regex-парсер не понимает вложенные скобки, строковые литералы с {} и комментарии. Точный скрипт long_funcs_precise.py (создан в этом прогоне) показывает 0 длинных функций. Нужно: обновить check_long_functions.py или заменить на long_funcs_precise.py.",
    ["Сравнить вывод check_long_functions.py vs long_funcs_precise.py",
     "Заменить check_long_functions.py на long_funcs_precise.py (или обновить regex)",
     "Запустить новый скрипт — 0 функций >20 строк",
     "Обновить architecture.md если нужно"]))

ids.append(write_task(153, "docs-architecture-footer-sync", "P2",
    "architecture.md: footer says 'v12.563' (line 122) но VERSION=v12.564. Также нужно обновить changelog: добавить запись v12.564 (task 150: run-all.js fix + 6306 tests).",
    ["Обновить footer architecture.md: v12.563 → v12.564",
     "Добавить changelog entry v12.564: fix-runall-inline-comment (task 150)",
     "Проверить: grep 'v12.564' architecture.md совпадает с config.js VERSION"]))

ids.append(write_task(154, "research-visual-core", "P3",
    "research/village-visual-core.md содержит 5 концепций визуального ядра игры (изометрия, башня, donut->village-wheel, canvas, SVG). research/tick-cycle-ui-concepts.md — 5 концепций тик-цикла. Ни одна не реализована. Это самый большой потенциал для emergent behavior игры. Задача: выбрать 1 концепцию и сделать прототип.",
    ["Прочитать research/village-visual-core.md и research/tick-cycle-ui-concepts.md",
     "Выбрать 1 концепцию (рекомендация: donut->village-wheel — минимальное изменение UI)",
     "Создать HTML mockup с визуализацией",
     "Показать пользователю для одобрения (НЕ менять геймдизайн без запроса)"]))

# Update queue
with open('state/task_queue.json', 'r') as f:
    q = json.load(f)
q['queue'] = [{'id': i, 'file': f'tasks/task_{i:03d}.md', 'title': t, 'status': 'pending'}
              for i, t in zip(ids, ['fix-block-task-test', 'fix-long-funcs-script', 'docs-architecture-footer-sync', 'research-visual-core'])]
q['next_id'] = max(ids) + 1
with open('state/task_queue.json', 'w') as f:
    json.dump(q, f, indent=2)

print(f"Created tasks: {ids}, next_id={q['next_id']}")