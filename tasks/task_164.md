# Task 164: cleanup-bump-deploy-script

## Цель
scripts/bump-deploy.sh is stale and dangerous: does not update architecture.md, does not run tests, greedy sed pattern, no verification. Either fix it (add arch sync + test gate + verification) or remove it (dead script, not referenced in workflow).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Review bump-deploy.sh: identify all gaps (arch sync, tests, verification)
2. [x] Decision: fix or remove (recommend: remove — cron workflow does manual bump)
3. [x] If remove: git rm scripts/bump-deploy.sh, commit
4. [ ] If fix: add architecture.md sync, add test gate, add sed verification
5. [ ] Update research_log if needed

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: in-progress
## Приоритет: P3
## Создано: 2026-12-09 04:00

## Реализация
- REMOVED: scripts/bump-deploy.sh
- Причина: broken sed (BRE [0-9.]+ doesn't match), no test gate, no arch sync, unused in workflow
- Tests: 6305 PASS, 2 FAIL (pre-existing cache_bust_sync_boundary, not related)
