# Task 065: refactor-sliders-decompose-completion

## Цель
Завершить декомпозицию sliders.js (374 строки, 36 функций) на подмодули: slider-cache.js, slider-render.js, slider-input.js. CODING_RULES 8: один файл = один модуль.

## Контекст
- Текущий файл: js/sliders.js (374 строки)
- Предыдущий анализ: task_064 (cf859d5) — cache-домен: 6 функций, render-домен: 8 функций, input-домен: 12 функций
- Зависимости: state.js (destroySliders), ui.js (renderSliders через UI_SECTIONS), core.js (cache-тесты)

## Шаги
1. [x] Анализ: функции сгруппированы по ответственности (task_064)
2. [x] Создать js/slider-cache.js: SLIDER_ELS, SLIDER_ROOT_CACHE, sliderEls(), getCachedSliderRoot(), invalidateSliderEls(), invalidateSliderRootCache(), sliderLabelEl(), sliderBtnEl()
3. [x] Создать js/slider-render.js: sliderRowHtml(), renderSliders(), ensureSliderRoot(), syncSlider(), syncSliderMaxVals(), syncSliderBtns(), sliderSpecs(), otherSliderSpec(), sliderMaxOther(), sliderFoodMax(), sliderFoodVal()
4. [x] Создать js/slider-input.js: setSlider(), pinFood(), unpinFood(), clampSliderValue(), clampRoleValue(), splitRestLabor(), foodVal(), foodLabor(), computeFoodDeficit(), laborTotal(), sliderFields(), isPinned(), setFoodSlider(), setRoleSlider(), bindSliderListeners(), initSliders(), destroySliders()
5. [ ] Обновить index.html: добавить script tags для новых модулей
6. [ ] Обновить test_env.js: FILES array для новых модулей
7. [ ] Запустить тесты: node js/tests/run-all.js

## Критерии
- Тесты PASS (307 файлов)
- Browser check: слайдеры работают (drag, pin/unpin, кнопки +/-)
- architecture.md обновлён

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-08 22:05
