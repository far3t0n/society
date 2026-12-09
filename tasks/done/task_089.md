# Task 089: refactor-tickdelta-panel-direct-query

## Цель
tickdelta.js renderTickDelta: строка 94 — document.getElementById(tick-panel) прямой вызов, не через кэш. Другие getElementById в tickdelta.js уже через tdDeltaEl() (TD_DELTA_ELS). Создать tickPanelEl() и использовать кэш.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить: есть ли кэш для tick-panel в tickdelta.js
2. [ ] Создать tickPanelEl() с кэшем
3. [ ] renderTickDelta: getElementById → tickPanelEl()
4. [ ] Тесты PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 23:26
