#!/usr/bin/env python3
# Task 039: unit-тесты complete_task() — return True/False + side effects.
# Изоляция: STATE_DIR/TASKS_DIR monkeypatched, реальный state не трогается.
import sys, json, tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import task_manager as tm_module
from task_manager import TaskManager

failures = 0
checks = 0

def check(name, cond):
    global failures, checks
    checks += 1
    print(('PASS' if cond else 'FAIL') + '  ' + name)
    if not cond:
        failures += 1

def make_manager(tmp_dir=None):
    tmp = tempfile.mkdtemp() if tmp_dir is None else tmp_dir
    state_dir = Path(tmp) / "state"
    tasks_dir = Path(tmp) / "tasks"
    state_dir.mkdir(parents=True, exist_ok=True)
    tasks_dir.mkdir(parents=True, exist_ok=True)
    # v12.548: TaskManager читает state_dir/tasks_dir из __init__ (не module globals)
    return TaskManager(state_dir=str(state_dir), tasks_dir=str(tasks_dir))

def main():
    # T1: complete с current_task id -> True + файл в done/
    mgr = make_manager()
    task_file = mgr.tasks_dir / "task_001.md"
    task_file.write_text("# test task")
    state = {
        "current_task": {
            "id": 1,
            "file": str(task_file),
            "title": "test",
            "priority": "P2",
            "status": "pending"
        },
        "phase": "IMPLEMENT"
    }
    mgr.save_current(state)
    result = mgr.complete_task(1)
    check("T1: complete_task(1) returns True", result == True)
    done_file = mgr.tasks_dir / "done" / "task_001.md"
    check("T1: task file moved to done/", done_file.exists())

    # T2: complete с несуществующим id -> False
    mgr = make_manager()
    result = mgr.complete_task(999)
    check("T2: complete_task(999) returns False", result == False)

    # T3: complete когда current_task=None -> False
    mgr = make_manager()
    state = {"current_task": None, "phase": "NO_TASKS"}
    mgr.save_current(state)
    result = mgr.complete_task(1)
    check("T3: complete_task(1) with current_task=None returns False", result == False)

    # T4: complete с id не совпадающим с current -> False
    mgr = make_manager()
    state = {
        "current_task": {
            "id": 5,
            "file": "/tmp/test.md",
            "title": "test",
            "priority": "P2",
            "status": "pending"
        },
        "phase": "IMPLEMENT"
    }
    mgr.save_current(state)
    result = mgr.complete_task(10)
    check("T4: complete_task(10) with current_task.id=5 returns False", result == False)

    # T5: complete обновляет queue (удаляет задачу)
    mgr = make_manager()
    task_file = mgr.tasks_dir / "task_002.md"
    task_file.write_text("# test task 2")
    queue_data = {
        "queue": [
            {"id": 2, "file": str(task_file), "title": "t2", "priority": "P2", "status": "pending"}
        ],
        "next_id": 3
    }
    mgr.save_queue(queue_data)
    state = {
        "current_task": {
            "id": 2,
            "file": str(task_file),
            "title": "t2",
            "priority": "P2",
            "status": "pending"
        },
        "phase": "IMPLEMENT"
    }
    mgr.save_current(state)
    result = mgr.complete_task(2)
    check("T5: complete_task(2) returns True", result == True)
    new_queue = mgr.load_queue()
    check("T5: task removed from queue", len(new_queue["queue"]) == 0)

    # T6: complete обновляет статус-строку в done/-файле (task 175)
    mgr = make_manager()
    task_file = mgr.tasks_dir / "task_003.md"
    task_file.write_text("# test task 3\n\n## Цель\nтест\n\n## Статус: pending\n")
    state = {
        "current_task": {
            "id": 3,
            "file": str(task_file),
            "title": "test",
            "priority": "P2",
            "status": "pending"
        },
        "phase": "IMPLEMENT"
    }
    mgr.save_current(state)
    result = mgr.complete_task(3)
    done_file = mgr.tasks_dir / "done" / "task_003.md"
    done_content = done_file.read_text() if done_file.exists() else ""
    check("T6a: complete_task(3) returns True", result == True)
    check("T6b: done-файл содержит 'Статус: done'", "## Статус: done" in done_content)
    check("T6c: done-файл НЕ содержит 'Статус: pending'", "## Статус: pending" not in done_content)

    # T7: complete для файла без строки статуса — добавляет её (task 175)
    mgr = make_manager()
    task_file = mgr.tasks_dir / "task_004.md"
    task_file.write_text("# test task 4\n\n## Цель\nтест\n")
    state = {
        "current_task": {
            "id": 4,
            "file": str(task_file),
            "title": "test",
            "priority": "P2",
            "status": "pending"
        },
        "phase": "IMPLEMENT"
    }
    mgr.save_current(state)
    result = mgr.complete_task(4)
    done_file = mgr.tasks_dir / "done" / "task_004.md"
    done_content = done_file.read_text() if done_file.exists() else ""
    check("T7a: complete_task(4) returns True", result == True)
    check("T7b: done-файл без статуса получил 'Статус: done'", "## Статус: done" in done_content)

    print('---')
    print(('PASS' if failures == 0 else 'FAIL') + '  test_task_manager_complete.py  (' + str(checks - failures) + ' pass, ' + str(failures) + ' fail)')
    return 1 if failures else 0

if __name__ == '__main__':
    sys.exit(main())
