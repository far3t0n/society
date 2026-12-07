# test-scicelpercap-boundary

**Приоритет**: P3  
**Тип**: test  
**Статус**: active

## Задача

scienceRate() (js/state.js:96) — 0 прямых unit-тестов на CONFIG.SCI.PER_CAP edge-случаи.

Существующие тесты:
- science_rate_boundary.js v12.157 — base формула, priests×PRIEST_MULT×M, monotonicity, gameTick
- test-pinfood-boundary.js v12.273 — p→food, но не science

**Gap**: PER_CAP (0.01, float, <1, >0) — прямые boundary-тесты на значение константы.

## Критерии

### B1-B4: CONFIG.SCI.PER_CAP
- B1: тип number (typeof)
- B2: >0 (positive)
- B3: <1 (fractional, не integer)
- B4: значение 0.01 (точное, не approx)

### B5-B8: scienceRate() с PER_CAP edge
- B5: PER_CAP=0 → base=0 (не /0, не NaN)
- B6: PER_CAP=1 → base=people×1 (integer)
- B7: PER_CAP=0.5 → base=people×0.5 (fractional)
- B8: PER_CAP=0.001 → base=people×0.001 (mal fraction)

### B9-B12: monotonicity PER_CAP
- B9: PER_CAP=0.01 vs 0.02 → rate_02 > rate_01 (monotonic ↑)
- B10: PER_CAP=0.5 vs 1.0 → rate_10 > rate_05
- B11: PER_CAP=0.001 vs 0.01 → rate_01 > rate_001
- B12: PER_CAP=0.01 vs 0.01 → rate_01 == rate_01 (equal)

## Файлы

- `js/tests/scicelpercap_boundary.js` (новый)
- `js/tests/run-all.js` (добавить)