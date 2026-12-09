# Task 064: refactor-sliders-decompose

## Цель
Декомпозиция js/sliders.js (374 строки, 36 функций) на подмодули: slider-cache.js, slider-render.js, slider-input.js. CODING_RULES 8: один файл = один модуль.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Анализ: какие функции группируются по ответственности
2. [ ] Создать js/slider-cache.js: ensureSliderRoot, invalidateSliderRootCache, sliderEls
3. [ ] Создать js/slider-render.js: sliderRowHtml, renderSliders, syncSlider
4. [ ] Обновить imports в main.js и других файлах
5. [ ] Запустить тесты

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-08 22:01
