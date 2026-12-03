# TEST: clampRoles + applyGrowth взаимодействие (приоритет 3)

## Зачем
gameTick: tickFood → tickScience → clampRoles → (growth в tickFood).
После applyGrowth people растёт, но priests+ww НЕ растут автоматически.
В следующем тике clampRoles не трогает (sum ≤ people). Но если growth +1,
а sum был = people — sum < people. Тесты sim.js покрывают 100-тиков,
но НЕ покрывают: growth → sum < people → нет re-clamp (ожидание).

## Что сделать
Тесты в `js/tests/game_core.js`:
- T1: people=100, ww=50, pr=50 (sum=100) → applyGrowth(net=5) → people=105, sum=100 (нет re-clamp)
- T2: people=100, ww=60, pr=50 (sum=110) → clampRoles → sum=100 → applyGrowth(net=5) → people=105, sum=100
- T3: people=10, ww=10, pr=0 → applyGrowth(net=0) → people=10, sum=10 (net=0 → нет growth)
- T4: starvation: people=100, food deficit → killDeficit → clampRoles → sum ≤ people (последовательность)

## Acceptance
- `node js/tests/run-all.js` → ALL PASS
- 4 новых PASS
