#!/bin/bash
# Extract all public functions from js/*.js files
# Output: module|func|line|signature

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1

for f in js/*.js; do
  module="$f"
  grep -n "^function\|^const.*=.*function" "$f" | while IFS=: read -r line rest; do
    # Extract function name
    fname=$(echo "$rest" | sed 's/^function \([a-zA-Z_][a-zA-Z0-9_]*\).*/\1/')
    # Extract signature (from function keyword to opening brace or end of line)
    sig=$(echo "$rest" | sed 's/ {.*//' | sed 's/ {$//')
    if [ -n "$fname" ]; then
      echo "$module|$fname|$line|$sig"
    fi
  done
done