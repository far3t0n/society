# Test: hint.js branches boundary-тесты (v12.x)

## Проблема
hint.js (hintMaxedAll, hintCapReached, hintReady, renderHint) — 3 ветки.
Есть hint_branches.js — проверить актуальность, добавить boundary-тесты.

## Тесты (T1-T4)
- T1: hintMaxedAll — все maxed → '✅ Все апгрейды максимальны'
- T2: hintCapReached — p > cap, terr < MAX → '🧱 Деревня у упора' + territory hint
- T3: hintReady — nextTarget() exists → '💡 <name> готова к покупке'
- T4: renderHint — nextTarget()=null + p ≤ cap → '' (display:none)

## Файл
js/tests/hint_boundary_v12.js

## Критерии
- [ ] 4 boundary-теста T1-T4
- [ ] node js/tests/run-all.js → ALL PASS
- [ ] run-all.js: +hint_boundary_v12.js
