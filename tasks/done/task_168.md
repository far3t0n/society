# Task 168: docs-deploy-commit-sync

## Цель
Deploy в /tmp/far3t0n.github.io/society/ не коммитится автоматически: после task 167 (v12.575) там 5 uncommitted changes (index.html, config.js, bug-report.json) + stale architecture.md (footer v12.573 vs v12.575). Плюс в main repo uncommitted: state/current_task.json, research_log.md, перемещение task_167.md в done/. COMMIT-фаза task_manager не коммитит state-файлы. Предложение: добавить в COMMIT-фазу чеклист (commit state/, deploy repo commit+push) или скрипт scripts/verify_deploy.sh.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать scripts/verify_deploy.sh: diff -r source vs /tmp/far3t0n.github.io/society/ (исключая .git, logs), exit 1 при расхождении
2. [ ] Добавить вызов verify_deploy.sh в COMMIT-чеклист cron-промпта / CODING_RULES
3. [ ] Проверить: запустить на текущем состоянии, зафиксировать known-diff

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 04:21
