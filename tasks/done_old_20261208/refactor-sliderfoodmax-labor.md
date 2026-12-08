# refactor-sliderfoodmax-labor

## Приоритет 3 (структура)
## Статус: [x] done v12.296

## Описание
sliderFoodMax() в js/sliders.js использует foodUsedAmt вместо labor для max-значения.
При cap < labor слайдер food.max должен быть labor (B27: cap ограничивает ДОБЫЧУ, не РАСПРЕДЕЛЕНИЕ).

## Критерии
- [ ] sliderFoodMax(people, eff, cap) возвращает labor = people × eff (не min(labor, cap))
- [ ] sliderSpecs food.max = labor (уже исправлено в v12.277, проверить)
- [ ] Тест slider_sum_caplabor_boundary.js покрывает сценарий cap < labor (people=644, terr=9, yield=13, lit=5)
- [ ] Все тесты PASS (node js/tests/run-all.js)
- [ ] B27: food + wood + sci = labor ВСЕГДА

## Файлы
- js/sliders.js:241 sliderFoodMax
- js/tests/slider_sum_caplabor_boundary.js (существующий, проверить)
- js/tests/sliders_boundary.js (T2/T5, проверить)

## Версия
target: v12.296