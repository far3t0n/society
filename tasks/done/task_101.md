# Task 101: refactor-game-tickdelta-extract

## Цель
tickdelta.js: 209 строк — самая длинная файл в js/. Разбить на подмодули: tickdelta-render.js (рендер Δ), tickdelta-cache.js (кэши), tickdelta-core.js (вычисления). CODING_RULES 8: один файл = один модуль.

## Контекст
- Файлы: js/tickdelta.js
- Баг/фича: refactor (code quality)

## Шаги
1. [ ] Проанализировать tickdelta.js: выделить 3 подмодуля
2. [ ] Создать tickdelta-render.js, tickdelta-cache.js, tickdelta-core.js
3. [ ] Обновить index.html: добавить <script> теги
4. [ ] Обновить тесты: проверить импорты
5. [ ] Запустить тесты: node js/tests/run-all.js

## Критерии
- Тесты PASS
- Browser check (Δ отображается корректно)
- Нет регрессий

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 00:15
