# refactor-sliders-throw2

**Приоритет:** 1 (паттерн CODING_RULES 12 — guard-silence → throw)

## Проблема
sliders.js — 2 `getElementById` без throw:
- `syncSlider`: `getElementById(id + '-v')` (line 132) — молча падает
- `syncSlider`: `getElementById('sl-pin')` (line 133) — молча падает (в if-ветке)

Соседи (syncSliderBtns, renderSliders) — уже throw. syncSlider — аутсайдер.

## Что делать
1. В syncSlider: throw на `id + '-v'` (line 132).
2. В syncSlider: throw на 'sl-pin' (line 133, в if-ветке).
3. +2 теста (throw на missing id) в js/tests/refactored.js.
4. git commit + push + deploy.

## Приёмка
- throw с именем функции (паттерн v9.3).
- node js/tests/run-all.js → ALL PASS (+2).
