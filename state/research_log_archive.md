# Research Log Archive (устаревшие записи)

Архивировано: 2026-12-08 22:45 UTC
Причина: прогон 2-6 содержали устаревшую информацию

---

## 2026-12-08 (прогон 2)
**Фаза:** RESEARCH
**Результат:** Очередь задач пуста (tasks 1-5 completed). Требуется создание новых задач.

**Найденные проблемы:**
1. **Дублирование кода:** В js/sliders.js есть повторяющиеся паттерны (splitRestLabor, sliderSpecs)
2. **Длинные функции:** renderSliders() ~30 строк (CODING_RULES: 10-20)
3. **Тестовое покрытие:** 5743 PASS, но есть пробелы в boundary-тестах для новых фич v12.476+
4. **Архитектура:** js/game.js содержит логику, которая может быть вынесена (tickFood, tickScience)

**Предложения для новых задач:**
- refactor-sliders-split: Разделить renderSliders на подфункции
- test-v12476-boundary: Добавить boundary-тесты для foodWorkers синхронизации
- docs-architecture-update: Обновить architecture.md до v12.478
- optimize-computefood: Оптимизировать computeFood() (кэширование cap)
- refactor-gametick-split: Вынести tickFood/tickScience в отдельные модули

**Следующая фаза:** PICK_TASK (после создания задач)

## 2026-12-08 (прогон 3)
**Фаза:** RESEARCH
**Найденные проблемы:**
1. **Дублирование:** splitRestLabor() вызывается 2 раза в sliders.js (unpinAndSetFood, unpinFood)
2. **Длинные функции:** sliderSpecs() ~15 строк, но содержит 2 вызова otherSliderSpec
3. **Отсутствие кэширования:** computeFood() каждый тик вычисляет foodCapSlots() заново
4. **Тесты:** Нет boundary-тестов для edge-кейсов v12.476 (foodWorkers синхронизация)

**Созданные задачи:**
- task_006: refactor-splitrestlabor-dup — Убрать дублирование splitRestLabor
- task_007: optimize-foodcapslots-cache — Кэшировать foodCapSlots()
- task_008: test-foodworkers-boundary — Boundary-тесты foodWorkers (v12.476)
- task_009: docs-architecture-v12478 — Обновить architecture.md

**Статус:** Переход в PICK_TASK

## 2026-12-08 15:56
## 2026-12-08 (прогон 4)
**Фаза:** RESEARCH
**Найденные проблемы:**
1. **Неподключённые задачи:** 18 файлов в tasks/*.md не в очереди (созданы вручную, не через task_manager)
2. **Отсутствует кэш:** foodCapSlots() вызывается каждый тик без кэширования (computeFood, sliderFoodMax, stickConsumption)
3. **renderSliders длинноват:** ~30 строк, но уже разбит на подфункции (syncSliderMaxVals, syncSliderBtns) — можно рефакторить Further
4. **Отсутствие тестов для progress ALMOST_PCT:** есть progress_almost_edge_boundary.js в tasks/, но не в run-all.js (проверить)
5. **architecture.md устарел:** последняя синхронизация v12.312, сейчас v12.478

**Созданные задачи:**
- task_010: test-progress-almost-edge-boundary — ALMOST_PCT boundary tests (если не в run-all)
- task_011: docs-architecture-sync-v12.478 — обновить architecture.md
- task_012: optimize-foodcapslots-cache — кэшировать foodCapSlots()
- task_013: refactor-renderSliders-split — разбить renderSliders Further
- task_014: test-gameflow-functions-boundary — boundary-тесты gameTick pipeline

**Статус:** Переход в PICK_TASK

## 2026-12-08 16:15 (прогон 5)
**Фаза:** RESEARCH

**Найденные проблемы:**
1. **Неподключённые задачи:** 18 файлов в tasks/*.md не в очереди (созданы вручную, не через task_manager) — 7 active, 4 done, 7 без статуса
2. **Отсутствие boundary-тестов:** renderCoreScience, savekey, upgradebuttons, donutwoodpct, scicelpercap — 0 прямых unit-тестов (только косвенно через integration)
3. **Дублирование кода:** sliderFoodVal (pinned/no-pin ветки идентичны после v12.381) — можно упростить
4. **renderSliders длинноват:** ~30 строк (после v12.481 refactor-split — ensureSliderRoot вынесена), но уже разбит на подфункции (syncSliderMaxVals, syncSliderBtns) — acceptable
5. **architecture.md актуален:** v12.479, 301 тестов, 5743 PASS — синхронизирован

**Созданные задачи (через task_manager):**
- task_015: test-scicelpercap-boundary — boundary-тесты CONFIG.SCI.PER_CAP (B1-B12)
- task_016: test-savekey-boundary — boundary-тесты CONFIG.SAVE_KEY (K1-K5)
- task_017: test-upgradebuttons-boundary — boundary-тесты renderUpgradeButtons (G1-G5)
- task_018: test-donutwoodpct-boundary — boundary-тесты donutWoodPct (W1-W12)
- task_019: test-rendercorescience-boundary — boundary-тесты renderCoreScience (RS1-RS10)

**Статус:** Переход в PICK_TASK

## 2026-12-08 16:25 (прогон 6)
**Фаза:** RESEARCH
**Найденные проблемы:**
1. **Отсутствие boundary-тестов:** growthPerTick (только косвенно через applyGrowth), gameTick orchestration (только integration), clampRoles (только в gameflow_functions_boundary, нет isolated)
2. **sliderFoodVal дублирование:** pinned/no-pin ветки идентичны после v12.381 (обе: Math.min(round(labor-ww-pr), foodMax), только Math.max(0,...) различается)
3. **architecture.md устарел:** v12.479, сейчас v12.483 (не обновлялся с task 013)
4. **Нет isolated unit-тестов:** gameTick() как оркестратор (только через tickFood/tickScience косвенно)

**Созданные задачи (через task_manager):**
- task_020: test-growthpertext-boundary — boundary-тесты growthPerTick() (G1-G10)
- task_021: test-gameflow-orchestration-boundary — boundary-тесты gameTick() (GT1-GT12)
- task_022: refactor-sliderfoodval-dedup — упростить sliderFoodVal (убрать дубль pinned/no-pin)
- task_023: test-clamproles-boundary — boundary-тесты clampRoles() (CR1-CR10)
- task_024: docs-architecture-sync-v12.483 — обновить architecture.md

**Статус:** Переход в PICK_TASK

---

## Архивировано: 2026-12-09 00:42 UTC (task 111: research-log-rotation)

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