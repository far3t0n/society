# test-sliders-sync

**Приоритет:** 3 (тесты — CODING_RULES 4)

## Проблема
syncSlider (sliders.js line 129-134) — 0 unit-тестов.
Функция пишет value/max/label/pin — базовый механизм слайдеров.

## Что делать
1. +3 unit-теста в js/tests/sliders.js:
   - syncSlider: el.value = val
   - syncSlider: el.max = max
   - syncSlider: id + '-v' → val
2. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+3).
