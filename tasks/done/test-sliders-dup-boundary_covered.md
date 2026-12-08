# test-sliders-dup-boundary

> **STATUS: duplicate/covered** — перенесено 2026-12-08 (task_016 cleanup). Покрыто setslider_boundary.js (21 checks), не выполнялось как таска.

**Приоритет: 3 (глубина)**

## Проблема
`setSlider()` (sliders.js) — UI-handler ползунка. Нет boundary-тестов:
- `setSlider('food', NaN)` → clampSliderValue → 0
- `setSlider('wood', 999)` → clamp к labor
- `setSlider('sci', -5)` → clamp к 0
- `setSlider('wood', 0)` при priests > 0 → priests не меняется
- `pinFood()` → ww=0, pr=0
- `unpinFood()` → wood = floor(labor × SPLIT_FRACTION), priests = labor - wood

## Тесты (T1-T6)
- T1: `setSlider('food', NaN)` → value = 0
- T2: `setSlider('wood', 999)` → ww = min(999, labor - priests)
- T3: `setSlider('sci', -5)` → pr = 0
- T4: `setSlider('wood', 0)` → pr не меняется
- T5: `pinFood()` → ww=0, pr=0
- T6: `unpinFood()` → wood = floor(labor×0.5), pr = labor - wood

## Файл
`js/tests/sliders_dup_boundary.js`

## Критерии
- [ ] 6 тестов T1-T6
- [ ] `node js/tests/run-all.js` → ALL PASS
