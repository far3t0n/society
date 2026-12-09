# Task 152: fix-long-funcs-script
**Priority:** P2
**Status:** pending

## Description

scripts/check_long_functions.py даёт 4 ложных срабатывания (ui.js:45-66, ui.js:46-66, main.js:29-71, tickdelta-render.js:17-38). Причина: regex-парсер не понимает вложенные скобки, строковые литералы с {} и комментарии. Точный скрипт long_funcs_precise.py (создан в этом прогоне) показывает 0 длинных функций. Нужно: обновить check_long_functions.py или заменить на long_funcs_precise.py.

## Steps

1. Сравнить вывод check_long_functions.py vs long_funcs_precise.py
2. Заменить check_long_functions.py на long_funcs_precise.py (или обновить regex)
3. Запустить новый скрипт — 0 функций >20 строк
4. Обновить architecture.md если нужно

## Acceptance Criteria

- Все тесты PASS (node js/tests/run-all.js)
- VERSION sync: config.js == architecture.md
- Git commit + push

Created: 2026-12-09 03:14 UTC
