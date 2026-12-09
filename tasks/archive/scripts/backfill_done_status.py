#!/usr/bin/env python3
"""
Backfill status for completed tasks in tasks/done/

Replaces "## Статус: pending" → "## Статус: done (backfilled)"
in task files that are already in the done/ directory.
"""

import sys
from pathlib import Path
from datetime import datetime


def backfill_done_status(tasks_dir: Path, dry_run: bool = False) -> int:
    """
    Backfill status in done/ directory.
    
    Args:
        tasks_dir: Path to tasks/ directory
        dry_run: If True, only show what would be changed
    
    Returns:
        Number of files modified
    """
    done_dir = tasks_dir / "done"
    if not done_dir.exists():
        print(f"Directory not found: {done_dir}")
        return 0
    
    modified = 0
    pending_files = list(done_dir.glob("task_*.md"))
    
    for task_file in pending_files:
        try:
            content = task_file.read_text()
            
            # Check if status line exists and is pending
            if "## Статус: pending" not in content:
                continue
            
            # Replace pending → done (backfilled)
            new_content = content.replace(
                "## Статус: pending",
                "## Статус: done (backfilled)"
            )
            
            if dry_run:
                print(f"[DRY-RUN] Would update: {task_file.name}")
                modified += 1
            else:
                task_file.write_text(new_content)
                print(f"Updated: {task_file.name}")
                modified += 1
                
        except Exception as e:
            print(f"Error processing {task_file.name}: {e}", file=sys.stderr)
    
    return modified


if __name__ == "__main__":
    tasks_dir = Path("/home/u/society/tasks")
    
    dry_run = "--dry-run" in sys.argv
    
    print(f"Tasks dir: {tasks_dir}")
    print(f"Dry run: {dry_run}")
    print("-" * 40)
    
    count = backfill_done_status(tasks_dir, dry_run=dry_run)
    
    print("-" * 40)
    if dry_run:
        print(f"Would update {count} files")
    else:
        print(f"Updated {count} files")