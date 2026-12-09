# Task 041: fix-food-production-uses-foodWorkers

## Цель
computeFoodProduction должна использовать foodWorkers из слайдеров, а не state.people.

Баг: rawLabor = state.people * eff + stick_bonus. Слайдеры управляют priests/ww, но food production игнорирует foodWorkers.
Все 120 на науке -> produced всё равно 120.

Фикс: rawLabor = state.foodWorkers * eff + stick_bonus (или foodWorkers = labor - ww - priests).
Плюс валидация: food + wood + sci <= labor.

Файлы: js/state.js computeFoodProduction, js/sliders.js setSlider.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать computeFoodProduction (js/state.js:137-140)
2. [ ] Понять: foodWorkers вычисляется или управляется слайдером
3. [ ] Изменить computeFoodProduction: использовать foodWorkers
4. [ ] Проверить setSlider: управление foodWorkers
5. [ ] Добавить валидацию food+wood+sci <= labor
6. [ ] Тесты PASS + browser check

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P0
## Создано: 2026-12-08 20:49
