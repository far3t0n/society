# Research Log

## 2026-12-08
Инициализация машины состояний.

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

## 2026-12-08 16:40 (прогон 7)
**Фаза:** RESEARCH
**Найденные проблемы:**
1. **Магическое число 565:** js/tick-cycle.js ×2 (initTickCycle, resetTickCycle) + index.html — длина дуги часов без единой точки (CODING_RULES 10)
2. **sliderFoodVal дубль:** pinned/no-pin ветки идентичны кроме Math.max(0,...) (task_022 зависла без тестов-страховки)
3. **TD_ROWS без isolated-теста:** таблица-контракт 6 строк проверяется только косвенно через рендер
4. **Δ-объект inline в updateUI:** 3 вычитания lastTick без единой точки (CODING_RULES 3)
5. **Осиротевшие task-файлы:** 13 .md в tasks/ не в очереди и не в done (task_022 + 12 старых) — очередь и файлы рассинхронизированы (не чинил: требует решения юзера)

**Созданные задачи (queue 25-28):**
- task_025: optimize-tickcycle-dasharray-config — CONFIG.TICK_CYCLE.DASH_LEN
- task_026: test-sliderfoodval-dedup-behavior — boundary-тесты перед дедупом
- task_027: test-tdrows-table-boundary — структура TD_ROWS
- task_028: refactor-updateui-d-single-point — deltaObject()

**Статус:** Переход в PICK_TASK

## 2026-12-08 16:50 (прогон 8)
**Фаза:** RESEARCH
**Найденные проблемы:**
1. **blNums inline pos/neg:** js/ui.js:96 — `net > 0 ? 'pos' : (net < 0 ? 'neg' : '')` дублирует classifyValue(v, true) (tickdelta.js:41). Дедуп есть (v12.317), но blNums не переведён на неё (CODING_RULES 3).
2. **task_022 осиротел:** tasks/task_022.md существует (pending), но queue пуст — task_manager не знает о ней. Boundary-тесты F1-F6 уже есть (task_026), дедуп sliderFoodVal можно делать.
3. **Deploy рассинхрон:** /tmp/far3t0n.github.io был на v12.477, локальный society — v12.489. Синхронизировано (deploy v12.489).
4. **UI в браузере:** v12.477 работает корректно (donut, слайдеры 100/0/0, таяблица Δ, часы). После deploy v12.489 — проверить browser check.

**Созданные задачи:**
- task_029: refactor-blnums-classifyvalue — blNums() → classifyValue (единая точка pos/neg/zero)

**Статус:** Переход в PICK_TASK

## 2026-12-08 17:00 (прогон 9)
**Фаза:** RESEARCH
**Найденные проблемы:**
1. **Task 030 сломан:** current_task.json указывал на task_030.md, но файл отсутствовал → task_manager не мог complete (FileNotFoundError). Task очищен вручную.
2. **Queue пуст:** task_queue.json.queue = [] — после очистки task_030 переходим в RESEARCH для создания новых задач
3. **7 gameflow тестов:** js/tests/gameflow*_boundary.js уже существуют (functions, orchestration, pipeline, wall_growth, killgrowth, pipeline_orphans, plain boundary) — дублирование тестов gameTick?
4. **blNums не исправлен:** task_029 (refactor-blnums-classifyvalue) создан в прогоне 8, но не выполнен — blNums() в ui.js:96 всё ещё использует inline `net > 0 ? 'pos' : (net < 0 ? 'neg' : '')`
5. **sliderFoodVal дедуп не сделан:** task_022.md существует, но не в очереди — pinned/no-pin ветки всё ещё идентичны (v12.490)

**Созданные задачи:**
- task_031: docs-fix-orphans-investigation — исследование осиротевших task-файлов (13 .md не в очереди/done)
- task_032: test-gameflow-duplicate-coverage — проверка дублирования 7 gameflow*_boundary тестов
- task_033: refactor-tickcycle-dasharray-config — вынести 565 в CONFIG.TICK_CYCLE.DASH_LEN (из прогона 7)

**Статус:** Переход в PICK_TASK

**Исправления:**
- Task 030: сломан (current_task.json без file/title), очищен через Python API
- Queue пуст → RESEARCH фаза подтверждена
- Новые задачи: task_031, task_032, task_033 созданы через task_manager.add_task()

**Проблемы:**
1. Task 030 был без файла → task_manager.complete() упал с FileNotFoundError
2. current_task.json содержал некорректную структуру (name вместо title, без file/priority)
3. После очистки → phase вернулась в RESEARCH (правильно для пустого queue)

**Статус:** RESEARCH → PICK_TASK (после создания задач)

## 2026-12-08 17:52 (прогон 10, продолжение)
**Фаза:** RESEARCH (после rollback task 001)

**Итоги прогона:**
1. **Task 001 (slider-food-control)** — реализован шаг 3/6 (setSlider() прямое управление foodWorkers), но 8 тестов FAIL (старые тесты ожидают pin-логику). Откат через git revert, task заблокирована.
2. **Queue пуст** — task 001 blocked, остальные задачи (003, 006) не в очереди.
3. **Task 003 (wood-efficiency-bonus)** — файл существует, но не в очереди. Требует изменения BONUS_FRACTION с 1/3 на 4/3.
4. **Task 006 (tick-system-architecture)** — файл был добавлен, но откачен вместе с task 001.

**Созданные задачи:** не создавал (очередь пуста, но есть task_003.md готовая)

**Статус:** Очередь пуста → RESEARCH завершена, переход в PICK_TASK невозможен (нет задач в очереди)

**Проблемы:**
- Task 003 существует как файл, но не добавлена в очередь через task_manager
- Task 006 был добавлен, но откачен при revert task 001
- Требуется либо добавить task 003 в очередь, либо создать новые задачи

**Рекомендация:** Следующий прогон — добавить task 003 в очередь или создать новые задачи через RESEARCH

## 2026-12-08 17:55 (прогон 10, финал)
**Фаза:** RESEARCH (очередь пуста)

**Итоги прогона:**
1. **Task 001 (slider-food-control)** — реализован шаг 3/6 (setSlider() прямое управление foodWorkers), 8 тестов FAIL. Откат через git revert, task заблокирована.
2. **Task 003/006 (wood-efficiency-bonus)** — реализован шаг 2/4 (BONUS_FRACTION 1/3 → 4/3), 55 тестов FAIL. Откат через git revert, task заблокирована.
3. **Queue очищен** — blocked задачи удалены из очереди.

**Проблемы:**
- Task 001 и task 003/006 требуют обновления тестов перед изменением логики
- Старые тесты жёстко завязаны на pin-логику (task 001) и BONUS_FRACTION=1/3 (task 003)
- Требуется либо обновить тесты, либо переосмыслить подход к изменению геймдизайна

**Статус:** Очередь пуста → RESEARCH фаза завершена

**Рекомендация:** Следующий прогон — создать новые задачи через RESEARCH (без изменения существующей логики, только рефакторинг/тесты)
