# Research findings 2026-12-09 05:40 UTC

## Phase: RESEARCH (queue empty, next_id=186)

### Context
Task 185 completed (cleanup untracked scripts). Version v12.580. Queue empty.
Live site: v12.580 (OK). Deploy repo: clean+pushed. Source repo: clean.

### Findings

1. **architecture.md footer STALE (P2)**
   - Footer (line 161): "v12.576", но VERSION=v12.580
   - Changelog: отсутствуют записи v12.578 (task 178), v12.579 (task 180), v12.580 (task 183+184)
   - Task 183 (docs-sync-tick-contract) + 184 (docs-scienceRate-formula-sync) bump'нули до v12.580, но changelog не обновлён

2. **Deploy repo: bug-report.json tracked (P2, infra)**
   - bug-report.json генерируется bug-detector.js при каждом suite прогоне
   - Source repo: в .gitignore (OK)
   - Deploy repo (/tmp/far3t0n.github.io): файл tracked → verify_deploy.sh ловит diff каждый прогон → ложный alert
   - Fix: git rm --cached + deploy .gitignore

3. **verify_deploy.sh не проверяет git sync (P2, tooling)**
   - Скрипт проверяет diff файлов source↔deploy, но НЕ проверяет git log HEAD vs origin/main
   - deploy repo может落后 origin/main → Pages servит старую версию, но verify показывает "in sync"
   - Fix: добавить git rev-list --count HEAD..origin/main проверку

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL (node suite)
   - 0 функций >20 строк, 0 orphans, 0 TODO/FIXME
   - VERSION sync: config.js = architecture.md footer (устарел на 4 версии) = index.html (v12.580)
   - Deploy repo: clean, HEAD = 4ac93b3, origin/main синхронизирован
   - Live site: v12.580 (OK)

5. **Task 154 (research-visual-core) — BLOCKED**
   - Геймдизайн, требует user approval (CODING_RULES 17)
   - 5 концепций визуального ядра + 5 концепций тик-цикла, mockups exist
   - Статус: заблокирована до решения user

### Actions
- Созданы задачи 186-188 (docs-footer-sync, bug-report-untrack, verify-deploy-git-sync)
- research_log.md обновлён

### Next
PICK_TASK — task 186 (docs-footer-architecture-sync, P2)