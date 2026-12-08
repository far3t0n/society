# CLEANUP: test-clamproles-people-growth — сирота в tasks/ (приоритет 4)

## Зачем
Файл в tasks/, но тесты уже закрыты: game_core.js G1-G5 (tickFood kill+growth) +
A1-A4 (applyGrowth boundary) + clamproles_growth_seq.js T1-T4 (clamp idempotency).
TODO.md не ссылается на файл — сирота. CODING_RULES 11: нет мёртвого кода.

## Что сделать
- `git mv tasks/test-clamproles-people-growth.md tasks/done/`
- TODO.md: история — «v12.44: сирота → done/ (тесты в game_core + clamproles_growth_seq)»

## Acceptance
- tasks/ без сирот
- node js/tests/run-all.js → ALL PASS
