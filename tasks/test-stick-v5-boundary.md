# test-stick-v5-boundary

**Приоритет:** 3 (тесты — CODING_RULES 4)

## Проблема
`stick.js` — stickConsumption/stickProduction + computeFood bonus_labor: 0 coverage в момент создания таски.
Дыры: wall по people/cap, monotonicity ww/p/eff, cap-плато, stick-bonus не пробивает cap.

## Что делать
1. Новый файл js/tests/stick_v5_boundary.js (фабрика test_env.js):
   - T1-T6: wall по people/cap, monotonicity, cap-плато, bonus-арифметика.
2. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+27).

## Статус
done (v12.78: 27 boundary T1-T6, 1540 PASS).
