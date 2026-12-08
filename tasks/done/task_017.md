# Task 017: test-upgradebuttons-boundary

## Цель
Создать js/tests/upgradebuttons_boundary.js — boundary-тесты renderUpgradeButtons (G1-G5):
- G1: maxed-ветки (literacy/territory/yield MAX_LEVEL) → disabled + maxed-текст
- G2: cost-тексты при level>0 = sciCost-формула (fmtFloor(BASE×MULT^L))
- G3: disabled-граница sci = cost ровно → enabled, sci = cost-1 → disabled
- G4: ленивость — state меняется МЕЖДУ вызовами → текст/disabled пересчитаны
- G5: foodCap-аргумент — territory/yield тексты при cap != 200

Файл: js/tests/upgradebuttons_boundary.js
Задача из: tasks/test-upgradebuttons-boundary.md

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Написать G1 (maxed-ветки)
2. [ ] Написать G2 (cost-тексты level>0)
3. [ ] Написать G3 (disabled-граница)
4. [ ] Написать G4-G5 (ленивость + foodCap)
5. [ ] Добавить в run-all.js
6. [ ] Запустить tests

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-08 16:13
