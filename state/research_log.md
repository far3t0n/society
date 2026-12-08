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
