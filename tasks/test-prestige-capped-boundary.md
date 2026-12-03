---
title: test-prestige-capped-boundary
priority: 3
category: depth
status: open
---
# Таска: test-prestige-capped-boundary

## Описание
`prestigeInfo()` в prestige.js: `capped: total > CONFIG.PRESTIGE.CAP`.
`clampPrestige(n)`: `Math.min(n, CONFIG.PRESTIGE.CAP)`.

Потенциальный баг: `capped` при `total = CAP + 1` (true), но `clampPrestige(total)` = CAP.
При `total = CAP` → `capped = false`, но `clampPrestige(CAP)` = CAP (уже на пределе).

Boundary-тесты: `total = CAP-1`, `total = CAP`, `total = CAP+1`.
Проверить: `capped` должен быть `total >= CAP` (не `>`).

## Acceptance
- [ ] 5+ boundary-тестов: total = CAP-1, CAP, CAP+1, 0, 1
- [ ] Если баг (`>` vs `>=`) → фикс + тест
- [ ] `node js/tests/run-all.js` → ALL PASS
- [ ] Git commit + push + deploy
