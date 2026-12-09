# Task 119: test-hintel-boundary

## Цель
Добавить unit-тесты для `hintEl` (js/hint.js:6). Функция кэширует DOM-узел #hint.

## Контекст
- Функция вызывается из `renderHint` (покрыт integration-тестами)
- Gap: hintEl упомянут в комментариях test-файлов, но нет direct-тестов
- Аналогично tdRowEl/tickPanelEl (task 118)

## Шаги
1. [ ] Прочитать `hintEl` — понять contract (кэш HINT_ELS, getElementById)
2. [ ] Создать файл `js/tests/test_hintel_boundary.js`
3. [ ] Test cases:
   - Cached hit (второй вызов возвращает тот же объект)
   - Cached miss (первый вызов вызывает getElementById)
   - Null result (если getElementById вернул null)
   - Cache invalidation (invalidateHintEls сбрасывает кэш)
4. [ ] Добавить файл в `js/tests/run-all.js` FILES array
5. [ ] Запустить: `node js/tests/run-all.js` — все PASS

## Критерии
- Тесты PASS
- Функция покрыта unit-тестами

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 01:15
