# refactor-payscience-return

**Приоритет: 2 (структура)**

## Проблема
`payScience(cost, maxed, apply)` в actions.js: `maxed` параметр — всегда `false` на всех вызовах (buyLiteracy/buyYield/expandTerritory проверяют maxedLevel ДО вызова). Параметр `maxed` — мёртвый (никогда не true).

Проверка: `payScience(yieldCost(...), false, ...)` — везде `false`.

## Решение
Убрать параметр `maxed` из `payScience`. Подпись: `payScience(cost, apply)`.
Обновить 3 вызова (buyLiteracy, buyYield, expandTerritory).

## Критерии
- [ ] `payScience(cost, apply)` — 2 параметра
- [ ] 3 вызова обновлены
- [ ] Тесты: `node js/tests/run-all.js` → ALL PASS
- [ ] Поведение 1:1
