#!/bin/bash
# bump-deploy.sh — bump версии, синхронизация, деплой
set -e
cd /home/u/society

# 1. Bump версии в config.js (последняя цифра)
VER=$(grep -oP "VERSION:\s*'v[0-9]+\.[0-9]+'" js/config.js | grep -oP '[0-9]+\.[0-9]+')
MAJOR=$(echo "$VER" | cut -d. -f1)
MINOR=$(echo "$VER" | cut -d. -f2)
NEW_MINOR=$((MINOR + 1))
NEW_FULL="${MAJOR}.${NEW_MINOR}"

sed -i "s/VERSION: 'v[0-9.]+'/VERSION: 'v${NEW_FULL}'/" js/config.js
echo "Bump: $VER → v$NEW_FULL"

# 2. Подставить версию в index.html (cache bust)
sed -i "s/?v=v[0-9.]*/?v=v${NEW_FULL}/g" index.html

# 3. Git commit + push
git add -A
git -c user.name=hermes -c user.email=hermes@local commit -m "bump v${NEW_FULL} + cache bust"
git push origin main

# 4. Deploy
cp index.html /tmp/far3t0n.github.io/society/
cp -r js /tmp/far3t0n.github.io/society/
cd /tmp/far3t0n.github.io
git add -A
git -c user.name=hermes -c user.email=hermes@local commit -m "society v${NEW_FULL}: deploy"
git push origin main

echo "Done: v${NEW_FULL} deployed"
