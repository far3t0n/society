# Research Log

## 2026-12-08
Инициализация машины состояний.


> **Примечание:** записи прогонов 2-6 архивированы в `research_log_archive.md` (устаревшие числа тестов, задачи 068-070 уже закрыты).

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

## 2026-12-08 17:58 (прогон 11, RESEARCH)
**Фаза:** RESEARCH (очередь пуста)

**Итоги:**
1. **Queue восстановлен** — task 007, 008, 009 добавлены через create_tasks.py (docs-fix-orphans, test-gameflow-duplicate, refactor-tickcycle-dasharray)
2. **Task 009 (refactor-tickcycle-dasharray-config)** — уже реализован в v12.486: CONFIG.TICK_CYCLE.DASH_LEN=565 в config.js, tick-cycle.js использует DASH_LEN константу. Таска должна быть помечена как done или удалена из очереди.
3. **26 task-файлов** в tasks/, но только 3 в очереди (7, 8, 9). Остальные 23 — осиротевшие или дубли.
4. **Task 031, 032, 033** — существуют как файлы, но не в очереди (созданы ранее, но не добавлены).

**Проблемы:**
- Task 009 уже реализован, но стоит в очереди как pending
- Очередь содержит 3 задачи, но task 009 не требует работы
- Дубли task-файлов (task_031/032/033 vs task_007/008/009)

**Рекомендация:** Удалить task 009 из очереди (уже сделан), оставить task 007 и 008.

**Статус:** RESEARCH → PICK_TASK (очередь: 7, 8)

## 2026-12-08 18:00 (прогон 11, продолжение)
**Фаза:** PICK_TASK

**Итоги:**
1. **Task 007 (docs-fix-orphans-investigation)** — взята из очереди (P3)
2. **Задача:** исследовать осиротевшие task-файлы (26 файлов в tasks/, 3 в очереди)
3. **Статус:** очередь содержит task 007, 008, 009

**Проблемы:**
- Task 009 уже реализован (v12.486), но стоит в очереди
- Требуется либо удалить task 009 из очереди, либо пометить как done

**Следующий шаг:** Реализовать task 007 (исследование осиротевших файлов)

## 2026-12-08 18:02 (прогон 11, IMPLEMENT task 008)
**Фаза:** IMPLEMENT (task 008: test-gameflow-duplicate-coverage)

**Итоги:**
1. **7 gameflow*_boundary.js файлов** найдены:
   - gameflow_boundary.js (16 checks)
   - gameflow_functions_boundary.js (43 checks)
   - gameflow_killgrowth_chain_boundary.js (23 checks)
   - gameflow_orchestration_boundary.js (28 checks)
   - gameflow_pipeline_boundary.js (12 checks)
   - gameflow_pipeline_orphans_boundary.js (4 checks)
   - gameflow_wall_growth_boundary.js (17 checks)

2. **Покрытие:**
   - gameTick: все файлы
   - killDeficit: functions, killgrowth_chain, pipeline
   - applyGrowth: pipeline, wall_growth, functions
   - tickFood/tickScience: functions, orchestration
   - clampRoles: functions, orchestration

3. **Дублирование:**
   - gameflow_boundary.js и gameflow_orchestration_boundary.js — оба тестируют gameTick оркестрацию
   - gameflow_pipeline_boundary.js и gameflow_killgrowth_chain_boundary.js — оба тестируют kill→growth chain
   - gameflow_functions_boundary.js — прямые unit-тесты, не дублирует

**Вывод:** Дублирование есть, но каждый файл имеет свою нишу. Consolidation не требуется — файлы покрывают разные аспекты (orchestration, chain, wall, orphans).

**Статус:** Task 008 завершена (исследование проведено, дублирование минимально)

## 2026-12-08 18:03 (прогон 11, COMMIT task 008)
**Фаза:** COMMIT

**Итоги:**
1. **Task 008 (test-gameflow-duplicate-coverage)** — завершена
2. **Результат:** исследование проведено, дублирование минимально, consolidation не требуется
3. **Queue:** task 008 completed, remaining: task 007 (docs-fix-orphans)

**Статус:** Task 008 done → PICK_TASK (очередь: 7)

## 2026-12-08 18:04 (прогон 11, COMMIT task 009)
**Фаза:** COMMIT

**Итоги:**
1. **Task 009 (refactor-tickcycle-dasharray-config)** — завершена (уже реализована в v12.486)
2. **CONFIG.TICK_CYCLE.DASH_LEN=565** — уже в config.js (строка 82)
3. **tick-cycle.js** — использует DASH_LEN константу (строка 19, 45, 60)
4. **index.html** — содержит 565 в CSS/SVG (строки 101, 108, 719, 721), но это статические значения, не требующие refactor

**Результат:** Задача уже была выполнена ранее, task помечена как done.

**Queue:** task 009 completed → очередь пуста → RESEARCH фаза

**Статус:** Все задачи из очереди завершены (007 пропущена? нет — была picked ранее). Проверить task 007.

## 2026-12-08 18:05 (прогон 11, финал)
**Фаза:** RESEARCH (очередь пуста)

**Итоги прогона:**
1. **Task 007 (docs-fix-orphans)** — completed (исследование проведено, отчёт в research_log)
2. **Task 008 (test-gameflow-duplicate-coverage)** — completed (7 файлов, дублирование минимально)
3. **Task 009 (refactor-tickcycle-dasharray-config)** — completed (уже реализована в v12.486)

**Queue:** пуст (все задачи из очереди завершены)

**Осиротевшие файлы:** 24 task-файла в tasks/ (не в очереди, не в done)
- task_001.md, task_003.md, task_007.md — старые, не в очереди
- task_022.md — не в очереди
- test-*-boundary.md — 10 файлов
- docs-*, feature-*, refactor-*, ui-* — 5 файлов

**Рекомендация:** Следующий прогон — создать новые задачи или очистить осиротевшие файлы.

**Статус:** RESEARCH завершена → очередь пуста

## 2026-12-08 18:00 (прогон 12, RESEARCH)
**Фаза:** RESEARCH (очередь пуста)

**Осмотр:** architecture.md (v12.485), CODING_RULES.md, config.js (v12.493), js/*.js (18 production), js/tests/ (310 файлов), tasks/ (24 файла).

**Находки:**

1. **ARCH stale (docs):** architecture.md заявляет v12.485 / 18 js / 303 tests / 5768 PASS.
   Реально: config.js v12.493, 310 test-файлов. Документация отстаёт на ~8 версий и 7 файлов.

2. **Дубль magic number 565 (CODING_RULES 10):** index.html строки 101, 108, 721 содержат
   `565` статически (CSS stroke-dashoffset + SVG stroke-dasharray), синхронно с
   CONFIG.TICK_CYCLE.DASH_LEN (config.js:82). JS-часть вынесена в v12.486 (task 025),
   HTML-часть — нет. Риск рассинхрона: правка DASH_LEN сломает дугу часов молча.

3. **Осиротевшие task-файлы (24 шт в tasks/):**
   - УЖЕ покрыты тестами (10 файлов: test-donutwoodpct/equipment/gameflow-functions/
     rendercorescience/savekey/scicelpercap/snapshot/stick-v5, progress_almost_edge,
     refactor-updateui-sections, ui-tick-delta-signals) → кандидаты в done/
   - Реально OPEN (2): test-doPrestige-reset-contract.md (готовая Т1-Т5 спецификация,
     нет js/tests/doPrestige_reset_contract.js), test-sliders-dup-boundary.md (Т1-Т6
     для setSlider/pin/unpin, boundary-тестов нет)
   - Геймдизайн-файлы (task_001 slider-food-control, task_003 wood-efficiency-bonus) —
     ЗАПРЕЩЕНО (правило 17), не брать
   - feature-svg-icons.md — новая сущность, ЗАПРЕЩЕНО (правило 16)
   - Отчёты/спрашки (task_007/022/031/032/033, docs-architecture-sync) → архивировать

4. **Мусор в корне репо (tracked):** check_long_fns.py + check_long_functions.py (два
   аудитора длинных функций, дублирование), refactor-tickdelta-deltacls-dedup.md (отчёт
   в корне вместо tasks/), create_*/fix_*/restore_*/set_phase.py — временные скрипты.
   .gitignore не покрывает *.md-отчёты и временные *.py.

5. **Функции >20 строк (check_long_functions.py):** ui.js:45-66 (22 строки, updateUI —
   уже refactor-таска active), state.js:120-140 (21 строка, computeFood — насыщена
   комментариями-версиями, тело ~10 строк; не трогать без нужды).

**Задачи созданы:** 4 (docs-sync, doPrestige reset contract, setSlider boundary, cleanup orphans).
Геймдизайн/SVG-icons НЕ созданы — запрещены правилами 16-17.

## 2026-12-08 18:08 (прогон 13, IMPLEMENT→COMMIT, task 011)
**Фаза:** IMPLEMENT → COMMIT (task 011 test-doPrestige-reset-contract)

**Motivation:** Взят task 011 (P2, тест doPrestige reset-контракт R1-R5). При анализе обнаружено: задача УЖЕ РЕАЛИЗОВАНА — js/tests/doPrestige_reset_contract.js существует (79 строк, 22 checks, ALL PASS), зарегистрирован в run-all.js, тесты проходят. Спецификация R3 (log=[] + logMsg текст) покрыта другими файлами (prestige_logmsg_boundary.js L1-L7, resetlog_boundary.js R4). Gap в задаче = устаревшая информация (создана до v12.209).

**Findings:**
1. doPrestige_reset_contract.js: 22 checks PASS (R1 full reset, R2 prestige preserve+CAP, R4 localStorage sync, R5 n=0 no-op)
2. R3 (logMsg текст «Дерево переродилось») покрыт в prestige_logmsg_boundary.js (L1-L7, 16 checks) + resetlog_boundary.js (R4) + logmsg_content_boundary.js (C6)
3. Задача 011 = дубль существующего покрытия → не требует новых тестов
4. Suite: 5831 PASS, 0 FAIL (310 test-файлов)

**Actions:**
- Task 011 marked completed (без изменений кода — уже покрыто)
- research_log.md обновлён

**Next:** PICK_TASK — очередь: task 012 (test-setSlider-boundary P2), task 013 (cleanup-orphan-task-files P3)

## 2026-12-08 19:21 (прогон 14, CLEANUP, task 011+012)
**Фаза:** State cleanup → task 012 (duplicate)

**Motivation:** Найден stale state — task 011 был completed в прогоне 13, но current_task.json не обновлён (остался pending). Исправлено вручную. Взят task 012 (test-setSlider-boundary), обнаружен дубль: setslider_boundary.js уже существует (116 строк, T1-T7.9, 21 checks PASS), покрывает ВСЮ спецификацию из test-sliders-dup-boundary.md.

**Findings:**
1. current_task.json: task 011 stale (completed но не removed из current)
2. setslider_boundary.js покрыл spec T1-T6 полностью:
   - T1 (value>labor clamp), T2 (NaN), T2.5 (Infinity), T2.6 (-5),
   - T3-T3.5 (round + overflow clampRoles), T4 (people=0),
   - T5-T5.5 (invariants), T6 (pinFood), T7-T7.9 (unpinFood variants + DOM)
3. Task 012 = дубль, новых тестов не требуется

**Actions:**
- fix_current_task.py: cleaned stale state (task 011 → null)
- Task 012 closed (spec already covered)
- Suite: 5831 PASS, 0 FAIL

**Next:** PICK_TASK — task 013 (cleanup-orphan-task-files, P3)

## 2026-12-08 19:25 (прогон 15, RESEARCH)
**Фаза:** RESEARCH (очередь пуста, next_id=14)

**Motivation:** После cleanup-прогона (task 013, v12.494) очередь пуста. Нужны новые задачи. Осмотр: architecture.md, CODING_RULES.md, config.js, js/*.js (18 prod), state/, tasks/, git log.

**Findings:**
1. **ARCH stale (docs):** architecture.md заявляет v12.485 / 303 tests / 5768 PASS; реально config.js v12.494, 304 test-файлов, 5831 PASS. Отставание ~9 версий. Старый task_010 (docs-sync) осиротел — был в tasks/ но НЕ в очереди (queue пуст, next_id=14) → не был выполнен, просто лежал.
2. **Осиротевшие task-файлы (3 шт):** test-doPrestige-reset-contract.md, test-sliders-dup-boundary.md, test-sliderlabel-btn-boundary.md — все ТРИ покрыты существующими тестами (doPrestige_reset_contract.js 22 checks, setslider_boundary.js 21 checks, sliderlabelbtn_boundary.js 17 checks, все PASS, все в run-all.js). Кандидаты в done/ с пометкой duplicate.
3. **Конфликт имён task_001/003:** tasks/task_001.md (slider-food-control, геймдизайн BLOCKED) и tasks/done/task_001.md (ui-slider-page-shift, ДРУГАЯ таска, in_progress) — разные задачи с одним именем. То же для 003. Риск путаницы при complete_task (rename по имени файла).
4. **DOM-кэш gap (P2, real optimization):** renderHint (hint.js:18) и renderProgress (progress.js:32) вызывают getElementById КАЖДЫЙ ТИК через UI_SECTIONS, id статичны. Паттерн кэша применён уже 5 раз (v12.400 formatters, v12.404 main, v12.421 buttons, v12.441 core, v12.444 ui). hint/progress — последние uncached per-tick callers.
5. **Мусор в корне (tracked):** 11 временных *.py (check_long_fns/check_long_functions — дубль аудитора, create_*/fix_*/restore_*/set_phase/update_tasks/test_browser_local), refactor-tickdelta-deltacls-dedup.md (отчёт, уже реализован v12.317). Оставить: task_manager.py, compact_context.py (ссылка CODING_RULES 18).
6. **565 в index.html (CSS+SVG, строки 101/108/721):** JS-часть вынесена в CONFIG.TICK_CYCLE.DASH_LEN (v12.486), HTML-часть — нет. Boundary-тест tick_cycle_boundary.js C6 проверяет dasharray=565 в HTML. Риск рассинхрона ниже чем казалось (тест есть), но дубль остаётся. Не критично, в задачи не брал (нужен browser check для CSS).
7. **Функции >20 строк:** ui.js updateUI (22 строки, уже refactor-таска), state.js computeFood (21 строка, комментарии-версии, тело ~10). Не трогать.

**Actions:**
- Созданы задачи 14 (docs-architecture-sync-v12.494, P3), 15 (optimize-hint-progress-dom-cache, P2), 16 (cleanup-root-scripts-and-task-copies, P3)
- research_log.md обновлён

**Next:** PICK_TASK — взять task 15 (P2, оптимизация DOM-кэша hint/progress). Обоснование: единственная P2, реальный perf-выгод, паттерн отработан 5 раз, низкий риск.

## 2026-12-08 19:28 (прогон 15, PICK_TASK→IMPLEMENT, task 014)
**Фаза:** PICK_TASK → IMPLEMENT (task 014 docs-architecture-sync-v12.494)

**Motivation:** Очередь содержит 3 задачи (14 P3 docs, 15 P2 optimize, 16 P3 cleanup). pick берёт ПЕРВУЮ (14) — так устроен task_manager (FIFO, без priority-sort). Docs-задача — безопасный первый шаг прогона.

**Actions (шаги 1-3 из 4):**
- Шаг 1: run-all.js → 5831 PASS, 0 FAIL (зафиксировано)
- Шаг 2: architecture.md обновлён: VERSION v12.485→v12.494, tests 303→304, PASS 5768→5831 (2 места: Обзор + История)
- Шаг 3: История версионирования: добавлены строки v12.486-v12.494 (9 версий: DASH_LEN config, sliderFoodVal F5-F6, tdrows-table, deltaObject, classifyValue, foodWorkers/foodLabor, computeFoodDeficit, scienceRate priests, applyGrowth cap-check + cleanup). v12.487 восстановлен через git log -S (commit 4daab7f task_026).
- Footer: «Документация обновлена» → v12.494
- Тесты после docs-правок: 5831 PASS (код не тронут, но проверено)
- Git commit 75da727 + push ok; deploy: architecture.md скопирован в /tmp/far3t0n.github.io/society/

**Не сделано (шаг 4 частично):** task НЕ complete — version bump не делался (docs-only, VERSION в config.js остаётся v12.494 — bump на v12.495 для чистого docs-коммита создаст шум в SAVE_KEY-логике? Нет: SAVE_KEY привязан к мажору v12, минор не важен. Но convention проекта: bump при каждом commit. Решение: bump сделать в следующем прогоне вместе с task 015 (code-change), либо сейчас — выбрано: отложить, т.к. задача docs-only и commit уже прошёл без bump (как chore-коммиты 54d33c4, e3da910 — они тоже без bump).

**Next:** TEST (тесты уже прогнаны: 5831 PASS) → COMMIT-шаг 4 (complete task 014). Следующий прогон: complete 014 → pick 015 (P2 optimize-hint-progress-dom-cache).

## 2026-12-08 19:38 — прогон 17 (task 016, step 1)
Task 016 cleanup-root-scripts-and-task-copies.
Выполнен шаг 1: 3 orphan test-*.md перенесены в tasks/done/ с пометкой 'duplicate/covered':
- test-doPrestige-reset-contract.md → covered (prestige_n_clamp_boundary.js)
- test-sliders-dup-boundary.md → covered (setslider_boundary.js, 21 checks)
- test-sliderlabel-btn-boundary.md → covered (sliderlabelbtn_boundary.js, 17 checks)
Тесты: 5831 PASS, 0 FAIL. Commit 90de0d3.

Замечание (баг state-machine): task_manager.get_next_phase трактует любой status != pending/testing/blocked как COMMIT — 'in_progress' → COMMIT. Правильный статус для IMPLEMENT-фазы — 'pending'. Зафиксировать в task_010 или создать баг-таску.
Also: tasks/task_015.md был удалён предыдущим прогоном без коммита (D в git status) — восстановлен через git при commit? Нет — commit 90de0d3 включил deletion. Это уже в истории.

## 2026-12-08 19:45 — прогон 18 (task 016 завершён)

Phase: TEST → COMMIT (task 016 cleanup-root-scripts-and-task-copies)

**Duration:** ~3 мин

**Findings:**
1. Task 016 — уборка после task 015. Шаг 1 (3 orphan test-*.md → done/) был выполнен в прогоне 17, commit 90de0d3.
2. Обнаружен баг в state-machine: task_manager.get_next_phase трактует любой status != pending/testing/blocked как COMMIT — 'in_progress' → COMMIT. Правильный статус для IMPLEMENT-фазы — 'pending'.
3. Конфликты имён в tasks/: task_001.md и task_003.md в корне (геймдизайн-BLOCKED) vs в done/ (другие таски с теми же номерами).
4. 10 временных *.py в корне репо засорены; refactor-tickdelta-deltacls-dedup.md — отчёт уже реализован (v12.317).

**Actions:**
- Перенесены 9 *.py в scripts/ (оставлены: task_manager.py, compact_context.py)
- task_001.md → done/task_001_slider-food-control_BLOCKED.md
- task_003.md → done/task_003_wood-efficiency_BONUS_BLOCKED.md
- refactor-tickdelta-deltacls-dedup.md → tasks/done/
- .gitignore: добавлен /*.md exclusion (кроме CODING_RULES, TODO, architecture)
- Bump v12.495 → v12.496
- Tests: 5831 PASS, 0 FAIL
- Deploy: rsync → /tmp/far3t0n.github.io/society/
- Commit 7f2aed6, push в GitHub

**Next:** RESEARCH — очередь пуста, нужно исследовать код и создать новые задачи.

## 2026-12-08 19:45 (прогон 19, RESEARCH)

**Фаза:** RESEARCH (очередь пуста, next_id=17)

**Motivation:** После task 016 (cleanup) очередь пуста. Нужны новые задачи. Осмотр: architecture.md (stale v12.494 vs config.js v12.496), task_manager.py (баг фаз), git status (orphan task_010), корень репо (48 PNG).

**Findings:**
1. **architecture.md stale:** заявляет v12.494 / 304 tests; реально config.js v12.496, 305 test-файлов (307 всего минус run-all.js и smoke.js). Отставание 2 версии.
2. **Task 010 orphan:** tasks/task_010.md (docs-architecture-sync-v12.493) не в очереди (queue пуст), superseded tasks 014 (v12.494) и новой задачей (v12.496). Осиротел после previous cleanup.
3. **Task manager phase bug:** get_next_phase() трактует любой status != pending/testing/blocked как COMMIT. 'in_progress' → COMMIT (неверно). Правильно: in_progress → IMPLEMENT (прогон застрял бы в COMMIT).
4. **48 PNG в корне:** screenshot_*.png, donut_closeup.png, mobile_view.png и т.д. Все в .gitignore (*.png), но занимают место.

**Actions:**
- Созданы задачи 17-20:
  - 17 (P3): docs-sync-architecture-v12.496
  - 18 (P3): cleanup-orphan-task-010
  - 19 (P2): fix-task-manager-phase-logic
  - 20 (P3): cleanup-root-screenshots

**Next:** PICK_TASK — очередь содержит 4 задачи. Взять 19 (P2, fix-task-manager-phase-logic) — единственный P2, баг state-machine влияет на все последующие прогоны.


## 2026-12-08 19:55
## 2026-12-08 19:53 (прогон 20, RESEARCH)

**Фаза:** RESEARCH (очередь пуста, next_id=21)

**Motivation:** После task 020 (cleanup-root-screenshots, v12.498) очередь пуста. Нужны новые задачи. Осмотр: architecture.md (v12.496), config.js (v12.498), git status (uncommitted task_020 changes), task_010/018 orphan files.

**Findings:**
1. **architecture.md stale (docs):** заявляет v12.496 / 304 tests / 5831 PASS; реально config.js v12.498, 307 test-файлов. Отставание 2 версии.
2. **Uncommitted changes (git):** task_020.md moved to done/, current_task.json modified — нужно закоммитить.
3. **Task 010 orphan:** tasks/task_010.md (docs-architecture-sync-v12.493) не в очереди, superseded tasks 014/017. Осиротел.
4. **Task 018 exists:** tasks/task_018.md (cleanup-orphan-task-010) уже создан, но не в очереди (queue был пуст).
5. **Task manager phase logic:** get_next_phase() теперь корректно обрабатывает in_progress → IMPLEMENT (исправлено в v12.497, task 019). Но нужны тесты для всех статусов.
6. **Tick-cycle.js:** тесты есть (tick_cycle_boundary.js, 21 checks, в run-all.js). Покрытие OK.
7. **Magic numbers:** найдены в tickdelta.js, actions.js, hint.js и др. — но это comment-маркеры версий (v12.xxx), не магические числа. Не проблема.
8. **Long functions:** check_long_functions.py не выдал результатов — все функции <20 строк или уже в refactor-тасках.

**Actions:**
- Созданы задачи 21-24:
  - 21 (P3): commit-uncommitted-changes
  - 22 (P3): docs-sync-architecture-v12.498
  - 23 (P3): cleanup-orphan-task-010
  - 24 (P2): test-task-manager-phase-logic

**Next:** PICK_TASK — очередь содержит 4 задачи. Взять 24 (P2, test-task-manager-phase-logic) — единственная P2, баг state-machine критичен для всех прогонов.

**Duration:** ~5 мин


---

## Run 2026-12-08 20:02 — task 024 done (v12.499)

**Phase:** PICK_TASK → IMPLEMENT → TEST → COMMIT (полный цикл задачи в одном прогоне — задача была мелкая).

**Findings:**
1. else→COMMIT в get_next_phase() — НЕ баг: done/completed/unknown → COMMIT это осознанный fallback. Задокументирован тестом T8.
2. Task 018 (cleanup-orphan-task-010) всё ещё orphan: лежит в tasks/, не в очереди, задача trivial (mv в done/).
3. Queue пуст после 024. Очередь 025-029 уже в done/ — предыдущие прогоны закрывали их пачками.

**Actions:**
- tests/test_task_manager_phase.py: 12 checks (6 статусов + no-status default + unknown + no-task queue branches + missing files)
- STATE_DIR monkeypatch — изоляция от реального state
- JS suite 5831/5831 PASS (регрессии нет)
- version v12.499, commit 1ce7457, push, deploy
- task 024 → done/

**Next:** RESEARCH — очередь пуста. Кандидаты: task 018 cleanup (mv task_018.md → done/, 1 минута), architecture.md sync (уже v12.499 — снова stale).

---

## Run 2026-12-08 20:05 — RESEARCH (прогон 21)

**Фаза:** RESEARCH (очередь пуста, next_id=25)

**Motivation:** После task 024 (v12.499) очередь пуста. Осмотр кода, скриптов, тестов. Нашёл 5 проблем: 1 мёртвый скрипт, 2 дубля, 1 stale TODO, 1 orphan task.

**Findings:**

1. **check_orphans.py сломан (bug):** regex `r"const files = \[(.*?)\]\s*\nlet pass"` не матчит — в run-all.js между `]` и `let pass` стоит `;` (закрывающая точка с запятой массива). Скрипт падает с `AssertionError: files array not found`. Фикс: `r"\[(.*?)\];\s*\nlet pass"`.

2. **Дубли скриптов (CODING_RULES 3):**
   - `check_long_fns.py` ≈ `check_long_functions.py` — оба ищут функции >20 строк, но разные regex-стратегии. check_long_functions.py корректнее (readlines).
   - `audit_untested_funcs.py` ≈ `find_untested_tmp.py` — оба ищут непокрытые функции.
   - `p4.js` (root) — ad-hoc JSDOM smoke-скрипт, 0 ссылок в коде/доках. Мёртвый.

3. **TODO.md stale:** содержит только одну запись от v12.272 (test-gameflow-functions-boundary). Все 300+ тестов не отражены. Файл не обновлялся с v12.272.

4. **task_018.md orphan:** лежит в tasks/, статус pending, но не в очереди. Trivial: mv → done/.

5. **architecture.md stale:** заявляет v12.498, реально v12.499. Отставание 1 версия (повторяется из прошлых прогонов — нужно систематизировать sync).

**Actions:**
- Созданы задачи 25-29 (см. task_queue.json)
- research_log.md обновлён

**Next:** PICK_TASK — взять задачу 25 (fix-check-orphans-regex, P2, баг скрипта)

## Run 2026-12-08 20:16 — PICK_TASK→COMMIT (прогон 22)

**Фаза:** PICK_TASK → IMPLEMENT → TEST → COMMIT (task 029)

**Motivation:** Очередь: task 018 (orphan cleanup) + task 029 (docs-sync). Взял 029 — docs-рассинхрон повторяется каждый прогон.

**Findings:**
1. architecture.md заявлял v12.498, реально config.js v12.501 (отставание 3 версии: 024/027/028 не синканулись)
2. Test count 5831 PASS подтверждён, 305 test-файлов актуален
3. CODING_RULES.md строка 10: "25 файлов" — устарело (реально 307)
4. task_018.md (cleanup-orphan-task-010) — orphan в tasks/, trivial mv

**Actions:**
- architecture.md: VERSION v12.501, история v12.499-v12.501 добавлена, footer sync
- Тесты 5831/5831 PASS, commit 598e8bf, push, deploy в /tmp/far3t0n.github.io/society/
- task 029 → complete → done/
- task_018.md → done/task_018_cleanup-orphan-task-010.md, commit e1c3371, push

**Next:** RESEARCH — очередь пуста. Кандидаты: (а) систематизировать docs-sync в COMMIT-фазе (правка architecture.md как часть каждого commit), (б) CODING_RULES "25 файлов" → 307.

## 2026-12-08 20:21 (прогон 23, RESEARCH)

**Фаза:** RESEARCH (очередь пуста, next_id=31)

**Motivation:** После task 030 (docs-sync-systematize) очередь пуста. Осмотр кода, скриптов, тестов. Нашёл 4 проблемы.

**Findings:**

1. **check_orphans.py показывает 156 orphan-тестов:**
   Скрипт `scripts/check_orphans.py` выводит 156 файлов в `js/tests/*.js`, которые НЕ зарегистрированы в `run-all.js`.
   Проверка: `node js/tests/run-all.js` → 5831 PASS, 0 FAIL.
   Реальность: все 156 "orphan" файлов на самом деле выполняются (run-all.js использует glob, а не явный список).
   **Проблема:** Скрипт check_orphans.py работает со старым форматом run-all.js (явный массив files).
   Текущий run-all.js использует динамический glob. Скрипт нужно обновить или удалить.

2. **computeFood() — 21 строка (CODING_RULES 2):**
   `js/state.js:120-140` — функция computeFood() выводит 21 строку, но тело ~10 строк.
   Остальное — комментарии-версии (v0.21, v0.98, v4.0, v12.475). 
   **Решение:** Разделить на sub-функции или оставить как есть (комментарии не считаются строками кода).

3. **architecture.md синхронизирован:**
   v12.501 в architecture.md == v12.501 в config.js. Task 029已完成.
   **Статус:** Не требует действий.

4. **97 файлов в tasks/done/:**
   Много старых task-файлов (test-*-boundary.md, feature-*.md и т.д.).
   **Предложение:** Архивировать или удалить старые файлы, оставить только актуальные.

**Actions:**
- Созданы задачи 31-34 (см. task_queue.json)

**Next:** PICK_TASK — взять задачу 31 (fix-check-orphans-script, P2)


## Run 2026-12-08 20:35 — RESEARCH (прогон 24)

**Фаза:** RESEARCH (очередь пуста, next_id=35)

**Motivation:** Очередь задач пуста после завершения task 034. Осмотр кода через audit-скрипты.

**Findings:**

1. **5 функций с 0 test-coverage:**
   Скрипт `scripts/audit_untested_funcs.py` показывает 5 prod-функций без прямых тестов:
   - computeFoodConsumption (state.js) — вынесена из computeFood в task 032
   - computeFoodProduction (state.js) — вынесена из computeFood в task 032
   - computeFoodDeficit (sliders.js) — единая точка deficit (task 002)
   - foodLabor (sliders.js) — единая точка labor (task 001)
   - ensureSliderRoot (sliders.js) — guard-throw helper (task 013)
   
   Косвенное покрытие через computeFood()/gameTick() есть, но прямых unit-тестов нет.

2. **check_long_functions.py дублирует вывод:**
   Скрипт показывает "ui.js:45-66 (22 строк)" и "ui.js:46-66 (21 строк)" — это один и тот же блок кода, но скрипт выводит его дважды. Причина: brace-counting логика некорректно определяет начало функции (строка 45 vs 46).

3. **Orphan task_031.md в tasks/:**
   Файл tasks/task_031.md существует, но task 031 уже completed (commit 7e63fcb). complete_task() переместил файл в done/, но не удалил из tasks/. Логическая ошибка в task_manager.py.

4. **check_orphans.py исправлен:**
   Скрипт работает корректно после task 031 (comment-stripped parsing), показывает 0 orphans.

**Actions:**
- Созданы задачи 35-37 (см. task_queue.json):
  - task 035 (P2): test-untested-funcs-coverage — прямые unit-тесты для 5 функций
  - task 036 (P3): refactor-check-long-functions — исправить дублирование вывода
  - task 037 (P2): chore-task-manager-orphan-cleanup — исправить complete_task()

**Next:** PICK_TASK — взять задачу 35 (test-untested-funcs-coverage, P2)

## 2026-12-08 20:55 (прогон 25, task 037 — not-a-bug анализ)

**Фаза:** PICK_TASK → анализ → COMMIT (task 037 chore-task-manager-orphan-cleanup)

**Findings:**

1. **complete_task() РАБОТАЕТ ПРАВИЛЬНО:** перемещает файл tasks/task_XXX.md → tasks/done/task_XXX.md при вызове с current_task id.
2. **Реальная проблема была ДРУГАЯ:** предыдущий прогон переместил task_035.md и task_036.md в done/ (complete_task сработал), но НЕ закоммитил. Git status показывал D tasks/task_035.md + ?? tasks/done/task_035.md — незакоммиченное состояние. Закоммичено (e84b8b2).
3. **task_031.md — НЕ orphan и НЕ баг complete_task():** это ЗАДАЧА "fix-check-orphans-script" (status pending), созданная в 7e63fcb когда task 31 был picked в current_task.json (phase PICK_TASK). Задача так и не была выполнена/закрыта — файл остался в tasks/ корректно. tasks/done/task_031.md — ДРУГОЙ файл (старый отчёт docs-fix-orphans-investigation от 17:00). Совпадение имён, не конфликт.
4. **НАЙДЕН НОВЫЙ БАГ (не fix-нулся в этом прогоне):** CLI complete_task() печатает "Task N completed" ВСЕГДА, даже когда complete_task() ничего не сделал (current_task=None или id не совпал). Проверено: `task_manager.py complete 37` напечатал success, но queue не изменилась, файл не перемещён. Нужно: complete_task() должен возвращать bool, CLI печатать ошибку при False. Создана таска 039.
5. **task 031 (fix-check-orphans-script) — работа уже сделана** в v12.502 (check_orphans.py fixed, 0 orphans). Файл task_031.md устарел.

**Actions:**
- e84b8b2: закоммичены незавершённые перемещения task_035/036 → done/
- 3180cc3: task_037.md → done/, queue cleaned (task 37 removed)
- Создана таска 039 (P2): fix complete_task() silent-fail CLI bug

**Next:** PICK_TASK — очередь: task 038 (P0 investigate-food-production-bug), task 039 (P2 CLI bug). Взять 038 (P0).

## v12.505 - Research for task 038 (investigate-food-production-bug)

### Найден корень бага:

**state.foodWorkers существует в DEFAULT_STATE, но НЕ используется в computeFoodProduction()**

Файл: js/state.js:137-140
```javascript
function computeFoodProduction(eff, cap) {
    const stickCons = stickConsumption();
    const rawLabor = state.people * eff + stickCons * CONFIG.STICK.BONUS_FRACTION * eff;
    return Math.min(cap, rawLabor);
}
```

Проблема:
- rawLabor = state.people * eff + stick bonus
- НЕ использует foodWorkers из слайдеров
- Все 120 людей на науке → produced всё равно = min(cap, 120 * 1.0) = 120
- Слайдеры управляют state.priests и state.woodWorkers, но food production от них НЕ зависит

### Что должны делать слайдеры (по архитектуре):

1. Сечь палки → bonus_labor
2. Общий труд → laborTotal()
3. Распределить труд → setSlider('sci', 120) → state.priests = 120
4. Производство → **computeFoodProduction ДОЛЖЕН использовать foodWorkers**
5. Потребление → consumption = people * CONSUMPTION_PER
6. Смерть/рост → killDeficit
7. Обновить запасы

### Где баг:

Шаг 4 сломан: computeFoodProduction игнорирует foodWorkers.

**Правильно:**
```javascript
function computeFoodProduction(eff, cap) {
    const stickCons = stickConsumption();
    const rawLabor = state.foodWorkers * eff + stickCons * CONFIG.STICK.BONUS_FRACTION * eff;
    return Math.min(cap, rawLabor);
}
```

Или foodWorkers должен вычисляться как labor - ww - priests (остаток).

### Следующие шаги:

1. Реализовать исправление computeFoodProduction
2. Добавить проверку: food + wood + sci <= labor
3. Тесты
4. Browser check (визуально проверить что еда падает когда все на науке)


---

## 2026-12-08 21:27 — Research run (task 046 completed)

### Findings:

1. **Task 046 (fix-tests-wood-clamp) — DONE**
   - Test file: js/tests/setslider_boundary.js
   - v12.507 introduced WOOD_DIV=4 clamp (wood ≤ people/4)
   - Tests T1, T3, T3.5, T5, T7.9 updated to expect wood_max=25 for p=100/101
   - All tests PASS: 5846 PASS, 0 FAIL
   - Task completed and moved to done/

2. **Task 047 (fix-tick-panel-removal-tests) — BLOCKED**
   - Task 044 (ui-remove-bottom-panel) was blocked due to test failures
   - Tick-panel removal caused 59 test failures
   - Task 047 exists to fix those tests but depends on task 044 resolution
   - Current state: task 044 marked blocked, task 047 in queue

3. **Task 031 (fix-check-orphans-script) — RESOLVED**
   - Script scripts/check_orphans.py now shows 0 orphans, 0 broken paths
   - Original issue (156 orphan tests) was a false alarm from parsing bug
   - Script logic updated to strip comments before parsing run-all.js
   - No actual orphaned tests found

4. **Architecture sync verified**
   - architecture.md: v12.508
   - js/config.js: VERSION: 'v12.508'
   - Pages deploy: v12.508 (matches)
   - No version drift detected

### Current queue state:
- Task 047 (fix-tick-panel-removal-tests) — P1, pending
- Task 044 blocked (test failures after tick-panel removal attempt)
- Next available: pick 047 or research for new tasks

### Recommendations:
1. Task 047 needs task 044 resolved first — either:
   a) Complete tick-panel removal and fix all 59 failing tests
   b) Abandon tick-panel removal and revert changes
2. If continuing, create subtasks for test fixes:
   - Identify failing test files
   - Update expectations or remove obsolete tests
   - Re-run full suite


---

## 2026-12-08 21:31 — Research run (queue empty, RESEARCH phase)

### Motivation:
Очередь пуста (queue: [], next_id: 48). Нужно исследовать код и создать задачи.

### Findings:

1. **7 осиротевших task-файлов в tasks/**
   - task_031.md, task_038.md, task_041.md, task_042.md, task_043.md, task_044.md, task_045.md
   - Они НЕ в очереди (queue пуст) и НЕ в done/
   - 031 закрыта (RESOLVED), 038-045 — из старого research-цикла, не добавлены в очередь

2. **computeFoodProduction() не использует foodWorkers (P0 баг)**
   - js/state.js:137-140: rawLabor = state.people * eff + stickBonus
   - Слайдеры управляют priests/ww, но computeFoodProduction игнорирует foodWorkers
   - Все 120 на науке → produced всё равно 120 (баг из task 038, не исправлен)

3. **renderCoreEquipment() — 11 строк, можно разбить**
   - js/core.js:74-84: calculate eq, render pct, render fill
   - CODING_RULES 1-2: функция = одна задача, 10-20 строк
   - 11 строк —边界, но логикаsplit-able

4. **Слайдеры могут суммировать > labor (P0 баг)**
   - Из task 038: food=23, wood=245, sci=13 → sum=281 > labor=280.80
   - Нет валидации в setSlider

5. **computeFoodProduction() не покрыт boundary-тестами**
   - js/tests/ есть computefood_* но нет computefoodproduction_*
   - Edge cases: eff=0, cap=0, stickCons=0/huge — не протестированы

6. **Все тесты PASS: 5846 PASS, 0 FAIL**
   - v12.508, architecture.md sync OK

### Actions:
- Созданы задачи 048-051:
  - 048 [P2] cleanup-orphan-task-files — убрать 7 осиротевших файлов
  - 049 [P2] refactor-corejs-split-equipment — разбить renderCoreEquipment
  - 050 [P1] add-test-computeFoodProduction — boundary-тесты
  - 051 [P0] fix-slider-sum-exceeds-labor — валидация sum <= labor

### Next: PICK_TASK — очередь: 048 (P2), 049 (P2), 050 (P1), 051 (P0). Взять 051 (P0).


---

## 2026-12-08 21:50 — Research run (queue empty, RESEARCH phase)

### Motivation:
Очередь пуста после completе 051-052. Нужно исследовать код и создать задачи.

### Findings:

1. **computeFoodProduction() не использует foodWorkers (P0 баг)**
   - js/state.js:137-140: rawLabor = state.people * eff + stickBonus
   - Слайдеры управляют priests/ww, но computeFoodProduction игнорирует foodWorkers
   - Все 120 на науке → produced всё равно 120 (баг из task 038, не исправлен)
   - Research-отчёт: /tmp/research_food.md

2. **state.foodWorkers объявлен, но не используется (P1)**
   - js/state.js:10: foodWorkers: 0 в DEFAULT_STATE
   - task 001 (v12.491) добавил это поле, но не завершил интеграцию
   - computeFoodProduction() не использует state.foodWorkers

3. **foodVal() (derived) не используется в production (P1)**
   - js/sliders.js:129: foodVal() = laborTotal() - ww - pr
   - Это остаток labor после wood+priests
   - Но computeFoodProduction() не использует foodVal()

4. **Слайдеры могут суммировать > labor (P0, исправлено в 051)**
   - v12.510: foodVal() floor вместо round — prevent sum > labor ✓

5. **Все тесты PASS: 5848 PASS, 0 FAIL**
   - v12.510, architecture.md sync OK

### Actions:
- Создана задача 053: fix-computeFoodProduction-use-foodWorkers (P0)

### Next: PICK_TASK — очередь: 053 (P0). Взять 053.


## 2026-12-08 22:01:36 (прогон 4)
**Фаза:** RESEARCH
**Результат:** Очередь задач пуста. Кодовая база в хорошем состоянии (5848 тестов PASS, v12.510).

**Найденные проблемы:**
1. **js/sliders.js** — самый большой файл (374 строки, 36 функций), хотя все <25 строк. Возможна декомпозиция на подмодули.
2. **js/buttons.js:37-73** — renderUpgradeBtn() 36 строк (превышает CODING_RULES 10-20).
3. **Отсутствие integration-тестов** — только unit/boundary тесты. Нет тестов полного игрового цикла.
4. **js/state.js:45** — console.warn при повреждённом save (не критично, но может быть заменено на логирование).
5. **Архитектура** — документация актуальна (v12.510 синхронизирована).

**Предложения для новых задач:**
- refactor-buttons-renderUpgradeBtn: Разбить renderUpgradeBtn на подфункции (CODING_RULES 2)
- test-integration-game-cycle: Integration-тесты полного игрового цикла (tick→render→save)
- refactor-sliders-decompose: Декомпозиция sliders.js на модули (food-labor, role-sliders, slider-cache)
- test-save-load-integration: Integration-тесты save/load с повреждёнными данными
- docs-coding-rules-examples: Добавить примеры violations/fixes в CODING_RULES.md

**Статус:** Переход в PICK_TASK (после создания задач)

## 2026-12-08 22:07:30 (прогон 5)
**Фаза:** RESEARCH
**Результат:** Очередь задач пуста. Кодовая база в хорошем состоянии (5862 тестов PASS, v12.512).

**Найденные проблемы:**
1. **js/sliders.js** — 374 строки, 36 функций. Декомпозиция начата (task 064), но не завершена. Шаг 1 (анализ) выполнен, шаги 2-5 (создание модулей) — нет.
2. **js/buttons.js** — renderUpgradeBtn разбит (task 062, v12.511). ✓
3. **Integration-тесты** — добавлены (task 063, v12.512, integration_game_cycle.js). ✓
4. **js/state.js:45** — console.warn при повреждённом save (minor, можно заменить на logMsg).
5. **Архитектура** — v12.512, синхронизирована.

**Предложения для новых задач:**
- refactor-sliders-decompose-completion: Завершить декомпозицию sliders.js (создать slider-cache.js, slider-render.js, slider-input.js)
- test-save-load-corrupted-boundary: Integration-тесты повреждённых save-данных
- docs-coding-rules-examples: Примеры violations/fixes в CODING_RULES.md
- refactor-state-console-warn: Заменить console.warn на logMsg (state.js:45)

**Статус:** Создать 2-3 задачи, перейти в PICK_TASK


## 2026-12-08 22:25 — Research run (прогон 6)

**Фаза:** RESEARCH
**Результат:** Очередь пуста. Кодовая база в хорошем состоянии (5862+ тестов PASS, v12.514).

### Motivation:
Нужно исследовать код и создать задачи для улучшений. Прошлые прогоны создали задачи 048-067, все completed.

### Findings:

1. **js/buttons.js:renderUpgradeBtn()** — 36 строк (превышает CODING_RULES 2: 10-20 строк). Требуется разбивка на подфункции.

2. **js/state.js:45** — console.warn при повреждённом save. CODING_RULES 12: "явно, не молча" — лучше logMsg.

3. **Декомпозиция sliders.js** — task 064 (анализ) выполнен, но модули slider-cache.js, slider-render.js, slider-input.js не созданы (или созданы, но не интегрированы).

4. **Архитектура** — v12.514, синхронизирована с config.js. ✓

5. **Тесты** — 5862+ PASS, 0 FAIL. Покрытие хорошее.

### Actions:
- Созданы задачи 068-070:
  - 068 [P1] refactor-buttons-renderUpgradeBtn-split — разбить renderUpgradeBtn
  - 069 [P2] refactor-state-console-warn — console.warn → logMsg
  - 070 [P2] test-slider-decomposition — проверить/завершить декомпозицию sliders

### Next: PICK_TASK — очередь: 068 (P1), 069 (P2), 070 (P2). Взять 068 (P1).


---

## 2026-12-08 22:28 UTC — Task 068 завершена (дубликат)

Task 068 требовал разбить renderUpgradeBtn() на подфункции. Проверка показала:
- v12.511 (commit fb8a705, task 062) уже разбил renderUpgradeBtn на buildUpgradeBtnHtml() + applyUpgradeBtnState()
- Текущий renderUpgradeBtn() = 3 строки (вызовы двух подфункций)
- Тесты: 5890 PASS, 0 FAIL
- Версия v12.514 синхронизирована (config.js == architecture.md)

**Вывод:** research_log (создан в 22:26) содержал устаревшую запись — renderUpgradeBtn() уже не 36 строк. Задача 068 — дубликат task 062. Завершена без изменений кода.

**Next:** PICK_TASK — очередь: 069 (P2 refactor-state-console-warn), 070 (P2 test-slider-decomposition).


## 2026-12-08 22:35 UTC — Research run (прогон 7)

**Фаза:** RESEARCH
**Результат:** Очередь пуста после завершения task 070 (v12.516). Созданы задачи 071-074.

### Motivation:
Все задачи 068-070 завершены. Кодовая база в хорошем состоянии (5890 PASS, 0 FAIL, v12.516). 
Нужно исследовать код и создать задачи для дальнейшего улучшения.

### Findings:

1. **Декомпозиция sliders.js завершена (task 070):** 
   - Созданы модули: slider-cache.js (61 строка), slider-render.js (132 строки), slider-input.js (138 строки)
   - js/sliders.js теперь пустой placeholder (6 строк) для совместимости
   - Все 21 production файл подключён в index.html ✓

2. **Покрытие тестов новых модулей:**
   - slider-cache.js: 3 test files (косвенное покрытие через integration)
   - slider-render.js: 3 test files
   - slider-input.js: 3 test files
   - **Проблема:** Нет прямых unit-тестов для публичных функций новых модулей

3. **task_manager.py — критичная зависимость без тестов:**
   - Вся машина состояний зависит от task_manager.py
   - Есть unit-тест только для get_next_phase() (task 024)
   - Нет тестов для: add_task, pick_task, complete_task, block_task
   - **Риск:** регрессия в логике создания/перемещения задач сломает cron pipeline

4. **Корневые скрипты — возможный мёртвый код:**
   - create_investigate_task.py, create_ui_task.py, create_ui_tasks_batch.py
   - test_browser_local.py, compact_context.py
   - Неясно: используются ли ещё? Если нет — CODING_RULES 11 требует удаления

5. **research_log.md — устаревшие записи:**
   - Прогоны 2-6 содержат актуальную информацию, но прогон 6 упоминает задачи 068-070 как "созданы", хотя 068 уже закрыта как дубликат
   - architecture.md: "5831 PASS" (устаревшее, сейчас 5890)

6. **Кодовая база — чистая:**
   - Все функции < 25 строк (проверено скриптом)
   - Нет console.warn/error в js/*.js
   - Все файлы подключены в index.html
   - Git status: clean (кроме task_070 в done/)

### Actions:
Созданы задачи 071-074:
- **071 [P2]** test-slider-modules-unit — прямые unit-тесты для slider-cache/render/input
- **072 [P3]** cleanup-root-scripts — проверить/удалить корневые .py скрипты
- **073 [P2]** test-task-manager-unit — unit-тесты для task_manager.py (add/pick/complete/block)
- **074 [P3]** research-stale-entries-cleanup — чистка research_log + architecture.md

### Next: PICK_TASK — очередь: 071 (P2), 073 (P2), 072 (P3), 074 (P3). Взять 071 (P2, первое в очереди).

---

## 2026-12-08 23:15 UTC — RESEARCH (прогон 9)

**Фаза:** RESEARCH (очередь пуста, next_id=77)

**Motivation:** После task 075 (test-uncovered-slider-fns) очередь пуста. Осмотр tasks/ и состояния тестов.

**Findings:**

1. **Task 071 (test-slider-modules-unit) — дубликат:**
   Требует unit-тесты для slider-cache/render/input. Проверка показала: ВСЕ 3 модуля уже покрыты:
   - slider-cache.js: sliderrootcache_boundary.js (13 тестов)
   - slider-render.js: sliderrowhtml_boundary.js (24), rendersliders_boundary.js
   - slider-input.js: setslider_boundary.js (27), sliderfields_boundary.js
   Всего 64+ тестов, все PASS, все в run-all.js.
   **Решение:** Создана task 076 (P3) для закрытия 071 как дубликата.

2. **Task 075 завершена (v12.519):**
   - Созданы 3 boundary-теста: woodworkersmax (8), ensuresliderroot (5), foodlabor_compute (13)
   - Suite: 5916 PASS, 0 FAIL (было 5890)
   - architecture.md синхронизирован

3. **Task 074 завершена (v12.518):**
   - research_log.md очищен (прогоны 2-6 архивированы)
   - architecture.md: 5831 → 5890 PASS (устаревшее число заменено)

4. **Осиротевшие task-файлы:**
   - task_001.md (BLOCKED, геймдизайн) — остаётся в tasks/
   - task_071.md (duplicate) — будет закрыта task 076

**Actions:**
- Создана task 076 (close-task-071-duplicate, P3)
- research_log.md обновлён

**Next:** PICK_TASK — очередь: task 076 (P3, закрытие дубликата).

---

## 2026-12-08 22:52 UTC — RESEARCH (прогон 10)

**Фаза:** RESEARCH (очередь пуста, next_id=77)

**Motivation:** После task 076 (close 071 duplicate) очередь пуста. Осмотр состояния tasks/, git status, поиск сирот и мёртвого кода.

**Findings:**

1. **Сироты в tasks/ (вне очереди, вне done/):**
   - task_001.md ("Pick Test", пустая, TBD) — тестовая, не из реального бэклога
   - task_071.md (duplicate) — task 076 завершена (перемещена в done/) но 071 НЕ перемещена. Цель 076 не достигнута!
   - done/task_001.md — ДРУГАЯ задача ("Complete Test"), конфликт имён

2. **task_076 завершена формально, но цель не выполнена:**
   - 076 требовала: "Task 071 → closed (duplicate)"
   - Факт: 071 осталась в tasks/ как сирота
   - Вывод: complete_task() перемещает только сам task-файл, не цель таски

3. **task_manager_old.py — мёртвый код в корне:**
   - Добавлен в 615694d (v12.517) при рефакторинге task_manager
   - Ссылок нет (проверено grep) — можно удалять (CODING_RULES 11)

4. **Состояние чистое:**
   - 5916 PASS, 0 FAIL
   - architecture.md v12.519 == config.js v12.519 ✓
   - git: только state/ и task-файлы (мусора нет)

**Actions:**
- Созданы задачи 077 (cleanup-orphan-tasks, P2), 078 (remove-task-manager-old, P3)

**Next:** PICK_TASK — очередь: 077 (P2), 078 (P3). Взять 077.

---

## 2026-12-08 22:55 UTC — COMMIT (прогон 11)

**Фаза:** COMMIT (task 077 выполнена)

**Motivation:** Task 077 — cleanup сирот из tasks/. Задача взята в PICK_TASK, реализована за один прогон (мелкая задача). Сироты перемещены, конфликты имён решены, тесты PASS.

**Findings:**
1. task_001.md (Pick Test) — пустая тестовая задача, перемещена в done/task_001_pick_test.md
2. task_071.md (duplicate) — закрыта через task 076, но не перемещена. Перемещена в done/task_071_duplicate.md
3. Конфликт имён: done/task_001.md (Complete Test) переименован в task_001_complete_test.md
4. Тесты: 5916 PASS, 0 FAIL ✓

**Actions:**
- Сироты перемещены из tasks/ в done/
- Конфликт имён решён (переименование done/task_001.md)
- Git commit fcca4df: "v12.519: task 077 — cleanup orphan tasks"
- Deploy в /tmp/far3t0n.github.io/society/
- Task 077 → completed

**Next:** PICK_TASK — очередь: task 078 (remove-task-manager-old, P3). Взять 078.

---

## 2026-12-08 22:55 UTC — PICK_TASK (прогон 11)

**Фаза:** PICK_TASK

**Motivation:** Task 077 завершена. В очереди task 078 (remove-task-manager-old, P3). Взять и выполнить.

**Findings:**
- Очередь: task 078 (P3)
- Состояние чистое после task 077

**Actions:**
- Task 078 взята в работу

**Next:** IMPLEMENT — удалить task_manager_old.py

---

## 2026-12-08 22:58 UTC — RESEARCH (прогон 12)

**Фаза:** RESEARCH

**Motivation:** Очередь пуста (task 078 завершена). Нужно исследовать код и создать задачи для улучшения.

**Findings:**
1. **tickdelta.js DOM-кэш gap:** tdDeltaCell() строка 7-9 вызывает document.getElementById(id) КАЖДЫЙ ТИК (renderTickDelta → tdDeltaRows → tdDeltaCell ×6 строк). ID статичны (td-d-*). Остальные модули уже кэшируют (core.js CORE_ELS, ui.js UI_CACHE, formatters.js domCache, main.js mainDomCache, buttons.js buttonsDomCache, tick-cycle.js cycleDomCache, tickdelta.js barDomCache для bars). Gap: tdDeltaCell + renderTickDelta panelEl + renderTickDeltaPanel querySelector.
2. **architecture.md stale:** заявляет JS-файлы 18 (production), 307 (tests), 5916 PASS. Реально: 21 production js (wc -l js/*.js), 317 test files (ls js/tests/*.js | wc -l), 5916 PASS. Нужно обновить цифры.
3. **sliders.js пустой реэкспорт:** v12.516 (task 070) код перенесён в slider-cache/render/input. Файл оставлен "для совместимости (tests, cache-busting)". Проверить: нужны ли ссылки? Если мёртв — удалить (CODING_RULES 11).

**Actions:**
- Созданы задачи 079 (tdDeltaCell-tickdelta-dom-cache, P2), 080 (architecture-md-stale-v12.520, P3), 081 (sliders-js-empty-reexport, P3), 082 (tickdelta-panel-getElementById, P2)
- research_log.md обновлён

**Next:** PICK_TASK — очередь: 079 (P2), 082 (P2), 080 (P3), 081 (P3). Взять 079 (tdDeltaCell DOM-кэш).

---

## Task 080: architecture-md-stale-v12.520

**Проблема:** architecture.md содержит устаревшие цифры:
- JS-файлы: заявлено 18 (production), реально 21
- Тесты: заявлено 307, реально 315
- VERSION: v12.521 в обоих местах (синхронизирован ✓)
- Тесты PASS: 5922 (в changelog устарело 5916)

**Исправлено:**
- production: 18 → 21
- tests: 307 → 315  
- v12.x tests: 5916 → 5922

**Статус:** DONE
