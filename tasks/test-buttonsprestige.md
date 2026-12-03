# TEST: renderButtonsPrestige — behavior-тесты (приоритет 3)

## Зачем
renderButtonsPrestige (buttons.js:63) — 3 ветки:
1. canPrestige=false: disabled, текст «X/5000 науки за run (потом)»
2. canPrestige=true: enabled, текст «X за run → +N (×M → ×M2 навсегда)»
3. capped: текст + «(макс)»
CODING_RULES 4: тест на каждую функцию. Сейчас только throw-тесты (refactored.js).

## Что сделать
Тесты в `js/tests/prestige.js` (уже есть API с buttons):
- T1: runSci=0 → btn disabled, текст содержит '/5000' и '(потом)'
- T2: runSci=10000 (N=2) → btn enabled, текст '+2', '×1.00 → ×1.50'
- T3: runSci=10000, prestige=40 (capped) → текст '(макс)'
- T4: runSci=4999 (N=0) → disabled (граница DIV-1)

## Acceptance
- node js/tests/run-all.js → ALL PASS
- 4 новых PASS
