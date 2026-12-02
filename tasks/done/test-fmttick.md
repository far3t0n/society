# test-fmttick

**Приоритет:** 3 (тесты — CODING_RULES 4)

## Проблема
`fmtTick()` и `fmtSigned()` (ui.js) — 0 unit-тестов.
`fmtTick`: дробные значения «за тик» (p/4: 17.50; net: 0.7).
`fmtSigned`: '+N'/'-N'/'0' (Δ-формат).
Используются в renderCorePeople (labor-days), blNums, tdDeltaTxt.

## Что делать
1. +3 unit-теста в js/tests/refactored.js:
   - fmtTick(17.5) → '17.50'
   - fmtTick(0.7) → '0.70'
   - fmtSigned(5) → '+5', fmtSigned(-3) → '-3', fmtSigned(0) → '0'
2. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+3).
