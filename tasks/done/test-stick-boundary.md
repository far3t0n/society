---
title: test-stick-boundary
priority: 2
status: open
description: "stick: T1-T3 граничные случаи (ww=0, ww×4 > people, foodCap < production)"
---

# TEST: stick — граничные случаи (приоритет 2)

## Зачем
stick.js: production = min(ww×4, people), consumption = min(prod, people, foodCap),
bonus = consumed × 1/3 × eff. Тесты stick_foodcap.js покрывают основные,
но НЕ границы: ww=0 (prod=0), ww×4 > people (cap people), foodCap < production
(cap foodCap). CODING_RULES 4: тест на каждую функцию.

## Что сделать
Тесты в `js/tests/stick_foodcap.js`:
- T1: ww=0 → stickProduction()=0, stickConsumption()=0, stickBonusLabor()=0
- T2: ww=30, people=100 → production=min(120,100)=100 (cap people, не ww×4)
- T3: production=100, people=100, foodCap=50 → consumption=50 (cap foodCap)
- T4: bonus = 50 × 1/3 × eff (eff из getLaborEff) — точное значение

## Acceptance
- `node js/tests/run-all.js` → ALL PASS
- 4 новых PASS
