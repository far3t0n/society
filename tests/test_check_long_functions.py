#!/usr/bin/env python3
"""Smoke tests for scripts/check_long_functions.py"""

import sys
from pathlib import Path
from unittest import TestCase
import tempfile
import shutil
import subprocess
import os

# Ensure scripts dir is in path
SCRIPT = Path(__file__).parent.parent / 'scripts' / 'check_long_functions.py'


class TestCheckLongFunctions(TestCase):
    """Tests for check_long_functions.py"""

    def setUp(self):
        self.test_dir = tempfile.mkdtemp()
        self.script = Path(self.test_dir) / 'check_long_functions.py'
        shutil.copy(SCRIPT, self.script)

        # Create minimal js dir structure
        js_dir = Path(self.test_dir) / 'js'
        js_dir.mkdir()

        # Patch ROOT in script to point to test_dir
        self.script.write_text(
            self.script.read_text()
            .replace("os.path.dirname(os.path.dirname(os.path.abspath(__file__)))",
                     f"'{self.test_dir}'")
        )

    def tearDown(self):
        shutil.rmtree(self.test_dir)

    def test_no_violations_when_clean(self):
        """Exit 0 when all functions are <= 20 lines"""
        # Write a clean JS file with a short function
        js_file = Path(self.test_dir) / 'js' / 'test.js'
        js_file.write_text("""
function shortFunc() {
  const a = 1;
  const b = 2;
  return a + b;
}
""")

        result = subprocess.run(
            [sys.executable, str(self.script)],
            capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 0)
        self.assertIn('OK:', result.stdout)

    def test_detects_violation(self):
        """Exit 1 and report when function > 20 lines"""
        # Write a JS file with a long function
        js_file = Path(self.test_dir) / 'js' / 'long.js'
        lines = ['function longFunc() {']
        for i in range(25):
            lines.append(f'  const x{i} = {i};')
        lines.append('  return 0;')
        lines.append('}')
        js_file.write_text('\n'.join(lines))

        result = subprocess.run(
            [sys.executable, str(self.script)],
            capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn('FAIL:', result.stdout)
        self.assertIn('longFunc', result.stdout)

    def test_ignores_tests_dir(self):
        """Does not scan tests/ directory (only js/*.js)"""
        # Create tests/ with a long function
        tests_dir = Path(self.test_dir) / 'js' / 'tests'
        tests_dir.mkdir(parents=True)
        test_file = tests_dir / 'long_test.js'
        lines = ['function longTest() {']
        for i in range(25):
            lines.append(f'  const x{i} = {i};')
        lines.append('}')
        test_file.write_text('\n'.join(lines))

        result = subprocess.run(
            [sys.executable, str(self.script)],
            capture_output=True, text=True
        )
        # Should pass because tests/ is not scanned (glob 'js/*.js')
        self.assertEqual(result.returncode, 0)

    def test_handles_const_arrow_functions(self):
        """Detects const fn = () => style"""
        js_file = Path(self.test_dir) / 'js' / 'arrow.js'
        lines = ['const longArrow = () => {']
        for i in range(25):
            lines.append(f'  const x{i} = {i};')
        lines.append('  return 0;')
        lines.append('}')
        js_file.write_text('\n'.join(lines))

        result = subprocess.run(
            [sys.executable, str(self.script)],
            capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn('longArrow', result.stdout)

    def test_handles_empty_file(self):
        """Does not crash on empty file"""
        js_file = Path(self.test_dir) / 'js' / 'empty.js'
        js_file.write_text('')

        result = subprocess.run(
            [sys.executable, str(self.script)],
            capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 0)


if __name__ == '__main__':
    import unittest
    unittest.main()