# TEST: clampRoles — граничные случаи (приоритет 2)

## Зачем
`clampRoles()` (game.js) — ключевой guard (sum priests+ww ≤ people), вызывается
каждый тик + из sliders. Тесты в sim.js/refactored.js покрывают overflow-случаи,
но ГРАНИЦЫ не покрыты (CODING_RULES 4):
1. `priests + ww === people` (ровно = limit) — НЕ clamp (условие `>`).
2. `priests + ww === people + 0.5` (дробный overflow) — scale.
3. `people = 0` (все умерли) — division: `state.people / total` = 0 → floor(ww×0)=0, priests = max(0, 0-0)=0. Не NaN (total>0).
4. `priests = 0, ww > people` — priests остаётся 0 (floor(ww×scale) может = people, priests = 0).
5. idempotency: clampRoles() ×2 → тот же результат (второй вызов no-op).

## Что сделать
Тесты в `js/tests/refactored.js` (или новый файл `js/tests/clamproles.js` + в run-all.js):
- T1: ровно = people → нет изменений
- T2: overflow 1 → scale, sum ≤ people
- T3: people=0 → ww=0, priests=0, без NaN
- T4: priests=0, ww>people → priests=0
- T5: idempotency ×2

## Acceptance
- `node js/tests/run-all.js` → ALL PASS
- 5 новых PASS
