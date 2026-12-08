# Task 003: wood-efficiency-bonus

## Цель
Дерево даёт +1.33 эффективности труда за вложенную единицу.

Текущее: STICK.BONUS_FRACTION = 1/3 (0.33)
Нужно: 1.33 (то есть +100% базовой + 33%)

Проверить:
- woodWorkers * wood_output = bonus_labor
- bonus_labor добавляется к labor
- Формула: labor = people * (1 + wood_bonus)

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать js/stick.js
2. [ ] Изменить BONUS_FRACTION на 1.33 или 4/3
3. [ ] Проверить computeFood() - как считается labor
4. [ ] Написать тесты

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P1
## Создано: 2026-12-08 17:01
