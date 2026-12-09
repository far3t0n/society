#!/usr/bin/env python3
"""Smoke tests for scripts/sync_cache_bust.py"""

import sys
from pathlib import Path
from unittest import TestCase
import tempfile
import shutil
import subprocess
import os

# Ensure scripts dir is in path
SCRIPT = Path(__file__).parent.parent / 'scripts' / 'sync_cache_bust.py'


class TestSyncCacheBust(TestCase):
    """Tests for sync_cache_bust.py"""

    def setUp(self):
        self.test_dir = tempfile.mkdtemp()
        self.script = Path(self.test_dir) / 'sync_cache_bust.py'
        shutil.copy(SCRIPT, self.script)

        # Create minimal config.js with VERSION
        js_dir = Path(self.test_dir) / 'js'
        js_dir.mkdir()
        config = js_dir / 'config.js'
        config.write_text("const CONFIG = { VERSION: 'v99.001' };")

        # Create minimal index.html with ?v= patterns
        html = Path(self.test_dir) / 'index.html'
        html.write_text(
            '<html><head><link href="css/style.css?v=v99.001">'
            '<script src="js/game.js?v=v99.001"></script></head></html>'
        )

        # Patch ROOT in script to point to test_dir
        self.script.write_text(
            self.script.read_text()
            .replace("ROOT = Path(__file__).resolve().parent.parent",
                     f"ROOT = Path('{self.test_dir}')")
        )

    def tearDown(self):
        shutil.rmtree(self.test_dir)

    def test_check_passes_when_synced(self):
        """--check exits 0 when all ?v= match CONFIG.VERSION"""
        result = subprocess.run(
            [sys.executable, str(self.script), '--check'],
            capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 0)
        self.assertIn('OK:', result.stdout)

    def test_check_fails_when_stale(self):
        """--check exits 1 when ?v= doesn't match CONFIG.VERSION"""
        # Change index.html to use old version
        html = Path(self.test_dir) / 'index.html'
        html.write_text(
            '<html><head><link href="css/style.css?v=v1.000">'
            '<script src="js/game.js?v=v1.000"></script></head></html>'
        )

        result = subprocess.run(
            [sys.executable, str(self.script), '--check'],
            capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn('MISMATCH:', result.stdout)

    def test_fix_updates_stale_versions(self):
        """--fix syncs all ?v= to CONFIG.VERSION"""
        # Write stale versions
        html = Path(self.test_dir) / 'index.html'
        html.write_text(
            '<html><head><link href="css/style.css?v=v1.000">'
            '<script src="js/game.js?v=v2.000"></script></head></html>'
        )

        result = subprocess.run(
            [sys.executable, str(self.script), '--fix'],
            capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 0)
        self.assertIn('FIXED:', result.stdout)

        # Verify all ?v= are now v99.001
        content = html.read_text()
        self.assertNotIn('v=v1.000', content)
        self.assertNotIn('v=v2.000', content)
        self.assertIn('v=v99.001', content)

    def test_get_version_raises_on_missing(self):
        """get_version exits with error if VERSION not found"""
        # Use content that doesn't contain VERSION at all (NOVERSION would
        # still match because the regex VERSION: matches inside NOVERSION:)
        config = Path(self.test_dir) / 'js' / 'config.js'
        config.write_text("const CONFIG = {};")

        result = subprocess.run(
            [sys.executable, str(self.script), '--check'],
            capture_output=True, text=True
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('VERSION not found', result.stderr)


if __name__ == '__main__':
    import unittest
    unittest.main()