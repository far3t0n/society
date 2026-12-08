---
title: test-tickmovement-boundary
priority: 2
status: open
description: "tickMovement: 3 компонента (net>0, d.people>0, d.sci>0) — все комбинации true/false"
---

# TEST: tickMovement — граничные случаи (приоритет 2)

## Зачем
tickdelta.js: tickMovement(net, d) = net > 0 || d.people > 0 || d.sci > 0.
3 компонента → 8 комбинаций. ui_tickdelta.js не покрывает все (CODING_RULES 4).

## Что сделать
Тесты в `js/tests/ui_tickdelta.js`:
- T1: net=0, people=0, sci=0 → false (stall)
- T2: net=1, people=0, sci=0 → true
- T3: net=0, people=1, sci=0 → true
- T4: net=0, people=0, sci=0.5 → true (sci lag edge)
- T5: net=-1, people=-1, sci=-1 → false (все отрицательные)

## Acceptance
- `node js/tests/run-all.js` → ALL PASS
- 5 новых PASS
