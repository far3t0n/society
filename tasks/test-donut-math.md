# TEST: donutFoodPct/donutWoodPct/donutGradient — boundary (приоритет 3)

## Зачем
ui.js:81-105 — 3 функции donut-математики (pct food/wood + conic-gradient):
- donutFoodPct(foodCap): food pct
- donutWoodPct(foodPercent): wood pct
- donutGradient(foodPercent, woodPercent): conic-gradient string
CODING_RULES 4: тест на каждую функцию. Сейчас только throw-тесты (refactored.js T2).
Не покрыты: boundary (0%, 100%, sum>100), wood=0, food=0.

## Что сделать
Тесты в `js/tests/layout.js` (или новый `js/tests/donut_boundary.js`):
- T1: food=100, cap=100 → foodPct=100
- T2: food=0 → foodPct=0
- T3: woodPct: foodPercent=100 → 0 (не negative)
- T4: gradient: food=50, wood=30 → conic-gradient содержит 50% и 30%
- T5: sum > 100 → clamp (foodPct+woodPct ≤ 100)

## Acceptance
- node js/tests/run-all.js → ALL PASS
- 5 новых PASS
