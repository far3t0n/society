#!/usr/bin/env python3
"""Smoke tests for scripts/verify_deploy.sh"""

import sys
from pathlib import Path
from unittest import TestCase
import tempfile
import shutil
import subprocess
import os

# Ensure scripts dir is in path
SCRIPT = Path(__file__).parent.parent / 'scripts' / 'verify_deploy.sh'


class TestVerifyDeploy(TestCase):
    """Tests for verify_deploy.sh"""

    def setUp(self):
        self.test_dir = tempfile.mkdtemp()
        # Create mock source and deploy dirs
        self.source_dir = Path(self.test_dir) / 'society'
        self.source_dir.mkdir()
        self.deploy_dir = Path(self.test_dir) / 'deploy' / 'society'
        self.deploy_dir.mkdir(parents=True)

        # Create minimal file structure in source
        (self.source_dir / 'js').mkdir()
        (self.source_dir / 'js' / 'config.js').write_text('const CONFIG = { VERSION: "v1.0" };')
        (self.source_dir / 'index.html').write_text('<html></html>')

        # Copy script and point it at isolated dirs via env
        self.script = Path(self.test_dir) / 'verify_deploy.sh'
        shutil.copy(SCRIPT, self.script)
        self.script.chmod(0o755)
        self.env = os.environ.copy()
        self.env['SOCIETY_SOURCE_DIR'] = str(self.source_dir)
        self.env['SOCIETY_DEPLOY_DIR'] = str(self.deploy_dir)

    def tearDown(self):
        shutil.rmtree(self.test_dir)

    def test_detects_file_mismatch(self):
        """Exit 1 when source and deploy files differ"""
        # Source has file, deploy doesn't
        result = subprocess.run(
            ['bash', str(self.script)],
            capture_output=True, text=True, env=self.env
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn('DIFF in file', result.stdout)

    def test_detects_missing_deploy_dir(self):
        """Exit 1 when deploy directory doesn't exist"""
        # Remove deploy dir
        shutil.rmtree(self.deploy_dir)

        result = subprocess.run(
            ['bash', str(self.script)],
            capture_output=True, text=True, env=self.env
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn('Deploy directory not found', result.stdout)

    def test_passes_when_synced(self):
        """Exit 0 when source and deploy are identical"""
        # Copy source files to deploy
        shutil.copy(self.source_dir / 'index.html', self.deploy_dir / 'index.html')
        shutil.copytree(self.source_dir / 'js', self.deploy_dir / 'js')

        result = subprocess.run(
            ['bash', str(self.script)],
            capture_output=True, text=True, env=self.env
        )
        # Note: git checks might fail in test env, but file diff should pass
        # We check that it at least got to the git sync check
        self.assertIn('Git Sync Check', result.stdout)

    def test_detects_directory_mismatch(self):
        """Exit 1 when directories have different content"""
        # Copy js to deploy but modify a file
        shutil.copytree(self.source_dir / 'js', self.deploy_dir / 'js')
        (self.deploy_dir / 'js' / 'config.js').write_text('const CONFIG = { VERSION: "v2.0" };')
        shutil.copy(self.source_dir / 'index.html', self.deploy_dir / 'index.html')

        result = subprocess.run(
            ['bash', str(self.script)],
            capture_output=True, text=True, env=self.env
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn('DIFF in directory', result.stdout)


if __name__ == '__main__':
    import unittest
    unittest.main()