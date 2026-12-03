# test-snapshot-boundary

**Приоритет: 3 (глубина)**

## Проблема
`snapshot(food)` в state.js — одна строка, но нет тестов. `lastTick` — состояние рендера. Boundary-кейсы:
- `snapshot()` при food = null → crash
- `lastTick` после resetState → science=0, people=START_PEOPLE
- `lastTick.tick` — сравнение noTick

## Тесты (T1-T4)
- T1: `snapshot(food)` → все поля заполнены (science, people, net, produced, consumption, tick)
- T2: `resetState(false)` → lastTick обновлён? (нет — lastTick не сбрасывается при reset!)
- T3: `noTick` = state.tick === lastTick.tick → true при первом render
- T4: `snapshot` после killDeficit → people уменьшено

## Файл
`js/tests/snapshot_boundary.js`

## Критерии
- [ ] 4 теста T1-T4
- [ ] `node js/tests/run-all.js` → ALL PASS
- [ ] Регрессия: lastTick после reset → проверяется
