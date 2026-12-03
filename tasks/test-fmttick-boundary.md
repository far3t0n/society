# TEST: fmtTick — граничные случаи (приоритет 2)

## Зачем
`fmtTick(n)` (ui.js:36): `Math.abs(n % 1) > EPSILON ? toFixed(DECIMALS_TICK) : floor`.
Тест в fmt_ui.js: 17.5 → "17.50". Границы не покрыты (CODING_RULES 4):
1. `n = 0.4` → floor → "0" (дробная часть < EPS)
2. `n = 0.6` → "0.60" (дробная часть > EPS)
3. `n = 1.0000000001` → "1" (EPS boundary: |n%1| = 1e-10 < EPS=1e-9)
4. `n = -1.5` → "-1.50" (отрицательный дробный)
5. `n = -0.4` → "-0" → floor(-0.4) = -1 → "-1" (floor, не round)

## Что сделать
Тесты в `js/tests/fmt_ui.js`:
- T1: 0.4 → "0"
- T2: 0.6 → "0.60"
- T3: 1 + 1e-10 → "1"
- T4: -1.5 → "-1.50"
- T5: -0.4 → "-1"

## Acceptance
- `node js/tests/run-all.js` → ALL PASS
- 5 новых PASS
