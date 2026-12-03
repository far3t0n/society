---
title: test-clamproles-growth-seq
priority: 3
status: open
description: "clampRoles+applyGrowth взаимодействие: growth → sum < people → нет re-clamp (ожидание)"
---

# TEST: clampRoles + applyGrowth (приоритет 3)

## Зачем
gameTick: tickFood → tickScience → clampRoles. После applyGrowth people растёт,
но priests+ww НЕ растут. В следующем тике clampRoles не трогает (sum ≤ people).
sim.js покрывает 100 тиков, но НЕ покрывает growth → sum < people (ожидание:
без re-clamp, роли сохраняются).

## Что сделать
Тесты в `js/tests/game_core.js`:
- T1: people=100, ww=50, pr=50 (sum=100) → applyGrowth(net=5) → people=105, sum=100 (без re-clamp)
- T2: people=100, ww=60, pr=50 (sum=110) → clampRoles → sum=100 → applyGrowth(net=5) → people=105, sum=100
- T3: people=10, ww=10, pr=0 → applyGrowth(net=0) → people=10, sum=10 (net=0 → нет growth)
- T4: people=100, deficit → killDeficit → clampRoles → sum ≤ people (последовательность)

## Acceptance
- `node js/tests/run-all.js` → ALL PASS
- 4 новых PASS
