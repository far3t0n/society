# Task 025: fix-check-orphans-regex

## Цель
check_orphans.py сломан: regex r"const files = \[(.*?)\]\s*
let pass" не матчит run-all.js, потому что между ] и let pass стоит ; (закрывающая точка с запятой массива).

Скрипт падает: AssertionError: files array not found.

Фикс: изменить regex на r"const files = \[(.*?)\];\s*
let pass" (добавить ; перед \s*).

Шаги:
1. Исправить regex в scripts/check_orphans.py
2. Запустить скрипт — должен вывести орфаны/битые пути без падения
3. Проверить что вывод корректен (орфаны: sim_env, test_env — они EXCLUDED)

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Исправить regex в check_orphans.py
2. [ ] Запустить скрипт — проверить что не падает
3. [ ] Верифицировать вывод (орфаны = EXCLUDED helpers)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 20:07
