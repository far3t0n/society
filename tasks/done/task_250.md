# Task 250: refactor-clamproles-clarity

## Цель
clampRoles() имеет сложную логику (v3.9 B30/B29 bug fix) и длинный комментарий.
Рефакторить для clarity:
1. Вынести proportional scaling в отдельную функцию
2. Упростить комментарий (оставить only key insight)
3. Добавить unit tests для edge cases (overflow < ww, overflow > ww)

## Контекст
- Файлы: js/game.js (clampRoles), js/tests/ (новые tests)
- Баг/фича: Code clarity improvement
- Precedent: task 239 (refactor-resetTickCycle-length)

## Шаги
1. [ ] Прочитать js/game.js (clampRoles function)
2. [ ] Вынести proportional scaling в scaleRolesDown()
3. [ ] Упростить комментарий (оставить v3.9 bug fix reference)
4. [ ] Создать js/tests/test_clamproles_scaling.js
5. [ ] Test: overflow < woodWorkers
6. [ ] Test: overflow > woodWorkers
7. [ ] Test: overflow = woodWorkers
8. [ ] node js/tests/run-all.js (все tests должны PASS)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 10:02
