# Task 116: test-buildupgradebtnhtml-boundary

## Цель
Добавить unit-тесты для `buildUpgradeBtnHtml` (js/buttons.js:38). Функция возвращает кэшированный DOM-элемент кнопки по id.

## Контекст
- Функция вызывается из `renderUpgradeBtn` (покрыт integration-тестами в buttons_render.js)
-CODING_RULES 4: "Тест на каждую функцию" — нужен unit-тест

## Шаги
1. [ ] Прочитать `buildUpgradeBtnHtml` — понять contract (id → DOM element, throw if null)
2. [ ] Создать файл `js/tests/test_buildupgradebtnhtml_boundary.js`
3. [ ] Test cases:
   - Cached id hit (второй вызов возвращает тот же объект)
   - Cached id miss (первый вызов вызывает getElementById)
   - Null element throw (если getElementById вернул null)
   - DOM cache invalidation (invalidateButtonsDomCache сбрасывает кэш)
4. [ ] Добавить файл в `js/tests/run-all.js` FILES array
5. [ ] Запустить: `node js/tests/run-all.js` — все PASS

## Критерии
- Тесты PASS
- Функция покрыта unit-тестами

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 01:01
