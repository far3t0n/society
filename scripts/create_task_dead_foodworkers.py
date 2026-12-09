#!/usr/bin/env python3
import sys
sys.path.insert(0, '/home/u/society')
from task_manager import TaskManager

tm = TaskManager()
task_id = tm.add_task(
    title="dead-code-foodworkers-state-key",
    description="DEFAULT_STATE.foodWorkers объявлен (js/state.js), но НЕ присваивается ни одним runtime-путём (slider/gameTick/killDeficit). Слайдер 'еда' пишет woodWorkers/priests, а food = остаток (foodLabor()). Мёртвый ключ = риск ошибки нового кода (CODING_RULES 11: нет мёртвого кода).",
    priority="P2",
    steps=[
        "Удалить foodWorkers из DEFAULT_STATE (js/state.js)",
        "Обновить state_structure_keys_boundary.js (11→10 ключей)",
        "Обновить computefood_edge_cases.js E6 (если читает foodWorkers)",
        "Запустить node js/tests/run-all.js → PASS",
        "Закоммитить + bump VERSION"
    ]
)
print(f"Task {task_id} created")
print(tm.load_queue())