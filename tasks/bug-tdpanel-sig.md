# bug-tdpanel-sig

**Приоритет:** 0 (баг — блокирует всё)

## Проблема
`renderTickDeltaPanel(food, d, noTick)` вызывается в `renderTickDelta` с `(net, d, noTick)` где `net = food.netSurplus` (число).
Внутри: `food.netSurplus` → `undefined` (у числа нет `.netSurplus`).
`tdRowCls('', d.people)` — net-строка получает `tdRowCls('', undefined)` → `'td-row ' + '' + ' ' + ''` = `'td-row  '` (пустые классы).
Тесты не ловят: `__rows` в mock не проверяют net-класс при `food.netSurplus=undefined`.

## Что делать
1. В `renderTickDelta`: `renderTickDeltaPanel(net, d, noTick)` → `renderTickDeltaPanel(food, d, noTick)`.
2. +1 тест: `renderTickDeltaPanel({netSurplus: 5}, {people: 0, sci: 0}, false)` → `td-net className === 'td-row td-net pos'`.
3. git commit + push + deploy.

## Приёмка
- `renderTickDeltaPanel` получает `food` (объект), не `net` (число).
- `td-net` класс корректен (pos/neg/zero).
- node js/tests/run-all.js → ALL PASS (+1).
