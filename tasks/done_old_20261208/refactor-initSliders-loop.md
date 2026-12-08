# REFACTOR: initSliders — 3 дубля sliderRowHtml → loop (приоритет 2)

## Зачем
`initSliders` (sliders.js:109): 3 вызова `sliderRowHtml('food'|'wood'|'sci', label, pin)` —
структурный дубль (CODING_RULES 3). `WORKERS` константа уже есть (sliders.js:71),
pin-логика `w === 'food' ? btn : span` — дублируется в каждом вызове.
Аналог: v11.88 renderButtons — 3 дубля → renderUpgradeBtn.

## Что сделать
1. `sliderRowHtml(w)` — label + pin из внутренней таблицы `{food: {label:'🌾 еда', pin:true}, wood: {...}, sci: {...}}`.
2. `initSliders`: `WORKERS.map(w => sliderRowHtml(w)).join('')` — 3 строки → 1.
3. `pin(w)` helper удалить (встроен в sliderRowHtml).

## Тесты
- layout.js: assert `initSliders — 0 sliderRowHtml('food')` (literal вызовы убраны)
- sliders.js (tests): initSliders → 3 × .sl-row, #sl-food/#sl-wood/#sl-sci — поведение 1:1

## Acceptance
- `node js/tests/run-all.js` → ALL PASS
