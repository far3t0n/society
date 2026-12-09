// tickdelta.js: фасад для backwards compatibility (task-101)
// v12.536 (task-101): рефакторинг — код разбит на 3 подмодуля:
//   tickdelta-core.js (вычисления), tickdelta-cache.js (кэши), tickdelta-render.js (рендер)
// Этот файл оставлен как точка входа для тестов и index.html.
// Все функции экспортируются из подмодулей.

// v12.536: три подмодуля подключаются в index.html ДО этого файла.
// Здесь только реэкспорт для совместимости.

// tickdelta-core.js: classifyValue, deltaCls, tickMovement, tdRowCls, ROW_VAL_DEFAULTS, rowVal
// (уже определены в tickdelta-core.js, загружается раньше)

// tickdelta-cache.js: TD_DELTA_ELS, invalidateTickDeltaCellCache, tdDeltaEl,
//                     TD_PANEL_ELS, tickPanelEl, invalidateTickPanelCache,
//                     barDomCache, getCachedBarEl, invalidateTickDeltaBarsCache,
//                     TD_ROW_ELS, tdRowEl, invalidateTickDeltaPanelCache
// (уже определены в tickdelta-cache.js, загружается раньше)

// tickdelta-render.js: tdDeltaCell, renderTickDelta, TD_ROWS, tdDeltaIds,
//                      tdDeltaRow, tdDeltaRows, renderTickDeltaBars, renderTickDeltaPanel
// (уже определены в tickdelta-render.js, загружается раньше)

// Реэкспорт для тестов (тесты читают через FILES → eval в одном scope):
// Все функции уже доступны в глобальной области через подмодули.
// Этот файл не добавляет нового кода — только комментарий.