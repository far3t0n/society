# Task 046: fix-tests-wood-clamp

## Цель
v12.507 добавил wood ≤ people/4 (WOOD_DIV=4) в clampRoleValue, но тесты не обновлены. 5 FAIL в setslider_boundary.js: T1 (wood=80 → должно быть 25), T3 (wood=76 → 25), T3.5 (wood=101 → 25), T5 (priests=63 → 75), T7.9 (wood=50 → 30). Обновить тесты под новый clamp.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать setslider_boundary.js — найти T1,T3,T3.5,T5,T7.9
2. [ ] Обновить expectations: people=100 → wood_max=25, people=101 → wood_max=25, people=120 → wood_max=30
3. [ ] Запустить тесты — все должны PASS
4. [ ] Browser check — slider max отображает people/4

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P1
## Создано: 2026-12-08 21:06
