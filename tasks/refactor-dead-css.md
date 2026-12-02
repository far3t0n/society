# refactor-dead-css

**Приоритет:** 2 (структура)

## Проблема
`.stat-value.red` (line 73) в index.html — CSS-класс, нигде не используется:
- HTML: ни один `span` не имеет `class="stat-value red"`
- JS: `grep -rn "red" js/*.js` → 0 совпадений (только в комментариях/других словах)
- Единственный `.stat-value` с цветом: green (labor), purple (science/prestige), orange (stickTicks)

CODING_RULES 11: нет мёртвого кода.

## Что делать
1. Удалить `.stat-value.red { color: #ff4a4a; }` из index.html (line 73).
2. git commit + push + deploy.

## Приёмка
- `.stat-value.red` удалён из CSS.
- UI не изменился (класс не использовался).
- node js/tests/run-all.js → ALL PASS.
