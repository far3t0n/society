#!/usr/bin/env python3
"""Unit tests for task_manager.py"""

import json
import tempfile
import shutil
from pathlib import Path
from unittest import TestCase
import sys

sys.path.insert(0, str(Path(__file__).parent.parent))
from task_manager import TaskManager


class TestTaskManager(TestCase):
    """Tests for TaskManager class"""
    
    def setUp(self):
        """Create temporary directory for tests"""
        self.test_dir = tempfile.mkdtemp()
        self.state_dir = Path(self.test_dir) / "state"
        self.tasks_dir = Path(self.test_dir) / "tasks"
        self.state_dir.mkdir()
        self.tasks_dir.mkdir()
        
        # Pass paths to constructor (new API)
        self.tm = TaskManager(state_dir=self.state_dir, tasks_dir=self.tasks_dir)
    
    def tearDown(self):
        """Remove temporary directory"""
        shutil.rmtree(self.test_dir)
    
    def test_add_task_creates_file(self):
        """Test add_task: creates task file and updates queue"""
        task_id = self.tm.add_task("Test Task", "Description", "P1", ["Step 1"])
        
        self.assertEqual(task_id, 1)
        
        task_file = self.tasks_dir / "task_001.md"
        self.assertTrue(task_file.exists())
        
        with open(task_file) as f:
            content = f.read()
        self.assertIn("Test Task", content)
        self.assertIn("P1", content)
        
        queue = self.tm.load_queue()
        self.assertEqual(len(queue["queue"]), 1)
        self.assertEqual(queue["queue"][0]["id"], 1)
    
    def test_pick_task_moves_to_current(self):
        """Test pick_task: moves task from queue to current"""
        self.tm.add_task("Pick Test", "Description")
        
        task = self.tm.pick_task()
        
        self.assertIsNotNone(task)
        self.assertEqual(task["id"], 1)
        
        state = self.tm.load_current()
        self.assertEqual(state["current_task"]["id"], 1)
        
        queue = self.tm.load_queue()
        self.assertEqual(len(queue["queue"]), 0)
    
    def test_complete_task_moves_to_done(self):
        """Test complete_task: moves task to done directory"""
        self.tm.add_task("Complete Test", "Description")
        self.tm.pick_task()
        
        result = self.tm.complete_task(1)
        
        self.assertTrue(result)
        
        done_dir = self.tasks_dir / "done"
        self.assertTrue(done_dir.exists())
        self.assertTrue((done_dir / "task_001.md").exists())
        
        state = self.tm.load_current()
        self.assertIsNone(state["current_task"])
    
    def test_block_task_moves_to_blocked_dir(self):
        """Test block_task: moves file to done/blocked/ and clears current_task (v12.539 fix)"""
        self.tm.add_task("Block Test", "Description")
        self.tm.pick_task()
        
        result = self.tm.block_task(1, "Test reason")
        
        self.assertTrue(result)
        
        # File should be moved to tasks/done/blocked/
        blocked_dir = self.tasks_dir / "done" / "blocked"
        self.assertTrue(blocked_dir.exists())
        self.assertTrue((blocked_dir / "task_001.md").exists())
        
        # current_task should be None (deadlock fix v12.539)
        state = self.tm.load_current()
        self.assertIsNone(state["current_task"])
    
    def test_block_queue_item_archives_file(self):
        """Test block_task on queue item: file archived to done/blocked/ + status updated (task 347)"""
        self.tm.add_task("Queue Block Test", "Description")
        
        result = self.tm.block_task(1, "Queue reason")
        
        self.assertTrue(result)
        
        # File should be archived to tasks/done/blocked/
        blocked_dir = self.tasks_dir / "done" / "blocked"
        self.assertTrue(blocked_dir.exists())
        self.assertTrue((blocked_dir / "task_001.md").exists())
        
        # Original file should be gone
        self.assertFalse((self.tasks_dir / "task_001.md").exists())
        
        # Status line should be updated
        with open(blocked_dir / "task_001.md") as f:
            content = f.read()
        self.assertIn("## Статус: blocked", content)
        self.assertNotIn("## Статус: pending", content)
        
        # Queue entry should be blocked
        queue = self.tm.load_queue()
        task = next(t for t in queue["queue"] if t["id"] == 1)
        self.assertEqual(task["status"], "blocked")
        self.assertEqual(task["block_reason"], "Queue reason")

    def test_add_task_logs_to_research_log(self):
        """Test add_task: logs task creation to research_log.md (task 349)"""
        # Create research_log.md
        research_log = self.state_dir / "research_log.md"
        research_log.write_text("# Research Log\n\n")
        
        task_id = self.tm.add_task("Test Logging", "Description")
        
        # Check that log entry was appended
        with open(research_log) as f:
            content = f.read()
        
        self.assertIn("Task 1: Test Logging (CREATED)", content)
    
    def test_add_task_no_research_log(self):
        """Test add_task: doesn't fail if research_log.md doesn't exist (task 349)"""
        # Don't create research_log.md
        task_id = self.tm.add_task("No Log Test", "Description")
        
        # Task should still be created
        self.assertEqual(task_id, 1)
        self.assertTrue((self.tasks_dir / "task_001.md").exists())


if __name__ == "__main__":
    import unittest
    unittest.main()
