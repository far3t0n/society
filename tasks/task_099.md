# Task 099: fix-foodcap-var-to-const

## Цель
foodcap.js:3 var _foodCapCache/_foodCapCacheTerr/_foodCapCacheYield — устаревший var (ES5 style). Конвертировать в let (modern JS, block scope). Проверить: state.js:78 обращается к этим vars.

## Контекст
- Файлы: js/foodcap.js, js/state.js
- Баг/фича: code quality

## Шаги
1. [ ] foodcap.js: var → let (3 vars)
2. [ ] Проверить: state.js:78 (_foodCapCache = null) — должен работать с let
3. [ ] Запустить тесты: node js/tests/run-all.js
4. [ ] Проверить browser: игра запускается, cap работает

## Критерии
- Тесты PASS
- Browser check (cap обновляется при reset)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-09 00:15
