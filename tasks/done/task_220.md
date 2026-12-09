# Task 220: fix-deploy-sync-v12597

## Цель
Deploy repo рассинхронизирован (verify_deploy.sh exit 1). Source HEAD=v12.597 (commit 07f5703), deploy HEAD=v12.596 (commit f51aa8b). Diff: architecture.md (footer v12.596 vs v12.597, header v12.596 vs v12.597), state/current_task.json, state/task_queue.json, task_manager.py (v12.597 refactor: _print_commands + _print_usage). Cause: task 219 COMMIT сделал git commit+push в source, но cp в deploy НЕ сделан. Fix: cp source → deploy, git add, commit, push, verify exit 0.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] cp -r /home/u/society/* /tmp/far3t0n.github.io/society/ (кроме .git)
2. [ ] cd /tmp/far3t0n.github.io && git add society/
3. [ ] git commit -m "deploy: sync v12.597 (task 219 refactor)"
4. [ ] git push origin main
5. [ ] bash /home/u/society/scripts/verify_deploy.sh → exit 0

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 08:18
