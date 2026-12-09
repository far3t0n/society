# Task 075: test-uncovered-slider-fns

## Цель
Unit-тесты для 3 непокрытых функций slider-модулей:
- woodWorkersMax() (slider-render.js) — Math.floor(people/WOOD_DIV)
- ensureSliderRoot() (slider-render.js) — guard + init-branch
- foodLabor() (slider-input.js) — max(0, labor - ww - priests)
- computeFoodDeficit() (slider-input.js) — max(0, consumption - floor(produced))

Остальные функции slider-модулей уже покрыты 30+ integration тестами.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать js/tests/woodworkersmax_boundary.js — tests для woodWorkersMax()
2. [ ] Создать js/tests/ensuresliderroot_boundary.js — tests для ensureSliderRoot()
3. [ ] Создать js/tests/foodlabor_compute_boundary.js — tests для foodLabor() и computeFoodDeficit()
4. [ ] Добавить новые файлы в js/tests/run-all.js
5. [ ] Запустить node js/tests/run-all.js — все PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-08 22:39
