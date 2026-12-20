#!/bin/bash
# deploy_commit.sh: commit + push в deploy repo после cp
# Usage: ./scripts/deploy_commit.sh "commit message"
# Exit 0: успех, Exit 1: ошибка

set -e

DEPLOY_DIR="${SOCIETY_DEPLOY_DIR:-/tmp/far3t0n.github.io}"
MSG="${1:-society: deploy sync}"

if [ ! -d "$DEPLOY_DIR/.git" ]; then
    echo "ERROR: Deploy repo not found at $DEPLOY_DIR"
    exit 1
fi

cd "$DEPLOY_DIR"

# Проверить есть ли изменения
if git diff-index --quiet HEAD --; then
    echo "✓ No changes to commit"
    exit 0
fi

# Commit
git add society/
git commit -m "$MSG"

# Push
git push origin main

echo "✓ Deploy committed and pushed"
exit 0