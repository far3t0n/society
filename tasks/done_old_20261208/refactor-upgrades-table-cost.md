---
title: refactor-upgrades-table-cost
priority: 2
category: structure
status: open
---
# Таска: refactor-upgrades-table-cost

## Описание
`renderUpgradeButtons` в buttons.js: `cost: u.costVal(), txt: u.costText(foodCap)` — ad-hoc объект.
`costText: (foodCap) => ...` — closure с foodCap (территория/урожайность показывают старое→новое).

Лучше: `u.costText(foodCap)` — единая сигнатура (foodCap для всех), `costVal()` без foodCap.
Или: `u.render(foodCap)` — одна точка рендера upgrade-кнопки.

CODING_RULES 3: одна формула = одно место.

## Acceptance
- [ ] UPGRADES таблица: единая сигнатура (без ad-hoc объектов)
- [ ] `renderUpgradeButtons` чище (меньше строк)
- [ ] Тесты: `node js/tests/run-all.js` → ALL PASS
- [ ] Git commit + push + deploy
