#!/bin/bash
# verify_deploy.sh: проверка синхронизации deploy vs source
# Usage: ./scripts/verify_deploy.sh
# Exit 0: синхронизировано, Exit 1: расхождения

SOURCE_DIR="/home/u/society"
DEPLOY_DIR="/tmp/far3t0n.github.io/society"

# Директории для проверки (исключая .git, logs, tasks)
CHECK_DIRS="js index.html architecture.md CODING_RULES.md"

echo "=== Deploy Verification ==="
echo "Source: $SOURCE_DIR"
echo "Deploy: $DEPLOY_DIR"
echo ""

if [ ! -d "$DEPLOY_DIR" ]; then
    echo "ERROR: Deploy directory not found"
    exit 1
fi

EXIT_CODE=0

for item in $CHECK_DIRS; do
    SRC_PATH="$SOURCE_DIR/$item"
    DEPLOY_PATH="$DEPLOY_DIR/$item"
    
    if [ ! -e "$SRC_PATH" ]; then
        continue
    fi
    
    if [ -d "$SRC_PATH" ]; then
        # Директория — рекурсивный diff (bug-report.json исключён: генерируется тестами, не tracked в deploy)
        if ! diff -rq --exclude='.git' --exclude='logs' --exclude='*.log' --exclude='bug-report.json' "$SRC_PATH" "$DEPLOY_PATH" > /dev/null 2>&1; then
            echo "DIFF in directory: $item"
            diff -rq --exclude='.git' --exclude='logs' --exclude='*.log' --exclude='bug-report.json' "$SRC_PATH" "$DEPLOY_PATH" 2>&1 | head -10
            EXIT_CODE=1
        fi
    else
        # Файл — прямой diff
        if ! diff -q "$SRC_PATH" "$DEPLOY_PATH" > /dev/null 2>&1; then
            echo "DIFF in file: $item"
            diff "$SRC_PATH" "$DEPLOY_PATH" 2>&1 | head -10
            EXIT_CODE=1
        fi
    fi
done

# Проверка git sync: unpushed commits vs origin/main
# ВАЖНО: git repo в родителе DEPLOY_DIR (/tmp/far3t0n.github.io), не в society/
GIT_REPO_DIR="$(dirname "$DEPLOY_DIR")"
echo ""
echo "=== Git Sync Check ==="
UNPUSHED=$(git -C "$GIT_REPO_DIR" log origin/main..HEAD --oneline 2>/dev/null | grep -c .)
if [ "$UNPUSHED" -gt 0 ]; then
    echo "✗ Deploy repo has $UNPUSHED unpushed commit(s) vs origin/main:"
    git -C "$GIT_REPO_DIR" log origin/main..HEAD --oneline | head -5
    echo "  → Pages servит СТАРУЮ версию. Запушь: git -C $GIT_REPO_DIR push origin main"
    EXIT_CODE=1
else
    echo "✓ Deploy repo in sync with origin/main"
fi

echo ""
if [ $EXIT_CODE -eq 0 ]; then
    echo "✓ Deploy is in sync with source"
else
    echo "✗ Deploy has differences — run cp to sync"
fi

exit $EXIT_CODE