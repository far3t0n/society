#!/bin/bash
# bump-deploy.sh — bump версии, синхронизация, деплой
set -e
cd /home/u/society

# 1. Bump версии в config.js
VER=$(grep -oP "VERSION:\s*'v[0-9]+\.[0-9]+'" js/config.js | grep -oP "\.[0-9]+$" | tr -d '.')
NEW_VER=$((VER + 1))
MAJOR=$(grep -oP "VERSION:\s*'v[0-9]+" js/config.js | grep -oP "[0-9]+$")
NEW_FULL="v${MAJOR}.${NEW_VER}"

sed -i "s/VERSION: 'v[0-9.]*'/VERSION: '${NEW_FULL}'/" js/config.js
echo "Bump: v${MAJOR}.${VER} → ${NEW_FULL}"

# 2. Подставить версию в index.html (cache bust)
sed -i "s/?v=v[0-9.]*/?v=${NEW_FULL}/g" index.html

# 3. Git commit + push
git add -A
git -c user.name=hermes -c user.email=hermes@local commit -m "bump ${NEW_FULL} + cache bust"
git push origin main

# 4. Deploy
cp index.html /tmp/far3t0n.github.io/society/
cp -r js /tmp/far3t0n.github.io/society/
cd /tmp/far3t0n.github.io
git add -A
git -c user.name=hermes -c user.email=hermes@local commit -m "society ${NEW_FULL}: deploy"
git push origin main

echo "Done: ${NEW_FULL} deployed"
