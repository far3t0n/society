# Task 318: docs-tickdelta-submodules

## Цель
Добавить описание tickdelta-cache.js, tickdelta-core.js, tickdelta-render.js в architecture.md (раздел UI). Сейчас описан только tickdelta.js (фасад), но 3 подмодуля не задокументированы.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать architecture.md раздел UI
2. [ ] найти секцию про tickdelta.js
3. [ ] добавить 3 строки: tickdelta-core.js (classifyValue, deltaCls, tickMovement, tdRowCls, ROW_VAL_DEFAULTS, rowVal), tickdelta-cache.js (TD_DELTA_ELS, TD_PANEL_ELS, barDomCache, TD_ROW_ELS + invalidate функции), tickdelta-render.js (tdDeltaCell, renderTickDelta, TD_ROWS, tdDeltaIds, tdDeltaRow, tdDeltaRows, renderTickDeltaBars, renderTickDeltaPanel)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 14:23
