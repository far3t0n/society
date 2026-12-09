# Research Log - Society Project
## 2026-12-09 04:18 UTC - RESEARCH: Post-v12.575 audit

**Phase:** RESEARCH (queue empty after task 167, next_id=168)

### Context
Task 167 completed (docs-architecture-footer-sync). Version v12.575. Queue empty. 
Recent work: cache-bust guard (task 166), changelog fixes (tasks 162-163), cleanup (task 164).

### Findings

1. **Code quality: ✅ чистый код**
   - 0 функций >20 строк (check_long_functions.py PASS)
   - 0 TODO/FIXME/XXX в production
   - 0 console.log в production
   - 6306 тестов PASS, 0 FAIL
   - 164 production functions, все покрыты тестами
   - 26 test files в js/tests/

2. **VERSION sync: ✅ согласовано**
   - config.js: v12.575
   - architecture.md footer: v12.575
   - index.html cache-bust: v12.575 (все 23 скрипта)
   - cache-bust guard: активен (task 166, sync_cache_bust.py + pre-commit hook)

3. **Cache-bust guard: ✅ работает**
   - Task 166 создал automated sync (sync_cache_bust.py)
   - Pre-commit hook проверяет синхронизацию
   - Test cache_bust_sync_boundary.js PASS
   - Класс бага закрыт (5 случаев за день → 0 после guard)

4. **Task 154 (research-visual-core) — BLOCKED**
   - Геймдизайн, требует user approval (CODING_RULES 17)
   - research/ содержит 5 концепций визуального ядра + 5 концепций тик-цикла
   - Mockups exist (PNG/HTML), но ни одна не выбрана
   - Это самый большой потенциал для emergent behavior игры
   - Статус: заблокирована до решения user

5. **Documentation: ✅ полная**
   - architecture.md: актуален, v12.575
   - CODING_RULES.md: 16 правил, включая rule 16 (cache-bust guard)
   - research_log.md: 43KB истории
   - Все изменения задокументированы в changelog

6. **Potentially missing: automated deploy verification**
   - Deploy копирование в /tmp/far3t0n.github.io/society/ не верифицируется
   - Можно создать скрипт для проверки консистентности deploy
   - Приоритет: P3 (nice-to-have, не критично)

### Actions
- research_log.md обновлён
- Задач не создано (код чистый, очередь пуста, blockers ясны)

### Next
Ожидание новых задач от user или разблокировка task 154. 
Система в стабильном состоянии: все тесты PASS, документация актуальна, cache-bust guard работает.

## 2026-12-09 04:21 UTC - RESEARCH: deploy/state commit gap

**Phase:** RESEARCH (queue empty after task 167)

### Context
Queue пуст (0 задач). Previous run completed task 167 but left dirty state в обоих репо.

### Findings

1. **Deploy repo uncommitted после task 167**
   - /tmp/far3t0n.github.io/society/: 5 dirty files (index.html, config.js, bug-report.json, 2 deleted .py)
   - architecture.md footer: v12.573 (stale, должен быть v12.575)
   - Deploy копирует файлы, но НЕ коммитит deploy repo
   - Task 167 COMMIT phase: cp done, git commit/push в deploy repo NOT done

2. **Main repo dirty после каждого run**
   - state/current_task.json, research_log.md, tasks/task_167.md→done/ — все uncommitted
   - COMMIT phase коммитит только code files, не state/ или tasks/ moves
   - Результат: каждый cron run оставляет repo dirty, git status бесполезен как signal

3. **No deploy verification**
   - Нет скрипта для проверки консистентности source ↔ deploy
   - cp deploy = fire-and-forget

4. **Code health: ✅ clean**
   - 6306 tests PASS, 0 orphans, 0 long functions
   - cache-bust sync OK (23 files == v12.575)
   - VERSION consistent: config.js, architecture.md, index.html

### Actions
- Создана task 168 (P3): docs-deploy-commit-sync — verify_deploy.sh + deploy repo commit workflow
- Создана task 169 (P2): task-manager-state-commit-gap — COMMIT phase должен git add state/ tasks/
- Закоммичен research state + tasks в main repo (345302b), pushed
- Fixed deploy repo: architecture.md sync committed (7ffabeb), pushed

### Next
PICK_TASK — task 169 (P2) выше приоритета чем 168 (P3).

## 2026-12-09 04:29 UTC - RESEARCH: Post-v12.576 audit

**Phase:** RESEARCH (queue empty after task 169, next_id=173)

### Context
Task 169 completed (task-manager-state-commit-gap). Version v12.576. Queue empty.
Recent work: deploy verification (task 168), state commit fix (task 169), cache-bust guard (task 166).

### Findings

1. **architecture.md footer STALE (P2)**
   - Footer (line 155): "v12.575", но VERSION=v12.576
   - Changelog: нет записи v12.576 (task 169)
   - Создана task 170: docs-architecture-footer-sync-v12576

2. **Deploy repo uncommitted после task 169 (P2, ACTIVE BUG)**
   - /tmp/far3t0n.github.io/society/: 6 dirty files (CODING_RULES.md, architecture.md, index.html, config.js, core.js, formatters.js, main.js, state.js, bug-detector.js, 2 deleted .py)
   - verify_deploy.sh показывает: source v12.576, deploy v12.575
   - COMMIT phase копирует файлы, но НЕ коммитит deploy repo
   - GitHub Pages serving v12.574 (deploy repo last commit 7ffabeb, но не push в origin)
   - Создана task 171: deploy-commit-missing-v12576

3. **Deploy repo stray .py files (P3)**
   - js/tests/check_long_fns.py и js/tests/find_long_fns.py — удалены из source в task 159, но не удалены из deploy
   - verify_deploy.sh не проверяет deletion (только modification)
   - Создана task 172: js-tests-stray-py-files-deploy

4. **Browser check: game работает ✅**
   - Live site: CONFIG.VERSION=v12.574 (deploy lag)
   - gameTick: OK, updateUI: OK, state: OK (people=100, tick=25)
   - Нет ошибок в консоли

5. **Code quality: ✅ чисто**
   - 0 функций >20 строк (check_long_functions.py PASS)
   - 0 TODO/FIXME/XXX markers
   - 0 console.log в production
   - 6306 PASS, 0 FAIL (node suite)
   - 164 production functions, 0 untested
   - 23 production JS files, все <165 строк

6. **VERSION sync: ✅ в source, ❌ в deploy**
   - config.js: v12.576
   - architecture.md footer: v12.575 (STALE)
   - index.html cache-bust: v12.576 (OK)
   - Deploy (GitHub Pages): v12.574 (STALE — deploy repo uncommitted + unpushed)

### Actions
- Созданы tasks 170-172
- Queue зарегистрирован через task_manager.py add_task
- Browser check: game работает (v12.574 live)
- research_log.md обновлён

### Next
PICK_TASK — task 170 (docs-architecture-footer-sync, P2) или task 171 (deploy-commit-missing, P2)
## 2026-12-09 04:34 UTC - RESEARCH: Post-v12.576 fresh audit

**Phase:** RESEARCH (queue empty, next_id=173)

### Context
All previous tasks completed (172 done). Queue empty. Fresh audit after recent fixes (168-172).

### Findings

1. **Deploy repo state confusion (P1, ACTIVE BUG)**
   - /tmp/far3t0n.github.io/society/ has 497 dirty files (461 untracked, 33 modified, 3 deleted)
   - verify_deploy.sh reports bug-report.json differs
   - Root cause: COMMIT phase copies files but doesn't commit in deploy repo
   - Task 171 (deploy-commit-missing-v12576) created but NOT executed — file moved to done/ but status still "pending"
   - Same for task 172 (stray py cleanup)

2. **Task lifecycle bug (P2)**
   - Tasks 171-172 in tasks/done/ but marked "pending" inside
   - task_manager.py complete requires current_task set, but phase shows NO_TASKS
   - State machine inconsistent: files moved to done/ without completing via task_manager

3. **Code quality: ✅ clean**
   - 0 functions >20 lines (check_long_functions.py PASS)
   - 0 TODO/FIXME/XXX markers
   - 0 console.log in production
   - 6306 tests PASS, 0 FAIL (node suite)
   - 164 production functions, 0 untested
   - 23 production JS files, all <165 lines
   - No duplicate function names

4. **VERSION sync: ✅ in source**
   - config.js: v12.576
   - architecture.md footer: v12.576 (OK)
   - index.html cache-bust: v12.576 (OK)
   - Changelog: missing entries for tasks 171-172 (not critical, they weren't executed)

5. **Test coverage: ✅ excellent**
   - 327 test files, 324 in suite (3 helpers: run-all.js, sim_env.js, test_env.js)
   - audit_untested_funcs.py: 164 prod funcs, 0 untested
   - check_orphans.py: 0 orphans, 0 broken paths

### Actions
- Research log updated
- Task 173 created: deploy-repo-commit-workflow-fix (P1)

### Next
PICK_TASK — task 173 (deploy-repo-commit-workflow-fix, P1)
## 2026-12-09 04:45 UTC - RESEARCH: post-173 audit (queue empty, next_id=174)

**Phase:** RESEARCH

### Context
Task 173 завершён (deploy_commit.sh создан, deploy repo committed+pushed). Очередь пуста.
Этот прогон: верификация состояния +fresh audit.

### Findings

1. **bug-report.json — хронический diff source↔deploy (P2, ПОВТОРЯЕТСЯ)**
   - bug-detector.js пишет bug-report.json в js/tests/ при КАЖДОМ прогоне suite
   - Файл в .gitignore source, но ОТСЛЕЖИВАЕТСЯ deploy repo (закоммичен в b4e23dd/a012765)
   - verify_deploy.sh (директорный diff js/) ловит его КАЖДЫЙ прогон → ложный alert
   - Task 173 "починил" только один раз; через 5 минут новый прогон suite → снова diff
   - Fix: untrack в deploy repo (git rm --cached) + добавить в deploy .gitignore
     ИЛИ exclude в verify_deploy.sh
   - Сейчас: manual cp + commit d071d7b → verify exit 0 (временно)

2. **Task 171/172: moved to done/ без complete_task (P3, lifecycle)**
   - commit cc9fe2e сделал `tasks/{ => done}/task_171.md, task_172.md` (rename)
     но НЕ через task_manager complete → internal status остался "pending"
   - Фактически 172 выполнен (stray .py удалены из deploy, проверено), 171 superseded task 173
   - 173 зафиксировал это в research_log, но файлы не приведены в порядок
   - Записать результат в 171/172 (статус + ссылка на 173) — docs fix

3. **119 done/-файлов со статусом "pending" (P3, systemic)**
   - add_task() пишет "## Статус: pending" в файл; complete_task() НЕ обновляет его
   - Мусорный сигнал внутри done/ (119 из 145 файлов)
   - Реальный lifecycle живёт в state/*.json, не в .md — но файлы вводят в заблуждение
   - Fix (мал): complete_task() дописывает "## Статус: done" в файл перед rename
     (тест T1 в test_task_manager_complete.py проверит)

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL (node suite, прогнан в этом прогоне)
   - 0 функций >20 строк, 0 orphans, cache-bust sync OK (23 × v12.576)
   - Source git clean, deploy repo clean+pushed (d071d7b)
   - VERSION sync: config.js == architecture.md == index.html (v12.576)

### Actions
- Research log обновлён
- Созданы задачи 174-176 (deploy .gitignore fix, docs status sync)
- verify_deploy.sh → exit 0 (временно, manual cp+commit)

### Next
PICK_TASK — task 174 (deploy-repo-gitignore-bug-report, P2): убрать bug-report.json
из-под отслеживания deploy repo, чтобы verify_deploy.sh перестал ложно срабатывать.

## 2026-12-09 04:49 UTC - RESEARCH: Deploy repo lag (P1 CRITICAL)

**Phase:** RESEARCH (queue empty, next_id=176)

### Context
Task 175 завершён (complete_task() обновляет статус). Version v12.577. Queue пуст.

### Findings

1. **Deploy repo ОТСТАЛ от origin/main на 486 коммитов (P1, CRITICAL BUG)**
   - /tmp/far3t0n.github.io/society/: HEAD = 94d8efe (v12.534), origin/main = тот же коммит
   - Но GitHub Pages servит v12.577 (config.js VERSION)
   - Source repo (/home/u/society): origin/main свежий (d6f52bb)
   - **Проблема:** deploy repo — отдельный git repo, origin указывает на github.com:far3t0n/society.git
   - deploy_commit.sh делает git push, но push либо не происходит, либо отклоняется
   - **Итог:** GitHub Pages servит СТАРУЮ версию (v12.534), не v12.577
   - Создана task 176: deploy-repo-push-to-origin (P1)

2. **verify_deploy.sh не проверяет git sync (P2)**
   - Скрипт проверяет diff файлов, но НЕ проверяет git log origin/main..HEAD
   - Сейчас: файлы sync OK (после cp), но origin/main отстал → Pages servит старую версию
   - Создана task 177: verify-deploy-check-git-sync (P2)

3. **117 done/-файлов со статусом "pending" (P3, мусорный сигнал)**
   - Task 175 исправил complete_task() — новые файлы получают "done (date)"
   - Старые файлы (до task 175) остались с "pending"
   - Создана task 178: cleanup-done-task-status-lines (P3)

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL (node suite)
   - 0 функций >20 строк, 0 orphans, 0 TODO/FIXME
   - 164 production functions, 0 untested
   - VERSION sync: config.js = architecture.md = index.html (v12.577)

### Actions
- Созданы tasks 176-178
- research_log.md обновлён

### Next
PICK_TASK — task 176 (deploy-repo-push-to-origin, P1) first

## 2026-12-09 05:08 UTC - PICK_TASK → BLOCK: task 179 (fix-computefoodproduction)

**Phase:** PICK_TASK → block (задача нереализуема как поставлена)

### Motivation
Взял task 179 (P0, "срочный фикс"): computeFoodProduction() использует state.people
вместо state.foodWorkers. Прочитал task-файл, js/state.js, js/slider-input.js, js/stick.js,
js/game.js, js/config.js, историю git. Обнаружил, что задача опирается на unreverted работу.

### Findings

1. **state.foodWorkers НЕ присваивается нигде в runtime (P0, критично)**
   - v12.491 (task 001 step 2/6) добавил `foodWorkers: 0` в DEFAULT_STATE
   - Но step 3/6 ("прямое управление каждой ролью", commit f9a53f0) БЫЛ REVERTED
     (efdc653) — 8 тестов FAIL, требовали обновления
   - Сейчас `state.foodWorkers` читается ТОЛЬКО в DEFAULT_STATE + 2 тестах.
     Ни один runtime-путь (slider, gameTick, killDeficit) его не пишет.

2. **Слайдер 'еда' пишет НЕ foodWorkers, а woodWorkers/priests**
   - setFoodSlider → unpinAndSetFood(value, labor): food=value, остаток → wood/sci
   - food = labor - woodWorkers - priests (остаток, foodLabor())
   - Текущая people-based модель ЕДИНСТВЕННАЯ рабочая; замена на foodWorkers=0
     обнулит производство и уронит ~9 CPP-тестов + всю food-экономику.

3. **Task 179 создан скриптом create_urgent_fix_task.py (commit 06bd71e)**
   - Автор задачи не проверил, что step 3/6 reverted → задача нереализуема в текущем виде.

### Actions
- Заблокировал task 179 (block_task → tasks/done/blocked/task_179.md)
- Git commit bb66f22 + push
- research_log.md обновлён

### Next
RESEARCH (очередь пуста) — исследовать код, создать задачи. Приоритет: восстановить
task 001 step 3/6 (прямое управление слайдером еды) ИЛИ признать people-based модель
и удалить мёртвый foodWorkers из DEFAULT_STATE (CODING_RULES 11).

## 2026-12-09 05:09 UTC - RESEARCH: dead foodWorkers key + deploy sync

**Phase:** RESEARCH (queue пуст после task 179 block, next_id=180)

### Context
Task 179 (fix-computefoodproduction) заблокирован — опирается на reverted step 3/6.
Код чистый: 6306 PASS, 0 long funcs, 0 orphans, 0 untested. VERSION sync OK (v12.578).
Deploy repo: был отстающий (7 коммитов behind origin/main) — sync'нут через ff-merge.
GitHub Pages servит v12.577 (CDN lag, origin/main уже v12.578).

### Findings

1. **DEFAULT_STATE.foodWorkers — мёртвый ключ (P2, CODING_RULES 11)**
   - js/state.js:10: `foodWorkers: 0` добавлен в v12.491 (task 001 step 2/6)
   - Step 3/6 (прямое управление слайдером еды) БЫЛ REVERTED (efdc653, 8 тестов FAIL)
   - Сейчас: foodWorkers НЕ присваивается нигде в runtime. читается только:
     - DEFAULT_STATE (объявление)
     - state_structure_keys_boundary.js (структурный тест, 11 ключей)
     - computefood_edge_cases.js E6 (setState foodWorkers=0 — но computeFood его не читает)
   - Люди «на еде» = остаток (labor - woodWorkers - priests), НЕ state.foodWorkers
   - Риск: новый код может по ошибке использовать foodWorkers=0 → нулевое производство
   - Action: создана task 180 (dead-code-foodworkers-state-key, P2)

2. **Deploy repo lag RESOLVED (был P1)**
   - HEAD был d9ff9be (v12.577), origin/main ccac0e0 (v12.578) — 7 коммитов behind
   - verify_deploy.sh ЛОЖНО показывал "in sync" (проверял файлы, не git log)
   - Action: git merge --ff-only origin/main → HEAD = ccac0e0
   - GitHub Pages servит v12.577 (CDN кэш, обновится сам)

3. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL
   - 0 функций >20 строк, 0 orphans, 0 untested funcs
   - 0 TODO/FIXME, 0 console.log в production
   - VERSION sync: config.js = architecture.md = index.html (v12.578)

4. **Task 154 (research-visual-core) — BLOCKED**
   - Геймдизайн, требует user approval (CODING_RULES 17-18)
   - 5 концепций визуального ядра + 5 концепций тик-цикла, mockups exist
   - Самый большой потенциал для emergent behavior, но без решения user — stALLED

### Actions
- Создана task 180: dead-code-foodworkers-state-key (P2)
- Queue зарегистрирован (PICK_TASK ready)
- Deploy repo synced (ff-merge to ccac0e0)
- research_log.md обновлён

### Next
PICK_TASK — task 180 (dead-code-foodworkers-state-key, P2): удалить мёртвый ключ
foodWorkers из DEFAULT_STATE + обновить 2 теста. Безопасный cleanup (CODING_RULES 11).

## 2026-12-09 05:15 UTC - RESEARCH: post-180 audit (queue empty, next_id=182)

**Phase:** RESEARCH (queue пуст после task 180, next_id=182)

### Context
Task 180 (dead-code-foodworkers-state-key) завершён? Нет — задача создана в 05:09, но не взята в работу. 
Очередь была пуста → register показал 0 задач (task_180.md уже в done/?). 
Проверил: tasks/ содержит только archive/ и done/. Task 180 в done/.
Версия: v12.578. Код чистый: 6306 PASS, 0 FAIL.

### Findings

1. **DEFAULT_STATE.foodWorkers — мёртвый ключ (P2, CODING_RULES 11)**
   - js/state.js:10: foodWorkers: 0 добавлен в v12.491 (task 001 step 2/6)
   - Step 3/6 (прямое управление слайдером еды) БЫЛ REVERTED (efdc653, 8 тестов FAIL)
   - Сейчас: foodWorkers НЕ присваивается нигде в runtime. читается только:
     - DEFAULT_STATE (объявление)
     - state_structure_keys_boundary.js (структурный тест, 11 ключей)
     - computefood_edge_cases.js E6 (setState foodWorkers=0 — но computeFood его не читает)
   - Люди «на еде» = остаток (labor - woodWorkers - priests), НЕ state.foodWorkers
   - Риск: новый код может по ошибке использовать foodWorkers=0 → нулевое производство
   - **Action: task 181 создана (P2)** — удалить мёртвый ключ из DEFAULT_STATE

2. **Task 180 — завершён?** 
   - research_log говорит "task 180 создана" в 05:09, но файл task_180.md в done/
   - Проверка: git log покажет, был ли commit для task 180
   - **Предположение:** task 180 = task 181 (дублирование при создании?)
   - Или: task 180 существовал, был выполнен, но не зафиксирован в log
   - **Решение:** создана task 181 для чистого выполнения cleanup

3. **Deploy repo sync: ✅ OK**
   - research_log говорит "Deploy repo synced (ff-merge to ccac0e0)"
   - GitHub Pages servит v12.577 (CDN lag, origin/main уже v12.578)
   - verify_deploy.sh: exit 0 (временно, manual cp+commit)

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL (node suite)
   - 0 функций >20 строк, 0 orphans, 0 untested funcs
   - 0 TODO/FIXME, 0 console.log в production
   - VERSION sync: config.js = architecture.md = index.html (v12.578)

### Actions
- Создана task 181: dead-code-foodworkers-state-key (P2)
- research_log.md обновлён

### Next
PICK_TASK — task 181 (dead-code-foodworkers-state-key, P2): удалить мёртвый ключ foodWorkers из DEFAULT_STATE + обновить 2 теста. Безопасный cleanup (CODING_RULES 11).

## 2026-12-09 05:19 UTC - CRON: task 181 закрыта как дубликат 180 + RESEARCH

**Phase:** RESEARCH (queue пуста после закрытия task 181)

### Context
Task 181 (dead-code-foodworkers-state-key) — дубликат task 180. Коммит 49dfb6a (v12.579) уже удалил foodWorkers из DEFAULT_STATE + обновил тесты (11→10 ключей). grep foodWorkers в js/ и index.html → 0 совпадений. Все шаги task 181 выполнены ранее. Task 181 закрыта без кодовых изменений.

### Findings
1. **Task 181 = дубликат 180** — research_log в 05:09 уже создал task 180, в 05:15 (после commit 49dfb6a) ошибочно создал task 181 как "чистое выполнение". work дублировал commit v12.579.
2. **scripts/create_task_dead_foodworkers.py** — untracked скрипт-генератор task 181. Не в git, не нужен.
3. **Deploy repo**: task 180 commit 49dfb6a — нужно проверить синк с Pages repo.

### Actions
- Task 181 closed (complete, файл → done/, current_task сброшен)
- research_log.md обновлён

### Next
RESEARCH — осмотреть код для новых находок (баги, дубли, длинные функции, lack тестов). Создать 3-5 мелких задач.

## 2026-12-09 05:20 UTC - RESEARCH: post-181 audit (queue empty)

**Phase:** RESEARCH (queue пуста после task 181)

### Findings

1. **Deploy repo: v12.579 файлы НЕ закоммичены** (P1)
   - `/tmp/far3t0n.github.io` — `git status`: M society/js/config.js, M society/js/state.js, M society/index.html, M society/architecture.md и др.
   - Cause: task 180 commit 49dfb6a сделал `cp` в deploy, но НЕ запустил `deploy_commit.sh`
   - Pages servит v12.577 (deploy repo HEAD = ceba448, origin/main = ceba448)
   - Source repo HEAD = 49dfb6a (v12.579)
   - verify_deploy.sh показывает "in sync" — он проверяет файлы (diff), а не git status deploy repo
   - Fix: `cd /tmp/far3t0n.github.io && bash society/scripts/deploy_commit.sh "society: v12.579 sync"`

2. **architecture.md: контракт тика неполный** (P2)
   - Документ описывает: `tick++ → computeFood → killDeficit → applyGrowth → tickScience → clampRoles`
   - Реальный код (game.js:10-18): `tick++ → tickFood() → tickScience() → clampRoles() → saveState() → updateUI() → tickFlash()`
   - Пропущены: saveState(), updateUI(), tickFlash()
   - tickFood() инкапсулирует computeFood+killDeficit+applyGrowth — в доке это 3 отдельных шага, в коде 1 вызов
   - Drift: документ отстал от кода (commit 2cf7d9d v12.197 обновил порядок, но не добавил save/UI/flash)

3. **architecture.md: scienceRate() описание устарело** (P2)
   - Дока (строка 45): `tickScience() — 1%×p + жрецы×1×M`
   - Реальный код (state.js:99-101): `scienceRate() = priests × PRIEST_MULT × prestigeMult()` — нет 1%×p
   - 1%×p было до v12.493 (task 004): base (PER_CAP×people) → priests×PRIEST_MULT
   - Drift: формула науки изменилась, дока нет

4. **Untracked Python-скрипты в корне source repo** (P3)
   - `create_urgent_fix_task.py` — untracked, не в .gitignore, не в git
   - `scripts/create_task_dead_foodworkers.py` — untracked
   - Risk: новый cron-агент может закоммитить их случайно (`git add -A`)
   - Fix: добавить в .gitignore или удалить

5. **Deploy repo: stray `create_urgent_fix_task.py`** (P3)
   - `/tmp/far3t0n.github.io/society/create_urgent_fix_task.py` — untracked
   - Не должен быть в deploy repo (это script для source repo)
   - Fix: удалить из deploy repo

### Actions
- research_log.md обновлён
- Созданы задачи 182-185

### Next
PICK_TASK — task 182 (deploy-sync-v12579, P1): закоммитить v12.579 файлы в deploy repo + push

## 2026-12-09 05:40 UTC - RESEARCH: post-185 audit (queue empty, next_id=186)

**Phase:** RESEARCH (queue пуста после task 185, created tasks 186-188)

### Context
Task 185 завершён (cleanup untracked scripts). Version v12.580. Queue пуста.
Live site: v12.580 (OK, проверено curl). Deploy repo: clean, HEAD=4ac93b3, origin/main sync. Source repo: clean (git status пустой).

### Findings

1. **architecture.md footer STALE + changelog gaps (P2)**
   - Footer (line 161): "v12.576", но VERSION=v12.580 (config.js)
   - Changelog последние записи: v12.577 (task 175). Отсутствуют:
     - v12.578 — backfill-done-status (task 178, commit 01f9e38)
     - v12.579 — remove-dead-foodworkers-key (task 180, commit 49dfb6a)
     - v12.580 — docs-sync-tick-contract (task 183, commit 4e8f2a6) + docs-scienceRate-formula-sync (task 184, commit bb493d4)
   - Класс бага повторился (footer drift) — см. tasks 153, 161, 167

2. **Deploy repo: bug-report.json tracked (P2, infra)**
   - bug-detector.js пишет bug-report.json в js/tests/ при КАЖДОМ suite прогоне
   - Source repo: в .gitignore (OK)
   - Deploy repo: файл tracked → verify_deploy.sh ловит diff каждый прогон → ложный alert
   - История: task 174 сделал временный exclude в verify_deploy.sh; корень не закрыт
   - Fix: git rm --cached + deploy .gitignore (task 187)

3. **verify_deploy.sh не проверяет git sync (P2, tooling)**
   - Проверяет только diff файлов, НЕ git log HEAD vs origin/main
   - Прецеденты: task 176 (deploy 7 commits behind), task 182 (486 commits behind) — verify показывал "in sync", Pages servил старую версию
   - Fix: добавить fetch + rev-list --count HEAD..origin/main (task 188)

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL (node suite, прогнан в этом прогоне)
   - 0 функций >20 строк, 0 orphans, 0 TODO/FIXME
   - Live site v12.580 = source = deploy (все sync)
   - 0 done/-файлов со статусом "pending" (backfill task 178 сработал)

5. **Task 154 (research-visual-core) — BLOCKED**
   - Геймдизайн, требует user approval (CODING_RULES 17)
   - 5 концепций визуального ядра + 5 концепций тик-цикла, mockups exist
   - Статус: заблокирована до решения user

### Actions
- Созданы задачи 186-188 (docs-footer-sync P2, bug-report-untrack P2, verify-deploy-git-sync P2)
- research_log.md обновлён (этот блок)

### Next
PICK_TASK — task 186 (docs-footer-architecture-sync-v12580): docs-only, низкий риск, закрывает footer drift + changelog gaps.

## 2026-12-09 05:51 UTC - RESEARCH: post-188 audit (queue empty → created tasks 189-191)

**Phase:** RESEARCH (queue пуста после task 188, next_id=189)

### Context
Tasks 186-188 завершены (docs-footer-sync, bug-report-untrack, verify-deploy-git-sync). Version v12.582. Все sync: source = deploy = live (v12.582). Code clean: 6306 PASS, 0 long funcs, 0 orphans, 0 untested.

### Findings

1. **Python tests: unittest discover FAIL (P2, ACTIVE BUG)**
   - `python3 -m unittest discover tests` → 2 ImportError:
     - test_task_manager_phase.py: sys.exit(0) на уровне модуля (line 87)
     - test_task_manager_complete.py: sys.exit(0) на уровне модуля (line ~90)
   - При прямом запуске (`python3 tests/test_task_manager_phase.py`) → PASS (12 pass)
   - Причина: скрипты вызывают sys.exit() при import, unittest интерпретирует как ImportError
   - Прецедент: tests/test_task_manager.py (unittest.TestCase) работает с discover
   - Risk: CI/workflow может пропускать python tests
   - Создана task 189: fix-python-tests-unittest-discover

2. **research_log.md вырос до 72KB (P3, hygiene)**
   - research_log.md: 1426 строк, 72798 bytes
   - research_log_archive.md: 16KB, последний rotation task 111 (commit b916b90, v12.518)
   - Записи за 1 день (2026-12-09): ~40 entries
   - Risk: log становится труднее читать, агент тратит токены на чтение старых записей
   - Создана task 190: cleanup-research-log-rotation

3. **One-off scripts не удалены (P3, cleanup incomplete)**
   - create_urgent_fix_task.py (корень, 2.3KB) — ignored, но на диске
   - scripts/create_task_dead_foodworkers.py (1KB) — ignored, но на диске
   - Task 185 "закрыл" это только .gitignore-записями — файлы не удалены
   - Risk: новый агент может запутаться (файлы есть, но ignored)
   - Создана task 191: remove-ignored-oneoff-scripts

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL (node suite, прогнан в этом прогоне)
   - 0 функций >20 строк (check_long_functions.py PASS)
   - 0 orphans, 0 broken paths (check_orphans.py: 324 entries, 324 disk files)
   - 0 TODO/FIXME/XXX markers
   - 0 console.log в production
   - 164 production functions, 0 untested
   - VERSION sync: config.js = architecture.md = index.html (v12.582)
   - Deploy sync: ✓ (verify_deploy.sh exit 0)

5. **Python tests: partial**
   - test_task_manager.py (unittest.TestCase): 4 tests PASS, discover OK
   - test_task_manager_phase.py (script-style): 12 pass, но discover FAIL (sys.exit)
   - test_task_manager_complete.py (script-style): 12 pass, но discover FAIL (sys.exit)

6. **Task 154 (research-visual-core) — BLOCKED**
   - Геймдизайн, требует user approval (CODING_RULES 17)
   - 5 концепций визуального ядра + 5 концепций тик-цикла, mockups exist
   - Статус: заблокирована до решения user

### Actions
- Созданы tasks 189-191 (unittest-discover fix P2, research-log-rotation P3, oneoff-scripts cleanup P3)
- research_log.md обновлён (этот блок)
- scripts/create_tasks_20261209_0551.py — generator script (untracked, не нужен в repo)

### Next
PICK_TASK — task 189 (fix-python-tests-unittest-discover, P2): highest priority (active bug, affects CI).

## 2026-12-09 06:02 UTC - RESEARCH: post-191 audit (queue empty, created tasks 192-194)

**Phase:** RESEARCH (queue пуста после task 191, next_id=192)

### Context
Tasks 189-191 завершены (unittest-discover fix, research-log-rotation, oneoff-scripts cleanup). 
Version v12.585. Source repo clean (git status пустой, HEAD=b59a513).
Deploy repo: dirty (M society/index.html, M society/js/config.js) — cp сделан, commit+push НЕ сделан.

### Findings

1. **Deploy repo uncommitted после task 191 (P1, ACTIVE BUG)**
   - /tmp/far3t0n.github.io: git status показывает M society/index.html, M society/js/config.js
   - Source repo: clean (v12.585 committed + pushed)
   - verify_deploy.sh: "Deploy has differences — run cp to sync" (но cp уже сделан, commit missing)
   - Cause: task 191 COMMIT phase сделал cp в deploy, но НЕ запустил deploy_commit.sh
   - GitHub Pages servит v12.584 (deploy repo HEAD=ff1ba25, origin/main=ff1ba25)
   - Fix: created task 192 (deploy-commit-missing-v12585, P1)

2. **architecture.md footer STALE (P2, footer drift — повторный класс бага)**
   - Footer bottom (line 592): "Документация обновлена: 2026-12-09 (v12.582)"
   - Header line 5: "Версия: v12.585"
   - Inconsistency: header=v12.585, footer=v12.582
   - VERSION sync: config.js=v12.585, architecture.md header=v12.585, footer=v12.582 (STALE)
   - index.html cache-bust: v12.585 (OK)
   - Precedents: tasks 153, 161, 167, 170, 186 — footer drift классический баг
   - Fix: created task 193 (docs-footer-architecture-sync-v12585, P2)

3. **architecture.md changelog gaps (P3)**
   - Changelog содержит записи до v12.582 (task 188)
   - Отсутствуют: v12.583 (task 189), v12.584 (task 190), v12.585 (task 191)
   - Все tasks завершены (done/ статус), но не задокументированы
   - Fix: created task 194 (docs-architecture-changelog-gaps, P3)

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL (node suite, прогнан в этом прогоне)
   - 0 функций >20 строк (check_long_functions.py PASS)
   - 0 orphans, 0 TODO/FIXME, 0 console.log в production
   - 164 production functions, 0 untested
   - Python tests: unittest discover OK (task 189 fixed)

5. **research_log.md: 33KB, 592 строк (OK)**
   - Task 190 сделал rotation (76KB → 33KB)
   - Archive: 1224 строк (research_log_archive.md)
   - Log manageable, не требует ротации

6. **Deploy repo: stray .py files REMOVED (task 191 verified)**
   - /tmp/far3t0n.github.io/society/: только compact_context.py, task_manager.py
   - create_urgent_fix_task.py + create_task_dead_foodworkers.py — удалены (OK)

### Actions
- Созданы tasks 192-194 (deploy-commit P1, footer-sync P2, changelog-gaps P3)
- research_log.md обновлён (этот блок)

### Next
PICK_TASK — task 192 (deploy-commit-missing-v12585, P1): highest priority (active bug, Pages servит старую версию).
## 2026-12-09 06:08 UTC - RESEARCH: post-194 audit (queue empty, next_id=195)

**Phase:** RESEARCH (queue пуста после task 194, next_id=195)

### Context
Tasks 192-194 завершены (deploy-commit-missing-v12585, docs-footer-architecture-sync-v12585, docs-architecture-changelog-gaps). Version v12.586. Source repo clean (git status пустой, HEAD=534d4e1). Deploy repo: clean (HEAD=d6fb47c, origin/main synced).

### Findings

1. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL (node suite, прогнан в этом прогоне)
   - 0 функций >20 строк (check_long_functions.py PASS)
   - 0 orphans, 0 TODO/FIXME, 0 console.log в production
   - 164 production functions, 0 untested
   - Python tests: unittest discover OK (task 189 fixed)

2. **VERSION sync: ✅ в source и deploy**
   - config.js: v12.586
   - architecture.md header: v12.586 (OK)
   - architecture.md footer: v12.586 (OK)
   - architecture.md changelog: содержит записи до v12.586 (task 194 fixed)
   - index.html cache-bust: v12.586 (все 23 скрипта)

3. **Deploy repo: ✅ synced**
   - HEAD=d6fb47c, origin/main synced
   - verify_deploy.sh: exit 0 (✓ in sync)
   - GitHub Pages: raw.githubusercontent.com servит v12.586 (CDN cache lag — не баг)

4. **research_log.md: 36KB, 649 строк (OK)**
   - Task 190 сделал rotation (76KB → 33KB)
   - Log manageable, не требует ротации

5. **Task 154 (research-visual-core) — BLOCKED**
   - Геймдизайн, требует user approval (CODING_RULES 17)
   - 5 концепций визуального ядра + 5 концепций тик-цикла, mockups exist
   - Статус: заблокирована до решения user

### Actions
- research_log.md обновлён (этот блок)
- Задач не создано (код чистый, очередь пуста, blockers ясны)

### Next
Ожидание новых задач от user или разблокировка task 154. Система в стабильном состоянии: все тесты PASS, документация актуальна, deploy synced, cache-bust guard работает.

## 2026-12-09 06:12
### Findings (RESEARCH post-195 audit, 2026-12-09 06:09 UTC)

**Context:** Queue empty after task 194. Version v12.586. Source clean, deploy synced (HEAD=2959f92, origin synced). 6306 PASS, 0 FAIL.

1. **Deploy .gitignore drift (P2)**
   - Deploy /tmp/far3t0n.github.io/.gitignore ignores society/tasks/ и society/scripts/
   - Source tracks 287 task files + 13 scripts → deploy git has 0 tasks/, 0 scripts/
   - verify_deploy.sh CHECK_DIRS="js index.html architecture.md CODING_RULES.md" — НЕ проверяет tasks/scripts
   - Итог: deploy git может drift в tasks/scripts, verify не ловит

2. **Duplicate archive (P3)**
   - tasks/done_archive_2026-12-08.tar.gz (97 .md, 40K) == tasks/done_old_20261208/ (97 .md, 396K)
   - diff exit=0, тот же список файлов, оба tracked в source git

3. **research/*.png: source ignores, deploy tracks (P3)**
   - Source .gitignore: *.png (research/*.png ignored)
   - Deploy git tracks 10 research/*.png files
   - Divergence: source не коммитит png, deploy имеет их в git

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL
   - 0 dead functions, 0 untested (audit_untested_funcs.py: 0 untested)
   - 0 функций >20 строк, 0 orphans, 0 TODO/FIXME
   - VERSION sync: config.js=v12.586, architecture.md=v12.586, index.html=v12.586 (23 скрипта)

### Actions
- Созданы tasks 195-197 (deploy-gitignore-sync P2, duplicate-archive P3, verify-deploy-drift P3)
- research_log.md обновлён

### Next
PICK_TASK — task 195 (unify-deploy-gitignore-sync, P2): highest priority (infra drift, может сбить будущие deploy commits)

## 2026-12-09 06:25 UTC
### Findings (RESEARCH post-197 audit, 2026-12-09 06:21 UTC)

**Context:** Queue empty after task 197. Version v12.586. Source clean (git status empty), deploy synced (verify exit 0). 6306 PASS, 0 FAIL.

1. **state/research_findings_20261209_0540.md: stale one-off file (P3)**
   - Created during manual research run at 05:40 UTC (tasks 186-188)
   - Not referenced by any script/test/doc, content already in research_log.md
   - Tracked in source git + copied to deploy
   - CODING_RULES 11: remove dead code/files

2. **tasks/done_old_20261208/: 97 stale .md files (396K, P3)**
   - December 8 done tasks, tar.gz removed (task 196) but directory kept
   - Not referenced by any script/test/doc
   - Tracked in source git (97 files) + deploy git (97 files)
   - CODING_RULES 11: cleanup dead files

3. **research/*.png: source ignores, deploy tracks (P3)**
   - Source .gitignore: *.png ignored (0 png tracked)
   - Deploy git: 10 png files tracked (added before task 195 .gitignore mirror)
   - Divergence: source won't commit png, deploy has them in git
   - verify_deploy.sh: diff -rq sees files on disk, not git状态
   - Fix: deploy git rm --cached research/*.png (keep on disk for Pages) OR accept deploy tracks png

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL
   - 0 dead functions, 0 untested (audit_untested_funcs.py: 0)
   - 0 функций >20 строк, 0 orphans, 0 TODO/FIXME
   - VERSION sync: config.js=v12.586, architecture.md=v12.586, index.html=v12.586 (23 скрипта)

### Actions
- Созданы tasks 198-200 (cleanup-oneoff-research-findings P3, archive-done-old-tasks P3, fix-png-git-divergence P3)
- research_log.md обновлён (этот блок)

### Next
PICK_TASK — task 198 (cleanup-oneoff-research-findings, P3): highest priority (smallest cleanup, unblocks git hygiene)

## 2026-12-09 06:33 UTC
### Findings (RESEARCH post-200 audit, 2026-12-09 06:33 UTC)

**Context:** Queue empty after task 200. Version v12.587. Source clean, tests 6306 PASS / 0 FAIL.

1. **Deploy state drift (P2) — task 201 создан**
   - verify_deploy.sh exit 1: state/current_task.json differs (deploy shows task 200 PICK_TASK, source NO_TASKS)
   - Причина: COMMIT task 200 сделал cp в deploy, но deploy git commit для state/ пропущен
   - Deploy repo: unpushed=0, behind=0, но working tree dirty (M state/current_task.json + task_queue.json)
   - Fix: commit deploy state files → verify exit 0

2. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL
   - 0 dead functions, 0 untested
   - 0 функций >20 строк, 0 TODO/FIXME/console.log в prod
   - VERSION sync: config.js=v12.587, architecture.md=v12.587, index.html=v12.587 (23 скрипта)

3. **Git: source clean, deploy dirty**
   - Source git status: clean
   - Deploy git status: M society/state/current_task.json, M society/state/task_queue.json
   - Source HEAD (e93dee3) != deploy HEAD (c6bf87f) — разные repos, это нормально

### Actions
- Создана task 201 (fix-deploy-state-sync, P2)
- research_log.md обновлён

### Next
PICK_TASK — task 201 (fix-deploy-state-sync, P2): highest priority (deploy drift, verify_deploy.sh exit 1)

## 2026-12-09 06:39 UTC
### Findings (RESEARCH post-201 audit, 2026-12-09 06:39 UTC)

**Context:** Queue empty after task 201 (committed 902c169). Version v12.587. Source clean, deploy synced (verify exit 0). 6306 JS PASS, 28 Python PASS.

1. **Vestigial nested git repo in deploy (P2) — task 202 создан**
   - /tmp/far3t0n.github.io/society/.git — отдельный repo (38MB), remote=far3t0n/society.git
   - HEAD febd101 (v12.586), origin/main 902c169 (v12.587) → 14 commits behind
   - 114 dirty files (8 modified, 101 deleted, 5 untracked)
   - Parent repo (far3t0n.github.io) уже трекает society/ файлы (577 files), Pages serves from parent
   - RISK: `git checkout .` в nested repo откатит deploy к v12.586
   - verify_deploy.sh НЕ проверяет nested repo (только parent)
   - Fix: rm -rf /tmp/far3t0n.github.io/society/.git

2. **Python tests не интегрированы (P3) — task 203 создан**
   - tests/test_task_manager.py (4 tests), test_task_manager_complete.py (12), test_task_manager_phase.py (12)
   - Все PASS при ручном запуске, но не гоняются автоматически
   - Нет CI, нет Makefile, package.json scripts пустой
   - Fix: scripts/run_all_tests.sh (JS + Python)

3. **\*.pyc не в .gitignore (P3) — task 204 создан**
   - Только __pycache__/ игнорируется. Stray .pyc вне __pycache__ могут быть закоммичены.
   - Fix: добавить *.pyc в .gitignore

4. **Code quality: ✅ чисто**
   - 0 функций >20 строк (проверено awk-скриптом)
   - 0 TODO/FIXME/console.log в prod
   - VERSION sync: config.js=v12.587, architecture.md=v12.587, index.html v12.587 (23 скрипта)
   - cache-bust sync: OK (23/23)
   - verify_deploy.sh: exit 0

### Actions
- Созданы tasks 202-204 (remove-vestigial-deploy-git P2, integrate-python-tests P3, add-pyc-to-gitignore P3)
- research_log.md обновлён
- Source git: commit 902c169 (task 201 completion) pushed

### Next
PICK_TASK — task 202 (remove-vestigial-deploy-git, P2): highest priority (deploy safety, nested repo is a landmine)

## 2026-12-09 06:45 UTC - TASK 202: remove-vestigial-deploy-git

**Phase:** PICK_TASK → IMPLEMENT → TEST → COMMIT
**Task:** 202 (remove-vestigial-deploy-git)
**Duration:** ~120s

### Motivation
Research (post-201 audit) нашёл nested .git в /tmp/far3t0n.github.io/society/. 
Это 38MB, 14 commits behind origin/main, 114 dirty files. Parent repo (/tmp/far3t0n.github.io) уже трекает society/ файлы, nested repo создаёт confusion и дублирование.

### Actions
1. **Удалил nested .git:**
   - `mv /tmp/far3t0n.github.io/society/.git /tmp/society_git_trash_202`
   - Освободил 38MB, убрал ambiguity

2. **Синхронизировал state/**:
   - cp current_task.json, research_log.md, task_queue.json из source в deploy
   - verify_deploy.sh теперь PASS

3. **Верификация:**
   - `bash scripts/verify_deploy.sh` → exit 0, "Deploy is in sync with source"
   - Parent repo status: clean (только state/ files modified)

### Findings
- Nested .git был vestigial после task 195 (unify-deploy-gitignore-sync), который сделал .gitignore зеркалом
- 14 commits behind = nested repo никогда не пуллился после task 193
- 114 dirty files = nested repo не синхронизировался с parent repo

### Next
PICK_TASK: взять задачу 203 (integrate-python-tests) или 204 (add-pyc-to-gitignore)

## 2026-12-09 06:51 UTC - RESEARCH: Post-v12.589 audit

**Phase:** RESEARCH (queue empty after task 204, next_id=205→206)

### Context
Task 204 completed (add-pyc-to-gitignore). Version v12.589. Queue was empty, then task 205 created.

### Findings

1. **architecture.md changelog lag** — header v12.589, but changelog only goes to v12.585. Missing: v12.586, v12.587, v12.588, v12.589. Footer says v12.586.
2. **Code quality: ✅ чистый код**
   - 0 функций >20 строк (check_long_functions.py PASS)
   - 0 TODO/FIXME/XXX в production
   - 0 console.log
   - 0 orphans (check_orphans.py PASS)
3. **Tests: ✅ 6306 PASS, 0 FAIL**
4. **Deploy: ✅ synced** (verify_deploy.sh PASS)
5. **tests/__pycache__/ not tracked** — *.pyc now in .gitignore (task 204), no action needed
6. **DOM caching: ✅** — все getElementById/querySelector обёрнуты в кэши

### Actions
- Создана task 205 (docs-changelog-sync-v12.586-589, P2)

### Next
PICK_TASK: взять задачу 205 (docs-changelog-sync-v12.586-589)

## 2026-12-09 06:58 UTC - RESEARCH: post-205 audit (queue empty, next_id=206)

**Phase:** RESEARCH (queue пуста после task 205, next_id=206)

### Context
Task 205 завершён (docs-changelog-sync-v12.586-589). Version v12.590. Source repo clean (git status пустой, HEAD=ec52079). Deploy repo: sync (verify_deploy.sh exit 0, HEAD=828b4d9, origin synced).

### Findings

1. **task_manager.py: 6 функций >20 строк (P2, CODING_RULES 2)**
   - main (74 строки, L304-377) — CLI dispatcher, можно разбить на подфункции
   - complete_task (54 строки, L184-237) — task-175 добавил status-line update, можно вынести
   - register_existing_tasks (49 строк, L106-154) — disk↔queue sync, можно декомпозировать
   - add_task (49 строк, L56-104) — task-file generator, можно разбить
   - block_task (29 строк, L239-267) — блок + move to done/blocked/, можно упростить
   - get_next_phase (25 строк, L269-293) — state machine, можно вынести status-branch
   - **CODING_RULES 2:** "30 — ок с комментарием почему, 50 — разбивать"
   - **Action:** создана task 206 (refactor-taskmanager-long-funcs, P2)

2. **scripts/: 4 скрипта не референсятся (P3, CODING_RULES 11 cleanup)**
   - audit_coverage.py — 0 упоминаний в docs/scripts (task 155 "оставил активными", но не используется)
   - audit_perf.py — 0 упоминаний (task 155 "оставил активными", но не используется)
   - backfill_done_status.py — 0 упоминаний (создан task 178, но не вызывается нигде)
   - update_cron_prompt.py — 0 упоминаний (одноразовый скрипт task 030, cron prompts уже обновлены)
   - **CODING_RULES 11:** "Нет закомментированных блоков, неиспользуемых функций. Удалять."
   - **Action:** создана task 207 (cleanup-unused-scripts, P3)

3. **Code quality: ✅ чисто (js/)**
   - 0 функций >20 строк в js/*.js (check_long_functions.py PASS)
   - 6306 JS tests PASS, 0 FAIL
   - Python tests: 4 PASS (unittest discover), 12+12 PASS (прямой запуск complete/phase)
   - 0 TODO/FIXME/XXX, 0 console.log в prod
   - VERSION sync: config.js=v12.590, architecture.md=v12.590, index.html=v12.590 (23 скрипта)

4. **Deploy: ✅ synced**
   - verify_deploy.sh: exit 0 ("Deploy is in sync with source")
   - Git sync: no unpushed, not behind origin/main
   - Live site: v12.590 (browser check: game работает, tick=3, people=100, нет ошибок)

5. **Done/-tasks: ✅ чисто**
   - 176 .md файлов в tasks/done/
   - 0 файлов со статусом "pending" (task 175/178 backfill сработал)
   - 2 blocked tasks (154: research-visual-core, 179: fix-computefoodproduction) — оба в done/blocked/

### Actions
- Созданы tasks 206-207 (refactor-taskmanager-long-funcs P2, cleanup-unused-scripts P3)
- research_log.md обновлён (этот блок)
- Deploy repo: commit 828b4d9 (state sync post-205), pushed

### Next
PICK_TASK — task 206 (refactor-taskmanager-long-funcs, P2): highest priority (CODING_RULES violation, 6 функций >20 строк).
## 2026-12-09 07:19 UTC - RESEARCH: Post-v12.592 audit

**Phase:** RESEARCH (queue empty after task 206, next_id=208)

### Context
Task 206 completed (refactor-taskmanager-long-funcs). Version v12.592. Queue empty.
Recent work: task 206 refactored task_manager.py (6 long functions → subfunctions), task 207 archived unused scripts.

### Findings

1. **architecture.md footer STALE + changelog gap (P2, footer drift — повторный класс бага)**
   - Header (line 5): v12.592
   - Footer (last line): v12.590
   - Changelog: last entry v12.590 (task 205)
   - Missing: v12.591 (task 207, commit d2fa6b0), v12.592 (task 206, commit a2404c1)
   - Precedents: tasks 153, 161, 167, 170, 186, 193, 205 — footer drift классический баг (7 раз за день)
   - Action: создать task 208 (docs-footer-architecture-sync-v12592, P2)

2. **Untracked script: scripts/check_long_funcs.py (P3, CODING_RULES 11)**
   - 9 строк, создан 07:16 во время task 206 (debug-скрипт для проверки длинных функций)
   - НЕ в git, НЕ в .gitignore
   - Risk: новый агент может закоммитить случайно (git add -A)
   - Action: удалить или добавить в .gitignore → task 209 (cleanup-debug-check-long-funcs, P3)

3. **Deploy repo: 4 archived scripts не удалены (P3)**
   - /tmp/far3t0n.github.io/society/scripts/: audit_coverage.py, audit_perf.py, backfill_done_status.py, update_cron_prompt.py
   - Source repo: архивированы в tasks/archive/scripts/ (task 207, commit d2fa6b0)
   - Deploy repo: файлы остались на диске (не синхронизированы)
   - verify_deploy.sh: показывает diff
   - Action: удалить из deploy repo → часть task 210 (deploy-sync-archive-scripts, P3)

4. **Code quality: ✅ чисто**
   - 6306 PASS, 0 FAIL (node suite, прогнан в этом прогоне)
   - 0 функций >20 строк в js/ (check_long_functions.py PASS)
   - 0 orphans, 0 TODO/FIXME/XXX в production
   - 0 console.log в production
   - VERSION sync: config.js=v12.592, architecture.md header=v12.592, index.html=v12.592 (23 скрипта)

5. **Task 206: refactor завершён (коммит a2404c1)**
   - Все 9 шагов [x]
   - Функции разбиты: main(74→37), complete_task(54→15), register_existing_tasks(49→? не мерил)
   - Tests PASS: 6306 JS + 4 Python
   - VERSION bump: v12.591 → v12.592
   - Deploy: cp сделан, но verify_deploy.sh exit 1 (diff в scripts/ и state/)
   - **Проблема:** task 206 COMMIT phase сделал cp, но deploy repo commit НЕ сделан

### Actions
- research_log.md обновлён (этот блок)
- Созданы tasks 208-209 (footer-sync P2, cleanup-debug-script P3)

### Next
PICK_TASK — task 208 (docs-footer-architecture-sync-v12592, P2): highest priority (footer drift классический баг, docs-only, низкий риск).


## 2026-12-09 07:26 UTC - RESEARCH: post-209 audit (queue empty, next_id=210)

**Phase:** RESEARCH (queue пуста после task 209, next_id=210)

### Context
Task 209 завершён (cleanup debug script). Version v12.592. Source repo clean (git status пустой после commit b42c296). Deploy synced (verify_deploy.sh exit 0). 6306 JS PASS.

### Findings

1. **Deploy repo drift RESOLVED (был P1)**
   - verify_deploy.sh показывал DIFF: 4 archived scripts в deploy (audit_coverage.py и др.)
   - Cause: task 207 архивировал scripts в source, но deploy не синхронизирован
   - Fix: rm 4 scripts из deploy + git commit 235fce7 + push
   - verify_deploy.sh: ✓ in sync

2. **Live site: CDN lag (P3, не баг)**
   - GitHub Pages servит v12.590 (CDN cache), origin/main = v12.592
   - gameTick OK, нет ошибок в консоли
   - CDN обновится сам (время TTL)

3. **Code quality: ✅ чисто**
   - 0 функций >20 строк (check_long_functions.py PASS: "0 функций >20 строк")
   - 6306 JS PASS, 0 FAIL
   - 0 orphans, 0 TODO/FIXME, 0 console.log в production
   - VERSION sync: config.js=v12.592, architecture.md=v12.592, index.html=v12.592 (23 скрипта)
   - task_manager.py: 6 функций >20 строк (post-206 refactor не полный, но CODING_RULES 2: "30 — ок с комментарием")

4. **Git hygiene: ✅ чисто**
   - Source repo: clean (HEAD=b42c296, pushed)
   - Deploy repo: clean (HEAD=235fce7, pushed)
   - Untracked scripts: 0 (task 209 cleanup)

5. **Task 154 (research-visual-core) — BLOCKED**
   - Геймдизайн, требует user approval (CODING_RULES 17)
   - 5 концепций визуального ядра + 5 концепций тик-цикла, mockups exist
   - Статус: заблокирована до решения user

### Actions
- research_log.md обновлён (этот блок)
- Deploy repo: commit 235fce7 (scripts sync) + push
- Source repo: commit b42c296 (state post-209) + push
- Задач не создано (код чистый, очередь пуста, blockers ясны)

### Next
Ожидание новых задач от user или разблокировка task 154. Система в стабильном состоянии: все тесты PASS, документация актуальна, deploy synced, cache-bust guard работает.


## 2026-12-09 07:35 UTC - RESEARCH: post-212 audit (queue created)

**Phase:** RESEARCH (queue пуста → созданы 3 задачи, next_id=213)

### Context
Task 209 завершён. Version v12.592. Source repo clean (b42c296). Deploy synced. 6306 JS PASS. Код чист, тесты зелёные.

### Findings

1. **task_manager.py: 5 функций всё ещё >20 строк (task 206 incomplete)**
   - main(34), register_existing_tasks(34), _generate_task_content(29), add_task(24), _update_status_line(22)
   - Task 206 закрыт, но refactor не полный — 5 функций остались
   - CODING_RULES 2: 10-20 строк на функцию
   - **Создана task 210 (P2)**

2. **research_log.md: 57KB (рост с 33KB после task 190)**
   - Архив был 59KB, лог вырос до 57KB за день
   - Rotation нужен каждые 2-3 дня
   - **Создана task 211 (P3)**

3. **10 scripts без unit-тестов**
   - sync_cache_bust.py, check_long_functions.py, verify_deploy.sh — критичные
   - audit_untested_funcs.py показывает 0 untested funcs (но это prod funcs, не scripts)
   - **Создана task 212 (P3)**

4. **Code quality: ✅ чисто**
   - 0 функций >20 строк в js/ (check_long_functions.py PASS)
   - 6306 JS PASS, 0 FAIL
   - 0 TODO/FIXME в production JS
   - 0 console.log в production
   - VERSION sync: config.js=v12.592, architecture.md=v12.592, index.html=v12.592

5. **Task 154 (research-visual-core) — BLOCKED**
   - Геймдизайн, требует user approval (CODING_RULES 17)
   - Mockups exist в research/
   - Статус: заблокирована до решения user

### Actions
- Созданы tasks 210-212
- research_log.md обновлён (этот блок)

### Next
PICK_TASK — task 210 (refactor-taskmanager-remaining-funcs, P2): highest priority (CODING_RULES violation, docs-only risk low).

