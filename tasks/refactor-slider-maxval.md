# T1: syncSliderMaxVals — расчёт max/val в syncSlider (макс. 193 строки, sliders.js)

## Зачем
`syncSliderMaxVals()` (sliders.js) — 20+ строк, 4 формулы в одном месте:
foodUsed/foodMax/foodVal/maxOther + 3 syncSlider-вызова. syncSlider(id, val, max, mark)
получает готовое значение — расчёт живёт снаружи. Каждая формула = одна точка (CODING_RULES 1/3).

## Что сделать
1. Вынести из `syncSliderMaxVals()` отдельные функции (по 5-10 строк):
   - `sliderFoodMax(foodUsedAmt)` → foodMax (Math.max(1, round))
   - `sliderFoodVal(pinned, labor, foodMax)` → foodVal (ветка pinned/no-pin)
   - `sliderMaxOther(maxOther, other)` — уже есть, ок
2. `syncSliderMaxVals()` → оркестратор ≤12 строк: labor, cap, foodUsed, pinned → 3 syncSlider.
3. `syncSlider(id, val, max, pinnedMark)` — max=0 → clamp 1? Нет: maxOther = Math.max(0, ...) —
   сохранить поведение 1:1 (не менять математику).

## Тесты
- syncSliderMaxVals: pinned (ww=0, pr=0) → sl-food value = labor (round), wood/sci max = 1 (sliderMaxOther(0,0)=1)
- no-pin: sl-food value = min(round(foodUsed), foodMax); sl-wood max = round(labor - foodUsed) - priests
- labor дробный (lit2, p=120): значения round (v10.9 инвариант)

## Приёмка
- node js/tests/run-all.js → ALL PASS (нет регрессии)
- sliders.js: syncSliderMaxVals ≤ 12 строк
