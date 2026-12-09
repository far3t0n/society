#!/bin/bash
# Script 1: Извлечение всех публичных функций из js/*.js
cd /home/u/society

echo "=== PUBLIC FUNCTIONS IN CODE ==="
for file in js/*.js; do
    if [[ ! "$file" =~ tests ]]; then
        grep -E "^function [a-zA-Z]" "$file" | while read -r line; do
            func_name=$(echo "$line" | sed -E 's/^function ([a-zA-Z0-9_]+).*/\1/')
            echo "$file|$func_name"
        done
    fi
done

echo ""
echo "=== TEST FILES ==="
ls js/tests/*.js | wc -l