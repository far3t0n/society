# Task 082: tickdelta-panel-getElementById

## Цель
tickdelta.js: renderTickDelta() строка 30 вызывает document.getElementById("tick-panel") КАЖДЫЙ ТИК. renderTickDeltaPanel() строка 144: querySelector('#tick-delta .'+row.cls) ×6 строк. ID статичны. Кэшировать: TD_PANEL_ELS + TD_ROW_ELS (паттерн v12.444).

## Контекст
- Файлы: js/tickdelta.js
- Баг/фича: optimization (DOM-кэш)

## Шаги
1. [ ] Создать TD_PANEL_ELS кэш для #tick-panel
2. [ ] renderTickDelta: getElementById → кэш
3. [ ] renderTickDeltaPanel: querySelector ×6 → кэш TD_ROW_ELS
4. [ ] invalidateTickDeltaPanelCache() для тестов
5. [ ] Тесты PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 23:00
