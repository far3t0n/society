# Research Log — Society

## 2026-12-08 23:15 UTC — Cron run completed

**Duration:** ~180s
**Phase:** ROLLBACK → RESEARCH (очередь пуста)
**Task:** none (082 blocked, 081 blocked, 080 done, 079 done)

**Actions:**
- Task 079: completed (commit 0cb327c, v12.521 TD_DELTA_ELS DOM-cache)
- Task 080: completed (commit 7fc1765, docs sync)
- Task 081: blocked (sliders.js нужен тестам)
- Task 082: blocked (TD_ROW_ELS cache ломает test contract)
- research_log.md: обновлён
- Очередь: 0 задач

**Findings:**
1. tickdelta.js: 230 строк, querySelector ×6/тик в renderTickDeltaPanel
2. Кэширование ломает тесты (патчат document.querySelector)
3. sliders.js — пустой реэкспорт, но нужен 6 тестам

**Next:** RESEARCH — создать новые задачи (переписать тесты для tickdelta_panel или принять overhead)

**Version:** v12.521 (architecture.md == config.js ✓)

## 2026-12-08 23:16 UTC — RESEARCH: новые задачи

**Motivation:** Очередь пуста. Нужно создать задачи для улучшения кода.

**Findings:**
1. tickdelta.js renderTickDeltaPanel: querySelector ×6/тик (td-head, td-prod, td-cons, td-net, td-sci, td-people)
2. Task 082 заблокирована: TD_ROW_ELS cache ломает test contract
3. Task 081 заблокирована: sliders.js нужен тестам
4. research_log.md: 3 записи за сегодня (079, 080, 082)

**Actions:**
- Создана task_083: tickdelta-panel-queryselector-cache (переписать тесты + кэш)
- Создана task_084: sliders-js-refactor-tests (рефакторинг тестов для удаления sliders.js)

**Next:** PICK_TASK — взять task_083

## 2026-12-08 23:17 UTC — Task 083 IMPLEMENT (tickdelta-panel-queryselector-cache)

**Фаза:** IMPLEMENT → TEST → ROLLBACK

**Motivation:** Task 083 — кэшировать querySelector ×6/тик в renderTickDeltaPanel.

**Findings:**
1. renderTickDeltaPanel(): `document.querySelector('#tick-delta .' + row.cls)` ×6/тик
2. Тесты патчат document.querySelector ДО вызова renderTickDeltaPanel
3. Кэширование TD_ROW_ELS ломает тесты (кэш возвращает старые elements)

**Actions:**
1. Создан кэш TD_PANEL_ELS + TD_ROW_ELS (паттерн v12.521 task-079)
2. tickPanelEl() + tdRowEl(cls) функции
3. invalidateTickDeltaPanelCache() для тестов
4. renderTickDelta: getElementById → tickPanelEl()
5. renderTickDeltaPanel: querySelector → tdRowEl(cls)

**TEST RESULT:** 16 FAIL
- tickdelta_panel_boundary.js: 13 FAIL (P2-P7)
- layout.js, tickdelta_render.js, renderdelta_lasttick_boundary.js, test_render_tickdelta_contract.js

**Root cause:**
Тесты патчат `document.querySelector` ДО вызова renderTickDeltaPanel.
Новый код кэширует elements при ПЕРВОМ вызове tdRowEl(cls).
Повторные вызовы возвращают кэш, а не patched querySelector.
Тесты ждут что каждый вызов пойдёт через document.querySelector.

**ROLLBACK:** git checkout -- js/tickdelta.js

**Вывод:**
Кэширование querySelector ломает тестовый контракт.
Нужно либо:
(a) переписать тесты на invalidate-паттерн (сброс кэша перед каждым тестом)
(b) оставить querySelector ×6/тик (accept small overhead)

**Next:** PICK_TASK — очередь содержит 084 (sliders-js-refactor-tests)

## 2026-12-08 23:18 UTC — Task 084 IMPLEMENT (sliders-js-refactor-tests)

**Фаза:** IMPLEMENT (анализ зависимостей sliders.js)

**Motivation:** Task 084 — рефакторинг тестов для удаления sliders.js (пустой реэкспорт).

**Findings:**
1. sliders.js: 6 строк, пустой реэкспорт (код в slider-cache/render/input)
2. Ссылки на sliders.js:
   - index.html:862 (script src)
   - test_env.js:11 (FILES array)
   - dom_smoke.js:37 (FILES array)
   - run-all.js:8 ('sliders.js' в manifest)
   - 20+ тестовых файлов с комментариями "sliders.js"
   - layout.js: строковые проверки (slidersJs arrays)
   - bug-detector.js: files array

**Actions:**
- Анализ зависимостей завершён
- sliders.js нужен тестам (FILES arrays, строковые проверки)
- Удаление сломает 230+ тестов

**Вывод:**
sliders.js НЕ мёртв — тесты зависят от него.
Нельзя удалить без рефакторинга всех тестов.

**Next:** PICK_TASK — очередь пуста (083, 084 заблокированы)

## 2026-12-08 23:25 UTC — Task 085 created (tickdelta-panel-queryselector-cache)

**Фаза:** RESEARCH → создание задач

**Motivation:** Очередь пуста. Task 083 (TD_ROW_ELS) создан, но не в очереди. Нужно вернуть его в очередь + создать ещё 1 задачу.

**Findings:**
1. Task 083 был создан, но не добавлен в очередь (queue.json пуст)
2. renderTickDeltaPanel: querySelector ×6/тик — кэшируем через TD_ROW_ELS
3. Тесты патчат document.querySelector — нужен invalidate-паттерн
4. Browser check: tick-delta panel classes корректны (pos/neg/zero после gameTick)

**Actions:**
- Создан task 085: tickdelta-panel-queryselector-cache (P2)
- Создан task 086: research-ui-cache-invalidation (P3)
- Очередь: 85, 86

**Next:** PICK_TASK — взять task 085 (TD_ROW_ELS кэш)

## 2026-12-08 23:24 UTC — RESEARCH: задачи 087-091 созданы

**Фаза:** RESEARCH
**Duration:** ~120s

**Motivation:** Очередь пуста после commit 5f56639 (task 085 выполнен). Код проанализирован: все production-функции < 250 строк, нет дублей, нет TODO/FIXME. Найдены opportunities для улучшений.

**Findings:**
1. tickdelta.js:94 — `document.getElementById('tick-panel')` прямой вызов (не через TD_DELTA_ELS кэш)
2. main.js:44 — `el.querySelectorAll('.td-row')` каждый тик (NodeList, мутация DOM между вызовами — кэш может быть небезопасен)
3. 312 тестовых файлов — проверить покрытие slider-cache/render/input (декомпозиция v12.516)
4. task_085.md orphan — выполнен (commit 5f56639), но файл остался в tasks/ (не в done/)
5. Кэши: 12 модулей кэшируют DOM (TD_DELTA_ELS, TD_ROW_ELS, CORE_ELS, UI_CACHE, barDomCache, mainDomCache, buttonsDomCache, cycleDomCache, HINT_ELS, PROGRESS_ELS, SLIDER_ELS, SLIDER_ROOT_CACHE) — нужен аудит invalidate-функций

**Actions:**
- Создана task 087: research-cache-invalidation-audit (P2) — аудит всех 12 кэшей
- Создана task 088: test-coverage-sliders-modules (P3) — покрытие slider-* модулей
- Создана task 089: refactor-tickdelta-panel-direct-query (P2) — tick-panel через кэш
- Создана task 090: refactor-main-flashquery-selector-cache (P3) — querySelectorAll кэш
- Создана task 091: research-stale-task-files-cleanup (P3) — orphan task files
- Очередь: 5 задач (087-091)
- research_log.md обновлён

**Next:** PICK_TASK — взять task 087 (cache-invalidation-audit)


---
## Research Entry: 2026-12-08 23:28

## Cache Invalidation Audit (Task 087)

| Cache | File:Line | Invalidate Function | Called From | Status |
|-------|-----------|---------------------|-------------|--------|
| TD_DELTA_ELS | tickdelta.js:4 | invalidateTickDeltaCellCache | tickdelta.js only | ⚠️ Test-only |
| TD_ROW_ELS | tickdelta.js:185 | invalidateTickDeltaPanelCache | tickdelta.js only | ⚠️ Test-only |
| barDomCache | tickdelta.js:167 | invalidateTickDeltaBarsCache | tickdelta.js only | ⚠️ Test-only |
| CORE_ELS | core.js:12 | invalidateCoreEls | core.js only | ⚠️ Test-only |
| UI_CACHE | ui.js:66 | invalidateUiCache | ui.js only | ⚠️ Test-only |
| mainDomCache | main.js:10 | invalidateMainDomCache | main.js only | ⚠️ Test-only |
| buttonsDomCache | buttons.js:4 | invalidateButtonsDomCache | buttons.js only | ⚠️ Test-only |
| cycleDomCache | tick-cycle.js:16 | invalidateTickCycleCache | tick-cycle.js only | ⚠️ Test-only |
| HINT_ELS | hint.js:5 | invalidateHintEls | hint.js only | ⚠️ Test-only |
| PROGRESS_ELS | progress.js:31 | invalidateProgressEls | progress.js only | ⚠️ Test-only |
| SLIDER_ELS | slider-cache.js:10 | invalidateSliderEls | slider-input.js | ✅ Called |
| SLIDER_ROOT_CACHE | slider-cache.js:14 | invalidateSliderRootCache | slider-input.js | ✅ Called |
| domCache | formatters.js:20 | invalidateDomCache | formatters.js only | ⚠️ Test-only |
| _foodCapCache | foodcap.js:22 | (none) | state.js:78 | ✅ Invalidated on reset |

### Findings:

1. **11 из 14 кэшей не вызывают invalidate вне своих файлов** — это означает, что invalidate-функции существуют только для тестов, но не используются в runtime коде.

2. **Только 3 кэша имеют реальную интеграцию:**
   - SLIDER_ELS / SLIDER_ROOT_CACHE → slider-input.js (destroy/init sliders)
   - _foodCapCache → state.js (resetState)

3. **Возможная проблема:** Если DOM пересоздаётся (hide/show/toggle), кэши могут стать stale. Но в текущем коде нет явных вызовов invalidate при таких операциях.

4. **Вывод:** Это не баг, а архитектурное решение — кэши создаются для оптимизации, но DOM в игре статичен (id не меняются), поэтому invalidate не требуется в runtime. Invalidate-функции нужны только для тестов.

## 2026-12-08 23:39 UTC — Task 091 IMPLEMENT+COMMIT (research-stale-task-files-cleanup)

**Фаза:** PICK_TASK → IMPLEMENT → COMMIT

**Motivation:** Task 091 — проверить orphan task-файлы. Обнаружены 2 osиротевших файла.

**Findings:**
1. task_085.md — осиротел: выполнен в commit 5f56639 (v12.528, TD_ROW_ELS), но файл не перемещён в done/
2. task_090.md — git mv в done/ сделан, но commit 1a5bd48 (v12.531) не застейджил перемещение
3. task_091.md — текущая задача, completed через task_manager
4. Queue пуст, next_id=92 — новые задачи не создавались с 23:26

**Actions:**
- task_085.md → tasks/done/ (git mv)
- task_090.md перемещение закоммичено (было unstaged)
- Commit a456405: chore(task-091): cleanup orphan task files
- task_manager.py complete 91 — задача закрыта
- research_log.md обновлён

**Next:** RESEARCH — очередь пуста, создать новые задачи

**Version:** v12.531 (architecture.md == config.js ✓)

## 2026-12-08 23:42 UTC — RESEARCH: dead code + task 092

**Motivation:** Очередь пуста после task 091. Поиск новых задач.

**Findings:**
1. js/tickdelta.js:35-85 — tddeltaCellCacheTest() (50 строк) МЕРТВАЯ: 0 вызовов во всём коде (prod, tests, index.html). Дублирует js/tests/tddelta_cell_cache_boundary.js (живой boundary-тест C1-C4, v12.521)
2. Тесты: 4821 PASS, 0 FAIL — baseline чистый
3. Long functions: только tddeltaCellCacheTest (dead). Остальные <20 строк
4. architecture.md: "Документация обновлена v12.517" — footer устарел (текущая v12.531), косметика

**Actions:**
- Создана task 092: remove-dead-tddeltaCellCacheTest (P3)
- research_log.md обновлён

**Next:** PICK_TASK — взять task 092 (удалить мёртвую функцию)

**Version:** v12.531 (architecture.md == config.js ✓)


## 2026-12-08 23:43 UTC — RESEARCH: tasks 093-095

**Motivation:** Очередь пуста. Обнаружены проблемы в docs и testing coverage.

**Findings:**
1. architecture.md footer устарел (v12.517 vs actual v12.532) — разрыв 15 версий
2. Dead code audit не проводился после task 092 — нужно проверить остальные файлы
3. tickdelta.js кэш не покрыт integration-тестом (только boundary)

**Actions:**
- Созданы tasks 093-095 (docs-sync, dead-code-audit, integration-test)
- research_log.md обновлён

**Next:** PICK_TASK — взять task 093 (docs-architecture-footer-sync, small)

**Version:** v12.532 (architecture.md footer sync needed)


## 2026-12-08 23:45 UTC — RESEARCH: task 096 created

**Motivation:** Очередь пуста после task 092. Найдена задача: architecture.md footer устарел (v12.517 vs actual v12.532).

**Findings:**
1. architecture.md footer: "Документация обновлена: 2026-12-08 (v12.517)" — разрыв 15 версий
2. config.js VERSION: v12.532
3. Recent tasks 090-092 выполнены, но не упомянуты в architecture.md
4. Все тесты: 4821 PASS, 0 FAIL — baseline чистый
5. Long functions audit: все < 250 строк, нет критических

**Actions:**
- Создана task 096: docs-architecture-footer-sync (P3, S-size)
- research_log.md обновлён

**Next:** PICK_TASK — взять task 096 (docs footer sync, small)

**Version:** v12.532 (architecture.md footer sync needed)


## 2026-12-08 23:46 UTC — Task 093 RESEARCH+COMMIT (docs-architecture-footer-sync)

**Фаза:** RESEARCH → IMPLEMENT → COMMIT

**Motivation:** Task 093 — обновить footer architecture.md с v12.517 на v12.532, добавить историю задач 085-092.

**Findings:**
1. architecture.md footer: "Документация обновлена: 2026-12-08 (v12.517)" — устарел на 15 версий
2. config.js VERSION: v12.532 (актуальная)
3. Recent tasks: 085 (TD_ROW_ELS), 089 (tickPanelEl cache), 090 (tdRowListCache), 092 (remove dead code)
4. Test baseline: 4821 PASS, 0 FAIL — чистый

**Actions:**
1. Обновлён footer: v12.517 → v12.532
2. Добавлена история версий v12.528-v12.532 (tasks 085-092)
3. Git commit c60ce41: "docs(architecture): sync footer to v12.532, add tasks 085-092 history"
4. Task 093 completed через task_manager

**Version:** v12.532 (architecture.md == config.js ✓)

**Next:** PICK_TASK — очередь содержит tasks 094-095

## 2026-12-08 23:47 UTC — Task 093 COMMIT + queue rebuild

**Фаза:** COMMIT → PICK_TASK

**Actions:**
1. Task 093 (docs-architecture-footer-sync) completed
2. Commit c60ce41: architecture.md footer sync v12.532
3. Обнаружены orphan task files (094, 095) — не в очереди
4. Queue rebuild: tasks 094-095 добавлены обратно
5. Phase: PICK_TASK (queue has 2 tasks: 094, 095)

**Findings:**
- Task files exist on disk but queue was empty (inconsistency)
- Fixed by scanning tasks/*.md and rebuilding queue

**Version:** v12.532 (architecture.md == config.js ✓, deployed)

**Next:** PICK_TASK — взять task 094 (dead-code-audit-scan)


## 2026-12-08 23:48 UTC — Fix: version history correction

**Motivation:** При добавлении истории задач обнаружил что v12.529 не существует в git log. Исправил.

**Actions:**
- Commit b237468: fix version history (remove v12.529, correct v12.530 label)
- Git push successful (97ca73a..b237468)

**Findings:**
- v12.529 не существует в истории git (нет commit с этой версией)
- v12.530 = task 089 (tickPanelEl cache), не task 086
- Исправлено в architecture.md

**Version:** v12.532 (deployed, git pushed)
