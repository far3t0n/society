#!/usr/bin/env python3
"""
Task Manager для Society
Машина состояний с ветвлением для автономной разработки
"""

import json
import os
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


class TaskManager:
    def __init__(self, state_dir=None, tasks_dir=None):
        """Initialize with optional custom paths for testing"""
        # Use provided paths or defaults from environment/production
        if state_dir is None:
            state_dir = os.environ.get('SOCIETY_STATE_DIR', str(BASE_DIR / 'state'))
        if tasks_dir is None:
            tasks_dir = os.environ.get('SOCIETY_TASKS_DIR', str(BASE_DIR / 'tasks'))
            
        self.state_dir = Path(state_dir)
        self.tasks_dir = Path(tasks_dir)
        
        self.current_task_file = self.state_dir / "current_task.json"
        self.queue_file = self.state_dir / "task_queue.json"
        self.research_log = self.state_dir / "research_log.md"
        
    def load_current(self):
        """Загрузить текущее состояние"""
        if self.current_task_file.exists():
            with open(self.current_task_file) as f:
                return json.load(f)
        return {"current_task": None, "phase": "NO_TASKS"}
    
    def save_current(self, state):
        """Сохранить текущее состояние"""
        state["last_updated"] = datetime.now().isoformat()
        self.current_task_file.parent.mkdir(parents=True, exist_ok=True)
        with open(self.current_task_file, 'w') as f:
            json.dump(state, f, indent=2)
    
    def load_queue(self):
        """Загрузить очередь задач"""
        if self.queue_file.exists():
            with open(self.queue_file) as f:
                return json.load(f)
        return {"queue": [], "next_id": 1}
    
    def save_queue(self, queue_data):
        """Сохранить очередь"""
        self.queue_file.parent.mkdir(parents=True, exist_ok=True)
        with open(self.queue_file, 'w') as f:
            json.dump(queue_data, f, indent=2)
    
    def _generate_task_content(self, task_id, title, description, steps=None):
        """Сгенерировать content для task файла"""
        header = f"# Task {task_id:03d}: {title}\n\n## Цель\n{description}\n\n## Контекст\n- Файлы: TBD\n- Баг/фича: TBD\n\n## Шаги\n"
        steps_block = self._format_steps(steps)
        footer = self._generate_task_footer()
        return header + steps_block + footer

    def _format_steps(self, steps):
        """Форматировать блок шагов для task файла"""
        if not steps:
            return "1. [ ] TBD\n"
        return "".join(f"{i}. [ ] {step}\n" for i, step in enumerate(steps, 1))

    def _generate_task_footer(self):
        """Сгенерировать footer (критерии, статус, приоритет, дата)"""
        return f"""
## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: {self._current_priority}
## Создано: {datetime.now().strftime('%Y-%m-%d %H:%M')}
"""

    def _make_task_entry(self, task_id, file_path, title, priority):
        """Создать dict для task очереди"""
        return {
            "id": task_id,
            "file": str(file_path),
            "title": title,
            "priority": priority,
            "status": "pending"
        }

    def _append_task_to_queue(self, queue_data, task_id, file_path, title, priority):
        """Добавить task entry в очередь"""
        queue_data["queue"].append(self._make_task_entry(task_id, file_path, title, priority))

    def _log_task_reference(self, task_id, title):
        """Task 349: залогировать создание задачи в research_log.md.
        Это позволяет отследить drift (задачи, упомянутые в логе, но не созданные)."""
        if not self.research_log.exists():
            return
        
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M')
        log_entry = f"\n## {timestamp} — Task {task_id}: {title} (CREATED)\n\n"
        
        try:
            with open(self.research_log, 'a') as f:
                f.write(log_entry)
        except Exception as e:
            print(f"Warning: failed to log task creation: {e}")

    def add_task(self, title, description, priority="P2", steps=None):
        """Добавить задачу в очередь"""
        queue_data = self.load_queue()
        task_id = queue_data["next_id"]
        self._current_priority = priority

        task_file = self.tasks_dir / f"task_{task_id:03d}.md"
        content = self._generate_task_content(task_id, title, description, steps)

        task_file.parent.mkdir(parents=True, exist_ok=True)
        with open(task_file, 'w') as f:
            f.write(content)

        self._append_task_to_queue(queue_data, task_id, task_file, title, priority)
        queue_data["next_id"] += 1

        self.save_queue(queue_data)
        
        # Task 349: логировать создание задачи
        self._log_task_reference(task_id, title)
        
        return task_id
    
    def _parse_task_file(self, task_file):
        """Прочитать title и priority из task файла. Возвращает (title, priority)."""
        with open(task_file) as f:
            first_line = f.readline().strip()
        # Ожидается: "# Task 116: test-buildupgradebtnhtml-boundary"
        if ':' in first_line:
            title = first_line.split(':', 1)[1].strip()
        else:
            title = task_file.stem

        priority = "P2"  # default
        with open(task_file) as f:
            for line in f:
                if 'Приоритет:' in line:
                    priority = line.split(':')[1].strip()
                    break
        return title, priority

    def register_existing_tasks(self):
        """Зарегистрировать существующие task_*.md файлы в очереди (для sync disk↔queue)"""
        queue_data = self.load_queue()
        existing_ids = {t["id"] for t in queue_data["queue"]}

        # Найти все task_*.md в tasks/ (не в done/)
        task_files = sorted(self.tasks_dir.glob("task_*.md"))

        for task_file in task_files:
            task_id = self._parse_task_id(task_file)
            if task_id is None or task_id in existing_ids:
                continue

            title, priority = self._parse_task_file(task_file)
            self._append_task_to_queue(queue_data, task_id, task_file, title, priority)

        self._update_next_id(queue_data)
        self.save_queue(queue_data)
        return len(task_files)

    def _parse_task_id(self, task_file):
        """Извлечь ID из имени файла (task_116.md → 116). Возвращает None если не парсится."""
        try:
            return int(task_file.stem.split('_')[1])
        except (IndexError, ValueError):
            return None

    def _update_next_id(self, queue_data):
        """Обновить next_id если нужно (максимальный ID + 1)"""
        if queue_data["queue"]:
            max_id = max(t["id"] for t in queue_data["queue"])
            queue_data["next_id"] = max(queue_data["next_id"], max_id + 1)
    
    def pick_task(self):
        """Взять первую задачу из очереди"""
        queue_data = self.load_queue()
        
        # Находим первую pending задачу
        for i, task in enumerate(queue_data["queue"]):
            if task["status"] == "pending":
                # Перемещаем в current
                state = self.load_current()
                state["current_task"] = task
                state["phase"] = "PICK_TASK"
                self.save_current(state)
                
                # Удаляем из очереди
                queue_data["queue"].pop(i)
                self.save_queue(queue_data)
                
                return task
        
        return None
    
    def _find_task(self, task_id):
        """Найти задачу в current_task ИЛИ в очереди. Возвращает task dict или None."""
        state = self.load_current()
        current = state.get("current_task")
        # Ищем в current_task ИЛИ в очереди (fix task 147: task_manager.py pick
        # не сохраняет current_task, если задача была выбрана напрямую)
        if current and current["id"] == task_id:
            return current
        queue_data = self.load_queue()
        return next((t for t in queue_data["queue"] if t["id"] == task_id), None)

    def _update_status_line(self, task_file, status_line=None):
        """Task 175: обновить '## Статус: pending' → '## Статус: done' перед rename.
        Task 347: status_line параметр для block (blocked).
        Если строки нет — добавить в конец. Ошибки записи не блокируют complete."""
        if status_line is None:
            status_line = f"## Статус: done ({datetime.now().strftime('%Y-%m-%d')})"
        try:
            with open(task_file, 'r') as f:
                content = f.read()
            content = self._replace_or_append_status(content, status_line)
            with open(task_file, 'w') as f:
                f.write(content)
        except Exception as e:
            print(f"Warning: failed to update task status: {e}")

    def _replace_or_append_status(self, content, status_line):
        """Заменить или добавить строку статуса в content"""
        if "## Статус: pending" in content:
            return content.replace("## Статус: pending", status_line)
        lines = content.rstrip().split('\n')
        lines.insert(-1, status_line)
        return '\n'.join(lines)

    def _move_to_done(self, task_file):
        """Task 175: обновить статус-строку и переместить task файл в done/."""
        done_dir = self.tasks_dir / "done"
        done_dir.mkdir(parents=True, exist_ok=True)

        done_file = done_dir / task_file.name
        if task_file.exists():
            self._update_status_line(task_file)
            task_file.rename(done_file)

    def _remove_from_queue(self, task_id):
        """Удалить задачу из очереди."""
        queue_data = self.load_queue()
        queue_data["queue"] = [t for t in queue_data["queue"] if t["id"] != task_id]
        self.save_queue(queue_data)

    def complete_task(self, task_id):
        """Завершить задачу. Возвращает True если успех, False иначе"""
        task = self._find_task(task_id)
        if not task:
            return False

        self._move_to_done(Path(task["file"]))
        self._remove_from_queue(task_id)

        # Сбрасываем current
        state = self.load_current()
        state["current_task"] = None
        state["phase"] = "NO_TASKS"
        self.save_current(state)
        return True
    
    def _archive_blocked_task_file(self, task):
        """Task 206: переместить task файл в done/blocked/ для трассировки.
        Task 347: обновить '## Статус: pending' → '## Статус: blocked (date)' перед rename."""
        task_file = Path(task["file"])
        blocked_dir = self.tasks_dir / "done" / "blocked"
        blocked_dir.mkdir(parents=True, exist_ok=True)
        if task_file.exists():
            status_line = f"## Статус: blocked ({datetime.now().strftime('%Y-%m-%d')})"
            self._update_status_line(task_file, status_line)
            task_file.rename(blocked_dir / task_file.name)

    def _mark_blocked_in_queue(self, task_id, reason):
        """Task 206: пометить задачу blocked в очереди (не удалять — для истории)."""
        queue_data = self.load_queue()
        for t in queue_data["queue"]:
            if t["id"] == task_id:
                t["status"] = "blocked"
                t["block_reason"] = reason
        self.save_queue(queue_data)

    def _is_blocked_current(self, task_id):
        """Task 206: проверить что current_task == task_id"""
        state = self.load_current()
        return state["current_task"] and state["current_task"]["id"] == task_id

    def _block_current_task(self, task_id, reason):
        """Task 206: пометить blocked и сбросить current"""
        state = self.load_current()
        task = state["current_task"]
        task["status"] = "blocked"
        task["block_reason"] = reason
        self._archive_blocked_task_file(task)
        self._mark_blocked_in_queue(task_id, reason)
        # Сбросить current → фаза пойдёт дальше (PICK_TASK или RESEARCH)
        state["current_task"] = None
        state["phase"] = "PICK_TASK"
        self.save_current(state)

    def block_task(self, task_id, reason):
        """Заблокировать задачу. Возвращает True если успех, False иначе.
        v12.539 (fix-taskmanager-block-deadlock): block должен очищать current_task,
        иначе get_next_phase() вечно возвращает ROLLBACK (deadlock). Блокировка =
        отказ от задачи: файл остаётся на месте (со статусом blocked), current сбрасывается.
        v12.600 (fix-taskmanager-block-queue-items): block работает и для queue items.
        v12.601 (task 347): block queue items также архивирует файл в done/blocked/."""
        if self._is_blocked_current(task_id):
            self._block_current_task(task_id, reason)
            return True
        # Task 347: block queue item (не current) — архивировать файл
        queue_data = self.load_queue()
        for t in queue_data["queue"]:
            if t["id"] == task_id:
                self._archive_blocked_task_file(t)
                self._mark_blocked_in_queue(task_id, reason)
                return True
        return False
    
    def _phase_for_status(self, status):
        """Task 206: фаза для статуса задачи."""
        if status == "pending":
            return "IMPLEMENT"
        elif status == "testing":
            return "TEST"
        elif status == "in_progress":
            return "IMPLEMENT"
        elif status == "blocked":
            return "ROLLBACK"
        else:
            return "COMMIT"
    
    def _phase_for_queue(self, queue_data):
        """Task 206: фаза когда нет current task — по очереди.
        Task 294 (fix-phase-blocked-queue): blocked != pickable. Если в очереди
        есть только blocked задачи, фаза = RESEARCH (иначе cron зацикливается на
        PICK_TASK, а pick_task() эти задачи пропускает)."""
        has_pickable = any(t.get("status") == "pending" for t in queue_data["queue"])
        if has_pickable:
            return "PICK_TASK"
        else:
            return "RESEARCH"
    
    def get_next_phase(self):
        """Определить следующую фазу"""
        state = self.load_current()
        
        if state["current_task"]:
            return self._phase_for_status(state["current_task"].get("status", "pending"))
        else:
            return self._phase_for_queue(self.load_queue())
    

def _cmd_phase(tm):
    """Команда phase: показать текущую фазу"""
    print(tm.get_next_phase())


def _cmd_pick(tm):
    """Команда pick: взять задачу из очереди"""
    task = tm.pick_task()
    if task:
        print(f"Picked task {task['id']}: {task['title']}")
    else:
        print("No tasks in queue")


def _cmd_complete(tm, task_id):
    """Команда complete <id>: завершить задачу"""
    if tm.complete_task(task_id):
        print(f"Task {task_id} completed")
        # Task 169: git add state/ tasks/ architecture.md перед коммитом
        import subprocess
        repo_root = Path(__file__).parent
        subprocess.run(["git", "add", "state/", "tasks/", "architecture.md"], cwd=repo_root)
    else:
        print(f"Task {task_id} not completed (no current task or id mismatch)")


def _cmd_block(tm, task_id, reason):
    """Команда block <id> <reason>: заблокировать задачу"""
    tm.block_task(task_id, reason)
    print(f"Task {task_id} blocked: {reason}")


def _cmd_status(tm):
    """Команда status: показать статус"""
    state = tm.load_current()
    print(f"Phase: {state['phase']}")
    if state['current_task']:
        print(f"Current task: {state['current_task']['id']} - {state['current_task']['title']}")
        print(f"Status: {state['current_task'].get('status', 'pending')}")
    else:
        print("Current task: None")


def _cmd_queue(tm):
    """Команда queue: показать очередь задач"""
    queue_data = tm.load_queue()
    print(f"Queue ({len(queue_data['queue'])} tasks):")
    for task in queue_data['queue']:
        print(f"  {task['id']}: {task['title']} [{task['priority']}] ({task['status']})")


def _cmd_register(tm):
    """Команда register: синхронизировать очередь с task_*.md на диске"""
    n = tm.register_existing_tasks()
    print(f"Registered {n} task files from disk into queue")


def _cmd_add_task(tm, title, description, priority, steps):
    """Команда add_task <title> <description> [priority] [steps...]: создать задачу"""
    task_id = tm.add_task(title, description, priority=priority, steps=steps)
    print(f"Created task {task_id}: {title} [{priority}]")


def _print_commands():
    """Вывести список команд"""
    print("  phase          - показать текущую фазу")
    print("  pick           - взять задачу из очереди")
    print("  add_task <title> <desc> [priority] [steps...] - создать задачу")
    print("  complete <id>  - завершить задачу")
    print("  block <id> <reason> - заблокировать задачу")
    print("  status         - показать статус")
    print("  queue          - показать очередь")
    print("  register       - синхронизировать очередь с task_*.md на диске")


def _print_usage():
    """Показать справку по командам"""
    print("Usage: task_manager.py <command> [args]")
    print("Commands:")
    _print_commands()

_COMMANDS = {
    "phase":    lambda tm, argv: _cmd_phase(tm),
    "pick":     lambda tm, argv: _cmd_pick(tm),
    "status":   lambda tm, argv: _cmd_status(tm),
    "queue":    lambda tm, argv: _cmd_queue(tm),
    "register": lambda tm, argv: _cmd_register(tm),
}

_ARG_COMMANDS = {
    "add_task": (_cmd_add_task, 4, "add_task <title> <description> [priority] [steps...]"),
    "complete": (_cmd_complete, 3, "complete <task_id>"),
    "block":    (_cmd_block, 4, "block <task_id> <reason>"),
}


def _handle_simple_cmd(tm, cmd):
    """Handle simple commands (no arguments) from _COMMANDS table."""
    if cmd in _COMMANDS:
        _COMMANDS[cmd](tm, [])
        return True
    return False


def _format_steps(argv):
    """Parse steps from argv[5:] (semicolon-separated, joined with spaces).
    
    Task 316: steps как один аргумент, разделённый точкой с запятой
    CLI: add_task <title> <desc> <priority> "step1;step2;step3"
    """
    if len(argv) <= 5:
        return None
    steps_str = " ".join(argv[5:])
    return [s.strip() for s in steps_str.split(";") if s.strip()]


def _handle_arg_cmd(tm, cmd, argv):
    """Handle argument commands from _ARG_COMMANDS table."""
    if cmd not in _ARG_COMMANDS:
        return False
    
    fn, min_len, usage = _ARG_COMMANDS[cmd]
    if len(argv) < min_len:
        print(f"Usage: task_manager.py {usage}")
        return True
    
    if cmd == "complete":
        fn(tm, int(argv[2]))
    elif cmd == "add_task":
        title, desc = argv[2], argv[3]
        priority = argv[4] if len(argv) > 4 else "P2"
        fn(tm, title, desc, priority, _format_steps(argv))
    else:
        fn(tm, int(argv[2]), " ".join(argv[3:]))
    return True


def _dispatch(tm, cmd, argv):
    """Диспетчер команд: simple → arg → unknown."""
    if _handle_simple_cmd(tm, cmd):
        return
    if _handle_arg_cmd(tm, cmd, argv):
        return
    print(f"Unknown command: {cmd}")


def main():
    """CLI interface — dispatcher"""
    import sys

    if len(sys.argv) < 2:
        _print_usage()
        return

    tm = TaskManager()
    _dispatch(tm, sys.argv[1], sys.argv)


if __name__ == "__main__":
    main()

