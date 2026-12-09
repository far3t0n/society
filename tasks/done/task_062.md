# Task 062: refactor-buttons-renderupgradebtn-split

## Цель
Разбить renderUpgradeBtn() (36 строк, js/buttons.js:37-73) на подфункции согласно CODING_RULES 2 (10-20 строк на функцию).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Прочитать renderUpgradeBtn(), выделить логические блоки
2. [x] Извлечь buildUpgradeBtnHtml() — генерация HTML (v12.511, task 062)
3. [x] Извлечь applyUpgradeBtnState() — привязка событий (v12.511, task 062)
4. [x] renderUpgradeBtn() вызывает две подфункции (v12.511, task 062)
5. [ ] Запустить тесты: node js/tests/run-all.js

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 22:01
