#!/bin/bash
# Unified test runner for Society (JS + Python)
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1

echo "=== JS Tests (node js/tests/run-all.js) ==="
node js/tests/run-all.js

echo ""
echo "=== Python Tests (python3 -m unittest discover tests/) ==="
python3 -m unittest discover tests/

echo ""
echo "✓ All tests passed"