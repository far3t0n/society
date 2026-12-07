# test-gameflow-functions-boundary

**Тип:** test  
**Приоритет:** P3  
**Статус:** [ ] active

## Цель

Покрыть boundary-тестами функции game flow (tickFood, tickScience, clampRoles, killDeficit, distributeKill, growthPerTick, applyGrowth) — прямые unit-тесты с изолированными входными данными и граничными случаями.

## Обоснование

Эти функции вызываются каждый тик и критичны для корректности игровой механики. Текущее покрытие:
- `gameTick()` — покрыт через integration-тесты
- `tickFood()`, `tickScience()` — покрыты косвенно через gameTick
- `clampRoles()`, `killDeficit()`, `distributeKill()` — покрыты через gameflow_orchestration_boundary
- `growthPerTick()` — покрыт через growthpertick_edge_boundary
- `applyGrowth()` — покрыт косвенно

**Пробел:** отсутствует выделенный boundary-тест для прямой проверки контракт-ов:
- `tickFood()` — вычисление food balance через computeFood + applyGrowth
- `tickScience()` — начисление науки через scienceRate
- `clampRoles()` — балансировка рабочих при нехватке еды
- `killDeficit()` — расчёт смертности при negative net
- `distributeKill()` — распределение смертей по категориям
- `growthPerTick()` — уже имеет edge-boundary (v12.267)
- `applyGrowth()` — рост популяции при positive net

## Задачи

1. Создать `js/tests/gameflow_functions_boundary.js`
2. Покрыть все 7 функций с граничными случаями:
   - **tickFood**: positive net → рост, negative net → смерть, zero net → без изменений
   - **tickScience**: scienceRate > 0 → начисление, scienceRate = 0 → без изменений
   - **clampRoles**: при death → пропорциональное уменьшение wood/priests/sci
   - **killDeficit**: net < 0 →死亡人数 = |net|, net >= 0 → 0
   - **distributeKill**: распределение по people (не wood/priests)
   - **growthPerTick**: net=0 → 0, net=100 people*0.02=2 → 2, net > people*0.02 → clamp
   - **applyGrowth**: growth > 0 → log + state.people += floor(growth), growth <= 0 → return

3. Зарегистрировать в `js/tests/run-all.js`
4. Прогнать тесты → 0 FAIL
5. JSDOM smoke → PASS
6. Browser test → PASS (UI-таск? нет, game logic, но можно пропустить)

## Критерии готовности

- [ ] 7 функций покрыты прямыми boundary-тестами
- [ ] Все edge cases (zero, negative, overflow) проверены
- [ ] Тест зарегистрирован в run-all.js
- [ ] `node js/tests/gameflow_functions_boundary.js` → все PASS
- [ ] `node js/tests/run-all.js` → 0 FAIL
- [ ] JSDOM smoke → PASS
- [ ] Version bump → commit → deploy

## Примечания

Это task на **тесты**, не на изменение игрового кода. Функции уже работают (покрыты integration-тестами), но им не хватает **выделенных unit-тестов** для изолированной проверки контрактов.