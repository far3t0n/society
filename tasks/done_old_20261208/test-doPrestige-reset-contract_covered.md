# test-doPrestige-reset-contract (P3, тест)

> **STATUS: duplicate/covered** — перенесено 2026-12-08 (task_016 cleanup). Покрыто существующими тестами (prestige_n_clamp_boundary.js), не выполнялось как таска.

Генерация: 2026-12-03 cron (нет active-тасок P0-P4).
Gap: doPrestige() — единственный путь resetState(true) (preservePrestige).
Покрыто косвенно (prestige.js v11.31, prestige_n_clamp D1-D3): prestige/people/science/tick.
НЕ покрыт: полнота reset-контракта — runSci, woodWorkers, priests, territoryLevel,
yieldLevel, literacyLevel, log=[], lastTick-reset, saveState в localStorage,
logMsg «Дерево переродилось» (текст + fmtMult), n=0 no-op (log/lastTick/save не трогаются).

## Критерии
- [ ] js/tests/doPrestige_reset_contract.js (тест-файл, паттерн prestige_n_clamp_boundary.js)
- [ ] R1: full reset — все run-поля = DEFAULT (people, runSci, ww, priests, lit, yld, terr, sci, tick)
- [ ] R2: prestige сохранён (preserve-контракт)
- [ ] R3: log пуст + logMsg добавлен (текст содержит n и ×M)
- [ ] R4: saveState — localStorage синхронен со state
- [ ] R5: n=0 (runSci<DIV) no-op — state/log/localStorage/lastTick нетронуты
- [ ] run-all.js +1 файл, 0 FAIL

## Запреты
Только тесты. Код не трогать.
