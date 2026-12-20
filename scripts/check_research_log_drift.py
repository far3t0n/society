#!/usr/bin/env python3
"""
check_research_log_drift.py — Task 349: research-log-drift-detection

Проверяет, что все task_NNN упоминания в research_log.md существуют на диске
(tasks/, tasks/done/, tasks/done/blocked/).

Usage: python3 scripts/check_research_log_drift.py
Exit code: 0 если нет drift, 1 если найдены orphaned references.
"""
import re
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def collect_task_ids(base_dir=None):
    """Собрать все task IDs с диска (tasks/, done/, blocked/)."""
    base = Path(base_dir) if base_dir is not None else BASE_DIR
    ids = set()
    
    # tasks/ (текущие pending)
    for f in base.glob('tasks/task_*.md'):
        if f.stem.split('_')[1].isdigit():
            ids.add(int(f.stem.split('_')[1]))
    
    # tasks/done/ (завершённые)
    for f in base.glob('tasks/done/task_*.md'):
        if f.stem.split('_')[1].isdigit():
            ids.add(int(f.stem.split('_')[1]))
    
    # tasks/done/blocked/ (заблокированные)
    for f in base.glob('tasks/done/blocked/task_*.md'):
        if f.stem.split('_')[1].isdigit():
            ids.add(int(f.stem.split('_')[1]))
    
    return ids


def extract_mentioned_ids(log_content):
    """Извлечь все task_NNN упоминания из research_log.md."""
    # Паттерн: task 123, task_123, Task 123, Task_123
    pattern = r'[Tt]ask[_ ](\d{3})'
    return set(int(m) for m in re.findall(pattern, log_content))


def main() -> int:
    log_file = BASE_DIR / 'state' / 'research_log.md'
    if not log_file.exists():
        print(f"ERROR: {log_file} not found")
        return 1
    
    log_content = log_file.read_text()
    
    # Собрать все IDs с диска
    disk_ids = collect_task_ids()
    
    # Извлечь IDs из research_log
    mentioned_ids = extract_mentioned_ids(log_content)
    
    # Найти orphaned (упомянуты в логе, но не существуют на диске)
    orphaned = mentioned_ids - disk_ids
    
    print(f"research_log.md: {len(mentioned_ids)} unique task IDs mentioned")
    print(f"Disk: {len(disk_ids)} task files found")
    
    if orphaned:
        print(f"\nDRIFT DETECTED: {len(orphaned)} orphaned references")
        print("Task IDs mentioned in research_log but NOT on disk:")
        for tid in sorted(orphaned):
            print(f"  task_{tid:03d}")
        return 1
    else:
        print("\nOK: 0 orphaned references")
        return 0


if __name__ == '__main__':
    sys.exit(main())