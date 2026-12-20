#!/bin/bash
# verify_deploy.sh: проверка синхронизации deploy vs source
# Usage: ./scripts/verify_deploy.sh
# Exit 0: синхронизировано, Exit 1: расхождения

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_DIR="${SOCIETY_SOURCE_DIR:-$(cd "$SCRIPT_DIR/.." && pwd)}"
DEPLOY_DIR="${SOCIETY_DEPLOY_DIR:-/tmp/far3t0n.github.io/society}"

# Директории для проверки. scripts/state — tracked в deploy git (task 195
# сделал .gitignore зеркалом), значит копии ОБЯЗАНЫ совпадать. tasks/ исключён из
# CHECK_DIRS: deploy .gitignore игнорирует society/tasks/ (untracked), verify не может
# требовать совпадения того, что не коммитится. logs/ и node_modules/ не проверяем.
CHECK_DIRS="js scripts state index.html architecture.md CODING_RULES.md"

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
        if ! diff -rq --exclude='.git' --exclude='logs' --exclude='*.log' --exclude='bug-report.json' --exclude='__pycache__' "$SRC_PATH" "$DEPLOY_PATH" > /dev/null 2>&1; then
            echo "DIFF in directory: $item"
            diff -rq --exclude='.git' --exclude='logs' --exclude='*.log' --exclude='bug-report.json' --exclude='__pycache__' "$SRC_PATH" "$DEPLOY_PATH" 2>&1 | head -10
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

# Проверка git sync: unpushed + behind vs origin/main
# ВАЖНО: git repo в родителе DEPLOY_DIR (/tmp/far3t0n.github.io), не в society/
GIT_REPO_DIR="$(dirname "$DEPLOY_DIR")"
echo ""
echo "=== Git Sync Check ==="

if [ -d "$GIT_REPO_DIR/.git" ]; then
    # Fetch latest from origin (quiet)
    git -C "$GIT_REPO_DIR" fetch origin --quiet 2>/dev/null

    # Check 1: unpushed commits (HEAD ahead of origin/main)
    UNPUSHED=$(git -C "$GIT_REPO_DIR" log origin/main..HEAD --oneline 2>/dev/null | grep -c .)
    if [ "$UNPUSHED" -gt 0 ]; then
        echo "✗ Deploy repo has $UNPUSHED unpushed commit(s) vs origin/main:"
        git -C "$GIT_REPO_DIR" log origin/main..HEAD --oneline | head -5
        echo "  → Pages servит СТАРУЮ версию. Запушь: git -C $GIT_REPO_DIR push origin main"
        EXIT_CODE=1
    else
        echo "✓ No unpushed commits"
    fi

    # Check 2: behind commits (HEAD behind origin/main) — task 176, 182 прецеденты
    BEHIND=$(git -C "$GIT_REPO_DIR" rev-list --count HEAD..origin/main 2>/dev/null)
    if [ "$BEHIND" -gt 0 ]; then
        echo "✗ Deploy repo is $BEHIND commit(s) BEHIND origin/main:"
        git -C "$GIT_REPO_DIR" log HEAD..origin/main --oneline | head -5
        echo "  → Deploy lag. Pull: git -C $GIT_REPO_DIR pull origin main"
        EXIT_CODE=1
    else
        echo "✓ Deploy repo not behind origin/main"
    fi
else
    echo "• Deploy parent is not a git repo ($GIT_REPO_DIR) — git sync check skipped"
fi

# Check 3: research_log.md size (task 242) — warning при >1000 строк
LOG_FILE="$SOURCE_DIR/state/research_log.md"
if [ -f "$LOG_FILE" ]; then
    LOG_LINES=$(wc -l < "$LOG_FILE")
    if [ "$LOG_LINES" -gt 1000 ]; then
        echo ""
        echo "⚠ research_log.md: $LOG_LINES lines (>1000) — run: python3 scripts/rotate_research_log.py"
    fi
fi

echo ""
if [ $EXIT_CODE -eq 0 ]; then
    echo "✓ Deploy is in sync with source"
else
    echo "✗ Deploy has differences — run cp to sync"
fi

exit $EXIT_CODE