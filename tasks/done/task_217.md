# Task 217: fix-deploy-sync-v12596

## Цель
Deploy repo рассинхронизирован с source (verify_deploy.sh exit 1): rotate_research_log.py остался в deploy, index.html servит v12.595 вместо v12.596, architecture.md footer v12.594.

## Контекст
- verify_deploy.sh: exit 1 (deploy has differences)
- Diff: scripts/rotate_research_log.py (удалён в source), index.html (cache-bust lag), architecture.md (footer drift)
- Cause: task 216 COMMIT сделал git commit в source, но cp в deploy НЕ сделан

## Шаги
1. [ ] cp -r /home/u/society/* /tmp/far3t0n.github.io/society/ (кроме .git)
2. [ ] git add . в deploy repo
3. [ ] git commit -m "deploy: sync v12.596 (task 216 cleanup + cache-bust)"
4. [ ] git push origin main
5. [ ] verify_deploy.sh → exit 0

## Критерии
- verify_deploy.sh: exit 0 ("Deploy is in sync with source")
- GitHub Pages servит v12.596 (после CDN cache TTL)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 08:04
