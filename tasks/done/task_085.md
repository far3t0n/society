# Task 085: tickdelta-panel-queryselector-cache

## Цель
tickdelta.js renderTickDeltaPanel(): querySelector('#tick-delta .'+row.cls) ×6/тик. ID классы статичны (td-head, td-prod, td-cons, td-net, td-sci, td-people). Кэшировать TD_ROW_ELS (паттерн v12.521 task-079 TD_DELTA_ELS).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проанализировать tickdelta_panel_boundary.js — как тесты патчат querySelector (строки 9-10, 30-31)
2. [ ] Создать TD_ROW_ELS кэш в tickdelta.js (паттерн TD_DELTA_ELS)
3. [ ] renderTickDeltaPanel: querySelector → tdRowEl(cls) через кэш
4. [ ] invalidateTickDeltaPanelCache() для тестов
5. [ ] Тесты tickdelta_panel_boundary.js: добавить invalidate перед P2 (throw-тест)
6. [ ] Тесты PASS (run-all.js)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 23:18
