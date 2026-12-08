# Task 006: tick-system-architecture

## Цель
Реализовать систему подсчёта между тиками.

Порядок внутри тика:
1. Сжечь палки (sticks_stock) -> bonus_labor = sticks * (1/3)
2. Общий труд: total_labor = people * efficiency + bonus_labor
3. Распределить труд (слайдеры): food_labor, wood_labor, sci_labor
4. Производство: food = food_labor, sticks = wood_labor * 4, science = sci_labor
5. Потребление: food_consumed = people * 1
6. Смерть/рост: net_food = produced - consumed
   - net_food < 0 -> people += net_food (смерть)
   - net_food > 0 -> people += floor(net_food * 0.01) (рост)
7. Обновить запасы: food_stock += net_food, sticks_stock = sticks_produced

Между тиками (state):
- people: население
- food_stock: запас еды
- sticks_stock: палки для сжигания в следующем тике

ВАЖНО:
- Бонус от палок действует на СЛЕДУЮЩИЙ тик
- Смерть/рост происходит в момент смены тика
- Слайдеры управляют распределением труда напрямую

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать js/game.js (tickFood, tickScience, applyGrowth)
2. [ ] Прочитать js/state.js (state, DEFAULT_STATE)
3. [ ] Прочитать js/sliders.js (setSlider, laborTotal)
4. [ ] Переписать gameTick() с новой архитектурой
5. [ ] Обновить state.js (добавить sticks_stock, убрать labor_warehouse)
6. [ ] Обновить sliders.js (прямое управление food/wood/sci)
7. [ ] Обновить config.js (удалить устаревшие константы)
8. [ ] Написать тесты для новой системы
9. [ ] Запустить тесты (node js/tests/run-all.js)
10. [ ] Browser check: поиграть, проверить что работает

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P0
## Создано: 2026-12-08 17:49
