# Test: stick.js v4.0 boundary-тесты

## Проблема
stick.js (stickProduction, stickConsumption, stickBonusLabor) — v4.0 механика.
Нет boundary-тестов для v4.0 (есть stick_foodcap.js — старая механика).

## Тесты (T1-T5)
- T1: stickProduction — ww=0 → 0, ww=1 p=10 → 4 (PER_WORKER), ww=10 p=30 → 30 (min(p))
- T2: stickConsumption — prod > p → p, prod < p → prod, prod > foodCap → foodCap
- T3: stickBonusLabor — consumed=0 → 0, consumed=3 eff=1 → 1 (BONUS_FRACTION=1/3)
- T4: stickProduction — p=0 → 0 (нет людей)
- T5: stickConsumption — foodCap=0 → 0 (нет cap)

## Файл
js/tests/stick_v4_boundary.js

## Критерии
- [ ] 5 boundary-тестов T1-T5
- [ ] node js/tests/run-all.js → ALL PASS
- [ ] run-all.js: +stick_v4_boundary.js
