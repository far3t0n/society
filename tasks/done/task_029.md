# Task 029: refactor-blnums-classifyvalue

## Цель
blNums() (js/ui.js:96) inline pos/neg классификация → classifyValue(v, true) (tickdelta.js:41, единая точка v12.317). Поведение 1:1: net>0→pos, net<0→neg, net=0→empty string. Тесты: blnum_blsc_boundary.js (существуют), добавить boundary на classifyValue-контракт в blNums.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать blNums (js/ui.js:94-100)
2. [ ] Заменить inline pos/neg на classifyValue
3. [ ] Проверить тесты (blnum_blsc_boundary)
4. [ ] Добавить boundary-тест если нужно

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 16:50
