# Task 186: docs-footer-architecture-sync-v12580

## Цель
architecture.md footer устарел: v12.576 (строка 161), но VERSION=v12.580. Changelog не содержит записей v12.578 (task 178 backfill-done-status), v12.579 (task 180 remove-dead-foodworkers-key), v12.580 (task 183 docs-sync-tick-contract + task 184 docs-scienceRate-formula-sync). Fix: обновить footer v12.576 → v12.580, добавить 3 записи в changelog, bump VERSION v12.580 → v12.581.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. Обновить footer architecture.md строка 161: 'v12.576' → 'v12.580'
2. [ ] 2. Добавить в changelog (перед '## Ограничения'):
3. [ ]    - v12.578 — backfill-done-status (task 178): complete_task() проставляет done-статус
4. [ ]    - v12.579 — remove-dead-foodworkers-key (task 180): foodWorkers удалён из DEFAULT_STATE (11→10 ключей)
5. [ ]    - v12.580 — docs-sync-tick-contract (task 183) + docs-scienceRate-formula-sync (task 184)
6. [ ] 3. Bump VERSION: js/config.js v12.580 → v12.581 (docs-only, без кода)
7. [ ] 4. Sync cache-bust: python3 scripts/sync_cache_bust.py (index.html ?v= → v12.581)
8. [ ] 5. Suite: node js/tests/run-all.js (6306 PASS)
9. [ ] 6. git commit + push + cp в /tmp/far3t0n.github.io/society/ + deploy_commit.sh

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 05:42
