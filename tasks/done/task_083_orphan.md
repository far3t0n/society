# Task 083: tickdelta-panel-queryselector-cache

## Цель
tickdelta.js renderTickDeltaPanel(): querySelector('#tick-delta .'+row.cls) ×6/тик. ID классы статичны (td-head, td-prod, td-cons, td-net, td-sci, td-people). Кэшировать TD_ROW_ELS (паттерн v12.521 task-079).

## Контекст
- Файлы: js/tickdelta.js, js/tests/tickdelta_panel_boundary.js
- Баг/фича: optimization (DOM-кэш)
- Блокировка task_082: тесты патчат document.querySelector ДО вызова renderTickDeltaPanel

## Шаги
1. [ ] Проанализировать tickdelta_panel_boundary.js — как тесты патчат querySelector
2. [ ] Переписать тесты на invalidate-паттерн (сброс TD_ROW_ELS перед каждым тестом)
3. [ ] Создать TD_ROW_ELS кэш в tickdelta.js
4. [ ] renderTickDeltaPanel: querySelector → tdRowEl(cls)
5. [ ] invalidateTickDeltaPanelCache() для тестов
6. [ ] Тесты PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 23:16
