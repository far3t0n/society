# refactor-bindsliders-throw

**Приоритет:** 2 (паттерн CODING_RULES 12 — guard-silence → throw)

## Проблема
sliders.js `bindSliderListeners()` (line 83-99) — 7 `getElementById` без throw:
- 'sl-pin' (line 84)
- 'sl-' + w (line 89) — в цикле ×3
- 'sl-' + w + '-p' (line 92) — в цикле ×3
- 'sl-' + w + '-m' (line 95) — в цикле ×3

Все молча падают (TypeError) если id не найден.

## Что делать
1. В bindSliderListeners: throw на каждый getElementById (7×, с именем функции).
2. +1 тест (throw на missing sl-pin) в js/tests/refactored.js.
3. git commit + push + deploy.

## Приёмка
- throw с именем функции (паттерн v9.3).
- node js/tests/run-all.js → ALL PASS (+1).
