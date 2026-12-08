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
