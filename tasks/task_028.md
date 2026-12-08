# Task 028: refactor-updateui-d-single-point

## Цель
Δ-объект d строится inline в updateUI() (ui.js:41): { sci: ..., people: ..., tick: ... } — три вычитания lastTick. renderTickDelta/tdDeltaRows используют d[spec.fromDelta]. Единая точка Δ-вычислений отсутствует (CODING_RULES 3): если Δ-формула изменится — править inline. Вынести в deltaObject(state, lastTick) — чистая функция, тестируемая изолированно.

## Контекст
- Файлы: js/ui.js, js/tests/ (новый delta_object_boundary.js)
- Поведение 1:1: те же 3 поля, те же формулы
- updateui_d_boundary.js существует — проверить, не дублирует ли

## Шаги
1. [ ] Прочитать updateui_d_boundary.js (что покрыто)
2. [ ] ui.js: вынести Δ-объект в function deltaObject(s, lt) (чистая, 3 строки)
3. [ ] updateUI() использует deltaObject(state, lastTick)
4. [ ] Boundary-тест deltaObject (чистые значения, 0-дельта) + run-all.js → ALL PASS

## Критерии
- Тесты PASS, функция ≤5 строк

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-08 16:40