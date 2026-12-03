---
title: refactor-confirm-logic
priority: 4
category: polish
status: open
---
# Таска: refactor-confirm-logic

## Описание
`askPrestige()` в prestige.js: inline `confirm()` с длинным сообщением (181 символ).
`resetGame()` в main.js: тоже inline `confirm()`.

Вынести `confirmAction(message)` в buttons.js (или actions.js) — единая точка confirm.
Сообщения: `prestigeConfirmText(info)` в prestige.js, `resetConfirmText()` в main.js.

CODING_RULES 2: 10-20 строк на функцию.

## Acceptance
- [ ] `confirmAction(message)` — единая точка confirm
- [ ] `prestigeConfirmText(info)` — текст confirm
- [ ] `resetConfirmText()` — текст confirm
- [ ] `askPrestige()` и `resetGame()` короче
- [ ] Тесты: `node js/tests/run-all.js` → ALL PASS
- [ ] Git commit + push + deploy
