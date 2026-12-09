# Task 166: fix-cron-workflow-cache-bust-guard
**Priority:** P2
**Status:** pending

## Description

Корневая причина 5 случаев cache-bust бага (tasks 145, 150, 156, 160, 165):
- Cron workflow bump-ит config.js VERSION
- Но НЕ синхронизирует index.html ?v= автоматически
- bump-deploy.sh существует, но НЕ используется в cron workflow (удалён в task 164)
- Нет automated guard: тест есть, но FAIL не блокирует commit

Предложение: добавить pre-commit hook или workflow step, который:
1. Проверяет cache_bust_sync_boundary.js PASS
2. Автоматически синхронизирует ?v= с CONFIG.VERSION
3. Блокирует commit если sync не возможен

## Steps

1. Изучить cron workflow (task prompt в /home/u/society/)
2. Определить где добавляется VERSION bump (COMMIT фаза)
3. Добавить automated ?v= sync после bump
4. Или: создать скрипт scripts/sync-cache-bust.py, который вызывается ДО commit
5. Протестировать на следующем VERSION bump
6. Обновить CODING_RULES.md: добавить rule про cache-bust sync

## Acceptance Criteria

- VERSION bump автоматически синхронизирует index.html ?v=
- Или: commit блокируется если cache_bust_sync FAIL
- CODING_RULES.md обновлён
- Suite: PASS

Created: 2026-12-09 04:08 UTC