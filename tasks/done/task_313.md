# Task 313: cleanup-deploy-stale-files

## Цель
Удалить stale файлы из /tmp/far3t0n.github.io/society/: 10 root-level JS дублей (identical to js/), 5 stale scripts (переехали в scripts/), audit_blocked_tasks_148.json (архивирован в task 304). config.js на root deploy — проверить отдельно (differs from js/config.js). После: deploy_commit.sh.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. [ ] Удалить root JS дубли: actions.js buttons.js core.js foodcap.js formatters.js game.js hint.js main.js prestige.js progress.js
2. [ ] Удалить stale scripts: audit_untested_funcs.py check_long_functions.py check_orphans.py deploy_commit.sh idle_logger.sh
3. [ ] Удалить audit_blocked_tasks_148.json
4. [ ] Проверить config.js (root vs js/ — differs)
5. [ ] bash scripts/deploy_commit.sh + verify

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 13:53
