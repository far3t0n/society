#!/bin/bash
# Unified test runner for Society (JS + Python)
set -e

echo "=== JS Tests (node js/tests/run-all.js) ==="
node js/tests/run-all.js

echo ""
echo "=== Python Tests (python3 -m unittest discover tests/) ==="
python3 -m unittest discover tests/

echo ""
echo "✓ All tests passed"