# Task 002: starvation-mechanic

## Цель
Добавить механику голода: если люди сняты с еды, они умирают.

Логика:
- food_production = food_labor * efficiency (сколько производится)
- food_consumption = people * 1 (сколько нужно)
- Если production < consumption - deficit
- deficit -> people -= deficit (смерть от голода)

Сейчас: нет смерти, просто не хватает еды.
Нужно: при нехватке люди умирают.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать js/game.js tickFood()
2. [ ] Добавить расчёт deficit
3. [ ] Добавить смерть people при deficit > 0
4. [ ] Обновить UI - показать deficit
5. [ ] Написать тесты

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: in-progress (шаг 2/5: computeFoodDeficit() — единая точка deficit (sliders.js), killDeficit использует её; поведение 1:1)
## Приоритет: P0
## Создано: 2026-12-08 17:01
