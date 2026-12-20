# Society — Архитектура

## Обзор
Браузерная игра "Society" (деревня, неолит, emergent behavior).
- **Версия:** v12.643 (единая точка: js/config.js VERSION)
- **Последнее обновление:** 2026-12-20
- **JS-файлы:** 23 (production), 347 (tests)
- **Тесты:** 6710 PASS (node js/tests/run-all.js)
- **CODING_RULES:** 10-20 строк на функцию, единая точка для констант

## Модульная структура

### Core (ядро игры)
- **js/config.js** — единая точка конфигурации: VERSION, SAVE_KEY, SCI, PRESTIGE, LIT/YLD/TERR, UI
- **js/state.js** — состояние игры: state, DEFAULT_STATE, computeFood(), scienceRate(), saveState/loadState/sanitizeState
- **js/game.js** — игровой цикл: gameTick() → tickFood() → tickScience() → clampRoles()
- **js/formatters.js** — форматирование: fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor, pct()

### UI (рендеринг)
- **js/core.js** — renderCore(): люди, ресурсы, наука, оборудование, метаданные (coreEls() кэш DOM)
- **js/tickdelta.js** — фасад для tickdelta-рендеринга
- **js/tickdelta-core.js** — вычисления: classifyValue, deltaCls, tickMovement, tdRowCls, ROW_VAL_DEFAULTS, rowVal (task 101)
- **js/tickdelta-cache.js** — DOM-кэши: TD_DELTA_ELS, TD_PANEL_ELS, barDomCache, TD_ROW_ELS + invalidate функции (task 101)
- **js/tickdelta-render.js** — рендер: tdDeltaCell, renderTickDelta, TD_ROWS, tdDeltaIds, tdDeltaRow, tdDeltaRows, renderTickDeltaBars, renderTickDeltaPanel (task 101)
- **js/ui.js** — updateUI() оркестратор (UI_SECTIONS), renderDonut(), renderBalance(), renderLog()
- **js/slider-input.js** — laborTotal(), setSlider(), pinFood(), clampSliderValue()
- **js/slider-render.js** — sliderSpecs(), renderSliders(), syncSlider()
- **js/slider-cache.js** — SLIDER_ROOT_CACHE (#sliders, #sl-food), SLIDER_ELS + sliderLabelEl/sliderBtnEl/invalidateSliderEls
- **js/buttons.js** — renderUpgradeButtons(): кнопки апгрейдов (UPGRADES таблица)

### Actions (действия)
- **js/actions.js** — payScience(), sciCost() (единая формула стоимости), buyLiteracy()
- **js/foodcap.js, territory.js** — покупка апгрейдов (buyYield, expandTerritory)
- **js/prestige.js** — перерождение: doPrestige(), prestigeMult()
- **js/hint.js, progress.js** — подсказки и прогресс-бар (nextTarget() — единая точка)

### Utilities
- **js/main.js** — точка входа: setInterval, tickFlash() (пульс UI в момент тика)
- **js/tick-cycle.js** — визуализация цикла тика (часы с дугей): CYCLE_MS (= CONFIG.TICK_MS, единая точка), DASH_LEN (= CONFIG.TICK_CYCLE.DASH_LEN), getCycleEl(), initTickCycle(), resetTickCycle(), resetCycleAnim(paint, hand, state), resetCycleStyle(paint, hand), cycleDomCache + invalidateTickCycleCache()
- **js/stick.js** — палки (stickProduction/stickConsumption/stickBonusLabor — derived)

## Ключевые контракты

### 1. Контракт тика (gameTick)
gameTick():
- state.tick++
- tickFood() — оркестратор еды: computeFood() → killDeficit() → applyGrowth()
  - computeFood() — единая точка surplus-математики
  - killDeficit(food) — голод → смерть (floor(deficit))
  - applyGrowth(food) — рост при net>0 (integer people)
- tickScience() — наука: scienceRate() + runSci (формула: priests × PRIEST_MULT × prestigeMult())
- clampRoles() — ограничение ролей по people (priests+ww scale)
  - v12.609 (task 250): scaleRolesDown() — proportional scaling priests+ww к people (вынесено из clampRoles для clarity)
- saveState() — сохранение в localStorage
- updateUI() — рендеринг DOM
- tickFlash() — визуальный feedback (пульс UI)

### 2. DOM-рендер (renderTickDelta)
Каждый тик обновляет:
- #tick-panel — таблица Δ (td-d-produced, td-d-consumption, td-d-net, td-d-sci, td-d-people)
- #donut — круговая диаграмма (conic-gradient)
- #event-log — лог событий (logMsg, [tick]-префикс)
- #sliders — слайдеры labor (food/wood/sci)
- #buttons — кнопки апгрейдов

### 3. Save/Load
- **Ключ:** society_save_v{major} (SAVE_KEY() в config.js)
- **Формат:** JSON, sanitizeState() → whitelist keys
- **Контракт:** round-trip identity (save → load → snapshot == state)

## Тестовое покрытие

### Структура тестов
- **js/tests/run-all.js** — запуск всех тестов (files array)
- **js/tests/test_env.js** — тестовое окружение (mock DOM, API)
- **js/tests/bug-detector.js** — fuzzing + invariants (500 seeds × 20 ticks, < 0.1s, в suite с v12.536)
- **js/tests/dom_smoke.js** — JSDOM smoke-тест (настоящий DOM из index.html)
- **js/tests/*.js** — 347 тестовых файлов (unit, boundary, integration)

### Типы тестов
- **Unit** — чистые функции (computeFood, sciCost, fmtTick)
- **Boundary** — edge-случаи (0, Infinity, NaN, дробные, float64 overflow)
- **Integration** — оркестрация (gameTick pipeline, DOM-рендер)
- **Regression** — классические сценарии (рост, голод, апгрейды)

## Паттерны кода

### 1. Единая точка (CODING_RULES 3)
- CONFIG.VERSION — версионирование
- CONFIG.UI.EPSILON — floating-point epsilon
- sciCost() — единая формула стоимости апгрейдов
- computeFood() — единая точка surplus-математики
- nextTarget() — единая точка прогресс-бара

### 2. Guard-throw (CODING_RULES 12)
- function coreEls(): if (!people) throw new Error('coreEls: нет #people') — кэш DOM с явной ошибкой
- function renderCoreScience(): if (!sciEl) throw new Error('renderCoreScience: нет #science')
- Явная ошибка при отсутствии DOM-ноды (CODING_RULES 12)

### 3. Reflow-restart (pulse паттерн)
- el.classList.remove(cls)
- void el.offsetWidth (reflow)
- el.classList.add(cls)

### 4. Deploy Verification
- **scripts/verify_deploy.sh** — проверка синхронизации deploy vs source
- Usage: `bash scripts/verify_deploy.sh`
- Exit 0: синхронизировано, Exit 1: расхождения
- Проверяет: js, scripts/, state/, index.html, architecture.md, CODING_RULES.md
- Git sync: fetch + behind check (HEAD vs origin/main)
- Пути переопределяются: `SOCIETY_SOURCE_DIR`, `SOCIETY_DEPLOY_DIR`

## История версионирования
- **v0.x** — базовая механика (tick, food, people)
- **v11.x** — рефакторинг (formatters, guard-throw, единая точка)
- **v12.x** — тесты (4835 PASS, boundary, integration, regression)
- **v12.515** — refactor-state-console-warn (task 069)
- **v12.516** — refactor-sliders-decomposition complete (task 070)
- **v12.517** — task_manager refactor + unit tests (task 073)
- **v12.518** — bump version + arch sync (task 074)
- **v12.519** — cleanup orphan tasks (task 077): 001 Pick Test, 071 duplicate
- **v12.520** — remove task_manager_old.py (dead code, CODING_RULES 11)
- **v12.521** — TD_DELTA_ELS DOM-кэш для tdDeltaCell (task 079): getElementById ×6/тик → ×1 на id
- **v12.528** — TD_ROW_ELS кэш для renderTickDeltaPanel (task 085)
- **v12.529** — getCachedSliderRoot boundary tests (task 088)
- **v12.530** — tickPanelEl() DOM-кэш для #tick-panel (task 089)
- **v12.531** — tdRowListCache() кэш NodeList (task 090)
- **v12.532** — remove dead tddeltaCellCacheTest() (task 092)
- **v12.533** — integration-test-tickdelta-cache (task 095): 14 tests I1-I6
- **v12.534** — docs sync: architecture.md test counts (317/4835 vs stale 315/5922)
- **v12.535** — fix-bug-detector-filelist (task 096): files list sync с test_env.js (+slider-cache/render/input)
- **v12.536** — bug-detector.js integration (task 100): fuzzing smoke в suite
- **v12.537** — tickdelta.js → 3 подмодуля (task 101): core/cache/render, CODING_RULES 8
- **v12.538** — remove empty sliders.js placeholder (task 081)
- **v12.539** — fix test_block_task под v12.539 поведение (task 151): done/blocked/ + current=None
- **v12.540** — gameflow test duplication analysis (task 108) + research log update
- **v12.541** — cleanup orphan task_107.md → done/
- **v12.542** — research-log-rotation (task 111)
- **v12.543** — config_validation_boundary.js (task 114): 119 tests (T1-T5), 4954 PASS total
- **v12.544** — test-buildupgradebtnhtml-boundary (task 116): unit-тесты buildUpgradeBtnHtml
- **v12.545** — unit-тесты applyUpgradeBtnState (task 117): A1-A7 (maxed/non-maxed/disabled/cost-edge/throw)
- **v12.546** — unit-тесты tdRowEl + tickPanelEl (task 118): T1-T6, P1-P5 (cache hit/miss/null/invalidation/multi-key)
- **v12.547** — CONFIG.EFF.BASE (task 121): магическое число 1.0 → единая точка + task 119 test_hintel registered
- **v12.548** — refactor-fmttick-split (task 122): fmtTick разбит на подфункции (IsFractional/Fractional/Integer), 5005 PASS
- **v12.549** — direct unit-тесты подфункций fmtTick (task 126): 29 assertions, F1-F10
- **v12.550** — проверка slider-input.js (task 128): все функции ≤18 строк
- **v12.552** — audit-zero-pass-files (task 130): 6 файлов исправлены, 5141 PASS
- **v12.553** — docs-architecture-sync (task 133): синхронизация статистики файлов и тестов
- **v12.554** — audit-magic-numbers (task 135): CONFIG.UI.PERCENT=100, заменены магические 100 в pct/core/ui
- **v12.555** — docs-architecture-sync (task 141): обновление статистики тестов (324 files, 5155 PASS)
- **v12.556** — fix-runall-orphan-benchmark (task 142 follow-up): benchmark_gametick.js добавлен в suite (был орфан → 3 мета-теста FAIL)
- **v12.557** — boundary-тесты (task 143): новые edge-case тесты (+2 файла, +1 PASS)
- **v12.558** — audit-css-inline-styles (task 144): вынести inline-style hint в CSS .hint класс
- **v12.559** — fix-cache-bust-sync (task 145): синхронизация ?v= в index.html с CONFIG.VERSION
- **v12.560** — fix-python-tests-task-manager (task 147)
- **v12.561** — refactor-main-init (task 137): flashTickPanel decomposed → flashTickPanelRows + flashTickPanelDeltas (CODING_RULES 2: ≤20 строк/функцию)
- **v12.563** — test-flashTickPanelHelpers (task 149): прямые unit-тесты flashTickPanelRows/flashTickPanelDeltas (R1-R3/D1-D4: pulse/cache/throw/idempotent, 7 tests)
- **v12.564** — fix-runall-inline-comment (task 150): inline comment в run-all.js ломал 59 тестовых файлов
- **v12.565** — fix-block-task-test (task 151)
- **v12.566** — scripts/check_long_functions: единая точка проверки длинных функций (task 152): удалены дубли long_funcs_precise.py, audit_long_funcs.py, long_funcs_scan.py; авто-discovery js/*.js; exit 1 при нарушениях
- **v12.567** — cleanup-scripts-dir (task 155): 19 одноразовых скриптов → tasks/archive/scripts/, осталось 8 активных
- **v12.568** — bump cache-bust sync (task 156)
- **v12.569** — fix-cache-bust-sync (task 157): ?v= в index.html рассинхронизирован с CONFIG.VERSION (третий случай класса: 145, 150, 156)
- **v12.570** — task-158: fix check_orphans EXCLUDED — bug-detector.js и dom_smoke.js реально в run-all.js, не helpers
- **v12.573** — fix-cache-bust-sync (task 160): ?v= в index.html рассинхронизирован с CONFIG.VERSION (четвёртый случай класса: 145, 150, 156, 160); обновлён footer v12.569 → v12.571
- **v12.573** — docs-changelog-phantom-and-missing (task 163): removed phantom v12.551, added v12.529/v12.542/v12.560/v12.565
- **v12.576** — fix task-manager-state-commit-gap (task 169): COMMIT-фаза теперь делает git add state/ tasks/ перед commit — state/ и done/ больше не остаются dirty
- **v12.577** — task-file-status-sync (task 175): complete_task() обновляет "## Статус: pending" → "## Статус: done (date)" перед rename в done/; unit-тесты T6/T7; docs-fix task_171/172 (фактический результат + ссылка на task 173)
- **v12.578** — backfill-done-status (task 178): complete_task() проставляет done-статус в файле задачи перед rename в done/
- **v12.579** — remove-dead-foodworkers-key (task 180): foodWorkers удалён из DEFAULT_STATE (11→10 ключей)
- **v12.580** — docs-sync-tick-contract (task 183) + docs-scienceRate-formula-sync (task 184)
- **v12.582** — tooling-verify-deploy-git-sync-check (task 188): fetch + behind check в verify_deploy.sh
- **v12.583** — fix-python-tests-unittest-discover (task 189): sys.exit → if __name__=='__main__' guard
- **v12.584** — cleanup-research-log-rotation (task 190): 76KB→33KB, archive synced
- **v12.585** — remove-ignored-oneoff-scripts (task 191): удалён create_urgent_fix_task.py + create_task_dead_foodworkers.py
- **v12.586** — fix architecture.md header version (task 193): header рассинхронизирован с footer/config
- **v12.587** — cleanup oneoff research findings (task 198 followup): git rm state/research_findings_20261209_0540.md + fix-deploy-state-sync (task 201)
- **v12.588** — scripts/run_all_tests.sh (task 203): unified JS+Python runner, bump version
- **v12.589** — add *.pyc to .gitignore (task 204): bytecode артефакты исключены из репозитория
- **v12.590** — task 205: changelog sync v12.586-589 + footer v12.589, header/footer == config.js VERSION
- **v12.591** — task 207: cleanup-unused-scripts (commit d2fa6b0)
- **v12.592** — task 206: refactor-taskmanager-long-funcs (commit a2404c1)
- **v12.593** — task 213: verify_deploy.sh __pycache__ exclude
- **v12.594** — task 213: verify_deploy.sh __pycache__ exclude
- **v12.595** — task 214: compact_context refactor
- **v12.596** — task 215: task_manager refactor add_task/register_existing_tasks
- **v12.597** — task 219: refactor-taskmanager-print-usage (_print_usage → _print_commands + _print_usage)
- **v12.598** — task 220: fix deploy-sync v12.597
- **v12.599** — task 221: block_task() fix for queue items (commit a96b861)
- **v12.600** — task 222: docs-changelog-v12596-gap — changelog entries v12.596/v12.597/v12.598
- **v12.601** — task 231: audit-ui-js-delegation — updateUI() = оркестратор (UI_SECTIONS), все render* вынесены
- **v12.602** — task 234: docs-architecture-slider-modules — sliders.js → 3 модуля (slider-input/render/cache)
- **v12.602** — task 232: audit-slider-split-completeness — split verified clean, no code changes needed (commit 4d78613)
- **v12.603** — task 239: refactor-resetTickCycle-length — tick-cycle.js resetTickCycle() разбит на подфункции (CODING_RULES 2)
- **v12.603** — task 240: fix-deploy-sync — синхронизация deploy repo с source (test_task_manager_add_task.js + state files)
- **v12.604** — task 242: research-log-rotation — scripts/rotate_research_log.py (автоматическая ротация при >1000 строк) + warning в verify_deploy.sh
- **v12.605** — task 243: test-resetCycle-helpers — 14 PASS, прямые unit-тесты resetCycleAnim/resetCycleStyle (js/tests/test_resetCycle_helpers.js, commit d0a99d7)
- **v12.606** — task 244: docs-coderrules-test-count-sync — CODING_RULES.md + architecture.md: 329 test files (commit 5058b12)
- **v12.607** — task 245: test-clamproles-scaling — edge-case tests для clampRoles (overflow < ww, > ww, = ww)
- **v12.608** — task 247: fix-deploy-sync — синхронизация deploy repo (state files + test files)
- **v12.609** — task 250: refactor-clamproles-clarity — scaleRolesDown() вынесена из clampRoles(), комментарий упрощён
- **v12.610** — task 254: test-gamejs-purity — 6 PASS, unit-тесты purity gameTick() (нет мутаций globals вне state; mock side effects)
- **v12.611** — task 251: test-clamproles-integration — 13 PASS, интеграционные тесты clampRoles() (gameTick×100 + sliders: priests+ww ≤ people)
- **v12.615** — task 261: docs-architecture-test-count-sync — header test count 6412 → 6431 PASS
- **v12.618** — task 265: test-slider-input-lifecycle — 15 PASS, lifecycle event listeners (destroy cleanup, handler recreation, cache invalidation)
- **v12.619** — task 266: test-tickdelta-core-coverage — 30 PASS, direct tests tickMovement + tdRowCls
- **v12.620** — task 270: test-slidercache-direct-boundary — 31 PASS, SC1-SC15
- **v12.621** — task 270: test-tickcycle-direct-boundary — 25 PASS, TC1-TC16
- **v12.622** — task 291: test_bindWorkerSlider — 18 PASS, D1-D13
- **v12.623** — task 294: fix-phase-blocked-queue — phase RESEARCH при all-blocked очереди, 15 PASS phase tests
- **v12.624** — task 298: test-foodcap-cache-invalidation — C1-C5 тесты
- **v12.625** — task 308: cache-bust-sync + state sync (commit 7a0e0bb)
- **v12.625** — task 309: docs-sync-v12.625 — header/footer v12.625, test count 6558, changelog entry v12.625 (commit 0b21f46)
- **v12.625** — task 312: cleanup-blocked-task-files — mv 287,288,297,299 → done/blocked/ + tasks 312-315 created (commit 90e2145)
- **v12.625** — task 313: cleanup-deploy-stale-files — removed 16 stale deploy files, deploy synced (commit eb67d60)
- **v12.626** — task 316: fix-task316-corrupted-steps + task 317: test-task316-steps-join (commits 6b43e7d, 3c4862a, ed1f017)
- **v12.627** — task 324: docs-api-reference — API_REFERENCE.md generated (21 modules, 168 exports), test count 6590
- **v12.627** — task 325: docs-api-reference-full — API_REFERENCE.md expanded to full coverage (commit 39051b9)
- **v12.627** — task 327: docs-arch-test-count-sync — architecture.md test count synced 340→341 (commits a740123, 30521e3)
- **v12.628** — task 328: docs-architecture-api-ref-sync — test count 341→342, nextTarget() added to единая точка
- **v12.630** — task 333: API_REFERENCE.md — добавлен js/tickdelta.js facade (22→23 модуля)
- **v12.631** — task 335: actions_negative_people.js — clampRoles/killDeficit при people<0 (30 тестов), suite 6590→6620
- **v12.632** — task 336: fractional_inputs.js — buy-functions с fractional inputs (30 тестов), suite 6620→6650
- **v12.633** — task 337: extreme_values_fuzz.js — extreme boundaries people=1/science=1e308/tick=1e9 (33 теста), suite 6650→6683
- **v12.634** — task 338: sanitize_all_fields_negative.js — comprehensive sanitizeState все 10 полей (24 теста), suite 6683→6707
- **v12.635** — task 339: test-manager-dispatch-refactor — split _dispatch into sub-functions (CODING_RULES 2)
- **v12.638** — task 349: research-log-drift-detection — check_research_log_drift.py + task_manager logs task creation
- **v12.639** — task 350: cleanup-research-log-task-refs — 4 устаревшие записи clarified (task 343), drift check 0 orphaned
- **v12.640** — task 351: docs-arch-sync — test count 6707→6710, tick-cycle.js API + slider-cache описание, header v12.640
- **v12.642** — task 353: tick-cycle-docs — architecture.md: полный API tick-cycle.js (CYCLE_MS, DASH_LEN, resetCycleAnim, resetCycleStyle), header v12.642
- **v12.643** — task 354: magic-numbers-audit — 100 → CONFIG.UI.PERCENT в buttons.js (yield upgrade text), header v12.643
- **v12.643** — housekeeping (2026-12-20): repo cleanup — package.json/jsdom, переносимые пути (без /home/u), удалены устаревшие research/, state/archive, tasks/archive/scripts и one-off скрипты, актуализированы API_REFERENCE.md и документация

## Ограничения
- **Запрещено:** новые механики, сущности, геймдизайн (баланс, формулы)
- **Разрешено:** refactor, tests, optimization, documentation
- **CODING_RULES:** 10-20 строк на функцию, убирать дублирование

---
*Документация обновлена: 2026-12-20 (v12.643)*
