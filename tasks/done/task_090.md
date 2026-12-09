# Task 090: refactor-main-flashquery-selector-cache

## Цель
main.js flashTickPanel строка 44: el.querySelectorAll(.td-row) каждый тик. querySelectorAll не кэшируется (querySelectorAll возвращает NodeList, мутация DOM). Проверить: можно ли кэшировать результат или это necessary overhead.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить: как часто flashTickPanel вызывается
2. [ ] Проверить: мутации DOM между вызовами
3. [ ] Если безопасно — кэшировать NodeList
4. [ ] Иначе — документировать почему нельзя
5. [ ] Тесты PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-08 23:26
