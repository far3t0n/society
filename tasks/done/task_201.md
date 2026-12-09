# Task 201: fix-deploy-state-sync

## Цель
Deploy git имеет stale state/current_task.json (показывает task 200 pending, source: completed). После cp в deploy нужно синхронизировать state/ файлы и закоммитить в deploy repo. verify_deploy.sh должен ловить этот drift.

## Контекст
- Файлы: /tmp/far3t0n.github.io/society/state/current_task.json, task_queue.json
- Баг: COMMIT-фаза task 200 сделал cp в deploy, но не обновил deploy git commit для state/
- verify_deploy.sh сейчас exit 1: "Deploy has differences — run cp to sync"
- Deploy repo: unpushed=0, behind=0, но working tree dirty (M state/current_task.json)

## Шаги
1. [ ] cd /tmp/far3t0n.github.io && git add society/state/*.json && git commit -m "sync state/ from source (task 200 completed)"
2. [ ] bash scripts/verify_deploy.sh → exit 0
3. [ ] Проверить: deploy git status clean, source HEAD == deploy HEAD (или deploy ahead by 1 commit)

## Критерии
- verify_deploy.sh exit 0
- Deploy git status clean
- state/current_task.json идентичен в source и deploy

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 06:33
