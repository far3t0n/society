#!/usr/bin/env python3
# Task 024: unit-тесты get_next_phase() — все статусы + boundary.
# Изоляция: TaskManager(state_dir=tmp, tasks_dir=tmp) — реальный state не трогается.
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

def make_manager(state_dir, tasks_dir):
    return TaskManager(state_dir=str(state_dir), tasks_dir=str(tasks_dir))

def set_state(mgr, task=None):
    state = {"current_task": task, "phase": "TEST"}
    mgr.save_current(state)

def make_task(status, task_id=99):
    return {"id": task_id, "file": "/tmp/x.md", "title": "t",
            "priority": "P2", "status": status}

def main():
    # T1-T6: маппинг статусов → фаза (контракт get_next_phase)
    state_tmp = tempfile.mkdtemp()
    tasks_tmp = tempfile.mkdtemp()
    mgr = make_manager(state_tmp, tasks_tmp)
    for status, expected in [
        ("pending", "IMPLEMENT"),
        ("testing", "TEST"),
        ("in_progress", "IMPLEMENT"),
        ("blocked", "ROLLBACK"),
        ("done", "COMMIT"),
        ("completed", "COMMIT"),
    ]:
        set_state(mgr, make_task(status))
        got = mgr.get_next_phase()
        check(f"T: status={status} -> {expected} (got {got})", got == expected)

    # T7: статус отсутствует в task dict -> default pending -> IMPLEMENT
    mgr = make_manager(state_tmp, tasks_tmp)
    set_state(mgr, {"id": 1, "file": "/tmp/x.md", "title": "t"})
    got = mgr.get_next_phase()
    check('T: no status field -> default pending -> IMPLEMENT (got ' + got + ')', got == "IMPLEMENT")

    # T8: неизвестный статус -> COMMIT (текущий else-branch; задокументированный контракт)
    mgr = make_manager(state_tmp, tasks_tmp)
    set_state(mgr, make_task("weird_status"))
    got = mgr.get_next_phase()
    check('T: unknown status -> COMMIT else-branch (got ' + got + ')', got == "COMMIT")

    # T9: current_task=None + пустая очередь -> RESEARCH
    mgr = make_manager(state_tmp, tasks_tmp)
    set_state(mgr, None)
    mgr.save_queue({"queue": [], "next_id": 1})
    got = mgr.get_next_phase()
    check('T: no task + empty queue -> RESEARCH (got ' + got + ')', got == "RESEARCH")

    # T10: current_task=None + непустая очередь -> PICK_TASK
    mgr = make_manager(state_tmp, tasks_tmp)
    set_state(mgr, None)
    mgr.save_queue({"queue": [{"id": 1, "status": "pending"}], "next_id": 2})
    got = mgr.get_next_phase()
    check('T: no task + queue non-empty -> PICK_TASK (got ' + got + ')', got == "PICK_TASK")

    # T13: очередь со всеми blocked -> RESEARCH (task 294: blocked != pickable)
    mgr = make_manager(state_tmp, tasks_tmp)
    set_state(mgr, None)
    mgr.save_queue({"queue": [
        {"id": 287, "status": "blocked", "block_reason": "dup coverage"},
        {"id": 288, "status": "blocked", "block_reason": "dup coverage"},
    ], "next_id": 289})
    got = mgr.get_next_phase()
    check('T: all-blocked queue -> RESEARCH (got ' + got + ')', got == "RESEARCH")

    # T14: смешанная очередь blocked+pending -> PICK_TASK (pending есть)
    mgr = make_manager(state_tmp, tasks_tmp)
    set_state(mgr, None)
    mgr.save_queue({"queue": [
        {"id": 1, "status": "blocked", "block_reason": "dup"},
        {"id": 2, "status": "pending"},
    ], "next_id": 3})
    got = mgr.get_next_phase()
    check('T: blocked+pending queue -> PICK_TASK (got ' + got + ')', got == "PICK_TASK")

    # T15: pick_task не берёт blocked задачи -> current остаётся None
    mgr = make_manager(state_tmp, tasks_tmp)
    set_state(mgr, None)
    mgr.save_queue({"queue": [
        {"id": 287, "status": "blocked", "block_reason": "dup"},
    ], "next_id": 288})
    picked = mgr.pick_task()
    st = mgr.load_current()
    check('T: pick skips blocked -> None (got ' + str(picked) + ')', picked is None and st["current_task"] is None)

    # T11: current state файл отсутствует -> дефолт NO_TASKS, очередь пуста -> RESEARCH
    tmp = tempfile.mkdtemp()
    tmp_tasks = tempfile.mkdtemp()
    mgr2 = make_manager(tmp, tmp_tasks)
    got = mgr2.get_next_phase()
    check('T: missing state file -> RESEARCH (got ' + got + ')', got == "RESEARCH")

    # T12: queue файл отсутствует -> load_queue дефолт, пустая очередь -> RESEARCH
    got = mgr2.get_next_phase()
    check('T: missing queue file -> RESEARCH (got ' + got + ')', got == "RESEARCH")

    print('---')
    print(('PASS' if failures == 0 else 'FAIL') + '  test_task_manager_phase.py  (' + str(checks - failures) + ' pass, ' + str(failures) + ' fail)')
    return 1 if failures else 0

if __name__ == '__main__':
    sys.exit(main())