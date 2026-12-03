---
title: refactor-reset-state-dup
priority: 2
category: structure
status: open
---
# Таска: refactor-reset-state-dup

## Описание
`state = { ...DEFAULT_STATE, prestige: state.prestige }` — 2 дубля:
- `doPrestige()` в prestige.js (строка 41)
- `resetGame()` в main.js (или state.js)

CODING_RULES 3: одна формула = одно место. Создать `resetState(preservePrestige=true)` в state.js.

## Acceptance
- [ ] `resetState(preservePrestige)` в state.js — единая точка
- [ ] `doPrestige()` вызывает `resetState(true)`
- [ ] `resetGame()` вызывает `resetState(false)` (или `resetState()`)
- [ ] Тесты: `resetState(true)` сохраняет prestige, `resetState(false)` обнуляет
- [ ] `node js/tests/run-all.js` → ALL PASS
- [ ] Git commit + push + deploy
