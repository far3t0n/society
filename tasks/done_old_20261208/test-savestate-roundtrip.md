# TEST: saveState/loadState roundtrip (приоритет 2)

## Зачем
`saveState()` (state.js:50) → `JSON.stringify(state)` → localStorage → `loadState()` (state.js:38) → `JSON.parse` → `sanitizeState`.
Тесты v11.89 покрывают sanitize (unknown keys, non-finite), но НЕ покрывают полный roundtrip:
save → load → state идентичен. CODING_RULES 4: тест на каждую функцию.

## Что сделать
Тесты в `js/tests/state_save.js` (уже есть):
- T1: default state → save → load → deep equal
- T2: modified state (people=250, sci=3.7, lit=15, terr=5, yld=8, pr=3, ww=42, prestige=2) → save → load → все поля идентичны
- T3: tick=999 → save → load → tick=999 (не сбрасывается)
- T4: последовательный save→load×2 → стабильно (нет дрейфа)

## Acceptance
- `node js/tests/run-all.js` → ALL PASS
- 4 новых PASS
