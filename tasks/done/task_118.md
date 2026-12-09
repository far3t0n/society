# Task 118: test-tickdelta-cache-selectors

## Цель
Добавить unit-тесты для `tdRowEl` (js/tickdelta-cache.js:41) и `tickPanelEl` (js/tickdelta-cache.js:16). Функции кэшируют querySelector/getElementById результаты.

## Контекст
- Функции вызываются из `renderTickDeltaPanel` (покрыт integration-тестами в tickdelta_cache_integration.js)
- CODING_RULES 4: "Тест на каждую функцию" — нужны unit-тесты

## Шаги
1. [ ] Прочитать `tdRowEl` и `tickPanelEl` — понять contracts
2. [ ] Создать файл `js/tests/test_tickdelta_cache_selectors_boundary.js`
3. [ ] Test cases для tdRowEl:
   - Cached hit (второй вызов возвращает тот же объект)
   - Cached miss (первый вызов вызывает querySelector)
   - Null result (если querySelector вернул null)
   - Cache invalidation (invalidateTickDeltaPanelCache сбрасывает кэш)
4. [ ] Test cases для tickPanelEl:
   - Cached hit/miss
   - Null result
   - Cache invalidation (invalidateTickPanelCache)
5. [ ] Добавить файл в `js/tests/run-all.js` FILES array
6. [ ] Запустить: `node js/tests/run-all.js` — все PASS

## Критерии
- Тесты PASS
- Функции покрыты unit-тестами

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 01:01
