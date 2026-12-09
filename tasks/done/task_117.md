# Task 117: test-applyupgradebtnstate-boundary

## Цель
Добавить unit-тесты для `applyUpgradeBtnState` (js/buttons.js:44). Функция применяет maxed/non-maxed состояние кнопки.

## Контекст
- Функция вызывается из `renderUpgradeBtn` (покрыт integration-тестами в buttons_render.js)
- CODING_RULES 4: "Тест на каждую функцию" — нужен unit-тест

## Шаги
1. [ ] Прочитать `applyUpgradeBtnState` — понять contract (maxed → markMaxed, non-maxed → disabled + costText)
2. [ ] Создать файл `js/tests/test_applyupgradebtnstate_boundary.js`
3. [ ] Test cases:
   - Maxed state (вызывает markMaxed с правильным text)
   - Non-maxed state (disabled = science < cost, costEl.textContent обновляется)
   - Null costEl throw (если getElementById вернул null)
   - Edge: cost = 0, cost = Infinity, cost = NaN
4. [ ] Добавить файл в `js/tests/run-all.js` FILES array
5. [ ] Запустить: `node js/tests/run-all.js` — все PASS

## Критерии
- Тесты PASS
- Функция покрыта unit-тестами

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 01:01
