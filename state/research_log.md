# Research Log - Society Project

## 2026-12-08 23:49 UTC - Dead Code Audit (Task 094)

**Phase:** PICK_TASK → IMPLEMENT (dead code scan)  
**Task:** 094 - dead-code-audit-scan  
**Status:** ✅ COMPLETED

### Scan Results

**Files scanned:**
- 21 production JS files
- 316 test JS files  
- 1 index.html

**Function analysis:**
- Total function definitions: 165
- Dead code (0 references): **0**
- Single-call functions: **2**

### Findings

✅ **No dead code found** - all 165 functions are referenced at least once

⚠️ **Single-call functions (potential cleanup candidates):**
1. `tdRowEl()` in tickdelta.js:149
2. `tickPanelEl()` in tickdelta.js:38

These are helper functions called exactly once. They may be:
- Intentional (extracted for clarity/testability)
- Candidates for inlining if they add no value

### Code Quality Assessment

- **Module exports:** None found (all functions are global)
- **Unused constants:** None found
- **Status:** CLEAN ✅

### Recommendations

1. No immediate action required - codebase is clean
2. Review the 2 single-call functions for potential inlining
3. Consider adding linting rules to catch dead code early

---

**Next action:** Complete task 094 and move to next task or RESEARCH phase

## 2026-12-08 23:58 UTC - RESEARCH: Stale state + arch drift

**Phase:** RESEARCH (queue was empty)

### Findings

1. **Uncommitted task-095 move:** git shows `D tasks/task_095.md` + `?? tasks/done/task_095.md` — task completed (v12.533 commit) but file move never committed. Also `state/current_task.json` modified (phase NO_TASKS).

2. **next_id collision:** state/task_queue.json had next_id=94, but task_095 already existed in done/. New tasks would have collided with existing file names. Fixed: next_id → 96.

3. **architecture.md stale test counts:** claims "315 tests / 5922 PASS". Reality: `node js/tests/run-all.js` → **4835 PASS, 0 FAIL**; 317 files in js/tests/ on disk. Lines 7-8, 67, 96 need sync.

4. **No long functions:** brace-scan of all 21 js/*.js — zero functions >25 lines. CODING_RULES (10-20 lines) respected. (scan tool: scripts/long_funcs_scan.py)

5. **No TODO/FIXME/HACK markers** in production code or index.html. Codebase clean per task-094 dead-code audit.

### Actions

- Created task 94 (P1): commit task-095 done-state + fix next_id
- Created task 95 (P2): architecture.md test-count sync
- Fixed next_id 94→96 in task_queue.json

### Next

PICK_TASK — take task 94 (quick git hygiene, unblocks clean state), then 95 (docs sync).

---

## 2026-12-09 00:00 UTC - RESEARCH: Queue empty after task-094 completion

**Phase:** RESEARCH (queue emptied after task-094 commit)

### Context
Task 094 (chore: commit task-095 done-state + next_id fix) completed successfully. All test state committed and pushed. Queue now empty.

### Findings

1. **architecture.md stale test counts:** claims "315 tests / 5922 PASS". Reality: `node js/tests/run-all.js` → **4835 PASS, 0 FAIL**; 317 files in js/tests/ on disk. Lines 7-8, 67, 96 need sync.

2. **No other immediate issues:** dead-code audit clean (task-094), no TODO/FIXME/HACK markers, no functions >25 lines.

3. **next_id now 94** (was 96 before task-094 reset it). Future tasks will create task_094.md, task_095.md etc. — collision risk if those names exist in done/.

### Actions

- Created task 95 (P2): architecture.md test-count sync — verify exact counts, update lines 7-8, 67, 96
- Research log updated

### Next

PICK_TASK — take task 95 (docs sync, low risk, high value for documentation accuracy)

---

---

## 2026-12-09 00:01 UTC - RESEARCH: Found critical bug + orphan files + stale docs

**Phase:** RESEARCH (queue empty after task-095 completion)

### Context
Task 095 (integration-test-tickdelta-cache) completed in commit 0e64689 (v12.533). Queue emptied. Research phase to identify next work.

### Findings

1. **CRITICAL: bug-detector.js broken (ReferenceError)**
   - File: `js/tests/bug-detector.js` (standalone fuzzing tool, NOT in run-all.js manifest)
   - Error: `ReferenceError: computeFoodDeficit is not defined` at line 445
   - Root cause: bug-detector.js line 48 builds its own `files` list: `['config.js','state.js','actions.js',...,'sliders.js',...]` — MISSING slider-cache.js, slider-render.js, slider-input.js (extracted in v12.516 task 070)
   - test_env.js FILES (line 11) is correct and includes all modules
   - Impact: bug-detector cannot run (500 seeds × 20 ticks → crash on first gameTick)
   - Priority: **P1** (tool is broken, blocks fuzz testing)

2. **8 orphan task files in tasks/ (untracked in git)**
   - Files: task_075.md, task_078.md, task_079.md, task_080.md, task_081.md, task_082.md, task_085.md, task_086.md
   - All exist in tasks/done/ (verified: `diff` shows identical content)
   - Cause: files moved to done/ via `git mv` but originals not removed from working tree
   - Impact: `git status` shows untracked files (noise), risk of confusion
   - Priority: **P2** (housekeeping, low risk)

3. **architecture.md test counts stale again**
   - Claims: "317 (tests)", "4835 PASS"
   - Reality: 317 files on disk, but run-all.js manifest = 309 unique files
   - 6 files outside manifest: bug-detector.js (standalone), doPrestige_reset_contract.js, initSliders_boundary.js, isPinned_boundary.js, sim_env.js (factory), tickcycle-dashlen-config-boundary.js
   - Question: which of the 6 should be in run-all.js manifest?
   - Priority: **P2** (docs accuracy)

4. **No long functions** (verified via scripts/long_funcs_scan.py)
   - All functions <25 lines
   - CODING_RULES (10-20 lines) respected

5. **Next ID collision fixed**
   - state/task_queue.json had next_id=95, but task_095.md already existed in done/
   - Fixed: next_id → 97 (after creating tasks 96-98)

### Actions

- Created task 96 (P1): fix-bug-detector-filelist — replace stale files list with test_env.js FILES
- Created task 97 (P2): architecture-md-test-counts-sync — verify 6 files outside manifest, update docs
- Created task 98 (P3): research-ui-cache-invalidation-audit — find caches without invalidate (stale-DOM risk)
- Fixed next_id collision (95 → 97)
- Removed duplicate task 96 (cleanup-orphan-task-files) — orphan files cleanup folded into task 97 scope if needed

### Next

PICK_TASK — take task 96 (fix-bug-detector-filelist, P1, unblocks fuzz testing)

---

## Task 098: research-ui-cache-invalidation-audit (2026-12-09)

**Метод:** grep Cache/Els в js/*.js, grep invalidate, таблица соответствий.

**Результат — таблица кэшей и invalidate:**

| Файл | Кэш | invalidate | Статус |
|------|-----|------------|--------|
| buttons.js | buttonsDomCache | invalidateButtonsDomCache | ✅ OK |
| core.js | CORE_ELS | invalidateCoreEls | ✅ OK |
| formatters.js | domCache | invalidateDomCache | ✅ OK |
| hint.js | HINT_ELS | invalidateHintEls | ✅ OK |
| main.js | mainDomCache | invalidateMainDomCache | ✅ OK |
| progress.js | PROGRESS_ELS | invalidateProgressEls | ✅ OK |
| slider-cache.js | SLIDER_ELS, SLIDER_ROOT_CACHE | invalidateSliderEls, invalidateSliderRootCache | ✅ OK |
| tick-cycle.js | cycleDomCache | invalidateTickCycleCache | ✅ OK |
| tickdelta.js | TD_DELTA_ELS + 3 других | invalidate×4 | ✅ OK |
| ui.js | UI_CACHE | invalidateUiCache | ✅ OK |
| foodcap.js | _foodCapCache (var) | ❌ нет invalidate (сброс через state.js:78) | ⚠️ не DOM-кэш |
| slider-render.js | sliderEls() | использует invalidate из slider-cache.js | ✅ OK (внешний) |

**Вывод:**
- Все DOM-кэши имеют invalidate-функции
- foodcap.js: _foodCapCache — не DOM-кэш (value cache), сбрасывается через state.js при reset
- Пропусков нет

**Действий не требуется.**

## 2026-12-09 00:15 UTC - RESEARCH: Post-refactor audit

**Phase:** RESEARCH (queue empty after task-101 completion)

### Context
Task 101 (tickdelta.js → 3 подмодуля) completed in commit cb1584e (v12.537). Queue emptied. Research phase to identify next work.

### Findings

1. **architecture.md stale test counts**
   - Claims: "317 (tests)" — актуально ✅
   - Claims: "4835 PASS" — актуально ✅ (подтверждено запуском)
   - Но строка 6 "Последнее обновление: 2026-12-08" — устарела
   - Priority: **P2**

2. **9 orphan task files in tasks/**
   - Files: 075, 078-082, 085, 086, 099
   - 075, 078-080, 085, 086 — дубли (identical в done/)
   - 081, 082 — orphan (нет в done/)
   - 099 — orphan (нет в done/, но task создан)
   - Priority: **P3**

3. **Magic numbers audit needed**
   - CODING_RULES 10: "Нет магических чисел"
   - Нужно проверить js/*.js на наличие hardcoded literals вне config.js
   - Priority: **P3**

4. **Single-call functions review**
   - Task-094 нашёл: tdRowEl(), tickPanelEl()
   - Task-101 refactor tickdelta.js → core/cache/render
   - Нужно проверить: остались ли single-call функции после refactor
   - Priority: **P4**

5. **VERSION sync**
   - config.js: v12.537 ✅
   - architecture.md: v12.537 ✅
   - Sync OK

### Actions

- Created task 102 (P2): docs-sync-architecture-v12.537
- Created task 103 (P3): cleanup-orphan-task-files
- Created task 104 (P3): audit-magic-numbers
- Created task 105 (P4): review-single-call-functions

### Next

PICK_TASK — take task 102 (docs sync, low risk, improves documentation accuracy)

## 2026-12-09 00:26 (cron PICK_TASK/ROLLBACK)
### Task 099 (fix-foodcap-var-to-const) — ЗАБЛОКИРОВАНА (невалидна)
- var _foodCapCache в foodcap.js:22 использован НАМЕРЕННО (комментарий v12.480).
- Root-cause: test_env.js грузит foodcap.js + territory.js ДВАЖДЫ — они уже в FILES (base, строка 11), но 15 тестов передают их снова в extraFiles.
- Подтверждено эмпирически: `new Function('let _y=1; let _y=2;')` → SyntaxError "already declared". var hoisting пропускает, let — нет.
- Вывод: var→let невозможен пока не устранена двойная загрузка. Создана task_106 (fix-testenv-double-load-foodcap, P2).

### Баг infrastructure: task_manager.py block() deadlock
- Старый block() только ставил status=blocked, НЕ очищал current_task.
- get_next_phase() при current_task!=null + status=blocked → всегда ROLLBACK. Deadlock.
- Исправлено: block() теперь переносит файл в done/blocked/, очищает current_task, фаза → PICK_TASK.

### Состояние
- Очередь: 1 задача (106).
- Git dirty: task_081 complete не закоммичен (пред. прогон) + правки task_manager.py.

## 2026-12-09 00:30 UTC - RESEARCH: Queue empty after task-106 completion

**Phase:** RESEARCH (queue empty after task-106 commit)

### Context
Task 106 (fix-testenv-double-load-foodcap) completed in commit ec3ba44 (v12.539). Queue emptied. Research phase to identify next work.

### Findings

1. **4 untested production functions** (scripts/audit_untested_funcs.py)
   - `applyUpgradeBtnState` (js/buttons.js:44)
   - `buildUpgradeBtnHtml` (js/buttons.js:38)
   - `tdRowEl` (js/tickdelta-cache.js:41)
   - `tickPanelEl` (js/tickdelta-cache.js:16)
   - Impact: No direct unit tests; indirectly tested via integration tests (renderUpgradeButtons, renderTickDeltaPanel)
   - Priority: **P2** (coverage gap, but functions are tested indirectly)

2. **Task 107-109 created** (scripts/create_tasks.py)
   - Task 107 (P3): docs-fix-orphans-investigation
   - Task 108 (P2): test-gameflow-duplicate-coverage
   - Task 109 (P1): refactor-tickcycle-dasharray-config (magic number 565)

3. **Git clean** ✅
   - task_106.md moved to done/ and committed (ec3ba44)
   - state/current_task.json committed
   - No uncommitted changes

4. **No long functions** (verified via scripts/long_funcs_scan.py — empty output)
   - All functions <25 lines
   - CODING_RULES (10-20 lines) respected

5. **VERSION sync** ✅
   - config.js: v12.539 ✅
   - architecture.md: v12.539 ✅
   - Sync OK

### Actions

- Committed task_106 completion (git chore)
- Created tasks 107-109 via scripts/create_tasks.py
- Research log updated

### Next

PICK_TASK — take task 109 (refactor-tickcycle-dasharray-config, P1, eliminates magic number 565, improves code quality)


## 2026-12-09 00:32 UTC - Task 107: docs-fix-orphans-investigation (PICK_TASK/IMPLEMENT)

### Результат исследования: осиротевших файлов НЕТ (проблема устарела)

**Проверка (3 источника: disk, task_queue.json, git):**
- tasks/ root: 3 файла — task_107 (current), task_108, task_109. Оба в очереди ✅
- tasks/done/: 77 файлов, IDs 001-106 без дыр (кроме 099=blocked ✅)
- tasks/done_old_20261208/: 97 архивных файлов (IDs 002-033 и др.) — НЕ осиротели, перенесены в task_034 (commit e02f476)

**Findings:**
1. "13 осиротевших task-файла" из старого research-отчёта — артефакт прошлого cleanup. Все ID 002-033 теперь в done_old_20261208/ (проверено: task_002..task_033.md существуют там).
2. task_032 (computefood split) — ВЫПОЛНЕН: js/state.js:120-146 содержит sub-функции с пометкой "v12.503 (task 032)" ✅
3. task_033 (docs-sync v12.501) — superseded: VERSION синхронизирован на v12.539 ✅
4. task_099 (foodcap var→let) — blocked в done/blocked/ (deadlock fix, bcfa322); root-cause закрыт task_106 ✅
5. Git: task_106.md deleted из root (moved to done/, commit ec3ba44) — корректно, не orphan.

**Actions:**
- Отчёт записан (этот лог)
- Шаги 1-3 задачи 107 выполнены (файл задачи остаётся до COMMIT)

**Вывод:** очередь чиста, осиротевших файлов нет. Задача 107 — чисто исследовательская, готова к завершению.

Next: TEST (запустить тесты, убедиться что состояние проекта консистентно) → COMMIT (закрыть 107, взять 109)

=== PHASE: IMPLEMENT ===
Duration: ~120s
Task: 108 (test-gameflow-duplicate-coverage)

Motivation: Задача — проверить дублирование покрытия в 7 gameflow*_boundary тестах. Прочитал все файлы, нашёл значительное перекрытие assertions. Нужно найти дубли и предложить consolidation.

Findings:
1. **growthPerTick** дублируется в 4 файлах:
   - gameflow_boundary.js (T4a-T4d): net=120, net=0.4, net=0, net=-5
   - gameflow_functions_boundary.js: net=50, net=0.5, net=-10, people=1000 net=5, people=1000 net=20
   - gameflow_pipeline_boundary.js: P2 (net=0.7), P4 (net=0), P5 (net=-10)
   - gameflow_wall_growth_boundary.js: G5a (net=0.999), G7a-G7c (net=0.999, 1.0, 0.99)
   - gameflow_killgrowth_chain_boundary.js: G6 (net=15)

2. **applyGrowth** дублируется в 5 файлах:
   - gameflow_functions_boundary.js: net=100, net=50, net=0, net=-10, cap-wall, net=0.5
   - gameflow_pipeline_boundary.js: P1-P5 (net=100, net=0.7, net=150, net=0, net=-10)
   - gameflow_wall_growth_boundary.js: G1-G8 (cap-wall variations)
   - gameflow_killgrowth_chain_boundary.js: G2, G9, G10
   - gameflow_pipeline_orphans_boundary.js: не дублирует

3. **killDeficit** дублируется в 4 файлах:
   - gameflow_functions_boundary.js: deficit=30, deficit=0, available=0
   - gameflow_pipeline_boundary.js: K1-K4 (available=0, deficit=0, kill<ww, kill=ww)
   - gameflow_killgrowth_chain_boundary.js: G1, G3, G4, G8, G10
   - gameflow_boundary.js: T2, T8 (через gameTick)

4. **clampRoles** дублируется в 3 файлах:
   - gameflow_functions_boundary.js: overflow scale, no-clamp, people=0
   - gameflow_orchestration_boundary.js: C1-C5 (no-op, scale, round scale, fresh state, zero)
   - gameflow_killgrowth_chain_boundary.js: G7

5. **tickScience** дублируется в 3 файлах:
   - gameflow_functions_boundary.js: rate=1, rate=10, literacy effect
   - gameflow_orchestration_boundary.js: S1-S5 (rate accumulation, prestige)
   - gameflow_pipeline_boundary.js: S1 (tickScience ×2)

6. **gameTick** orchestration в 4 файлах:
   - gameflow_boundary.js: T1-T8 (full tick scenarios)
   - gameflow_orchestration_boundary.js: G1-G5 (tick counter, side effects, wall, deficit)
   - gameflow_pipeline_boundary.js: O1 (tick+1, science, clamp)
   - gameflow_killgrowth_chain_boundary.js: G5, G10 (multi-tick, full chain)

Consolidation Plan:
- **Уникальное покрытие**: gameflow_boundary.js (T1-T8) — оркестрация тика как единого pipeline
- **Дубли**: unit-тесты growthPerTick, applyGrowth, killDeficit, clampRoles, tickScience в functions_boundary.js — по сути, это unit-тесты отдельных функций, а не gameflow
- **Рекомендация**: 
  1. Оставить gameflow_boundary.js для integration-тестов gameTick
  2. gameflow_functions_boundary.js — rename → gameflow_units_boundary.js (unit-тесты функций)
  3. gameflow_pipeline_boundary.js — убрать дубли P1-P5 (applyGrowth) и K1-K4 (killDeficit), оставить только edge-случаи pipeline
  4. gameflow_orchestration_boundary.js — оставить S1-S5 (tickScience) и C1-C5 (clampRoles), убрать G1-G5 (дубли gameTick)
  5. gameflow_wall_growth_boundary.js — оставить G1-G8 (cap-wall edge cases)
  6. gameflow_killgrowth_chain_boundary.js — оставить G1-G10 (chain-specific)

Actions:
- Прочитал 7 gameflow*_boundary.js файлов
- Провёл анализ дублирования assertions
- Составил consolidation plan

Next: TEST — запустить node js/tests/run-all.js чтобы убедиться, что текущее состояние тестов PASS перед рефакторингом

---

## 2026-12-09 00:40 UTC - RESEARCH: queue empty, created 5 new tasks

**Phase:** RESEARCH  
**Status:** ✅ Queue populated

### Motivation
Очередь пуста (task 107 done, 108-109 completed). Нужно исследовать код и создать новые задачи для улучшений.

### Findings

1. **task_107.md осиротел** — файл остался в tasks/ после complete (commit 02b7b57)
2. **research_log.md разросся** — 381 строка, 9 записей; старые записи (task 094, 108-109) можно архивировать
3. **architecture.md** — v12.540, 317 test-файлов, 4835 PASS — нужно сверить с run-all.js
4. **tickdelta.js single-call functions** — tdRowEl() и tickPanelEl() вызываются по 1 разу (dead-code audit, task 094)
5. **CONFIG validation** — нет boundary-тестов для валидации CONFIG констант (VERSION, TICK_MS, DASH_LEN)

### Actions

- Созданы 5 задач (IDs 110-114):
  - **110** (P3): cleanup-orphan-task-files — убрать task_107.md из tasks/
  - **111** (P3): research-log-rotation — архивировать старые записи research_log.md
  - **112** (P2): docs-architecture-sync-v12.540 — сверить architecture.md с run-all.js
  - **113** (P4): refactor-single-call-functions-tickdelta — review tdRowEl/tickPanelEl
  - **114** (P3): test-config-validation-boundaries — boundary-тесты для CONFIG

### Next

PICK_TASK — очередь содержит 5 задач. Взять task 110 (cleanup-orphan-task-files, P3, quick win).
