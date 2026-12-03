# test-pct-clamp-boundary

**Приоритет:** 3 (тесты — CODING_RULES 4)

## Проблема
`pct` (formatters.js) — clamp 0..100, единая точка для 6+ вызовов (blScale,
tick-delta flow-bars, sci-bar, progress, equipment). В fmt_ui.js — 4 простых кейса.
Дыры: max=0 (деление), dробные, negative v + negative max.

## Что делать
1. Новый файл js/tests/pct_boundary.js (фабрика test_env.js, файлы: formatters.js + config.js):
   - T1: pct(5, 0) → 0 (max=0 — деление не NaN/Infinity)
   - T2: pct(0.5, 2) → 25 (дробные)
   - T3: pct(-1, -1) → 0 (оба отрицательные — не 100)
   - T4: pct(1, 1) → 100
   - T5: pct(999, 100) → 100 (clamp top, крупное)
   - T6: pct(100.0001, 100) → 100 (clamp, не 100.0001)
2. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+6).
