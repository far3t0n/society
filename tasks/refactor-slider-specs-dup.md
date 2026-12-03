# refactor-slider-specs-dup

**Приоритет: 2 (структура)**

## Проблема
`sliderSpecs()` (sliders.js) вычисляет `sliderMaxOther(maxOther, state.priests)` и `sliderMaxOther(maxOther, state.woodWorkers)` — две разные формулы для wood и sci, но одна и та же функция. При этом `maxOther` уже вычислен. Нет дублирования формулы, но есть дублирование ВЫЗОВА с симметричными аргументами — можно вынести в helper `otherSpecs(maxOther, ww, pr)` чтобы сделать структуру чище.

## Реальное дублирование
После пересмотра: дублирования формул нет. `sliderMaxOther` вызывается 2 раза с разными аргументами — это нормально.

**Альтернативная проблема:** `sliderFoodVal` и `sliderFoodMax` — две функции, каждая по 1-2 строки. Можно объединить в одну `sliderFood(pinned, labor, foodUsedAmt)` возвращающую `{val, max}`. Но это микро-оптимизация.

## Решение (конкретно)
Вынести вычисление wood/sci specs в `otherSliderSpec(maxOther, ww, pr)` → `{wood: {val, max}, sci: {val, max}}`. `sliderSpecs()` становится чище.

## Критерии
- [ ] `sliderSpecs()` — оркестратор, ≤10 строк
- [ ] `otherSliderSpec` — ≤6 строк
- [ ] Тесты: `node js/tests/run-all.js` → ALL PASS
- [ ] Поведение 1:1 (значения wood/sci val/max не меняются)
