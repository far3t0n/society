# Task 079: tdDeltaCell-tickdelta-dom-cache

## Цель
tickdelta.js: tdDeltaCell() вызывает document.getElementById(id) КАЖДЫЙ ТИК (renderTickDelta → tdDeltaRows → tdDeltaCell ×6 строк). ID статичны (td-d-*). Паттерн v12.444 (ui.js UI_CACHE) / v12.400 (formatters domCache): кэш TD_DELTA_ELS + invalidate. getElementById ×6/тик → ×1 на id.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать TD_DELTA_ELS кэш в tickdelta.js
2. [ ] tdDeltaCell: getElementById → кэш (паттерн coreEl/hintEl)
3. [ ] invalidateTickDeltaCellCache() для тестов
4. [ ] Добавить boundary-тест (кэш-контракт)
5. [ ] Тесты PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 23:00
