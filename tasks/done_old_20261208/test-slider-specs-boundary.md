# test-slider-specs-boundary

**Приоритет:** 2 (тесты — CODING_RULES 4)

## Проблема
`sliderSpecs()` (sliders.js) — вычисление value/max/pinnedMark для 3 ползунков.
Используется каждый тик в renderSliders (syncSliderMaxVals). 0 boundary-тестов.
Кейсы: pinned vs no-pin, round-дробного foodUsed, floor в maxOther, min-клэмп.

## Что делать
1. Новый файл js/tests/slider_specs_boundary.js (фабрика test_env.js, extraFiles: foodcap.js, territory.js).
2. 6-8 boundary-тестов:
   - T1: pinned (ww=0, pr=0) — food.val = foodUsed, wood/sci max = labor - foodUsed
   - T2: no-pin — food.val = foodUsed (не labor - ww - pr), wood/sci max = labor
   - T3: дробный labor (p=101, lit=1 → eff 1.01 → labor=102.01) — round в val
   - T4: cap < labor: food.max = round(min(labor, cap))
   - T5: wood.max = max(MIN_MAX, round(maxOther - pr)) — pr ≥ maxOther → 1
   - T6: pinnedMark: pinned → '📌', no-pin → '📍'
3. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+6-8).
