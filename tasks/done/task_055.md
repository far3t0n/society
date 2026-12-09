# Task 055: fix-computeFoodProduction-use-foodLabor

## Цель
computeFoodProduction использует state.people*eff вместо foodLabor(). Фикс: produced = min(cap, foodLabor()*eff + stickBonus). Это сделает слайдеры еды работающими. Вариант A из task 054. Нужно обновить 10+ тестов которые ожидают старое поведение.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать тесты computeFoodProduction
2. [ ] Изменить формулу на foodLabor()*eff
3. [ ] Обновить тесты под новую формулу
4. [ ] Browser check

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P0
## Создано: 2026-12-08 21:49
