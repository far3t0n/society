# Task 164: cleanup-bump-deploy-script

## Цель
scripts/bump-deploy.sh is stale and dangerous: does not update architecture.md, does not run tests, greedy sed pattern, no verification. Either fix it (add arch sync + test gate + verification) or remove it (dead script, not referenced in workflow).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Review bump-deploy.sh: identify all gaps (arch sync, tests, verification)
2. [ ] Decision: fix or remove (recommend: remove — cron workflow does manual bump)
3. [ ] If remove: git rm scripts/bump-deploy.sh, commit
4. [ ] If fix: add architecture.md sync, add test gate, add sed verification
5. [ ] Update research_log if needed

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-09 04:00
