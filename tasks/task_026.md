# Task 026: test-sliderfoodval-dedup-behavior

## Цель
sliderFoodVal() (sliders.js:279) — ветки pinned/no-pin идентичны кроме Math.max(0,...) (отмечено в task_022, не сделано). Перед дедупом нужны boundary-тесты, фиксирующие текущее поведение 1:1 (включая отрицательный residual → pinned возвращает отрицательное, no-pin → 0).

## Контекст
- Файлы: js/tests/slider_foodval_boundary.js (существующий — расширить, не дублировать)
- Формула: Math.min(Math.round(labor - ww - pr), foodMax); no-pin дополнительно Math.max(0, ...)
- НЕ менять sliders.js в этой задаче — только тесты (рефактор — отдельная задача после)

## Шаги
1. [ ] Прочитать slider_foodval_boundary.js (что уже покрыто)
2. [ ] Boundary: residual < 0 (ww+pr > labor): pinned → отрицательное значение, no-pin → 0 (зафиксировать текущее поведение)
3. [ ] Boundary: residual > foodMax → foodMax обе ветки
4. [ ] node js/tests/run-all.js → ALL PASS

## Критерии
- Тесты PASS, поведение зафиксировано

## Статус: pending
## Приоритет: P2
## Создано: 2026-12-08 16:40