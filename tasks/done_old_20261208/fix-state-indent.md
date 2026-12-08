---
title: fix-state-indent
priority: 4
status: open
description: "state.js: territoryLevel — отступ 8 пробелов (остальные 4). Форматирование, поведение 1:1."
---

# FIX: state.js — отступ territoryLevel (приоритет 4)

## Зачем
state.js:2 — `        territoryLevel: 0,` (8 пробелов), остальные поля — 4.
Опечатка при переносе. Не баг (JS не парсит отступы), но LLM-читатель думает
что вложенность. Чистка.

## Что сделать
state.js:2 — 8 пробелов → 4.

## Acceptance
- `node js/tests/run-all.js` → ALL PASS (0 изменений в тестях)
- git diff = 1 строка
