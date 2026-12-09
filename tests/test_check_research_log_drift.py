#!/usr/bin/env python3
"""
Tests for check_research_log_drift.py (Task 349)
"""
import sys
import tempfile
import shutil
from pathlib import Path
from unittest import TestCase

sys.path.insert(0, str(Path(__file__).parent.parent))

# Import the functions to test
sys.path.insert(0, str(Path(__file__).parent.parent / 'scripts'))
from check_research_log_drift import collect_task_ids, extract_mentioned_ids


class TestResearchLogDrift(TestCase):
    """Tests for research log drift detection"""
    
    def setUp(self):
        """Create temporary directory structure"""
        self.test_dir = tempfile.mkdtemp()
        self.tasks_dir = Path(self.test_dir) / 'tasks'
        self.done_dir = self.tasks_dir / 'done'
        self.blocked_dir = self.done_dir / 'blocked'
        self.state_dir = Path(self.test_dir) / 'state'
        
        self.tasks_dir.mkdir(parents=True)
        self.done_dir.mkdir(parents=True)
        self.blocked_dir.mkdir(parents=True)
        self.state_dir.mkdir(parents=True)
    
    def tearDown(self):
        """Clean up temp directory"""
        shutil.rmtree(self.test_dir)
    
    def test_collect_task_ids_from_tasks(self):
        """Test collecting IDs from tasks/ directory"""
        (self.tasks_dir / 'task_001.md').touch()
        (self.tasks_dir / 'task_123.md').touch()
        
        ids = collect_task_ids(self.test_dir)
        self.assertIn(1, ids)
        self.assertIn(123, ids)
    
    def test_collect_task_ids_from_done(self):
        """Test collecting IDs from tasks/done/ directory"""
        (self.done_dir / 'task_045.md').touch()
        (self.done_dir / 'task_999.md').touch()
        
        ids = collect_task_ids(self.test_dir)
        self.assertIn(45, ids)
        self.assertIn(999, ids)
    
    def test_collect_task_ids_from_blocked(self):
        """Test collecting IDs from tasks/done/blocked/ directory"""
        (self.blocked_dir / 'task_287.md').touch()
        (self.blocked_dir / 'task_343.md').touch()
        
        ids = collect_task_ids(self.test_dir)
        self.assertIn(287, ids)
        self.assertIn(343, ids)
    
    def test_extract_mentioned_ids_basic(self):
        """Test extracting task IDs from research log"""
        log = """
        Task 312 completed. Also task_343 mentioned.
        Task 347 fixed. See task 349 for details.
        """
        ids = extract_mentioned_ids(log)
        self.assertEqual(ids, {312, 343, 347, 349})
    
    def test_extract_mentioned_ids_duplicates(self):
        """Test that duplicate mentions return unique set"""
        log = "task 100, task_100, Task 100, task 100"
        ids = extract_mentioned_ids(log)
        self.assertEqual(ids, {100})
    
    def test_extract_mentioned_ids_no_matches(self):
        """Test log with no task references"""
        log = "No tasks mentioned here."
        ids = extract_mentioned_ids(log)
        self.assertEqual(ids, set())
    
    def test_drift_detection_integration(self):
        """Integration test: log mentions task that doesn't exist on disk"""
        # Create disk files
        (self.tasks_dir / 'task_100.md').touch()
        (self.done_dir / 'task_200.md').touch()
        
        # Log mentions 100, 200, 300 (300 doesn't exist)
        log_content = "task 100 done, task_200 completed, task 300 pending"
        
        disk_ids = collect_task_ids(self.test_dir)
        mentioned_ids = extract_mentioned_ids(log_content)
        orphaned = mentioned_ids - disk_ids
        
        self.assertIn(300, orphaned)
        self.assertNotIn(100, orphaned)
        self.assertNotIn(200, orphaned)


if __name__ == '__main__':
    import unittest
    unittest.main()