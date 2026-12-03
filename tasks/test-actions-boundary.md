# Test: actions.js boundary-тесты

## Проблема
actions.js (maxedLevel, payScience, buyLiteracy, buyYield, expandTerritory) — нет boundary-тестов.
Есть только actions.js тесты (buyLiteracy cost flow), но нет boundary-покрытия.

## Тесты (T1-T6)
- T1: maxedLevel(level, max) — level=max → true, level=max-1 → false, level=0 max=0 → true
- T2: payScience — science < cost → no-op, science = cost → ok, science > cost → ok
- T3: payScience maxed=true → no-op (даже при science > cost)
- T4: buyLiteracy maxed → no-op (level = MAX_LEVEL)
- T5: buyYield maxed → no-op (level = MAX_LEVEL)
- T6: expandTerritory maxed → no-op (level = MAX_LEVEL)

## Файл
js/tests/actions_boundary.js

## Критерии
- [ ] 6 boundary-тестов T1-T6
- [ ] node js/tests/run-all.js → ALL PASS
- [ ] run-all.js: +actions_boundary.js
