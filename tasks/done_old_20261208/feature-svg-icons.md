# feature-svg-icons

**Приоритет:** 1 (UI/визуал)

## Проблема
Эмодзи в #core/#tick-panel/#buttons — не scale, не currentColor, не темизируются.

## Что делать
1. Новый файл js/icons.js — 11 inline SVG: food/meat/plate/bread/sci/people/tick/book/earth/tree/reset.
   - iconSvg(name) — throw на unknown (CODING_RULES 12).
2. index.html — эмодзи → SVG в #core (5), #tick-panel (6), #buttons (5).
3. CSS svg.icon 1em currentColor.
4. git commit + push + deploy.

## Приёмка
- node js/tests/run-all.js → ALL PASS (+9 svg_icons.js).

## Статус
done (v12.83: 11 SVG, index.html #core/#tick-panel/#buttons, +9 тестов, 1573 PASS).
