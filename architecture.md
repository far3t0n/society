# Society — Архитектура

## Обзор
Браузерная игра "Society" (деревня, неолит, emergent behavior).
- **Версия:** v12.514 (единая точка: js/config.js VERSION)
- **Последнее обновление:** 2026-12-08
- **JS-файлы:** 18 (production), 307 (tests)
- **Тесты:** 5890 PASS (node js/tests/run-all.js)
- **CODING_RULES:** 10-20 строк на функцию, единая точка для констант

## Модульная структура

### Core (ядро игры)
- **js/config.js** — единая точка конфигурации: VERSION, SAVE_KEY, SCI, PRESTIGE, LIT/YLD/TERR, UI
- **js/state.js** — состояние игры: state, DEFAULT_STATE, computeFood(), scienceRate(), saveState/loadState/sanitizeState
- **js/game.js** — игровой цикл: gameTick() → tickFood() → tickScience() → clampRoles()
- **js/formatters.js** — форматирование: fmtTick, fmtSigned, fmtMult, fmtNet, fmtFloor, pct()

### UI (рендеринг)
- **js/core.js** — renderCore(): люди, ресурсы, наука, оборудование, метаданные (coreEls() кэш DOM)
- **js/tickdelta.js** — renderTickDelta(): таблица Δ за тик (TD_ROWS: tick, produced, consumption, net, sci, people)
- **js/ui.js** — updateUI() оркестратор (UI_SECTIONS), renderDonut(), renderBalance(), renderLog()
- **js/sliders.js** — слайдеры распределения labor: sliderSpecs(), laborTotal(), setSlider()
- **js/buttons.js** — renderUpgradeButtons(): кнопки апгрейдов (UPGRADES таблица)

### Actions (действия)
- **js/actions.js** — payScience(), sciCost() (единая формула стоимости), buyLiteracy()
- **js/foodcap.js, territory.js** — покупка апгрейдов (buyYield, expandTerritory)
- **js/prestige.js** — перерождение: doPrestige(), prestigeMult()
- **js/hint.js, progress.js** — подсказки и прогресс-бар (nextTarget() — единая точка)

### Utilities
- **js/main.js** — точка входа: setInterval, tickFlash() (пульс UI в момент тика)
- **js/tick-cycle.js** — визуализация цикла тика (часы с дугей)
- **js/stick.js** — палки (stickProduction/stickConsumption/stickBonusLabor — derived)

## Ключевые контракты

### 1. Контракт тика (gameTick)
gameTick():
- state.tick++
- food = computeFood() — единая точка surplus-математики
- killDeficit(food) — голод → смерть (floor(deficit))
- applyGrowth(food) — рост при net>0 (integer people)
- tickScience() — 1%×p + жрецы×1×M
- clampRoles() — ограничение ролей по people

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
- **js/tests/dom_smoke.js** — JSDOM smoke-тест (настоящий DOM из index.html)
- **js/tests/*.js** — 305 тестовых файлов (unit, boundary, integration)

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

### 2. Guard-throw (CODING_RULES 12)
- function coreEls(): if (!people) throw new Error('coreEls: нет #people') — кэш DOM с явной ошибкой
- function renderCoreScience(): if (!sciEl) throw new Error('renderCoreScience: нет #science')
- Явная ошибка при отсутствии DOM-ноды (CODING_RULES 12)

### 3. Reflow-restart (pulse паттерн)
- el.classList.remove(cls)
- void el.offsetWidth (reflow)
- el.classList.add(cls)

## История версионирования
- **v0.x** — базовая механика (tick, food, people)
- **v11.x** — рефакторинг (formatters, guard-throw, единая точка)
- **v12.x** — тесты (5831 PASS, boundary, integration, regression)
- **v12.480** — optimize foodCapSlots cache (task 012)
- **v12.481** — refactor-renderSliders-split: ensureSliderRoot extracted (task 013)
- **v12.482** — test-scicelpercap-boundary (task 015) + test-upgradebuttons-boundary (task 017)
- **v12.483** — test-donutwoodpct-boundary (task 018)
- **v12.484** — test-gametick-orchestration-boundary GT1-GT12 (task 021)
- **v12.485** — test-clamproles-boundary T8-T10 (task 023)
- **v12.486** — CONFIG.TICK_CYCLE.DASH_LEN=565, tick-cycle.js literals→CONFIG (task 025)
- **v12.487** — test sliderFoodVal boundary F5-F6 (task 026, pin asymmetry)
- **v12.488** — test-tdrows-table-boundary TD_ROWS T1-T11
- **v12.489** — deltaObject() — единая точка Δ-вычислений (task 028)
- **v12.490** — blNums() inline pos/neg → classifyValue (task 029, CODING_RULES 3)
- **v12.491** — foodWorkers в DEFAULT_STATE + foodLabor() единая точка (task 001 step 2)
- **v12.492** — computeFoodDeficit() единая точка deficit, killDeficit использует (task 002)
- **v12.493** — scienceRate() = priests×PRIEST_MULT×prestigeMult() (task 004)
- **v12.494** — applyGrowth cap-check + 18 boundary tests (task 005); cleanup orphan task files (task 013)
- **v12.495** — DOM-cache hint.js + progress.js: HINT_ELS, PROGRESS_ELS, hintEl()/progressEl() helpers, invalidateHintEls()/invalidateProgressEls() (task 015)
- **v12.496** — cleanup: root scripts → scripts/ (9 temp .py files), orphan task copies → done/, .gitignore /*.md (task 016)
- **v12.497** — fix get_next_phase() in task_manager.py: in_progress → IMPLEMENT (was COMMIT) (task 019)
- **v12.498** — cleanup root screenshots (48 PNG → screenshots/) (task 020)
- **v12.499** — unit-тесты get_next_phase() (task 024)
- **v12.500** — remove dead p4.js (task 027)
- **v12.501** — TODO.md → ссылка на task_queue.json (task 028)
- **v12.502** — fix-check-orphans-script: парсинг run-all.js с удалением комментариев (task 031)
- **v12.503** — refactor-computefood-split: computeFood() → sub-функции computeFoodProduction(), computeFoodConsumption() (CODING_RULES 1-2) (task 032)
- **v12.504** — computefood_consumption_production_boundary.js: 11 тестов (task 035)
- **v12.505** — fix complete_task() silent-fail CLI (task 039)
- **v12.506** — laborDays учитывает stickBonusLabor (task 040, шаг 3/7)
- **v12.507** — WOOD_DIV=4: wood workers max = people/4 (task 043)
- **v12.508** — slider tests updated for WOOD_DIV=4 (task 048)
- **v12.509** — CPP7-CPP8: computeFoodProduction edge tests (eff=0, huge ww) (task 050)
- **v12.511** — refactor-buttons-renderupgradebtn-split (task 062)
- **v12.512** — test-integration-game-cycle (task 063), sliders analysis (task 064)
- **v12.513** — test-save-load-corrupted-integration C1-C10 (task 066)
- **v12.514** — docs-coding-rules-examples: добавлены примеры violation→fix в CODING_RULES.md (task 067)

## Ограничения
- **Запрещено:** новые механики, сущности, геймдизайн (баланс, формулы)
- **Разрешено:** refactor, tests, optimization, documentation
- **CODING_RULES:** 10-20 строк на функцию, убирать дублирование

---
*Документация обновлена: 2026-12-08 (v12.514)*
