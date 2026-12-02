# test-renderlog

**Приоритет:** 3 (тесты — CODING_RULES 4)

## Проблема
`renderLog()` (ui.js) — 0 unit-тестов на базовые значения.
Функция пишет `log.map(m => '<div>...</div>').join('')` в `#event-log`.
Только throw-тест (ui_throw.js). Нет теста на контент.

## Что делать
1. +2 unit-теста в js/tests/refactored.js:
   - renderLog: пустой log → `#event-log innerHTML === ''`
   - renderLog: 1 событие → `#event-log innerHTML` содержит текст события
2. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+2).
